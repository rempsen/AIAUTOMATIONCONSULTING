// Maps internal field IDs (from schema.js) to HubSpot contact property names.
// Must stay in sync with setup-hubspot.js FIELDS[].
window.HUBSPOT_FIELD_MAP = {
  // Step 1
  fullName: 'full_name',
  workEmail: 'email',
  companyName: 'company',
  jobTitle: 'jobtitle',
  department: 'department',
  website: 'website',
  industry: 'industry',
  companySize: 'company_size',
  regions: 'regions',
  otherStakeholders: 'other_stakeholders',
  // Step 2
  trigger: 'trigger_reason',
  areas: 'areas',
  outcomes: 'outcomes',
  firstWorkflow: 'first_workflow',
  whatsBroken: 'whats_broken',
  severity: 'severity',
  future60: 'future_60_90',
  priorAttempts: 'prior_attempts',
  // Step 3
  currentFlow: 'current_flow',
  bottlenecks: 'bottlenecks',
  manualTasks: 'manual_tasks',
  systemsInUse: 'systems_in_use',
  sourceOfTruth: 'source_of_truth',
  systemConnections: 'system_connections',
  customApps: 'custom_apps',
  slowReports: 'slow_reports',
  frequencyVolume: 'frequency_volume',
  // Step 4
  dataSources: 'data_sources',
  dataLocation: 'data_location',
  updateCadence: 'update_cadence',
  dataIssues: 'data_issues',
  assistantSources: 'assistant_sources',
  knowledgeOwner: 'knowledge_owner',
  humanReview: 'human_review',
  compliance: 'compliance',
  complianceDetails: 'compliance_details',
  auditTrail: 'audit_trail',
  vendorPrefs: 'vendor_prefs',
  // Step 5
  idealFuture: 'ideal_future',
  outputs: 'outputs',
  users: 'users',
  surfaces: 'surfaces',
  metrics: 'metrics',
  baseline: 'baseline',
  timeframe: 'timeframe',
  budget: 'budget',
  internalSupport: 'internal_support',
  concerns: 'concerns',
  // Deep-dives (Sales)
  leadSources: 'dd_lead_sources',
  leadAssign: 'dd_lead_assign',
  repetitiveSalesTasks: 'dd_repetitive_sales_tasks',
  repLosses: 'dd_rep_losses',
  approvals: 'dd_sales_approvals',
  salesKpis: 'dd_sales_kpis',
  // Analytics
  reportingSystems: 'dd_reporting_systems',
  inconsistentDefs: 'dd_inconsistent_defs',
  dataGaps: 'dd_data_gaps',
  dataLatency: 'dd_data_latency',
  analysisType: 'dd_analysis_type',
  // Integration (note: trigger collides with step-2 "trigger"; deep-dive uses same key but lives under assistant/integration step context — kept distinct prop)
  firstPhaseSystems: 'dd_first_phase_systems',
  integrationDirection: 'dd_integration_direction',
  apisAvailable: 'dd_apis_available',
  failHandling: 'dd_fail_handling',
  vendorConstraints: 'dd_vendor_constraints',
  // Assistant
  audience: 'dd_audience',
  trustedScope: 'dd_trusted_scope',
  escalation: 'dd_escalation',
  mustUseSources: 'dd_must_use_sources',
  citations: 'dd_citations',
  permissions: 'dd_permissions',
  escalationPath: 'dd_escalation_path',
  brandRequirements: 'dd_brand_requirements',
};

// Submit to HubSpot Forms API v3. Returns a promise.
window.submitToHubSpot = async function (values) {
  const cfg = window.HUBSPOT_CONFIG;
  if (!cfg || !cfg.portalId || !cfg.formGuid) {
    throw new Error('HubSpot not configured yet. Run setup-hubspot.js and reload.');
  }
  const map = window.HUBSPOT_FIELD_MAP;
  const fields = [];
  Object.keys(values).forEach(k => {
    const name = map[k];
    if (!name) return;
    let v = values[k];
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) v = v.join(';'); // HubSpot multi-checkbox format
    fields.push({ objectTypeId: '0-1', name, value: String(v) });
  });

  // Pull hutk cookie for lead attribution
  const hutk = (document.cookie.match(/hubspotutk=([^;]+)/) || [])[1];

  const body = {
    fields,
    context: {
      pageUri: location.href,
      pageName: document.title,
      ...(hutk ? { hutk } : {})
    }
  };

  const url = `https://api.hsforms.com/submissions/v3/integration/submit/${cfg.portalId}/${cfg.formGuid}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HubSpot submission failed (${res.status}): ${text}`);
  }
  return res.json().catch(() => ({}));
};
