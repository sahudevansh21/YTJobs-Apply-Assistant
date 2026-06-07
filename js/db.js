// ═══════════════════════════════════════════════════════════
// DB.JS — localStorage schema + CRUD + seed data
// ═══════════════════════════════════════════════════════════

const DB_KEY = 'ytjobs_db';

const PIPELINE_STAGES = [
  'New', 'Extracted', 'Proposal Ready', 'Pending Approval',
  'Approved', 'Applied', 'Follow-up Due', 'Replied',
  'Interview', 'Test Task', 'Negotiating', 'Won', 'Lost', 'Archived'
];

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

function getDB() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY)) || defaultDB();
  } catch { return defaultDB(); }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function defaultDB() {
  return {
    listings: [],
    clients: [],
    editors: [],
    templates: defaultTemplates(),
    settings: defaultSettings(),
    analytics: { approvalRate:0, responseRate:0, winRate:0 }
  };
}

// ─── SEED DATA ───────────────────────────────────────────
function seedDB() {
  const db = getDB();
  if (db.listings.length > 0) return; // already seeded

  // Seed editors
  db.editors = [
    {
      id: uid(), name: 'Arjun Mehta', location: 'Mumbai, India',
      skillLevel: 'Intermediate', specialties: ['Long-form', 'Color Grading'],
      nicheStrengths: ['Tech', 'Education'], availability: 'Available',
      pricePerVideo: '₹3,500', turnaround: '48 hrs',
      qualityRating: 4.5, portfolio: 'https://arjun.portfolio.io',
      workload: 2, active: true
    },
    {
      id: uid(), name: 'Priya Sharma', location: 'Delhi, India',
      skillLevel: 'Senior', specialties: ['Short-form', 'Motion Graphics', 'Reels'],
      nicheStrengths: ['Lifestyle', 'Vlog', 'Brand'], availability: 'Available',
      pricePerVideo: '₹5,000', turnaround: '24 hrs',
      qualityRating: 4.9, portfolio: 'https://priya.edits.co',
      workload: 1, active: true
    },
    {
      id: uid(), name: 'Raj Kapoor', location: 'Bangalore, India',
      skillLevel: 'Junior', specialties: ['Short-form', 'CapCut'],
      nicheStrengths: ['Lifestyle', 'Vlog'], availability: 'Busy',
      pricePerVideo: '₹2,000', turnaround: '72 hrs',
      qualityRating: 3.8, portfolio: 'https://raj.clips.com',
      workload: 4, active: true
    }
  ];

  // Seed clients
  db.clients = [
    {
      id: uid(), clientName: 'Alex Turner', channelName: 'TechWithAlex',
      niche: 'Tech', serviceSold: 'Long-form editing + Thumbnails',
      value: '$800/month', contractType: 'Retainer',
      startDate: '2024-11-01', editorAssigned: 'Arjun Mehta',
      paymentStatus: 'Paid', onboardingStatus: 'Active', notes: ''
    },
    {
      id: uid(), clientName: 'Sarah Kim', channelName: 'LifeWithSarah',
      niche: 'Lifestyle', serviceSold: 'Short-form Reels Package',
      value: '$600/month', contractType: 'Retainer',
      startDate: '2025-01-15', editorAssigned: 'Priya Sharma',
      paymentStatus: 'Pending', onboardingStatus: 'Active', notes: ''
    }
  ];

  // Seed listings
  const now = Date.now();
  const day = 86400000;

  db.listings = [
    {
      id: uid(),
      sourcePlatform: 'YTJobs.co',
      listingUrl: 'https://ytjobs.co/listing/tech-editor-01',
      rawText: `Looking for an experienced YouTube video editor to join our tech channel (280K subs). We publish 2 long-form videos per week on software reviews and tutorials. Must be comfortable with Premiere Pro and After Effects. Budget: $400-600/video. We prefer someone who understands tech content and can match our fast-paced editing style. Reply with your portfolio. Email us at: techcreator@gmail.com`,
      jobTitle: 'Tech YouTube Editor – Software Reviews',
      budget: '$400–600/video',
      creatorName: 'TechCreator280K',
      channelInfo: '280K subscribers, tech niche',
      styleReference: 'Fast-paced, tech tutorial style',
      contentType: 'Long-form',
      editingRequirements: 'Premiere Pro, After Effects, fast-paced cuts',
      postingFrequency: '2x/week',
      creatorIntent: 'Scale production, find reliable editor',
      painPoints: 'Consistency, fast turnaround, tech-savvy editor',
      creatorLevel: 'Mid-tier (100K–500K)',
      opportunityScore: 87,
      contactEmail: 'techcreator@gmail.com',
      contactMethod: 'Email',
      applyInstruction: 'Send portfolio to listed email',
      complianceFlag: false,
      complianceNotes: 'Email explicitly listed in job post. Safe to draft email.',
      status: 'Approved',
      dateAdded: new Date(now - 2*day).toISOString(),
      proposals: null,
      approvedAction: 'email_draft',
      timeline: [
        { date: new Date(now - 2*day).toISOString(), event: 'Listing added to inbox' },
        { date: new Date(now - 2*day + 3600000).toISOString(), event: 'Data extracted by AI' },
        { date: new Date(now - day).toISOString(), event: 'Proposals generated – 3 variants' },
        { date: new Date(now - day + 7200000).toISOString(), event: 'Sent to Approval Queue' },
        { date: new Date(now - day + 10800000).toISOString(), event: '✅ Approved for email draft' }
      ],
      notes: 'Strong match. Reply to email with portfolio.'
    },
    {
      id: uid(),
      sourcePlatform: 'YTJobs.co',
      listingUrl: 'https://ytjobs.co/listing/lifestyle-shorts-02',
      rawText: `I run a lifestyle channel (85K subs) and I'm growing fast on YouTube Shorts. I post 5 Shorts per week and need an editor who understands retention hooks, pattern interrupts, and trending audio. Budget is around $100–150 per Short batch (5 videos). Apply through the YTJobs platform only — do not email.`,
      jobTitle: 'Shorts Editor – Lifestyle Channel',
      budget: '$100–150 per 5 Shorts',
      creatorName: 'LifestyleGrowth85K',
      channelInfo: '85K subscribers, lifestyle',
      styleReference: 'Retention hooks, trending audio, fast cuts',
      contentType: 'Short-form / Reels / Shorts',
      editingRequirements: 'CapCut or Premiere Pro, retention editing, pattern interrupts',
      postingFrequency: '5 Shorts/week',
      creatorIntent: 'Grow on Shorts, offload editing',
      painPoints: 'Needs someone who understands Shorts algorithm, retention hooks',
      creatorLevel: 'Rising (50K–200K)',
      opportunityScore: 72,
      contactEmail: '',
      contactMethod: 'Platform only',
      applyInstruction: 'Apply through YTJobs platform only — do not email',
      complianceFlag: true,
      complianceNotes: '⚠️ Listing explicitly says: apply through platform only. No email outreach.',
      status: 'Proposal Ready',
      dateAdded: new Date(now - day).toISOString(),
      proposals: null,
      approvedAction: null,
      timeline: [
        { date: new Date(now - day).toISOString(), event: 'Listing added to inbox' },
        { date: new Date(now - day + 1800000).toISOString(), event: 'Data extracted – compliance flag raised' },
        { date: new Date(now - day + 5400000).toISOString(), event: 'Proposals generated' }
      ],
      notes: ''
    },
    {
      id: uid(),
      sourcePlatform: 'YTJobs.co',
      listingUrl: 'https://ytjobs.co/listing/edu-channel-03',
      rawText: `EdTech creator with 1.2M subscribers seeking a full-time editor. We produce educational content (finance, investing, productivity) 3x per week. Must know Premiere Pro and DaVinci Resolve. Budget: negotiable for the right fit. Looking for someone long-term who can manage the full edit pipeline. Send a short video with your editing style + resume.`,
      jobTitle: 'Full-time YouTube Editor – EdTech (1.2M)',
      budget: 'Negotiable',
      creatorName: 'EduFinance1.2M',
      channelInfo: '1.2M subscribers, EdTech / Finance',
      styleReference: 'Educational, clean, data-driven visuals',
      contentType: 'Long-form',
      editingRequirements: 'Premiere Pro, DaVinci Resolve, motion graphics',
      postingFrequency: '3x/week',
      creatorIntent: 'Find long-term editor to manage full pipeline',
      painPoints: 'Overwhelmed managing editing in-house, needs reliability + long-term',
      creatorLevel: 'Major (1M+)',
      opportunityScore: 94,
      contactEmail: '',
      contactMethod: 'Platform (portfolio + video)',
      applyInstruction: 'Send editing style video + resume via platform',
      complianceFlag: false,
      complianceNotes: 'No email listed. Default to platform apply workflow.',
      status: 'Pending Approval',
      dateAdded: new Date(now - 3*day).toISOString(),
      proposals: null,
      approvedAction: null,
      timeline: [
        { date: new Date(now - 3*day).toISOString(), event: 'Listing added' },
        { date: new Date(now - 3*day + 2000000).toISOString(), event: 'Extracted — score 94' },
        { date: new Date(now - 3*day + 5000000).toISOString(), event: 'Proposals generated' },
        { date: new Date(now - 2*day).toISOString(), event: 'Sent to Approval Queue' }
      ],
      notes: 'HIGH PRIORITY. 1.2M edu channel. Long-term opportunity.'
    },
    {
      id: uid(),
      sourcePlatform: 'YTJobs.co',
      listingUrl: 'https://ytjobs.co/listing/brand-ads-04',
      rawText: `Brand content creator looking for an editor for ad creatives and YouTube brand videos. About 2–4 videos/month. Need someone who can do color grading, motion typography, and brand-consistent edits. Budget: $250–400/video. Please apply on the platform with a portfolio link.`,
      jobTitle: 'Brand Video Editor – Ad Creatives',
      budget: '$250–400/video',
      creatorName: 'BrandContentStudio',
      channelInfo: 'Brand agency / commercial content creator',
      styleReference: 'Clean, brand-consistent, motion typography',
      contentType: 'Brand / Ads',
      editingRequirements: 'Color grading, motion typography, brand consistency',
      postingFrequency: '2–4 videos/month',
      creatorIntent: 'Consistent brand video output, outsource editing',
      painPoints: 'Needs brand-consistent quality, reliable delivery',
      creatorLevel: 'Brand / Agency',
      opportunityScore: 78,
      contactEmail: '',
      contactMethod: 'Platform',
      applyInstruction: 'Apply on platform with portfolio link',
      complianceFlag: false,
      complianceNotes: 'Platform apply only. No email listed.',
      status: 'Applied',
      dateAdded: new Date(now - 5*day).toISOString(),
      proposals: null,
      approvedAction: 'platform',
      timeline: [
        { date: new Date(now - 5*day).toISOString(), event: 'Listing added' },
        { date: new Date(now - 5*day + 2000000).toISOString(), event: 'Extracted' },
        { date: new Date(now - 4*day).toISOString(), event: 'Proposals generated' },
        { date: new Date(now - 4*day + 5000000).toISOString(), event: '✅ Approved for platform' },
        { date: new Date(now - 3*day).toISOString(), event: '📤 Applied via platform (manual)' }
      ],
      notes: 'Applied. No reply yet.'
    },
    {
      id: uid(),
      sourcePlatform: 'YTJobs.co',
      listingUrl: 'https://ytjobs.co/listing/vlog-05',
      rawText: `Travel vlogger, 320K subs. Need a vlog-style editor who can do cinematic cuts, color grading, and storytelling-based editing. 1 video per week, ~15–20 min long. Budget: $300–500/video. Looking for someone with a passion for travel and storytelling. Apply here on the platform or send me a DM. Contact: vlognomad@protonmail.com`,
      jobTitle: 'Travel Vlog Editor – Cinematic Style',
      budget: '$300–500/video',
      creatorName: 'VlogNomad320K',
      channelInfo: '320K subscribers, travel vlog',
      styleReference: 'Cinematic, storytelling-driven, travel aesthetic',
      contentType: 'Long-form / Vlog',
      editingRequirements: 'Color grading, cinematic cuts, DaVinci Resolve or Premiere Pro',
      postingFrequency: '1x/week',
      creatorIntent: 'Find storytelling-focused editor for personal vlog brand',
      painPoints: 'Editing takes too long, needs someone who gets travel storytelling',
      creatorLevel: 'Mid-tier (100K–500K)',
      opportunityScore: 83,
      contactEmail: 'vlognomad@protonmail.com',
      contactMethod: 'Email or Platform',
      applyInstruction: 'Apply on platform or email listed contact',
      complianceFlag: false,
      complianceNotes: 'Email explicitly listed. Email draft or platform both valid.',
      status: 'New',
      dateAdded: new Date(now - 4*hour).toISOString(),
      proposals: null,
      approvedAction: null,
      timeline: [
        { date: new Date(now - 4*hour).toISOString(), event: 'Listing added to inbox' }
      ],
      notes: ''
    }
  ];

  saveDB(db);
}

