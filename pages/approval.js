// pages/approval.js
import { getAllListings, getListing, saveListing, getAllEditors } from '../js/db.js';
import { navigate } from '../js/router.js';

export function renderApproval(container) {
  const pending = getAllListings({ status: 'Pending Approval' });
  const editors = getAllEditors().filter(e => e.active);

  if (!pending.length) {
    container.innerHTML = `
      <div class="section-wrapper">
        <div class="page-header"><div class="page-title"><h2>Approval Queue</h2><p>Human review before any application is submitted</p></div></div>
        <div class="empty-state"><span class="empty-icon">✅</span><h3>Queue is clear</h3><p>No listings pending approval. Send listings from their detail page.</p><button class="btn btn-secondary" onclick="Router.navigate('inbox')">← Go to Inbox</button></div>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title">
          <h2>Approval Queue</h2>
          <p>${pending.length} listing${pending.length!==1?'s':''} awaiting your review</p>
        </div>
      </div>
      <div style="background:rgba(245,158,11,0.07);border:1px solid rgba(245,158,11,0.25);border-radius:10px;padding:12px 16px;margin-bottom:20px;font-size:12px;color:var(--accent-orange);display:flex;gap:8px;align-items:center">
        ⚠️ <strong>COMPLIANCE REMINDER:</strong> Never approve email drafts unless a contact email is explicitly listed in the job posting. Never auto-submit. Approve only what you have reviewed.
      </div>
      <div id="approval-list" style="display:flex;flex-direction:column;gap:20px">
        ${pending.map(l => approvalCard(l, editors)).join('')}
      </div>
    </div>`;

  window.approveEmail = (id) => {
    const l = getListing(id);
    if (!l) return;
    if (!l.contactEmail) return showToast('⚠️ No email listed in this job post — cannot approve for email.', 'warning');
    if (l.complianceFlag) return showToast('⚠️ Compliance flag — listing says platform only.', 'error');
    approve(l, 'email_draft', 'Approved for email draft');
    showToast('✅ Approved — Email draft ready', 'success');
    navigate('approval');
  };

  window.approvePlatform = (id) => {
    const l = getListing(id);
    if (!l) return;
    approve(l, 'platform', 'Approved for platform application');
    showToast('✅ Approved for platform apply', 'success');
    navigate('approval');
  };

  window.saveLater = (id) => {
    const l = getListing(id);
    if (!l) return;
    l.status = 'Proposal Ready';
    l.timeline = l.timeline || [];
    l.timeline.push({ date: new Date().toISOString(), event: 'Saved for later from Approval Queue' });
    saveListing(l);
    showToast('Saved for later', 'info');
    updateBadges();
    navigate('approval');
  };

  window.rejectListing = (id) => {
    if (!confirm('Reject and archive this listing?')) return;
    const l = getListing(id);
    if (!l) return;
    l.status = 'Archived';
    l.timeline = l.timeline || [];
    l.timeline.push({ date: new Date().toISOString(), event: 'Rejected and archived from Approval Queue' });
    saveListing(l);
    showToast('Listing archived', 'info');
    updateBadges();
    navigate('approval');
  };

  function approve(l, action, eventText) {
    l.status = 'Approved';
    l.approvedAction = action;
    l.timeline = l.timeline || [];
    l.timeline.push({ date: new Date().toISOString(), event: '✅ ' + eventText });
    saveListing(l);
    updateBadges();
  }
}

function approvalCard(l, editors) {
  const emailOk = !!l.contactEmail;
  const safe = l.complianceFlag;
  const proposals = l.proposals;
  const bestEditor = suggestEditor(l, editors);

  const proposalPreview = proposals ? `
    <div class="card" style="margin-top:16px">
      <div class="card-header">
        <div class="card-title">✍️ Generated Proposals</div>
        <button class="btn btn-ghost btn-sm" onclick="Router.navigate('proposals?id=${l.id}')">Edit →</button>
      </div>
      <div class="proposal-tabs">
        ${['main','variantA','variantB','variantC'].map((k,i) => `<button class="proposal-tab-btn${i===0?' active':''}" onclick="switchApprovalTab('${l.id}','${k}',this)">${['⭐ Main','🤝 Creator','💼 Direct','🔧 Problem'][i]}</button>`).join('')}
      </div>
      <div id="apr-pt-main-${l.id}" class="proposal-box"><div style="white-space:pre-wrap">${esc(proposals.main||'')}</div><div class="proposal-word-count">${countWords(proposals.main)} words</div></div>
      ${['variantA','variantB','variantC'].map(k=>`<div id="apr-pt-${k}-${l.id}" class="proposal-box" style="display:none"><div style="white-space:pre-wrap">${esc(proposals[k]||'')}</div><div class="proposal-word-count">${countWords(proposals[k])} words</div></div>`).join('')}
    </div>` : `<div style="font-size:12px;color:var(--accent-orange);margin-top:12px;padding:10px;background:rgba(245,158,11,0.08);border-radius:6px">⚠️ No proposals generated yet — <a href="#proposals?id=${l.id}" style="color:var(--secondary)">Generate proposals first</a></div>`;

  return `
    <div class="approval-card">
      <div class="approval-card-header">
        <div>
          <div style="font-size:15px;font-weight:700;color:var(--text-primary)">${esc(l.jobTitle)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${esc(l.contentType)} · ${esc(l.budget)} · ${esc(l.creatorLevel||'')}</div>
        </div>
        <span class="badge badge-orange">⏳ Pending Review</span>
      </div>
      <div class="approval-card-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div>
            <!-- Compliance -->
            <div class="compliance-card ${safe?'warning':emailOk?'safe':''}">
              <div class="compliance-header">🛡️ Compliance</div>
              <div class="compliance-rows">
                <div class="compliance-row"><span class="compliance-row-label">Email explicitly listed</span><span class="${emailOk?'c-yes':'c-no'}">${emailOk?'✅ '+esc(l.contactEmail):'❌ None'}</span></div>
                <div class="compliance-row"><span class="compliance-row-label">Safe for email draft</span><span class="${(!safe&&emailOk)?'c-yes':'c-no'}">${(!safe&&emailOk)?'✅ Yes':'❌ No'}</span></div>
                <div class="compliance-row"><span class="compliance-row-label">Platform restriction</span><span class="${safe?'c-warn':'c-yes'}">${safe?'⚠️ Platform only':'✅ None'}</span></div>
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:8px">${esc(l.complianceNotes||'')}</div>
            </div>

            <!-- Apply instruction -->
            <div style="margin-top:12px;font-size:12px;color:var(--text-secondary);background:var(--bg-input);border:1px solid var(--border);border-radius:6px;padding:10px">
              <strong style="color:var(--text-primary)">Apply Instruction:</strong><br>${esc(l.applyInstruction||'Not specified')}
            </div>
          </div>

          <div>
            <!-- Recommended editor -->
            ${bestEditor ? `
              <div class="card">
                <div class="card-title" style="margin-bottom:8px">🎬 Recommended Editor</div>
                <div style="font-size:13px;font-weight:600;color:var(--text-primary)">${esc(bestEditor.name)}</div>
                <div style="font-size:11px;color:var(--text-muted)">${esc(bestEditor.location)} · ${esc(bestEditor.availability)}</div>
                <div style="font-size:11px;color:var(--accent-green);margin-top:4px">${esc(bestEditor.pricePerVideo)} · ${esc(bestEditor.turnaround)}</div>
              </div>` : ''}
            <!-- Fields summary -->
            <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
              ${sf('Budget', l.budget)}
              ${sf('Opp Score', (l.opportunityScore||'?')+'/100')}
              ${sf('Contact Method', l.contactMethod||'Platform')}
              ${sf('Creator Level', l.creatorLevel||'Unknown')}
            </div>
          </div>
        </div>

        ${proposalPreview}

        <!-- ACTIONS -->
        <div class="approval-actions">
          ${(!safe && emailOk) ? `<button class="btn btn-primary" onclick="approveEmail('${l.id}')">📧 Approve Email Draft</button>` : ''}
          <button class="btn btn-success" onclick="approvePlatform('${l.id}')">🌐 Approve for Platform</button>
          <button class="btn btn-secondary" onclick="saveLater('${l.id}')">💾 Save for Later</button>
          <button class="btn btn-danger btn-sm" onclick="rejectListing('${l.id}')">🗑️ Reject / Archive</button>
          <button class="btn btn-ghost btn-sm" onclick="Router.navigate('inbox/${l.id}')">View Full Detail →</button>
        </div>
      </div>
    </div>`;
}

window.switchApprovalTab = (lid, key, btn) => {
  document.querySelectorAll(`[id^="apr-pt-"][id$="-${lid}"]`).forEach(el => el.style.display = 'none');
  document.getElementById(`apr-pt-${key}-${lid}`).style.display = 'block';
  // Update button states within that card's proposal-tabs
  btn.closest('.proposal-tabs').querySelectorAll('.proposal-tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
};

function suggestEditor(l, editors) {
  const avail = editors.filter(e => e.availability === 'Available');
  if (!avail.length) return null;
  // Match by niche/skill
  const ctLower = (l.contentType||'').toLowerCase();
  for (const e of avail) {
    const specs = (e.specialties||[]).join(' ').toLowerCase();
    if (ctLower.includes('short') && specs.includes('short')) return e;
    if (ctLower.includes('long') && specs.includes('long')) return e;
  }
  return avail[0];
}

function sf(label, val) { return `<div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0;border-bottom:1px solid var(--border)"><span style="color:var(--text-muted)">${label}</span><span style="color:var(--text-primary);font-weight:600">${esc(val)}</span></div>`; }
function countWords(t) { return (t||'').trim().split(/\s+/).filter(Boolean).length; }
function esc(s) { return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
