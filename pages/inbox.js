// pages/inbox.js
import { getAllListings, saveListing, deleteListing, uid } from '../js/db.js';
import { navigate } from '../js/router.js';
import { extractListingData } from '../js/extractor.js';

export function renderInbox(container, id) {
  if (id) return renderDetail(container, id);

  const listings = getAllListings();

  const cards = listings.length ? listings.map(l => listingCard(l)).join('') : `
    <div class="empty-state">
      <span class="empty-icon">📭</span>
      <h3>No listings yet</h3>
      <p>Paste a job listing URL or raw text to get started</p>
      <button class="btn btn-primary" onclick="showAddForm()">+ Add Your First Listing</button>
    </div>`;

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title">
          <h2>Listings Inbox</h2>
          <p>${listings.length} listing${listings.length !== 1 ? 's' : ''} total</p>
        </div>
        <div class="flex gap-8">
          <button class="btn btn-secondary" onclick="showImportCSV()">📁 CSV Import</button>
          <button class="btn btn-primary" onclick="showAddForm()">+ Add Listing</button>
        </div>
      </div>

      <div class="input-method-tabs" id="filter-tabs">
        ${['All','New','Extracted','Proposal Ready','Pending Approval','Approved','Applied','Won'].map(s =>
          `<button class="input-method-btn${s==='All'?' active':''}" onclick="filterListings('${s}',this)">${s}</button>`
        ).join('')}
      </div>

      <div id="listings-grid" style="display:flex;flex-direction:column;gap:12px">${cards}</div>
    </div>

    <div id="add-form-panel" class="hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(6px);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px">
      <div class="modal" style="max-width:640px">
        <div class="modal-header">
          <div class="modal-title">Add New Listing</div>
          <button class="modal-close" onclick="closeAddForm()">✕</button>
        </div>
        <div class="input-method-tabs" id="add-method-tabs">
          <button class="input-method-btn active" onclick="switchAddMethod('paste',this)">📋 Paste Text</button>
          <button class="input-method-btn" onclick="switchAddMethod('url',this)">🔗 URL</button>
          <button class="input-method-btn" onclick="switchAddMethod('manual',this)">✏️ Manual</button>
        </div>
        <div id="add-method-content">${pasteForm()}</div>
      </div>
    </div>`;

  window.filterListings = (status, btn) => {
    document.querySelectorAll('#filter-tabs .input-method-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filtered = status === 'All' ? listings : listings.filter(l => l.status === status);
    document.getElementById('listings-grid').innerHTML = filtered.length
      ? filtered.map(l => listingCard(l)).join('')
      : `<div class="empty-state"><span class="empty-icon">🔍</span><h3>No listings in "${status}"</h3></div>`;
  };

  window.showAddForm = () => { document.getElementById('add-form-panel').style.display = 'flex'; };
  window.closeAddForm = () => { document.getElementById('add-form-panel').style.display = 'none'; };

  window.switchAddMethod = (method, btn) => {
    document.querySelectorAll('#add-method-tabs .input-method-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const c = document.getElementById('add-method-content');
    if (method === 'paste') c.innerHTML = pasteForm();
    else if (method === 'url') c.innerHTML = urlForm();
    else c.innerHTML = manualForm();
  };

  window.submitPaste = () => {
    const raw = document.getElementById('raw-text').value.trim();
    if (!raw) return showToast('Paste listing text first', 'warning');
    const extracted = extractListingData(raw);
    const listing = {
      id: uid(), rawText: raw, sourcePlatform: 'YTJobs.co',
      listingUrl: '', status: 'Extracted',
      dateAdded: new Date().toISOString(),
      timeline: [
        { date: new Date().toISOString(), event: 'Listing added' },
        { date: new Date().toISOString(), event: 'Data extracted by AI' }
      ],
      notes: '', proposals: null, approvedAction: null,
      ...extracted
    };
    saveListing(listing);
    showToast('Listing extracted & saved!', 'success');
    closeAddForm();
    updateBadges();
    navigate('inbox/' + listing.id);
  };

  window.submitURL = () => {
    const url = document.getElementById('listing-url').value.trim();
    if (!url) return showToast('Enter a URL', 'warning');
    const listing = {
      id: uid(), rawText: '', sourcePlatform: 'YTJobs.co',
      listingUrl: url, jobTitle: 'Listing from URL', budget: 'Not mentioned',
      status: 'New', dateAdded: new Date().toISOString(),
      timeline: [{ date: new Date().toISOString(), event: 'Listing URL added' }],
      notes: '', proposals: null, approvedAction: null,
      contactEmail: '', complianceFlag: false,
      complianceNotes: 'Paste raw text in Extractor to analyze'
    };
    saveListing(listing);
    showToast('Listing added — paste raw text in Extractor to analyze', 'info');
    closeAddForm(); updateBadges();
    navigate('inbox/' + listing.id);
  };

  window.submitManual = () => {
    const title = document.getElementById('m-title').value.trim();
    if (!title) return showToast('Job title required', 'warning');
    const listing = {
      id: uid(),
      rawText: document.getElementById('m-raw').value,
      sourcePlatform: document.getElementById('m-platform').value || 'YTJobs.co',
      listingUrl: document.getElementById('m-url').value,
      jobTitle: title,
      budget: document.getElementById('m-budget').value || 'Not mentioned',
      creatorName: document.getElementById('m-creator').value,
      contentType: document.getElementById('m-type').value,
      contactEmail: document.getElementById('m-email').value,
      status: 'New',
      dateAdded: new Date().toISOString(),
      timeline: [{ date: new Date().toISOString(), event: 'Listing manually added' }],
      notes: '', proposals: null, approvedAction: null,
      complianceFlag: false, opportunityScore: 50
    };
    saveListing(listing);
    showToast('Listing saved!', 'success');
    closeAddForm(); updateBadges();
    navigate('inbox/' + listing.id);
  };

  window.showImportCSV = () => showToast('CSV import: paste comma-separated listing data in the manual form', 'info');
}

function listingCard(l) {
  const score = l.opportunityScore || 50;
  return `
    <div class="listing-card" onclick="Router.navigate('inbox/${l.id}')">
      <div>
        <div class="listing-card-title">${esc(l.jobTitle)}</div>
        <div class="listing-card-sub">${esc(l.creatorName||'')} ${l.channelInfo ? '· '+esc(l.channelInfo) : ''}</div>
        <div class="listing-card-badges">
          <span class="badge ${stageClass(l.status)}">${esc(l.status)}</span>
          <span class="badge badge-gray">${esc(l.contentType||'')}</span>
          ${l.complianceFlag ? '<span class="badge badge-orange">⚠️ Compliance</span>' : ''}
          ${l.contactEmail ? '<span class="badge badge-green">📧 Email Listed</span>' : ''}
        </div>
      </div>
      <div class="listing-card-right">
        <div class="listing-card-budget">${esc(l.budget)}</div>
        <div class="listing-card-date">${timeAgo(l.dateAdded)}</div>
        <div class="opp-score ${scoreClass(score)}" style="margin-top:6px;font-size:11px">⚡${score}/100</div>
      </div>
    </div>`;
}

// ─── DETAIL PAGE ─────────────────────────────────────────
async function renderDetail(container, id) {
  const db = await import('../js/db.js');
  const l = db.getListing(id);
  if (!l) {
    container.innerHTML = `<div class="empty-state"><span class="empty-icon">❌</span><h3>Listing not found</h3><button class="btn btn-secondary" onclick="Router.navigate('inbox')">← Back</button></div>`;
    return;
  }
  renderListingDetail(container, l, db);
}

function renderListingDetail(container, l, db) {
  const safe = l.complianceFlag;
  const emailOk = !!l.contactEmail;

  const timeline = (l.timeline||[]).map(t => `
    <div class="timeline-item">
      <div class="timeline-date">${new Date(t.date).toLocaleString()}</div>
      <div class="timeline-text">${esc(t.event)}</div>
    </div>`).join('');

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title">
          <h2>${esc(l.jobTitle)}</h2>
          <p>${esc(l.sourcePlatform)} · Added ${timeAgo(l.dateAdded)}</p>
        </div>
        <div class="flex gap-8 flex-wrap">
          <button class="btn btn-ghost btn-sm" onclick="Router.navigate('inbox')">← Back</button>
          <button class="btn btn-secondary btn-sm" onclick="Router.navigate('extractor?id=${l.id}')">🔍 Re-extract</button>
          <button class="btn btn-primary btn-sm" onclick="Router.navigate('proposals?id=${l.id}')">✍️ Generate Proposals</button>
          <button class="btn btn-warning btn-sm" onclick="sendToApproval('${l.id}')">📋 Send to Approval</button>
        </div>
      </div>

      <div class="detail-grid">
        <div>
          <!-- Compliance Card -->
          <div class="compliance-card ${safe ? 'warning' : emailOk ? 'safe' : ''}">
            <div class="compliance-header">🛡️ Compliance Check</div>
            <div class="compliance-rows">
              <div class="compliance-row"><span class="compliance-row-label">Email explicitly listed</span><span class="${emailOk?'c-yes':'c-no'}">${emailOk?'✅ Yes':'❌ No'}</span></div>
              <div class="compliance-row"><span class="compliance-row-label">Apply method stated</span><span class="c-yes">${l.applyInstruction?'✅ Yes':'⚠️ Unclear'}</span></div>
              <div class="compliance-row"><span class="compliance-row-label">Safe for email draft</span><span class="${(!safe&&emailOk)?'c-yes':'c-no'}">${(!safe&&emailOk)?'✅ Yes':'❌ No'}</span></div>
              <div class="compliance-row"><span class="compliance-row-label">Manual review required</span><span class="${safe?'c-warn':'c-yes'}">${safe?'⚠️ Yes — platform only':'✅ No'}</span></div>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:10px">${esc(l.complianceNotes||'')}</div>
          </div>

          <!-- Fields -->
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">📋 Extracted Fields</div></div>
            <div class="field-group">
              ${field('Budget', l.budget)}
              ${field('Content Type', l.contentType)}
              ${field('Creator Level', l.creatorLevel)}
              ${field('Posting Frequency', l.postingFrequency)}
              ${field('Editing Requirements', l.editingRequirements)}
              ${field('Style Reference', l.styleReference)}
              ${field('Creator Intent', l.creatorIntent)}
              ${field('Pain Points', l.painPoints)}
              ${field('Contact Email', l.contactEmail || '—')}
              ${field('Apply Instruction', l.applyInstruction)}
              ${field('Opportunity Score', (l.opportunityScore||'?') + '/100')}
              ${field('Channel Info', l.channelInfo)}
            </div>
          </div>

          <!-- Raw Text -->
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">📄 Raw Listing Text</div></div>
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.7;white-space:pre-wrap;background:var(--bg-input);border:1px solid var(--border);border-radius:6px;padding:14px;max-height:240px;overflow-y:auto">${esc(l.rawText||'—')}</div>
          </div>
        </div>

        <!-- Right Panel -->
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="card-header"><div class="card-title">Status</div></div>
            <span class="badge ${stageClass(l.status)}" style="font-size:12px;padding:4px 12px">${esc(l.status)}</span>
            <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
              <select class="form-select" id="status-select" onchange="updateStatus('${l.id}',this.value)">
                ${['New','Extracted','Proposal Ready','Pending Approval','Approved','Applied','Follow-up Due','Replied','Interview','Test Task','Negotiating','Won','Lost','Archived'].map(s =>
                  `<option value="${s}" ${s===l.status?'selected':''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">Opportunity Score</div></div>
            ${scoreRing(l.opportunityScore||50)}
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">🕐 Timeline</div></div>
            <div class="timeline">${timeline || '<p style="color:var(--text-muted);font-size:12px">No events yet</p>'}</div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">📝 Notes</div></div>
            <textarea class="form-textarea" id="listing-notes" style="min-height:80px" placeholder="Private notes…">${esc(l.notes||'')}</textarea>
            <button class="btn btn-secondary btn-sm" style="margin-top:8px" onclick="saveNotes('${l.id}')">Save Notes</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-primary" onclick="Router.navigate('proposals?id=${l.id}')">✍️ Generate Proposals</button>
            <button class="btn btn-warning" onclick="sendToApproval('${l.id}')">📋 Send to Approval Queue</button>
            <button class="btn btn-danger btn-sm" onclick="confirmDelete('${l.id}')">🗑️ Delete Listing</button>
          </div>
        </div>
      </div>
    </div>`;

  window.updateStatus = (id, status) => {
    import('../js/db.js').then(db => {
      const listing = db.getListing(id);
      if (!listing) return;
      listing.status = status;
      listing.timeline = listing.timeline || [];
      listing.timeline.push({ date: new Date().toISOString(), event: `Status changed to: ${status}` });
      db.saveListing(listing);
      showToast(`Status updated: ${status}`, 'success');
      updateBadges();
    });
  };

  window.saveNotes = (id) => {
    import('../js/db.js').then(db => {
      const listing = db.getListing(id);
      if (!listing) return;
      listing.notes = document.getElementById('listing-notes').value;
      db.saveListing(listing);
      showToast('Notes saved', 'success');
    });
  };

  window.sendToApproval = (id) => {
    import('../js/db.js').then(db => {
      const listing = db.getListing(id);
      if (!listing) return;
      listing.status = 'Pending Approval';
      listing.timeline = listing.timeline || [];
      listing.timeline.push({ date: new Date().toISOString(), event: 'Sent to Approval Queue' });
      db.saveListing(listing);
      showToast('Sent to Approval Queue!', 'success');
      updateBadges();
      navigate('approval');
    });
  };

  window.confirmDelete = (id) => {
    if (confirm('Delete this listing? This cannot be undone.')) {
      import('../js/db.js').then(db => { db.deleteListing(id); navigate('inbox'); showToast('Listing deleted', 'info'); updateBadges(); });
    }
  };
}

// ─── FORMS ───────────────────────────────────────────────
function pasteForm() {
  return `
    <div class="form-group">
      <label class="form-label">Paste Raw Listing Text<span class="req">*</span></label>
      <textarea id="raw-text" class="form-textarea" style="min-height:180px" placeholder="Paste the full job listing here — title, description, budget, contact info, apply instructions…"></textarea>
    </div>
    <div class="flex gap-8">
      <button class="btn btn-primary" onclick="submitPaste()">🔍 Extract & Save</button>
      <button class="btn btn-ghost" onclick="closeAddForm()">Cancel</button>
    </div>`;
}

function urlForm() {
  return `
    <div class="form-group">
      <label class="form-label">Listing URL<span class="req">*</span></label>
      <input id="listing-url" class="form-input" type="url" placeholder="https://ytjobs.co/listing/...">
      <div class="form-hint">URL will be saved. Paste raw text in Extractor to analyze content.</div>
    </div>
    <div class="flex gap-8">
      <button class="btn btn-primary" onclick="submitURL()">Save URL</button>
      <button class="btn btn-ghost" onclick="closeAddForm()">Cancel</button>
    </div>`;
}

function manualForm() {
  return `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Job Title<span class="req">*</span></label><input id="m-title" class="form-input" placeholder="e.g. Tech YouTube Editor"></div>
      <div class="form-group"><label class="form-label">Budget</label><input id="m-budget" class="form-input" placeholder="e.g. $300–500/video"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Creator Name</label><input id="m-creator" class="form-input" placeholder="Channel/Creator name"></div>
      <div class="form-group"><label class="form-label">Content Type</label>
        <select id="m-type" class="form-select">
          <option>Long-form</option><option>Short-form / Reels / Shorts</option><option>Long-form / Vlog</option><option>Brand / Ads</option><option>Long-form / Educational</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Platform</label><input id="m-platform" class="form-input" value="YTJobs.co"></div>
      <div class="form-group"><label class="form-label">Listing URL</label><input id="m-url" class="form-input" type="url" placeholder="https://..."></div>
    </div>
    <div class="form-group"><label class="form-label">Contact Email (only if explicitly in listing)</label><input id="m-email" class="form-input" type="email" placeholder="Leave blank if not explicitly listed"></div>
    <div class="form-group"><label class="form-label">Raw Text (optional)</label><textarea id="m-raw" class="form-textarea" style="min-height:80px" placeholder="Paste listing text here…"></textarea></div>
    <div class="flex gap-8">
      <button class="btn btn-primary" onclick="submitManual()">Save Listing</button>
      <button class="btn btn-ghost" onclick="closeAddForm()">Cancel</button>
    </div>`;
}

// ─── HELPERS ─────────────────────────────────────────────
function field(label, val) {
  return `<div class="field-item"><div class="field-lbl">${label}</div><div class="field-val">${esc(val||'—')}</div></div>`;
}

function scoreRing(score) {
  const r = 22, circ = 2*Math.PI*r;
  const fill = circ - (score/100)*circ;
  const color = score>=80?'#10b981':score>=60?'#f59e0b':'#6b6b8a';
  return `<div class="score-ring" style="width:64px;height:64px">
    <svg width="64" height="64" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="5"/>
      <circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="5"
        stroke-dasharray="${circ}" stroke-dashoffset="${fill}" stroke-linecap="round" style="transform:rotate(-90deg);transform-origin:center"/>
    </svg>
    <div class="score-ring-label" style="color:${color}">${score}</div>
  </div>`;
}

function stageClass(s) {
  const m={'New':'stage-new','Extracted':'stage-extracted','Proposal Ready':'stage-proposal-ready','Pending Approval':'stage-pending-approval','Approved':'stage-approved','Applied':'stage-applied','Follow-up Due':'stage-followup-due','Replied':'stage-replied','Interview':'stage-interview','Test Task':'stage-test-task','Negotiating':'stage-negotiating','Won':'stage-won','Lost':'stage-lost','Archived':'stage-archived'};
  return m[s]||'badge-gray';
}
function scoreClass(n){return n>=80?'high':n>=60?'medium':'low';}
function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function timeAgo(iso){if(!iso)return'';const d=(Date.now()-new Date(iso))/1000;if(d<60)return'just now';if(d<3600)return Math.floor(d/60)+'m ago';if(d<86400)return Math.floor(d/3600)+'h ago';return Math.floor(d/86400)+'d ago';}