const hour = 3600000;

function defaultSettings() {
  return {
    userName: 'Devansh',
    portfolioUrl: '[YOUR_PORTFOLIO_LINK]',
    location: 'India',
    skills: 'YouTube long-form editing, short-form / Reels / Shorts, retention-focused storytelling, thumbnail concepts, color grading, motion graphics, AI-assisted workflows',
    tools: 'Premiere Pro, After Effects, DaVinci Resolve, CapCut',
    niches: 'Tech, Lifestyle, Education, Vlog, Brand / Ads',
    availability: 'Immediate',
    ratePreference: 'Negotiable based on scope',
    aiTone: 'human, concise, confident, natural'
  };
}

function defaultTemplates() {
  return [
    {
      id: 'tpl_platform',
      name: 'Platform Application',
      type: 'platform_application',
      content: `Hey [Creator Name],

I came across your listing on YTJobs and I'm genuinely interested. I'm Devansh, a YouTube editor based in India specializing in [content type] content.

[PROPOSAL_TEXT]

Portfolio: [PORTFOLIO_URL]
Availability: Immediate
Open to a quick call to align on style and workflow.

– Devansh`
    },
    {
      id: 'tpl_email',
      name: 'Email Application',
      type: 'email_application',
      content: `Subject: Editor for [Channel Name] – [Job Title]

Hi [Creator Name],

[PROPOSAL_TEXT]

You can check my work at: [PORTFOLIO_URL]
Happy to share specific samples relevant to your niche.

Best,
Devansh`
    },
    {
      id: 'tpl_followup1',
      name: 'Follow-up 1 (3 days)',
      type: 'followup',
      content: `Hey [Creator Name], just wanted to follow up on my application for the editor role. Still very interested — happy to send across specific samples if that helps. No pressure either way. – Devansh`
    },
    {
      id: 'tpl_followup2',
      name: 'Follow-up 2 (7 days)',
      type: 'followup',
      content: `Hey [Creator Name] — dropping one last note. I know you're busy. If the position's filled, totally understand. If not, I'd love to show you what I can do. Cheers, Devansh`
    },
    {
      id: 'tpl_test_task',
      name: 'Test Task Reply',
      type: 'test_task',
      content: `Hey [Creator Name], excited to take on the test task! I'll aim to deliver within [X hours/days]. A quick question before I start: [QUESTION]. I'll make sure the edit reflects your style closely. – Devansh`
    },
    {
      id: 'tpl_onboarding',
      name: 'Onboarding Reply',
      type: 'onboarding',
      content: `Awesome, excited to work together [Creator Name]! A few things to get started smoothly:

1. Can you share your brand kit / style guide?
2. What platform do you use to share footage? (WeTransfer, Google Drive, Frame.io?)
3. What's the preferred feedback loop?

I'll be ready to start from [date]. Let's build something great together. – Devansh`
    }
  ];
}

