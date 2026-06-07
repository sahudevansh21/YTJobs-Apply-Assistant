// pages/extractor.js
import { getAllListings, getListing, saveListing, uid } from '../js/db.js';
import { extractListingData } from '../js/extractor.js';
import { navigate } from '../js/router.js';

export function renderExtractor(container, param) {
  // Check if called with ?id=
  const urlId = new URLSearchParams(window.location.hash.split('?')[1]||'').get('id') || param;
  const existing = urlId ? getListing(urlId) : null;

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title">
          <h2>Listing Extractor</h2>
          <p>Paste a YTJobs listing — AI extracts all structured fields automatically</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px" id="extractor-grid">
        <!-- Input -->
        <div>
          <div class="card">
            <div class="card-header"><div class="card-title">📋 Raw Listing Input</div></div>
            <div class="form-group">
              <label class="form-label">Paste Job Listing Text</label>
              <textarea id="ext-raw" class="form-textarea" style="min-height:280px" placeholder="Paste the full listing here — job title, description, budget, apply instructions, contact email…">${esc(existing?.rawText||'')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Source Platform (optional)</label>
              <input id="ext-platform" class="form-input" value="YTJobs.co" placeholder="YTJobs.co">
            </div>
            <div class="form-group">
              <label class="form-label">Listing URL (optional)</label>
              <input id="ext-url" class="form-input" type="url" placeholder="https://ytjobs.co/listing/..." value="${esc(existing?.listingUrl||'')}">
            </div>
            <div class="flex gap-8">
              <button class="btn btn-primary" id="extract-btn" onclick="runExtraction()">🔍 Extract Now</button>
              <button class="btn btn-ghost" onclick="clearExtractor()">Clear</button>
            </div>
          </div>
        </div>

        <!-- Output -->
        <div id="ext-output">
          <div class="card" style="height:100%;display:flex;align-items:center;justify-content:center;min-height:300px">
            <div class="empty-state">
              <span class="empty-icon">🔍</span>
              <h3>No extraction yet</h3>
              <p>Paste listing text on the left and click Extract Now</p>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  if (existing) setTimeout(runExtraction, 100);

  if (window.innerWidth < 900) {
    document.getElementById('extractor-grid').style.gridTemplateColumns = '1fr';
  }

  window.runExtraction = () => {
    const raw = document.getElementById('ext-raw').value.trim();
    if (!raw) return showToast('Paste listing text first', 'warning');
    const btn = document.getElementById('extract-btn');
    btn.innerHTML = '<span class="spinner"></span> Extracting…';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = '🔍 Extract Now'; btn.disabled = false;
      const data = extractListingData(raw);
      renderExtracted(data, raw);
    }, 700);
  };

  window.clearExtractor = () => {
    document.getElementById('ext-raw').value = '';
    document.getElementById('ext-output').innerHTML = `<div class="card" style="height:100%;display:flex;align-items:center;justify-content:center;min-height:300px"><div class="empty-state"><span class="empty-icon">🔍</span><h3>No extraction yet</h3><p>Paste listing text and click Extract Now</p></div></div>`;
  };

  function renderExtracted(d, raw) {
    const emailOk = !!d.contactEmail;
    const safe = d.complianceFlag;

    document.getElementById('ext-output').innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="compliance-card ${safe?'warning':emailOk?'safe':''}">
          <div class="compliance-header">🛡️ Compliance Status</div>
          <div class="compliance-rows">
            <div class="compliance-row"><span class="compliance-row-label">Email found</span><span class="${emailOk?'c-yes':'c-no'}">${emailOk?'✅ '+esc(d.contactEmail):'❌ None'}</span></div>
            <div class="compliance-row"><span class="compliance-row-label">Safe for email draft</span><span class="${(!safe&&emailOk)?'c-yes':'c-no'}">${(!safe&&emailOk)?'✅ Yes':'❌ No'}</span></div>
            <div class="compliance-row"><span class="compliance-row-label">Compliance flag</span><span class="${safe?'c-warn':'c-yes'}">${safe?'⚠️ Yes':'✅ Clear'}</span></div>
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:8px">${esc(d.complianceNotes)}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">📊 Extracted Fields</div>
            <span class="opp-score ${d.opportunityScore>=80?'high':d.opportunityScore>=60?'medium':'low'}">⚡ Score: ${d.opportunityScore}/100</span>
          </div>
          <div class="field-group">
            ${rf('Job Title', d.jobTitle)}
            ${rf('Budget', d.budget)}
            ${rf('Content Type', d.contentType)}
            ${rf('Creator Level', d.creatorLevel)}
            ${rf('Posting Frequency', d.postingFrequency)}
            ${rf('Editing Requirements', d.editingRequirements)}
            ${rf('Style Reference', d.styleReference)}
            ${rf('Channel Info', d.channelInfo)}
            ${rf('Creator Intent', d.creatorIntent)}
            ${rf('Pain Points', d.painPoints)}
            ${rf('Contact Email', d.contactEmail||'—')}
            ${rf('Apply Instruction', d.applyInstruction)}
          </div>
        </div>

        <div class="flex gap-8 flex-wrap">
          <button class="btn btn-primary" onclick="saveExtracted()">💾 Save as New Listing</button>
          <button class="btn btn-secondary" onclick="Router.navigate('proposals?extracted=1')">✍️ Generate Proposals</button>
        </div>
      </div>`;

    window._lastExtracted = { ...d, rawText: raw, platform: document.getElementById('ext-platform').value, url: document.getElementById('ext-url').value };
  }

  window.saveExtracted = () => {
    const d = window._lastExtracted;
    if (!d) return;
    const listing = {
      id: urlId || uid(),
      rawText: d.rawText,
      sourcePlatform: d.platform || 'YTJobs.co',
      listingUrl: d.url || '',
      jobTitle: d.jobTitle, budget: d.budget,
      contentType: d.contentType, creatorLevel: d.creatorLevel,
      postingFrequency: d.postingFrequency, editingRequirements: d.editingRequirements,
      styleReference: d.styleReference, channelInfo: d.channelInfo,
      creatorIntent: d.creatorIntent, painPoints: d.painPoints,
      contactEmail: d.contactEmail, contactMethod: d.contactMethod,
      applyInstruction: d.applyInstruction, complianceFlag: d.complianceFlag,
      complianceNotes: d.complianceNotes, opportunityScore: d.opportunityScore,
      status: 'Extracted',
      dateAdded: existing?.dateAdded || new Date().toISOString(),
      timeline: [
        ...(existing?.timeline||[{ date: new Date().toISOString(), event: 'Listing added' }]),
        { date: new Date().toISOString(), event: 'Data extracted by AI Extractor' }
      ],
      notes: existing?.notes || '', proposals: null, approvedAction: null
    };
    saveListing(listing);
    showToast('Listing saved!', 'success');
    updateBadges();
    navigate('inbox/' + listing.id);
  };
}

function rf(label, val) { return `<div class="field-item"><div class="field-lbl">${label}</div><div class="field-val">${esc(val||'—')}</div></div>`; }
function esc(s) { return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
