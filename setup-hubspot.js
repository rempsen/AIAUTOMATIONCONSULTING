#!/usr/bin/env node
/*
 * NVC360 AI Automation — HubSpot setup script
 * ------------------------------------------------------------
 * One-time automation: creates all contact properties and the
 * discovery form in your HubSpot portal, then prints the Form
 * GUID and (optionally) patches index.html with it.
 *
 * USAGE:
 *   1. In HubSpot: Settings → Integrations → Private Apps →
 *      Create private app. Enable scopes:
 *         crm.schemas.contacts.write
 *         crm.schemas.contacts.read
 *         crm.objects.contacts.write
 *         forms
 *      Copy the access token (starts with "pat-na3-...").
 *
 *   2. Set it as an env var and run:
 *         export HUBSPOT_TOKEN="pat-na3-xxxxxxxx-..."
 *         node setup-hubspot.js
 *
 *   3. Read the printed Form GUID and paste it into index.html
 *      (the script also tries to patch it automatically).
 *
 * Requires Node 18+ (uses global fetch).
 * ------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');

const TOKEN = process.env.HUBSPOT_TOKEN;
if (!TOKEN) {
  console.error('✗ Missing HUBSPOT_TOKEN env var. See instructions at top of this file.');
  process.exit(1);
}

const PORTAL_ID = '342390247';
const NOTIFY_EMAIL = 'dan@nvc360.com';
const PROPERTY_GROUP = 'ai_discovery';
const FORM_NAME = 'AI Automation — Discovery';

const HEAD = {
  'Authorization': `Bearer ${TOKEN}`,
  'Content-Type': 'application/json'
};

// ── Field catalog (mirrors schema.js + deep-dives) ───────────
// types: single_line_text | multi_line_text | select | multi_checkbox | email | url
const FIELDS = [
  // Step 1 — Business
  { id: 'full_name',          label: 'Full name',              type: 'single_line_text', required: true },
  { id: 'work_email',         label: 'Work email',             type: 'email',            required: true, hubspotName: 'email' },
  { id: 'company_name',       label: 'Company name',           type: 'single_line_text', required: true, hubspotName: 'company' },
  { id: 'job_title',          label: 'Job title or role',      type: 'single_line_text', required: true, hubspotName: 'jobtitle' },
  { id: 'department',         label: 'Department',             type: 'select', options: ['Sales','RevOps','Marketing','Operations','IT','Data','Support','Executive','Other'] },
  { id: 'website',            label: 'Company website',        type: 'url',              hubspotName: 'website' },
  { id: 'industry',           label: 'Industry',               type: 'single_line_text', required: true },
  { id: 'company_size',       label: 'Company size',           type: 'select', options: ['1-10','11-50','51-200','201-500','501-1000','1001-5000','5000+'] },
  { id: 'regions',            label: 'Operating regions',      type: 'multi_checkbox', options: ['North America','Latin America','EMEA','APAC','Global'] },
  { id: 'other_stakeholders', label: 'Other stakeholders',     type: 'multi_line_text' },

  // Step 2 — Goals
  { id: 'trigger_reason',     label: 'What prompted this',     type: 'multi_line_text', required: true },
  { id: 'areas',              label: 'Areas of interest',      type: 'multi_checkbox', required: true, options: ['Sales workflow automation','Internal system integration','External system integration','Data collection or pipeline automation','Analytics and reporting','Internal knowledge assistant','Customer-facing chatbot','Other'] },
  { id: 'outcomes',           label: 'Desired outcomes',       type: 'multi_checkbox', required: true, options: ['Save time','Reduce manual work','Improve data quality','Increase sales velocity','Improve forecasting','Unify systems','Improve reporting','Improve customer response time','Reduce cost','Grow revenue','Other'] },
  { id: 'first_workflow',     label: 'First workflow to improve', type: 'single_line_text', required: true },
  { id: 'whats_broken',       label: 'What is not working today', type: 'multi_line_text', required: true },
  { id: 'severity',           label: 'Severity',               type: 'select', required: true, options: ['Low','Moderate','High','Urgent'] },
  { id: 'future_60_90',       label: '60-90 day success state', type: 'multi_line_text', required: true },
  { id: 'prior_attempts',     label: 'Prior automation attempts', type: 'multi_line_text' },

  // Step 3 — Systems
  { id: 'current_flow',       label: 'Current workflow',       type: 'multi_line_text', required: true },
  { id: 'bottlenecks',        label: 'Bottlenecks / handoffs', type: 'multi_line_text', required: true },
  { id: 'manual_tasks',       label: 'Manual tasks',           type: 'multi_checkbox', required: true, options: ['Data entry','Lead routing','Follow-up','Report building','Document review','Summarization','Copy/paste between systems','Approvals','Knowledge lookup','Customer support replies','Other'] },
  { id: 'systems_in_use',     label: 'Systems in use',         type: 'multi_checkbox', required: true, options: ['CRM','ERP','Marketing automation','Support platform','BI tool','Spreadsheets','Cloud storage','Project management','Communication tools','Custom software','Other'] },
  { id: 'source_of_truth',    label: 'Source of truth systems', type: 'multi_line_text', required: true },
  { id: 'system_connections', label: 'How systems connect',    type: 'multi_line_text' },
  { id: 'custom_apps',        label: 'Custom apps / workarounds', type: 'multi_line_text' },
  { id: 'slow_reports',       label: 'Slow or unreliable reports', type: 'multi_line_text' },
  { id: 'frequency_volume',   label: 'Workflow frequency & volume', type: 'multi_line_text' },

  // Step 4 — Data & AI readiness
  { id: 'data_sources',       label: 'Data sources available', type: 'multi_checkbox', required: true, options: ['CRM records','Support tickets','ERP data','Call transcripts','Emails','Documents','PDFs','Knowledge base articles','Spreadsheets','Forms','Web data','Data warehouse','Other'] },
  { id: 'data_location',      label: 'Where data is stored',   type: 'multi_checkbox', required: true, options: ['SaaS apps','Cloud storage','Internal database','Data warehouse','Local/shared drives','Other'] },
  { id: 'update_cadence',     label: 'Data update cadence',    type: 'select', required: true, options: ['Real-time','Hourly','Daily','Weekly','Monthly','Ad hoc','Not sure'] },
  { id: 'data_issues',        label: 'Known data quality issues', type: 'multi_line_text', required: true },
  { id: 'assistant_sources',  label: 'Assistant knowledge sources', type: 'multi_line_text' },
  { id: 'knowledge_owner',    label: 'Knowledge owner & cadence', type: 'multi_line_text' },
  { id: 'human_review',       label: 'Where humans must review', type: 'multi_line_text', required: true },
  { id: 'compliance',         label: 'Compliance requirements',type: 'multi_checkbox', required: true, options: ['PII','Customer confidentiality','HIPAA/PHI','PCI','SOC 2','GDPR/data residency','Internal policy','Contractual restrictions','Other'] },
  { id: 'compliance_details', label: 'Compliance details',     type: 'multi_line_text' },
  { id: 'audit_trail',        label: 'Audit / trace needs',    type: 'multi_checkbox', options: ['Citations','Source links','Approval logs','Record of decisions'] },
  { id: 'vendor_prefs',       label: 'Vendor / model preferences', type: 'multi_line_text' },

  // Step 5 — Future
  { id: 'ideal_future',       label: 'Ideal future state',     type: 'multi_line_text', required: true },
  { id: 'outputs',            label: 'Solution outputs',       type: 'multi_checkbox', required: true, options: ['Alerts','Summaries','Extracted data','Updated records','Dashboards','Recommendations','Chatbot answers','Drafts','Routing decisions','Forecasts','Other'] },
  { id: 'users',              label: 'Users of the solution',  type: 'multi_checkbox', required: true, options: ['Internal team members','Leadership','Customers','Partners','Other'] },
  { id: 'surfaces',           label: 'Interaction surfaces',   type: 'multi_checkbox', required: true, options: ['Website','CRM','Slack','Teams','Email','Internal portal','Support tool','Mobile','Other'] },
  { id: 'metrics',            label: 'Metrics that should improve', type: 'multi_line_text', required: true },
  { id: 'baseline',           label: 'Baseline and target numbers', type: 'multi_line_text' },
  { id: 'timeframe',          label: 'Desired timeframe',      type: 'select', required: true, options: ['ASAP','This month','This quarter','Next quarter','Exploratory only'] },
  { id: 'budget',             label: 'Budget range',           type: 'select', options: ['Not sure yet','Under $25k','$25k-$75k','$75k-$150k','$150k-$500k','$500k+'] },
  { id: 'internal_support',   label: 'Internal resources available', type: 'multi_line_text' },
  { id: 'concerns',           label: 'Concerns about moving forward', type: 'multi_line_text' },

  // Deep-dive: Sales
  { id: 'dd_lead_sources',         label: 'DD Sales: lead sources', type: 'multi_line_text' },
  { id: 'dd_lead_assign',          label: 'DD Sales: lead assignment', type: 'multi_line_text' },
  { id: 'dd_repetitive_sales_tasks', label: 'DD Sales: repetitive tasks', type: 'multi_line_text' },
  { id: 'dd_rep_losses',           label: 'DD Sales: rep time losses', type: 'multi_line_text' },
  { id: 'dd_sales_approvals',      label: 'DD Sales: approvals', type: 'multi_line_text' },
  { id: 'dd_sales_kpis',           label: 'DD Sales: KPIs', type: 'multi_line_text' },

  // Deep-dive: Analytics
  { id: 'dd_reporting_systems',    label: 'DD Analytics: reporting systems', type: 'multi_line_text' },
  { id: 'dd_inconsistent_defs',    label: 'DD Analytics: inconsistent metrics', type: 'multi_line_text' },
  { id: 'dd_data_gaps',            label: 'DD Analytics: data gaps', type: 'multi_line_text' },
  { id: 'dd_data_latency',         label: 'DD Analytics: data latency needs', type: 'multi_line_text' },
  { id: 'dd_analysis_type',        label: 'DD Analytics: analysis type', type: 'multi_line_text' },

  // Deep-dive: Integration
  { id: 'dd_first_phase_systems',  label: 'DD Integration: first phase systems', type: 'multi_line_text' },
  { id: 'dd_integration_direction',label: 'DD Integration: direction', type: 'single_line_text' },
  { id: 'dd_trigger',              label: 'DD Integration: trigger', type: 'multi_line_text' },
  { id: 'dd_apis_available',       label: 'DD Integration: APIs available', type: 'multi_line_text' },
  { id: 'dd_fail_handling',        label: 'DD Integration: failure handling', type: 'multi_line_text' },
  { id: 'dd_vendor_constraints',   label: 'DD Integration: vendor constraints', type: 'multi_line_text' },

  // Deep-dive: Assistant
  { id: 'dd_audience',             label: 'DD Assistant: audience', type: 'single_line_text' },
  { id: 'dd_trusted_scope',        label: 'DD Assistant: trusted scope', type: 'multi_line_text' },
  { id: 'dd_escalation',           label: 'DD Assistant: never-answer topics', type: 'multi_line_text' },
  { id: 'dd_must_use_sources',     label: 'DD Assistant: required sources', type: 'multi_line_text' },
  { id: 'dd_citations',            label: 'DD Assistant: citations', type: 'single_line_text' },
  { id: 'dd_permissions',          label: 'DD Assistant: permissions model', type: 'multi_line_text' },
  { id: 'dd_escalation_path',      label: 'DD Assistant: escalation path', type: 'multi_line_text' },
  { id: 'dd_brand_requirements',   label: 'DD Assistant: brand / tone / legal', type: 'multi_line_text' },
];

// Map our internal type → HubSpot property type + fieldType
const TYPE_MAP = {
  single_line_text: { type: 'string',     fieldType: 'text' },
  multi_line_text:  { type: 'string',     fieldType: 'textarea' },
  select:           { type: 'enumeration',fieldType: 'select' },
  multi_checkbox:   { type: 'enumeration',fieldType: 'checkbox' },
  email:            { type: 'string',     fieldType: 'text' },   // uses built-in `email`
  url:              { type: 'string',     fieldType: 'text' },   // uses built-in `website`
};

// ── Helpers ──────────────────────────────────────────────────
async function hs(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: HEAD,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const err = new Error(`${method} ${url} → ${res.status}: ${typeof data === 'string' ? data : JSON.stringify(data)}`);
    err.status = res.status; err.data = data;
    throw err;
  }
  return data;
}

// Create property group (idempotent)
async function ensureGroup() {
  try {
    await hs('GET', `https://api.hubapi.com/crm/v3/properties/contacts/groups/${PROPERTY_GROUP}`);
    console.log(`✓ Property group '${PROPERTY_GROUP}' exists`);
  } catch (e) {
    if (e.status === 404) {
      await hs('POST', 'https://api.hubapi.com/crm/v3/properties/contacts/groups', {
        name: PROPERTY_GROUP, label: 'AI Automation Discovery', displayOrder: -1
      });
      console.log(`✓ Created property group '${PROPERTY_GROUP}'`);
    } else throw e;
  }
}

async function ensureProperty(f) {
  if (f.hubspotName) return f.hubspotName; // map to built-in, no creation
  const map = TYPE_MAP[f.type];
  const name = f.id;
  const body = {
    name, label: f.label,
    groupName: PROPERTY_GROUP,
    type: map.type, fieldType: map.fieldType,
    description: `Collected via AI Automation discovery form.`,
  };
  if (map.type === 'enumeration') {
    body.options = (f.options || []).map((o, i) => ({ label: o, value: o, displayOrder: i }));
  }
  try {
    await hs('POST', 'https://api.hubapi.com/crm/v3/properties/contacts', body);
    console.log(`  + created property: ${name}`);
  } catch (e) {
    if (e.status === 409) {
      console.log(`  = property already exists: ${name}`);
    } else throw e;
  }
  return name;
}

// Build the form (Forms API v2 — supports non-HubSpot-hosted forms)
async function createForm(hsNames) {
  const formFields = FIELDS.map(f => {
    const hsName = f.hubspotName || f.id;
    return {
      name: hsName,
      label: f.label,
      required: !!f.required,
      hidden: false,
      fieldType: TYPE_MAP[f.type].fieldType,
      objectTypeId: '0-1', // Contact
    };
  });

  const body = {
    name: FORM_NAME,
    formFieldGroups: [
      { fields: formFields, default: true, isSmartGroup: false }
    ],
    submitText: 'Submit discovery',
    notifyRecipients: NOTIFY_EMAIL, // comma-sep list
    followUpEnabled: true,
    leadNurturingCampaignId: null,
    captchaEnabled: false,
    cloneable: true,
    editable: true,
  };

  // Idempotent: find by name first
  const list = await hs('GET', 'https://api.hubapi.com/forms/v2/forms');
  const existing = list.find(f => f.name === FORM_NAME);
  if (existing) {
    console.log(`= Form already exists: ${existing.guid}`);
    return existing.guid;
  }

  const created = await hs('POST', 'https://api.hubapi.com/forms/v2/forms', body);
  console.log(`+ Created form: ${created.guid}`);
  return created.guid;
}

// Optionally patch index.html with portal + form ids
function patchIndex(guid) {
  const p = path.join(__dirname, 'index.html');
  if (!fs.existsSync(p)) return;
  let src = fs.readFileSync(p, 'utf8');
  const tag = `<script>window.HUBSPOT_CONFIG = { portalId: '${PORTAL_ID}', formGuid: '${guid}' };</script>`;
  if (src.includes('window.HUBSPOT_CONFIG')) {
    src = src.replace(/<script>window\.HUBSPOT_CONFIG[^<]*<\/script>/, tag);
  } else {
    src = src.replace('</head>', `  ${tag}\n</head>`);
  }
  fs.writeFileSync(p, src);
  console.log(`✓ Patched index.html with HUBSPOT_CONFIG`);
}

// ── Run ──────────────────────────────────────────────────────
(async () => {
  console.log(`Using portal ${PORTAL_ID}. Notifications → ${NOTIFY_EMAIL}\n`);
  await ensureGroup();
  console.log('\nCreating/verifying contact properties…');
  for (const f of FIELDS) await ensureProperty(f);

  console.log('\nCreating/verifying form…');
  const guid = await createForm();

  patchIndex(guid);

  console.log(`
────────────────────────────────────────────────
  ✓ Done.
  Portal ID: ${PORTAL_ID}
  Form GUID: ${guid}

  Submissions will post to:
    https://api.hsforms.com/submissions/v3/integration/submit/${PORTAL_ID}/${guid}

  Internal notifications will email:
    ${NOTIFY_EMAIL}
────────────────────────────────────────────────
`);
})().catch(e => {
  console.error('\n✗ Failed:', e.message);
  if (e.data) console.error(e.data);
  process.exit(1);
});
