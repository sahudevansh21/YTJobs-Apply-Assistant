// pages/proposals.js
import { getAllListings, getListing, saveListing } from '../js/db.js';
import { generateProposals, countWords } from '../js/proposals.js';
import { navigate } from '../js/router.js';

export function renderProposals(container) {
  const urlParams = new URLSearchParams(window.location.hash.split('?')[1]||'');
  const id = urlParams.get('id');
  const listings = getAllListings().filter(l => !['Won','Lost','Archived'].includes(l.status));

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Proposal Generator</h2><p>AI-crafted proposals — 3 tone variants + follow-ups</p></div>
      </div>
      <div style="display:grid;grid-template-columns:300px 1fr;gap:20px" id="proposals-grid">
        <!-- Listing Selector -->
        <div>
          <div class="card">
            <div class="card-header"><div class="card-title">Select Listing</div></div>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:500px;overflow-y:auto" id="listing-selector">
              ${listings.map(l => `
                <div class="listing-card" style="cursor:pointer" onclick="selectListing('${l.id}')" id="ls-${l.id}">
                  <div>
                    <div class="listing-card-title" style="font-size:12px">${esc(l.jobTitle)}</div>
                    <div class="listing-card-sub" style="font-size:10px">${esc(l.budget)}</div>
                    <div class="listing-card-badges">
                      <span class="badge ${stageClass(l.status)}" style="font-size:9px">${esc(l.status)}</span>
                    </div>
                  </div>
                </div>`).join('')}
            </div>
          </div>
          <div class="card mt-12">
            <div class="card-header"><div class="card-title">✏️ Quick Notes</div></div>
            <textarea id="audit-notes" class="form-textarea" style="min-height:100px" placeholder="Channel observations, style notes, special context…"></textarea>
          </div>
        </div>

        <!-- Proposal Output -->
        <div id="proposal-output">
          <div class="card" style="display:flex;align-items:center;justify-content:center;min-height:400px">
            <div class="empty-state">
              <span class="empty-icon">✍️</span>
              <h3>Select a listing to generate proposals</h3>
              <p>Pick a listing from the left, then click Generate</p>
            </div>
          </div>
        </div>
      </div>
    </div>`;

  if (window.innerWidth < 900) document.getElementById('proposals-grid').style.gridTemplateColumns = '1fr';

  window.selectListing = (listingId) => {
    document.querySelectorAll('[id^="ls-"]').forEach(el => el.style.borderColor = '');
    const el = document.getElementById('ls-'+listingId);
    if (el) el.style.borderColor = 'var(--primary)';
    window._selectedListingId = listingId;
    renderProposalPanel(listingId);
  };

  function renderProposalPanel(listingId) {
    const l = getListing(listingId);
    if (!l) return;
    const output = document.getElementById('proposal-output');
    output.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${esc(l.jobTitle)}</div>
              <div class="card-subtitle">${esc(l.contentType)} · ${esc(l.budget)}</div>
            </div>
            <button class="btn btn-primary" id="gen-btn" onclick="generateNow('${listingId}')">✨ Generate Proposals</button>
          </div>
          <div id="proposal-results">
            ${l.proposals ? renderProposalVariants(l.proposals) : `<div class="empty-state" style="padding:40px"><span class="empty-icon">✨</span><h3>Click "Generate Proposals"</h3></div>`}
          </div>
        </div>
      </div>`;
  }

  window.generateNow = (listingId) => {
    const btn = document.getElementById('gen-btn');
    btn.innerHTML = '<span class="spinner"></span> Generating…'; btn.disabled = true;
    const l = getListing(listingId);
    if (!l) return;

    setTimeout(() => {
      btn.innerHTML = '✨ Generate Proposals'; btn.disabled = false;
      const notes = document.getElementById('audit-notes')?.value || '';
      const proposals = generateProposals({ ...l, auditNotes: notes });

      // Save proposals to listing
      l.proposals = proposals;
      l.status = l.status === 'Extracted' ? 'Proposal Ready' : l.status;
      l.timeline = l.timeline || [];
      l.timeline.push({ date: new Date().toISOString(), event: 'Proposals generated — 3 variants' });
      saveListing(l);
      updateBadges();

      document.getElementById('proposal-results').innerHTML = renderProposalVariants(proposals);
      showToast('Proposals generated!', 'success');
      attachProposalActions(listingId, proposals);
    }, 900);
  };

  function renderProposalVariants(p) {
    const tabs = [
      { key: 'main', label: '⭐ Main', color: 'var(--primary)' },
      { key: 'variantA', label: '🤝 Creator-to-Creator' },
      { key: 'variantB', label: '💼 Direct & Confident' },
      { key: 'variantC', label: '🔧 Problem-Focused' },
      { key: 'followUp1', label: '📬 Follow-up 1' },
      { key: 'followUp2', label: '📬 Follow-up 2' }
    ];

    return `
      <div class="proposal-tabs">
        ${tabs.map((t,i) => `<button class="proposal-tab-btn${i===0?' active':''}" onclick="switchProposalTab('${t.key}',this)">${t.label}</button>`).join('')}
      </div>
      ${tabs.map((t,i) => `
        <div id="pt-${t.key}" style="display:${i===0?'block':'none'}">
          <div class="proposal-box">
            <div id="prop-text-${t.key}" style="white-space:pre-wrap">${esc(p[t.key]||'')}</div>
            <div class="proposal-word-count">${countWords(p[t.key])} words</div>
          </div>
          <div class="proposal-actions">
            <button class="copy-btn" onclick="copyText(document.getElementById('prop-text-${t.key}').innerText, this)">Copy</button>
            <button class="btn btn-ghost btn-sm" onclick="editProposal('${t.key}')">✏️ Edit</button>
            <button class="btn btn-success btn-sm" onclick="approveWithProposal('${t.key}')">✅ Approve This</button>
          </div>
        </div>`).join('')}`;
  }

  function attachProposalActions(listingId, proposals) {
    window.switchProposalTab = (key, btn) => {
      document.querySelectorAll('.proposal-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      Object.keys(proposals).forEach(k => {
        const el = document.getElementById('pt-'+k);
        if (el) el.style.display = k === key ? 'block' : 'none';
      });
    };

    window.editProposal = (key) => {
      const wrap = document.getElementById('pt-'+key);
      const textEl = document.getElementById('prop-text-'+key);
      const curr = textEl.innerText;
      textEl.parentElement.innerHTML = `<textarea class="form-textarea" id="edit-textarea-${key}" style="min-height:160px">${curr}</textarea>
        <div class="proposal-word-count" id="wc-${key}">${countWords(curr)} words</div>`;
      const ta = document.getElementById('edit-textarea-'+key);
      ta.oninput = () => { document.getElementById('wc-'+key).textContent = countWords(ta.value) + ' words'; };
      wrap.querySelector('.proposal-actions').insertAdjacentHTML('afterbegin', `<button class="btn btn-primary btn-sm" onclick="saveEdit('${key}','${listingId}')">💾 Save Edit</button>`);
    };

    window.saveEdit = (key, lid) => {
      const ta = document.getElementById('edit-textarea-'+key);
      const l = getListing(lid);
      if (l && l.proposals) { l.proposals[key] = ta.value; saveListing(l); showToast('Proposal saved', 'success'); }
    };

    window.approveWithProposal = (key) => {
      const l = getListing(listingId);
      if (!l) return;
      l.status = 'Pending Approval';
      l.timeline = l.timeline || [];
      l.timeline.push({ date: new Date().toISOString(), event: `Sent to Approval with "${key}" proposal` });
      saveListing(l);
      showToast('Sent to Approval Queue!', 'success');
      updateBadges();
      navigate('approval');
    };
  }

  // Auto-select if id in URL
  if (id) setTimeout(() => selectListing(id), 50);
}

function stageClass(s){const m={'New':'stage-new','Extracted':'stage-extracted','Proposal Ready':'stage-proposal-ready','Pending Approval':'stage-pending-approval','Approved':'stage-approved','Applied':'stage-applied','Follow-up Due':'stage-followup-due','Won':'stage-won','Lost':'stage-lost','Archived':'stage-archived'};return m[s]||'badge-gray';}
function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
