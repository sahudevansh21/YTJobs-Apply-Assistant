// ═══════════════════════════════════════════════════════════
// EXTRACTOR.JS — Listing parser + field extraction + scoring
// ═══════════════════════════════════════════════════════════

// Extract structured data from raw listing text
function extractListingData(rawText) {
  const text = rawText || '';
  const lower = text.toLowerCase();

  return {
    jobTitle:        extractJobTitle(text),
    budget:          extractBudget(text),
    contentType:     extractContentType(lower),
    postingFrequency:extractFrequency(text),
    contactEmail:    extractEmail(text),
    contactMethod:   detectContactMethod(lower),
    applyInstruction:extractApplyInstruction(text, lower),
    editingRequirements: extractEditingReqs(lower),
    creatorLevel:    estimateCreatorLevel(text, lower),
    painPoints:      extractPainPoints(lower),
    creatorIntent:   extractCreatorIntent(lower),
    styleReference:  extractStyleRef(lower),
    channelInfo:     extractChannelInfo(text),
    opportunityScore:calculateScore(text, lower),
    complianceFlag:  detectComplianceFlag(lower),
    complianceNotes: buildComplianceNotes(text, lower)
  };
}

function extractJobTitle(text) {
  // Try first line
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length > 0 && lines[0].length < 100) return lines[0].trim();
  // Fallback: look for "looking for" pattern
  const m = text.match(/looking for (?:an? )?(.{5,60}?)[\.\,\n]/i);
  if (m) return m[1].trim();
  return 'YouTube Video Editor';
}

function extractBudget(text) {
  const patterns = [
    /budget[:\s]+([^\n\.]+)/i,
    /\$[\d,]+(?:\s*[-–]\s*\$[\d,]+)?(?:\s*\/\s*\w+)?/,
    /£[\d,]+(?:\s*[-–]\s*£[\d,]+)?(?:\s*\/\s*\w+)?/,
    /[\d,]+(?:\s*[-–]\s*[\d,]+)?\s*(?:usd|eur|gbp|inr|per\s+video|\/video|\/month)/i,
    /pay(?:ing|ment)?[:\s]+([^\n\.]{3,40})/i,
    /rate[:\s]+([^\n\.]{3,40})/i
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return (m[1] || m[0]).trim();
  }
  return 'Not mentioned';
}

function extractContentType(lower) {
  if (lower.includes('short') && (lower.includes('reel') || lower.includes('tiktok'))) return 'Short-form / Reels / Shorts';
  if (lower.includes('shorts') || lower.includes('reels')) return 'Short-form / Reels / Shorts';
  if (lower.includes('long-form') || lower.includes('long form')) return 'Long-form';
  if (lower.includes('vlog')) return 'Long-form / Vlog';
  if (lower.includes('brand') || lower.includes('ad creative') || lower.includes('commercial')) return 'Brand / Ads';
  if (lower.includes('podcast')) return 'Podcast';
  if (lower.includes('tutorial') || lower.includes('educational') || lower.includes('edtech')) return 'Long-form / Educational';
  return 'Long-form';
}

function extractFrequency(text) {
  const m = text.match(/(\d+(?:\s*[-–]\s*\d+)?\s*(?:video|episode|short|reel)s?\s*(?:per|a|\/)\s*(?:week|month|day))/i);
  if (m) return m[1].trim();
  if (/weekly/i.test(text)) return '1x/week';
  if (/daily/i.test(text)) return 'Daily';
  if (/bi-?weekly/i.test(text)) return '2x/week';
  return 'Not specified';
}

function extractEmail(text) {
  const m = text.match(/\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b/);
  return m ? m[0] : '';
}

function detectContactMethod(lower) {
  const platformOnly = lower.includes('platform only') || lower.includes('do not email') ||
    (lower.includes('apply') && lower.includes('platform') && !lower.includes('@'));
  if (platformOnly) return 'Platform only';
  if (lower.includes('@') || lower.includes('email')) return 'Email or Platform';
  if (lower.includes('dm') || lower.includes('direct message')) return 'DM';
  return 'Platform';
}

function extractApplyInstruction(text, lower) {
  const patterns = [
    /apply(?:ing)? (?:by|via|through|on|using)[^\.\n]{0,80}/i,
    /send (?:your|a|an)[^\.\n]{0,80}/i,
    /(?:reach|contact) (?:us|me)[^\.\n]{0,60}/i,
    /do not[^\.\n]{0,60}/i,
    /please[^\.\n]{0,80}/i
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[0].trim();
  }
  return 'Apply via YTJobs platform';
}

function extractEditingReqs(lower) {
  const tools = [];
  if (lower.includes('premiere pro') || lower.includes('premiere')) tools.push('Premiere Pro');
  if (lower.includes('after effects')) tools.push('After Effects');
  if (lower.includes('davinci') || lower.includes('resolve')) tools.push('DaVinci Resolve');
  if (lower.includes('capcut')) tools.push('CapCut');
  if (lower.includes('color grad')) tools.push('Color Grading');
  if (lower.includes('motion graphic')) tools.push('Motion Graphics');
  if (lower.includes('subtitle') || lower.includes('caption')) tools.push('Subtitles/Captions');
  if (lower.includes('thumbnail')) tools.push('Thumbnail Design');
  if (lower.includes('sound design') || lower.includes('audio mix')) tools.push('Sound Design');
  if (lower.includes('transition')) tools.push('Custom Transitions');
  return tools.length > 0 ? tools.join(', ') : 'Standard video editing';
}