// ─── CRUD OPERATIONS ─────────────────────────────────────

// LISTINGS
function getListing(id) {
  return getDB().listings.find(l => l.id === id);
}

function getAllListings(filter = {}) {
  let listings = getDB().listings;
  if (filter.status) listings = listings.filter(l => l.status === filter.status);
  if (filter.search) {
    const q = filter.search.toLowerCase();
    listings = listings.filter(l =>
      (l.jobTitle||'').toLowerCase().includes(q) ||
      (l.creatorName||'').toLowerCase().includes(q) ||
      (l.contentType||'').toLowerCase().includes(q)
    );
  }
  return listings.sort((a,b) => new Date(b.dateAdded) - new Date(a.dateAdded));
}

function saveListing(listing) {
  const db = getDB();
  const idx = db.listings.findIndex(l => l.id === listing.id);
  if (idx >= 0) db.listings[idx] = listing;
  else { listing.id = listing.id || uid(); db.listings.unshift(listing); }
  saveDB(db);
  return listing;
}

function deleteListing(id) {
  const db = getDB();
  db.listings = db.listings.filter(l => l.id !== id);
  saveDB(db);
}

// CLIENTS
function getAllClients() { return getDB().clients; }
function saveClient(client) {
  const db = getDB();
  const idx = db.clients.findIndex(c => c.id === client.id);
  if (idx >= 0) db.clients[idx] = client;
  else { client.id = uid(); db.clients.unshift(client); }
  saveDB(db); return client;
}
function deleteClient(id) {
  const db = getDB();
  db.clients = db.clients.filter(c => c.id !== id);
  saveDB(db);
}

