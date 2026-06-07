// ═══════════════════════════════════════════════════════════
// PROPOSALS.JS — Proposal generator (3 variants + follow-ups)
// ═══════════════════════════════════════════════════════════

import { getSettings } from './db.js';

function generateProposals(listing) {
  const settings = getSettings();
  const portfolio = settings.portfolioUrl || '[YOUR_PORTFOLIO_LINK]';

  const {
    jobTitle = 'YouTube Editor',
    contentType = 'video',
    budget = '',
    creatorName = 'the channel',
    channelInfo = '',
    painPoints = '',
    creatorIntent = '',
    creatorLevel = '',
    editingRequirements = '',
    niche = detectNiche(listing)
  } = listing;

  const ctx = {
    jobTitle,
    contentType: simplifyContentType(contentType),
    budget,
    creatorName: cleanCreatorName(creatorName),
    channelInfo,
    painPoints,
    creatorIntent,
    creatorLevel,
    editingRequirements,
    niche,
    portfolio,
    pain: extractTopPain(painPoints, creatorIntent)
  };

  return {
    main:      generateMain(ctx),
    variantA:  generateVariantA(ctx),
    variantB:  generateVariantB(ctx),
    variantC:  generateVariantC(ctx),
    followUp1: generateFollowUp1(ctx),
    followUp2: generateFollowUp2(ctx)
  };
}

// ─── MAIN PROPOSAL (<120 words) ──────────────────────────
function generateMain(ctx) {
  const { contentType, niche, pain, portfolio } = ctx;
  const openers = [
    `Came across your listing — the focus on ${pain || contentType + ' editing'} stood out.`,
    `Been following ${niche} content for a while — your listing caught my attention immediately.`,
    `Your ${contentType} listing is exactly what I work in.`
  ];
  const opener = openers[Math.floor(Math.random() * openers.length)];

  const bodyOptions = [
    `I'm Devansh, a video editor based in India, focused on ${niche} YouTube content. I specialize in ${contentType} — retention-focused storytelling, clean cuts, and making videos feel ${niche === 'Educational' ? 'digestible and engaging' : 'alive from the first second'}.`,
    `I'm Devansh — an editor focused on ${niche} channels. My work centers around ${contentType} content that hooks viewers early and builds watch time.`,
    `I work specifically in ${niche} YouTube content. ${contentType} editing that gets people to finish the video — that's the goal on every single project.`
  ];
  const body = bodyOptions[Math.floor(Math.random() * bodyOptions.length)];

  return `${opener}\n\n${body}\n\nPortfolio: ${portfolio}\nAvailable immediately. Let me know if you want specific samples relevant to your style.`;
}

// ─── VARIANT A: Creator-to-Creator ───────────────────────
function generateVariantA(ctx) {
  const { niche, contentType, pain, portfolio } = ctx;
  return `Hey — I'm Devansh, ${niche} editor based in India.

I've spent a lot of time in ${niche} content and I understand the specific struggle: ${pain || 'finding an editor who actually gets the niche and doesn\'t waste revision rounds'}. That's the thing I try to solve for every creator I work with.

My stack: Premiere, After Effects, DaVinci. I do ${contentType} edits with a focus on story structure and viewer retention.

You can check what I do here: ${portfolio}

Happy to match your style on a test edit first — no commitment needed.`;
}

// ─── VARIANT B: Direct & Confident ──────────────────────
function generateVariantB(ctx) {
  const { niche, contentType, portfolio } = ctx;
  return `I edit ${niche} ${contentType} content on YouTube. That's all I focus on.

I'm Devansh, based in India. My process: I read the brief once, study the channel's existing style, and deliver an edit that actually fits — not a generic export.

Tools: Premiere Pro, After Effects, DaVinci Resolve.

Portfolio: ${portfolio}

Immediate availability. If you want to test before committing, I'm down.`;
}