function estimateCreatorLevel(text, lower) {
  const subMatches = text.match(/([\d.,]+[KMk])\s*(?:subs|subscribers|followers)/i);
  if (subMatches) {
    const raw = subMatches[1].toUpperCase();
    const n = raw.includes('M') ? parseFloat(raw)*1000000 : parseFloat(raw)*1000;
    if (n >= 1000000) return 'Major (1M+)';
    if (n >= 500000) return 'Large (500K–1M)';
    if (n >= 100000) return 'Mid-tier (100K–500K)';
    if (n >= 50000) return 'Rising (50K–200K)';
    return 'Small (<50K)';
  }
  if (lower.includes('brand') || lower.includes('agency')) return 'Brand / Agency';
  return 'Unknown';
}

function extractPainPoints(lower) {
  const pains = [];
  if (lower.includes('fast turnaround') || lower.includes('quick turn')) pains.push('Fast turnaround needed');
  if (lower.includes('consistent') || lower.includes('reliability')) pains.push('Needs consistency');
  if (lower.includes('long-term') || lower.includes('full-time')) pains.push('Looking for long-term editor');
  if (lower.includes('scale') || lower.includes('grow')) pains.push('Scaling content output');
  if (lower.includes('overhelmed') || lower.includes('manage')) pains.push('Managing editing in-house');
  if (lower.includes('retention') || lower.includes('hook')) pains.push('Focus on viewer retention / hooks');
  if (lower.includes('brand') || lower.includes('consistent style')) pains.push('Brand consistency');
  if (lower.includes('storytelling')) pains.push('Story-driven editing needed');
  return pains.length > 0 ? pains.join(', ') : 'General editing support';
}

function extractCreatorIntent(lower) {
  if (lower.includes('scale')) return 'Scale content production';
  if (lower.includes('long-term') || lower.includes('full-time')) return 'Find a long-term editor / team member';
  if (lower.includes('offload') || lower.includes('outsource')) return 'Outsource editing to focus on creation';
  if (lower.includes('grow') && lower.includes('short')) return 'Grow on Shorts / short-form platform';
  if (lower.includes('brand') || lower.includes('agency')) return 'Consistent brand content output';
  return 'Offload video editing';
}

function extractStyleRef(lower) {
  const refs = [];
  if (lower.includes('cinematic')) refs.push('Cinematic');
  if (lower.includes('fast-paced') || lower.includes('fast paced')) refs.push('Fast-paced');
  if (lower.includes('clean')) refs.push('Clean / Minimal');
  if (lower.includes('motion') && lower.includes('graphic')) refs.push('Motion graphics');
  if (lower.includes('storytelling')) refs.push('Storytelling-driven');
  if (lower.includes('retention hook') || lower.includes('pattern interrupt')) refs.push('Retention hooks / pattern interrupts');
  if (lower.includes('brand') || lower.includes('corporate')) refs.push('Brand-consistent');
  if (lower.includes('travel')) refs.push('Travel aesthetic');
  return refs.length > 0 ? refs.join(', ') : 'Not specified';
}

function extractChannelInfo(text) {
  const m = text.match(/([\d.,]+[KMk])\s*(?:subs|subscribers|followers)/i);
  if (m) return m[0].trim() + (text.match(/(tech|lifestyle|education|vlog|brand|travel|finance|gaming|fitness|beauty)/i) ? ', ' + text.match(/(tech|lifestyle|education|vlog|brand|travel|finance|gaming|fitness|beauty)/i)[1] + ' niche' : '');
  return 'Not provided';
}

function calculateScore(text, lower) {
  let score = 40;

  // Budget quality
  const budget = extractBudget(text);
  if (budget !== 'Not mentioned') {
    const nums = budget.match(/\d+/g);
    if (nums) {
      const max = Math.max(...nums.map(Number));
      if (max >= 500) score += 25;
      else if (max >= 300) score += 18;
      else if (max >= 100) score += 10;
      else score += 5;
    }
  }

  // Creator size
  const level = estimateCreatorLevel(text, lower);
  if (level.includes('1M')) score += 20;
  else if (level.includes('500K')) score += 15;
  else if (level.includes('100K')) score += 10;
  else if (level.includes('Rising')) score += 6;

  // Long-term signal
  if (lower.includes('long-term') || lower.includes('full-time')) score += 8;

  // Compliance (penalize ambiguous)
  if (lower.includes('do not email') || lower.includes('platform only')) score -= 3;

  // Niche match (Devansh's strengths)
  if (/tech|education|edtech|lifestyle|vlog|travel|brand/.test(lower)) score += 5;

  return Math.min(99, Math.max(10, score));
}

function detectComplianceFlag(lower) {
  return lower.includes('do not email') ||
         lower.includes('platform only') ||
         lower.includes('do not contact') ||
         (lower.includes('apply') && lower.includes('only') && !lower.match(/\b[a-z.]+@[a-z.]+/));
}

function buildComplianceNotes(text, lower) {
  const email = extractEmail(text);
  const flag = detectComplianceFlag(lower);
  if (flag) return '⚠️ Listing has restrictive application instructions. Follow platform workflow only. Do not email.';
  if (email) return `✅ Email explicitly listed (${email}). Safe to prepare email draft.`;
  return 'ℹ️ No email found. Default to platform apply workflow.';
}

export { extractListingData };