// EDITORS
function getAllEditors() { return getDB().editors; }
function saveEditor(editor) {
  const db = getDB();
  const idx = db.editors.findIndex(e => e.id === editor.id);
  if (idx >= 0) db.editors[idx] = editor;
  else { editor.id = uid(); db.editors.unshift(editor); }
  saveDB(db); return editor;
}
function deleteEditor(id) {
  const db = getDB();
  db.editors = db.editors.filter(e => e.id !== id);
  saveDB(db);
}

// TEMPLATES
function getAllTemplates() { return getDB().templates; }
function saveTemplate(tpl) {
  const db = getDB();
  const idx = db.templates.findIndex(t => t.id === tpl.id);
  if (idx >= 0) db.templates[idx] = tpl;
  else { tpl.id = uid(); db.templates.push(tpl); }
  saveDB(db); return tpl;
}

// SETTINGS
function getSettings() { return getDB().settings; }
function saveSettings(settings) {
  const db = getDB();
  db.settings = { ...db.settings, ...settings };
  saveDB(db);
}

// ANALYTICS
function getAnalytics() {
  const listings = getDB().listings;
  const total = listings.length;
  const extracted = listings.filter(l => l.status !== 'New').length;
  const proposalReady = listings.filter(l => ['Proposal Ready','Pending Approval','Approved','Applied','Follow-up Due','Replied','Interview','Test Task','Negotiating','Won','Lost'].includes(l.status)).length;
  const pendingApproval = listings.filter(l => l.status === 'Pending Approval').length;
  const approved = listings.filter(l => ['Approved','Applied','Follow-up Due','Replied','Interview','Test Task','Negotiating','Won'].includes(l.status)).length;
  const applied = listings.filter(l => ['Applied','Follow-up Due','Replied','Interview','Test Task','Negotiating','Won'].includes(l.status)).length;
  const replied = listings.filter(l => ['Replied','Interview','Test Task','Negotiating','Won'].includes(l.status)).length;
  const interviews = listings.filter(l => ['Interview','Test Task','Negotiating','Won'].includes(l.status)).length;
  const won = listings.filter(l => l.status === 'Won').length;
  const followupDue = listings.filter(l => l.status === 'Follow-up Due').length;
  const editors = getAllEditors().filter(e => e.active && e.availability === 'Available').length;

  return {
    total, extracted, proposalReady, pendingApproval,
    approved, applied, replied, interviews, won, followupDue,
    activeEditors: editors,
    approvalRate: applied > 0 ? Math.round((approved/Math.max(total,1))*100) : 0,
    responseRate: applied > 0 ? Math.round((replied/Math.max(applied,1))*100) : 0,
    interviewRate: replied > 0 ? Math.round((interviews/Math.max(replied,1))*100) : 0,
    winRate: interviews > 0 ? Math.round((won/Math.max(interviews,1))*100) : 0
  };
}

export {
  uid, getDB, saveDB,
  PIPELINE_STAGES,
  seedDB,
  getListing, getAllListings, saveListing, deleteListing,
  getAllClients, saveClient, deleteClient,
  getAllEditors, saveEditor, deleteEditor,
  getAllTemplates, saveTemplate,
  getSettings, saveSettings,
  getAnalytics
};
