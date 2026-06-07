// pages/dashboard.js
import { getAnalytics, getAllListings } from '../js/db.js';
import { navigate } from '../js/router.js';

export function renderDashboard(container) {
  const s = getAnalytics();
  const listings = getAllListings().slice(0, 5);

  const stats = [
    { icon: '📥', label: 'Total Listings', value: s.total, accent: '#7c3aed', key: 'inbox' },
    { icon: '🔍', label: 'Analyzed', value: s.extracted, accent: '#06b6d4', key: 'extractor' },
    { icon: '✍️', label: 'Proposals Generated', value: s.proposalReady, accent: '#a78bfa', key: 'proposals' },
    { icon: '⏳', label: 'Pending Approval', value: s.pendingApproval, accent: '#f59e0b', key: 'approval' },
    { icon: '✅', label: 'Approved', value: s.approved, accent: '#10b981', key: 'pipeline' },
    { icon: '📤', label: 'Applied', value: s.applied, accent: '#3b82f6', key: 'pipeline' },
    { icon: '💬', label: 'Replies', value: s.replied, accent: '#34d399', key: 'pipeline' },
    { icon: '🎙️', label: 'Interviews', value: s.interviews, accent: '#c084fc', key: 'pipeline' },
    { icon: '🏆', label: 'Won', value: s.won, accent: '#6ee7b7', key: 'clients' },
    { icon: '🔔', label: 'Follow-ups Due', value: s.followupDue, accent: '#fcd34d', key: 'pipeline' },
    { icon: '🎬', label: 'Editors Available', value: s.activeEditors, accent: '#ec4899', key: 'editors' },
  ];

  const statCards = stats.map(st => `
    <div class="stat-card" style="--card-accent:${st.accent}" onclick="Router.navigate('${st.key}')">
      <span class="stat-icon">${st.icon}</span>
      <div class="stat-value">${st.value}</div>
      <div class="stat-label">${st.label}</div>
    </div>`).join('');

  const recentRows = listings.length ? listings.map(l => `
    <tr onclick="Router.navigate('inbox/${l.id}')">
      <td><strong>${esc(l.jobTitle)}</strong></td>
      <td class="td-muted">${esc(l.contentType)}</td>
      <td class="td-green">${esc(l.budget)}</td>
      <td><span class="badge ${stageClass(l.status)}">${esc(l.status)}</span></td>
      <td><span class="opp-score ${scoreClass(l.opportunityScore)}">${l.opportunityScore}/100</span></td>
      <td class="td-muted">${timeAgo(l.dateAdded)}</td>
    </tr>`).join('') : `<tr><td colspan="6" class="td-muted" style="text-align:center;padding:24px">No listings yet — add one in the Inbox</td></tr>`;

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title">
          <h2>👋 Welcome back, Devansh</h2>
          <p>Your YTJobs workflow dashboard — everything at a glance.</p>
        </div>
        <div class="flex gap-8">
          <button class="btn btn-secondary" onclick="Router.navigate('pipeline')">📊 View Pipeline</button>
          <button class="btn btn-primary" onclick="Router.navigate('inbox')">+ Add Listing</button>
        </div>
      </div>

      <div class="stat-grid">${statCards}</div>

      <div style="display:grid;grid-template-columns:1fr 320px;gap:20px" class="dashboard-grid">
        <div>
          <div class="card">
            <div class="card-header">
              <div class="card-title">Recent Listings</div>
              <button class="btn btn-ghost btn-sm" onclick="Router.navigate('inbox')">View All →</button>
            </div>
            <div class="table-wrapper">
              <table>
                <thead><tr>
                  <th>Job Title</th><th>Type</th><th>Budget</th><th>Status</th><th>Score</th><th>Added</th>
                </tr></thead>
                <tbody>${recentRows}</tbody>
              </table>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="card-header"><div class="card-title">⚡ Quick Actions</div></div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn btn-primary" style="width:100%;justify-content:flex-start" onclick="Router.navigate('inbox')">📥 Add New Listing</button>
              <button class="btn btn-secondary" style="width:100%;justify-content:flex-start" onclick="Router.navigate('extractor')">🔍 Extract Listing Data</button>
              <button class="btn btn-secondary" style="width:100%;justify-content:flex-start" onclick="Router.navigate('approval')">✅ Review Approval Queue</button>
              <button class="btn btn-secondary" style="width:100%;justify-content:flex-start" onclick="Router.navigate('pipeline')">📊 Update Pipeline</button>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">📈 Performance</div></div>
            ${metricBar('Approval Rate', s.approvalRate)}
            ${metricBar('Response Rate', s.responseRate)}
            ${metricBar('Interview Rate', s.interviewRate)}
            ${metricBar('Win Rate', s.winRate)}
          </div>
        </div>
      </div>
    </div>`;

  // Responsive fix for small screens
  const grid = container.querySelector('.dashboard-grid');
  if (window.innerWidth < 1000) grid.style.gridTemplateColumns = '1fr';
}

function metricBar(label, pct) {
  return `
    <div class="analytics-bar-row">
      <div class="analytics-bar-label">${label}</div>
      <div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${pct}%"></div></div>
      <div class="analytics-bar-value">${pct}%</div>
    </div>`;
}

function stageClass(s) {
  const map = {
    'New':'stage-new','Extracted':'stage-extracted','Proposal Ready':'stage-proposal-ready',
    'Pending Approval':'stage-pending-approval','Approved':'stage-approved','Applied':'stage-applied',
    'Follow-up Due':'stage-followup-due','Replied':'stage-replied','Interview':'stage-interview',
    'Test Task':'stage-test-task','Negotiating':'stage-negotiating','Won':'stage-won',
    'Lost':'stage-lost','Archived':'stage-archived'
  };
  return map[s] || 'badge-gray';
}
function scoreClass(n) { return n >= 80 ? 'high' : n >= 60 ? 'medium' : 'low'; }
function esc(s) { return (s||'').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function timeAgo(iso) {
  if (!iso) return '';
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d/60) + 'm ago';
  if (d < 86400) return Math.floor(d/3600) + 'h ago';
  return Math.floor(d/86400) + 'd ago';
}
