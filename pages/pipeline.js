// pages/pipeline.js
import { getAllListings, getListing, saveListing, PIPELINE_STAGES } from '../js/db.js';
import { navigate } from '../js/router.js';

export function renderPipeline(container) {
  const listings = getAllListings();

  // Group by stage
  const grouped = {};
  PIPELINE_STAGES.forEach(s => { grouped[s] = []; });
  listings.forEach(l => { if (grouped[l.status]) grouped[l.status].push(l); });

  const cols = PIPELINE_STAGES.map(stage => {
    const cards = grouped[stage];
    return `
      <div class="pipeline-col">
        <div class="pipeline-col-header">
          <div class="pipeline-col-title" style="color:${stageColor(stage)}">${stage}</div>
          <div class="pipeline-col-count">${cards.length}</div>
        </div>
        <div class="pipeline-col-body">
          ${cards.map(l => `
            <div class="pipeline-card" onclick="Router.navigate('inbox/${l.id}')">
              <div class="pipeline-card-title">${esc(l.jobTitle)}</div>
              <div class="pipeline-card-meta">
                <div class="pipeline-card-budget">${esc(l.budget)}</div>
                <span class="badge badge-gray" style="font-size:9px">${esc(l.contentType||'')}</span>
              </div>
              <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap">
                <select class="form-select" style="font-size:10px;padding:3px 6px;height:24px" onclick="event.stopPropagation()" onchange="moveStage('${l.id}',this.value)">
                  ${PIPELINE_STAGES.map(s=>`<option value="${s}"${s===l.status?' selected':''}>${s}</option>`).join('')}
                </select>
              </div>
            </div>`).join('')}
          ${cards.length === 0 ? '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:16px">—</div>' : ''}
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Applications Pipeline</h2><p>All ${listings.length} listings across ${PIPELINE_STAGES.length} stages</p></div>
        <div class="flex gap-8">
          <button class="btn btn-secondary btn-sm" id="view-table-btn" onclick="switchView('table')">📋 Table View</button>
          <button class="btn btn-primary btn-sm" id="view-board-btn" onclick="switchView('board')">📊 Board View</button>
        </div>
      </div>
      <div id="pipeline-board" class="pipeline-scroll">${cols}</div>
      <div id="pipeline-table" style="display:none">
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Job Title</th><th>Type</th><th>Budget</th><th>Score</th><th>Status</th><th>Added</th><th>Action</th></tr></thead>
            <tbody>
              ${listings.map(l=>`
                <tr onclick="Router.navigate('inbox/${l.id}')">
                  <td><strong>${esc(l.jobTitle)}</strong></td>
                  <td class="td-muted">${esc(l.contentType)}</td>
                  <td class="td-green">${esc(l.budget)}</td>
                  <td><span class="opp-score ${scoreClass(l.opportunityScore||50)}">${l.opportunityScore||'?'}/100</span></td>
                  <td><span class="badge ${stageClass(l.status)}">${esc(l.status)}</span></td>
                  <td class="td-muted">${timeAgo(l.dateAdded)}</td>
                  <td onclick="event.stopPropagation()">
                    <select class="form-select" style="font-size:10px;padding:3px 8px;height:26px" onchange="moveStage('${l.id}',this.value)">
                      ${PIPELINE_STAGES.map(s=>`<option value="${s}"${s===l.status?' selected':''}>${s}</option>`).join('')}
                    </select>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;

  window.moveStage = (id, status) => {
    const l = getListing(id);
    if (!l) return;
    const old = l.status;
    l.status = status;
    l.timeline = l.timeline || [];
    l.timeline.push({ date: new Date().toISOString(), event: `Pipeline: ${old} → ${status}` });
    // Won automation
    if (status === 'Won') {
      showToast('🏆 Won! Consider converting to Client.', 'success', 5000);
    }
    if (status === 'Follow-up Due') {
      showToast('🔔 Follow-up flagged. Send follow-up from Templates.', 'info');
    }
    saveListing(l);
    updateBadges();
    showToast(`Moved to: ${status}`, 'success', 1800);
  };

  window.switchView = (view) => {
    const board = document.getElementById('pipeline-board');
    const table = document.getElementById('pipeline-table');
    if (view === 'board') { board.style.display = 'flex'; table.style.display = 'none'; }
    else { board.style.display = 'none'; table.style.display = 'block'; }
  };
}

function stageColor(s) {
  const m={
    'New':'#6b6b8a','Extracted':'#06b6d4','Proposal Ready':'#9d5ff0',
    'Pending Approval':'#f59e0b','Approved':'#10b981','Applied':'#3b82f6',
    'Follow-up Due':'#fcd34d','Replied':'#34d399','Interview':'#a78bfa',
    'Test Task':'#ec4899','Negotiating':'#f59e0b','Won':'#6ee7b7',
    'Lost':'#ef4444','Archived':'#4b4b6a'
  };
  return m[s]||'#9090b0';
}
function stageClass(s){const m={'New':'stage-new','Extracted':'stage-extracted','Proposal Ready':'stage-proposal-ready','Pending Approval':'stage-pending-approval','Approved':'stage-approved','Applied':'stage-applied','Follow-up Due':'stage-followup-due','Replied':'stage-replied','Interview':'stage-interview','Test Task':'stage-test-task','Negotiating':'stage-negotiating','Won':'stage-won','Lost':'stage-lost','Archived':'stage-archived'};return m[s]||'badge-gray';}
function scoreClass(n){return n>=80?'high':n>=60?'medium':'low';}
function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function timeAgo(iso){if(!iso)return'';const d=(Date.now()-new Date(iso))/1000;if(d<60)return'just now';if(d<3600)return Math.floor(d/60)+'m ago';if(d<86400)return Math.floor(d/3600)+'h ago';return Math.floor(d/86400)+'d ago';}
