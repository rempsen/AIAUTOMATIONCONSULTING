// Form schema — shared across app + review
(function(){

const SCHEMA = {
  steps: [
    {
      id: 'business',
      kicker: 'Step 1 of 5',
      title: 'About your business',
      intro: 'Help us understand who you are, what your company does, and who should be involved.',
      fields: [
        { id: 'fullName', label: 'Full name', type: 'text', required: true },
        { id: 'workEmail', label: 'Work email', type: 'email', required: true },
        { id: 'companyName', label: 'Company name', type: 'text', required: true },
        { id: 'jobTitle', label: 'Job title or role', type: 'text', required: true },
        { id: 'department', label: 'Department', type: 'select', required: true,
          options: ['Sales', 'RevOps', 'Marketing', 'Operations', 'IT', 'Data', 'Support', 'Executive', 'Other'] },
        { id: 'website', label: 'Company website', type: 'text', optional: true, placeholder: 'https://' },
        { id: 'industry', label: 'Industry', type: 'text', required: true, help: 'e.g. SaaS, professional services, manufacturing, healthcare.' },
        { id: 'companySize', label: 'Company size', type: 'select', optional: true,
          options: ['1–10', '11–50', '51–200', '201–500', '501–1,000', '1,001–5,000', '5,000+'] },
        { id: 'regions', label: 'Operating regions', type: 'multi', optional: true,
          options: ['North America', 'Latin America', 'EMEA', 'APAC', 'Global'] },
        { id: 'otherStakeholders', label: 'Who else should be involved in this conversation?', type: 'textarea', optional: true,
          help: 'Names, roles, or teams — e.g. “Head of RevOps, IT Security lead.”' }
      ]
    },
    {
      id: 'goals',
      kicker: 'Step 2 of 5',
      title: 'Goals and priorities',
      intro: 'Tell us what outcomes matter most and what is driving this initiative right now.',
      fields: [
        { id: 'trigger', label: 'What prompted you to explore AI or automation right now?', type: 'textarea', required: true },
        { id: 'areas', label: 'Which areas are you most interested in right now?', type: 'multi', required: true, max: 3,
          help: 'Choose up to 3.',
          options: ['Sales workflow automation', 'Internal system integration', 'External system integration',
            'Data collection or pipeline automation', 'Analytics and reporting', 'Internal knowledge assistant',
            'Customer-facing chatbot', 'Other'] },
        { id: 'outcomes', label: 'What outcomes matter most?', type: 'multi', required: true,
          options: ['Save time', 'Reduce manual work', 'Improve data quality', 'Increase sales velocity',
            'Improve forecasting', 'Unify systems', 'Improve reporting', 'Improve customer response time',
            'Reduce cost', 'Grow revenue', 'Other'] },
        { id: 'firstWorkflow', label: 'What is the single most important workflow you want to improve first?', type: 'text', required: true },
        { id: 'whatsBroken', label: 'What is not working well today?', type: 'textarea', required: true },
        { id: 'severity', label: 'How severe is this problem today?', type: 'segmented', required: true,
          options: ['Low', 'Moderate', 'High', 'Urgent'] },
        { id: 'future60', label: 'If the first phase goes well, what should be true 60 to 90 days after launch?', type: 'textarea', required: true },
        { id: 'priorAttempts', label: 'Have you already tried any automation, AI tools, or process changes in this area?', type: 'textarea', optional: true,
          help: 'What worked or did not work?' }
      ]
    },
    {
      id: 'systems',
      kicker: 'Step 3 of 5',
      title: 'Current workflows and systems',
      intro: 'Show us how the work gets done today, where the bottlenecks are, and which systems are involved.',
      fields: [
        { id: 'currentFlow', label: 'Please describe the current workflow from trigger to outcome.', type: 'textarea', required: true, help: 'A few sentences is fine.' },
        { id: 'bottlenecks', label: 'Where do delays, handoffs, duplicate work, or data re-entry happen today?', type: 'textarea', required: true },
        { id: 'manualTasks', label: 'Which tasks are still mostly manual?', type: 'multi', required: true,
          options: ['Data entry', 'Lead routing', 'Follow-up', 'Report building', 'Document review',
            'Summarization', 'Copy/paste between systems', 'Approvals', 'Knowledge lookup',
            'Customer support replies', 'Other'] },
        { id: 'systemsInUse', label: 'Which systems are part of this workflow today?', type: 'multi', required: true,
          options: ['CRM', 'ERP', 'Marketing automation', 'Support platform', 'BI tool', 'Spreadsheets',
            'Cloud storage', 'Project management', 'Communication tools', 'Custom software', 'Other'] },
        { id: 'sourceOfTruth', label: 'Which systems are the source of truth for customer, sales, operations, finance, and document knowledge?', type: 'textarea', required: true },
        { id: 'systemConnections', label: 'How do your systems connect today?', type: 'textarea', optional: true,
          help: 'Native integrations, APIs, webhooks, middleware, CSV imports, manual work, or not sure.' },
        { id: 'customApps', label: 'Are there custom apps, spreadsheets, or workarounds that people depend on?', type: 'textarea', optional: true },
        { id: 'slowReports', label: 'Which reports, dashboards, or insights take too long to produce or are unreliable?', type: 'textarea', optional: true },
        { id: 'frequencyVolume', label: 'Roughly how often does this workflow run, and at what volume?', type: 'textarea', optional: true }
      ]
    },
    {
      id: 'data',
      kicker: 'Step 4 of 5',
      title: 'Data, knowledge, and AI readiness',
      intro: 'Tell us what data and content already exist, what access rules matter, and how much human review is required.',
      fields: [
        { id: 'dataSources', label: 'What data sources are available for this project?', type: 'multi', required: true,
          options: ['CRM records', 'Support tickets', 'ERP data', 'Call transcripts', 'Emails', 'Documents',
            'PDFs', 'Knowledge base articles', 'Spreadsheets', 'Forms', 'Web data', 'Data warehouse', 'Other'] },
        { id: 'dataLocation', label: 'Where is that data stored today?', type: 'multi', required: true,
          options: ['SaaS apps', 'Cloud storage', 'Internal database', 'Data warehouse', 'Local/shared drives', 'Other'] },
        { id: 'updateCadence', label: 'How often is the underlying data updated?', type: 'select', required: true,
          options: ['Real-time', 'Hourly', 'Daily', 'Weekly', 'Monthly', 'Ad hoc', 'Not sure'] },
        { id: 'dataIssues', label: 'Are there known issues with missing, duplicate, stale, inconsistent, or poorly structured data?', type: 'textarea', required: true },
        { id: 'assistantSources', label: 'If you want an assistant or chatbot, what documents, pages, repositories, recordings, or experts should it rely on?', type: 'textarea', optional: true,
          conditional: ctx => (ctx.areas || []).some(a => a.includes('assistant') || a.includes('chatbot')) },
        { id: 'knowledgeOwner', label: 'Who owns that knowledge today, and how often is it reviewed or updated?', type: 'textarea', optional: true,
          conditional: ctx => (ctx.areas || []).some(a => a.includes('assistant') || a.includes('chatbot')) },
        { id: 'humanReview', label: 'Where must a human review, approve, or override AI output before action is taken?', type: 'textarea', required: true },
        { id: 'compliance', label: 'Are there any requirements we need to design around?', type: 'multi', required: true,
          options: ['PII', 'Customer confidentiality', 'HIPAA/PHI', 'PCI', 'SOC 2', 'GDPR/data residency',
            'Internal policy', 'Contractual restrictions', 'Other'] },
        { id: 'complianceDetails', label: 'Any compliance details we should know?', type: 'textarea', optional: true },
        { id: 'auditTrail', label: 'Will the solution need any of the following?', type: 'multi', optional: true,
          options: ['Citations', 'Source links', 'Approval logs', 'Record of decisions'] },
        { id: 'vendorPrefs', label: 'Are there any tools, vendors, hosting models, or model providers you prefer or cannot use?', type: 'textarea', optional: true }
      ]
    },
    {
      id: 'future',
      kicker: 'Step 5 of 5',
      title: 'Desired future state and next steps',
      intro: 'Help us understand what success looks like, when you want to move, and how we should shape the first phase.',
      fields: [
        { id: 'idealFuture', label: 'In the ideal future state, how should this workflow work?', type: 'textarea', required: true },
        { id: 'outputs', label: 'What should the solution produce?', type: 'multi', required: true,
          options: ['Alerts', 'Summaries', 'Extracted data', 'Updated records', 'Dashboards',
            'Recommendations', 'Chatbot answers', 'Drafts', 'Routing decisions', 'Forecasts', 'Other'] },
        { id: 'users', label: 'Who will use this solution?', type: 'multi', required: true,
          options: ['Internal team members', 'Leadership', 'Customers', 'Partners', 'Other'] },
        { id: 'surfaces', label: 'Where should people interact with it?', type: 'multi', required: true,
          options: ['Website', 'CRM', 'Slack', 'Teams', 'Email', 'Internal portal', 'Support tool', 'Mobile', 'Other'] },
        { id: 'metrics', label: 'Which metrics should improve if this project succeeds?', type: 'textarea', required: true },
        { id: 'baseline', label: 'If you know them, what are today\u2019s baseline numbers and your target numbers?', type: 'textarea', optional: true },
        { id: 'timeframe', label: 'What is your desired timeframe?', type: 'select', required: true,
          options: ['ASAP', 'This month', 'This quarter', 'Next quarter', 'Exploratory only'] },
        { id: 'budget', label: 'Do you have a budget range in mind?', type: 'select', optional: true,
          options: ['Not sure yet', 'Under $25k', '$25k–$75k', '$75k–$150k', '$150k–$500k', '$500k+'] },
        { id: 'internalSupport', label: 'What internal technical, operational, or subject-matter resources can support implementation?', type: 'textarea', optional: true },
        { id: 'concerns', label: 'What are your biggest concerns about moving forward?', type: 'textarea', optional: true },
        { id: 'upload', label: 'Upload any process docs, screenshots, reports, or data dictionaries', type: 'file', optional: true,
          help: 'PDF, DOCX, PNG, JPG, CSV, XLSX — up to 25 MB.' }
      ]
    }
  ],

  // Deep-dive blocks keyed to "areas" selections
  deepDives: [
    {
      id: 'sales',
      label: 'Sales deep-dive',
      match: areas => (areas || []).includes('Sales workflow automation'),
      fields: [
        { id: 'leadSources', label: 'What are your main lead sources today?', type: 'textarea', optional: true },
        { id: 'leadAssign', label: 'How are leads assigned, qualified, and handed off?', type: 'textarea', optional: true },
        { id: 'repetitiveSalesTasks', label: 'Which sales tasks are most repetitive or administrative?', type: 'textarea', optional: true },
        { id: 'repLosses', label: 'Where do reps lose time in CRM hygiene, note-taking, follow-up, forecasting, or reporting?', type: 'textarea', optional: true },
        { id: 'approvals', label: 'What approvals need to happen before customer-facing actions are taken?', type: 'textarea', optional: true },
        { id: 'salesKpis', label: 'Which sales KPIs are most important to improve first?', type: 'textarea', optional: true }
      ]
    },
    {
      id: 'analytics',
      label: 'Analytics & data deep-dive',
      match: areas => (areas || []).some(a => a === 'Analytics and reporting' || a === 'Data collection or pipeline automation'),
      fields: [
        { id: 'reportingSystems', label: 'What are your primary reporting systems and dashboards today?', type: 'textarea', optional: true },
        { id: 'inconsistentDefs', label: 'Which business definitions or metrics are inconsistent across teams?', type: 'textarea', optional: true },
        { id: 'dataGaps', label: 'What data gaps prevent useful analysis today?', type: 'textarea', optional: true },
        { id: 'dataLatency', label: 'How quickly do you need data to become available for reporting or decisions?', type: 'textarea', optional: true },
        { id: 'analysisType', label: 'Do you need descriptive reporting, predictive insights, anomaly alerts, or natural-language analysis?', type: 'textarea', optional: true }
      ]
    },
    {
      id: 'integration',
      label: 'Integration deep-dive',
      match: areas => (areas || []).some(a => a === 'Internal system integration' || a === 'External system integration'),
      fields: [
        { id: 'firstPhaseSystems', label: 'Which systems need to be connected in the first phase?', type: 'textarea', optional: true },
        { id: 'integrationDirection', label: 'Is the integration one-way, two-way, or event-driven?', type: 'text', optional: true },
        { id: 'trigger', label: 'What should trigger the workflow?', type: 'textarea', optional: true },
        { id: 'apisAvailable', label: 'Are APIs, webhooks, or middleware already available?', type: 'textarea', optional: true },
        { id: 'failHandling', label: 'What should happen if data fails to sync or required fields are missing?', type: 'textarea', optional: true },
        { id: 'vendorConstraints', label: 'Are there vendor, licensing, or rate-limit constraints?', type: 'textarea', optional: true }
      ]
    },
    {
      id: 'assistant',
      label: 'Assistant / chatbot deep-dive',
      match: areas => (areas || []).some(a => a === 'Internal knowledge assistant' || a === 'Customer-facing chatbot'),
      fields: [
        { id: 'audience', label: 'Is this for internal staff, external customers, or both?', type: 'text', optional: true },
        { id: 'trustedScope', label: 'What should the assistant be trusted to answer?', type: 'textarea', optional: true },
        { id: 'escalation', label: 'What should it never answer without escalation?', type: 'textarea', optional: true },
        { id: 'mustUseSources', label: 'Which knowledge sources must it use?', type: 'textarea', optional: true },
        { id: 'citations', label: 'Should answers include citations or source references?', type: 'text', optional: true },
        { id: 'permissions', label: 'How should permissions work across users, teams, or customer accounts?', type: 'textarea', optional: true },
        { id: 'escalationPath', label: 'What is the escalation path when the assistant is uncertain or a human is needed?', type: 'textarea', optional: true },
        { id: 'brandRequirements', label: 'Are there brand, tone, legal, or language requirements?', type: 'textarea', optional: true }
      ]
    }
  ]
};

// Which step each deep-dive attaches to (step index 0..4)
SCHEMA.deepDiveStep = 1; // shows after step 2 (Goals) fields — index 1 = goals step

window.SCHEMA = SCHEMA;
})();