// ─── VARIANT C: Problem-Focused ─────────────────────────
function generateVariantC(ctx) {
  const { niche, contentType, pain, portfolio } = ctx;
  const problems = {
    'Fast turnaround needed': 'Turnaround time is a real problem in this niche.',
    'Needs consistency': 'Inconsistency in editing is what kills channel momentum.',
    'Looking for long-term editor': 'Finding a good long-term editor is hard — there\'s a real trust gap.',
    'Scaling content output': 'Scaling content output without quality dropping is the real challenge.',
    'Focus on viewer retention / hooks': 'Most editors focus on the cut — few think about why viewers leave at the 30-second mark.',
    'Story-driven editing needed': 'The story structure in ${niche} videos is often the part that gets ignored.',
    'General editing support': 'The right editor doesn\'t just "do edits" — they protect your watch time.'
  };

  const firstPain = pain ? pain.split(',')[0].trim() : 'General editing support';
  const problemLine = problems[firstPain] || `Finding a reliable ${niche} editor is harder than it should be.`;

  return `${problemLine}

I'm Devansh — I work specifically in ${niche} ${contentType} content. My edits start from the viewer's experience: what makes them stay, what makes them leave, and how to use the edit to fix that.

I've worked with channels across ${niche}, lifestyle, and education niches. The pattern is always the same — retention goes up when the editing actually serves the story.

Portfolio: ${portfolio}`;
}

// ─── FOLLOW-UPS ──────────────────────────────────────────
function generateFollowUp1(ctx) {
  return `Hey — just wanted to follow up on my application for the editor role. Still very interested. Happy to send across specific samples if that helps move things forward. No pressure. – Devansh`;
}

function generateFollowUp2(ctx) {
  return `Hey — dropping one last message. If the position's already filled, totally get it. If not, I'd love a shot — even just a test edit. Cheers, Devansh`;
}

// ─── HELPERS ─────────────────────────────────────────────
function cleanCreatorName(name) {
  return name.replace(/\d{1,4}[KMk]?$/, '').trim() || 'the channel';
}

function simplifyContentType(ct) {
  if (!ct) return 'video';
  if (ct.includes('Short')) return 'Shorts / Reels';
  if (ct.includes('Vlog')) return 'vlog';
  if (ct.includes('Brand')) return 'brand / ad';
  if (ct.includes('Educational')) return 'educational';
  return 'long-form';
}

function detectNiche(listing) {
  const text = ((listing.rawText || '') + ' ' + (listing.jobTitle || '') + ' ' + (listing.channelInfo || '')).toLowerCase();
  if (text.includes('tech')) return 'Tech';
  if (text.includes('finance') || text.includes('invest') || text.includes('money')) return 'Finance';
  if (text.includes('education') || text.includes('edtech') || text.includes('tutorial')) return 'Educational';
  if (text.includes('travel') || text.includes('vlog')) return 'Vlog/Travel';
  if (text.includes('lifestyle')) return 'Lifestyle';
  if (text.includes('brand') || text.includes('ad')) return 'Brand';
  if (text.includes('fitness') || text.includes('health')) return 'Health/Fitness';
  if (text.includes('gaming')) return 'Gaming';
  if (text.includes('beauty') || text.includes('fashion')) return 'Beauty/Fashion';
  return 'General';
}

function extractTopPain(painPoints, intent) {
  if (!painPoints && !intent) return null;
  const all = ((painPoints || '') + ' ' + (intent || '')).toLowerCase();
  if (all.includes('retention') || all.includes('hook')) return 'retention-focused editing';
  if (all.includes('long-term')) return 'finding a long-term editor who actually gets the niche';
  if (all.includes('fast turnaround')) return 'fast turnaround';
  if (all.includes('consistent')) return 'consistency and reliability';
  if (all.includes('scale')) return 'scaling content without quality dropping';
  if (all.includes('storytelling')) return 'storytelling-driven editing';
  return null;
}

function countWords(text) {
  return (text || '').trim().split(/\s+/).filter(Boolean).length;
}

export { generateProposals, countWords };
