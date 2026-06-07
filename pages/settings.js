// pages/settings.js
import { getSettings, saveSettings, getAnalytics, getAllListings } from '../js/db.js';

export function renderSettings(container) {
  const s = getSettings();
  const analytics = getAnalytics();
  const listings = getAllListings();

  // Niche performance
  const nicheCounts = {};
  const toneWins = {};
  listings.forEach(l => {
    if (l.status === 'Won') {
      const n = l.contentType || 'Other';
      nicheCounts[n] = (nicheCounts[n]||0) + 1;
    }
  });

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Settings & Analytics</h2><p>Your profile, preferences, and performance insights</p></div>
        <button class="btn btn-primary" onclick="saveAllSettings()">💾 Save Settings</button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px" id="settings-grid">
        <!-- Profile -->
        <div>
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">👤 Your Profile</div></div>
            <div class="form-group"><label class="form-label">Your Name</label><input id="s-name" class="form-input" value="${esc(s.userName||'Devansh')}"></div>
            <div class="form-group"><label class="form-label">Portfolio URL</label><input id="s-portfolio" class="form-input" value="${esc(s.portfolioUrl||'')}" placeholder="https://your-portfolio.com"></div>
            <div class="form-group"><label class="form-label">Location</label><input id="s-location" class="form-input" value="${esc(s.location||'India')}"></div>
            <div class="form-group"><label class="form-label">Availability</label>
              <select id="s-avail" class="form-select">
                ${['Immediate','Within 1 week','Within 2 weeks','Negotiable'].map(a=>`<option ${s.availability===a?'selected':''}>${a}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label class="form-label">Rate Preference</label><input id="s-rate" class="form-input" value="${esc(s.ratePreference||'Negotiable based on scope')}"></div>
          </div>
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">🛠️ Skills & Tools</div></div>
            <div class="form-group"><label class="form-label">Skills</label><textarea id="s-skills" class="form-textarea" style="min-height:90px">${esc(s.skills||'')}</textarea></div>
            <div class="form-group"><label class="form-label">Tools</label><input id="s-tools" class="form-input" value="${esc(s.tools||'')}"></div>
            <div class="form-group"><label class="form-label">Niche Experience</label><input id="s-niches" class="form-input" value="${esc(s.niches||'')}"></div>
          </div>
          <div class="card">
            <div class="card-header"><div class="card-title">🤖 AI Preferences</div></div>
            <div class="form-group">
              <label class="form-label">Proposal Tone Style</label>
              <select id="s-tone" class="form-select">
                ${['human, concise, confident, natural','casual and friendly','direct and bold','empathetic and collaborative'].map(t=>`<option ${s.aiTone===t?'selected':''}>${t}</option>`).join('')}
              </select>
              <div class="form-hint">This influences the AI proposal generator tone</div>
            </div>
            <div class="form-group">
              <label class="form-label">Compliance Mode</label>
              <div class="radio-group">
                <div class="radio-option selected">🛡️ Strict (recommended)</div>
                <div class="radio-option">⚖️ Standard</div>
              </div>
              <div class="form-hint">Strict mode: never draft email without explicit email in listing</div>
            </div>
          </div>
        </div>

        <!-- Analytics -->
        <div>
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">📊 Analytics Overview</div></div>
            ${metricRow('Total Listings Added', analytics.total)}
            ${metricRow('Proposals Generated', analytics.proposalReady)}
            ${metricRow('Applications Sent', analytics.applied)}
            ${metricRow('Replies Received', analytics.replied)}
            ${metricRow('Interviews', analytics.interviews)}
            ${metricRow('Won', analytics.won, '#10b981')}
            <div class="divider"></div>
            <div class="analytics-bar-row">${bar('Approval Rate', analytics.approvalRate)}</div>
            <div class="analytics-bar-row">${bar('Response Rate', analytics.responseRate)}</div>
            <div class="analytics-bar-row">${bar('Interview Rate', analytics.interviewRate)}</div>
            <div class="analytics-bar-row">${bar('Win Rate', analytics.winRate)}</div>
          </div>

          <div class="card mb-16">
            <div class="card-header"><div class="card-title">🏆 Best Performing Niches</div></div>
            ${Object.entries(nicheCounts).length ? Object.entries(nicheCounts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`
              <div class="analytics-bar-row">
                <div class="analytics-bar-label" style="min-width:160px">${esc(k)}</div>
                <div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${Math.min(v*33,100)}%"></div></div>
                <div class="analytics-bar-value">${v} won</div>
              </div>`).join('') : '<div style="font-size:12px;color:var(--text-muted)">No wins yet — data will appear as you win jobs</div>'}
          </div>

          <div class="card">
            <div class="card-header"><div class="card-title">⚙️ Data Management</div></div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn btn-secondary btn-sm" onclick="exportData()">📤 Export All Data (JSON)</button>
              <button class="btn btn-ghost btn-sm" onclick="importData()">📥 Import Data</button>
              <button class="btn btn-danger btn-sm" onclick="resetData()">🗑️ Reset All Data</button>
            </div>
            <div class="form-hint" style="margin-top:8px">Export keeps a full backup of all listings, clients, editors, templates, and settings.</div>
          </div>
        </div>
      </div>
    </div>`;

  if (window.innerWidth < 900) document.getElementById('settings-grid').style.gridTemplateColumns = '1fr';

  window.saveAllSettings = () => {
    const g = (id) => (document.getElementById(id)||{}).value || '';
    saveSettings({
      userName: g('s-name'), portfolioUrl: g('s-portfolio'),
      location: g('s-location'), availability: g('s-avail'),
      ratePreference: g('s-rate'), skills: g('s-skills'),
      tools: g('s-tools'), niches: g('s-niches'), aiTone: g('s-tone')
    });
    showToast('Settings saved!', 'success');
  };

  window.exportData = () => {
    const db = JSON.parse(localStorage.getItem('ytjobs_db')||'{}');
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ytjobs_backup_' + new Date().toISOString().slice(0,10) + '.json';
    a.click();
    showToast('Data exported!', 'success');
  };

  window.importData = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          localStorage.setItem('ytjobs_db', JSON.stringify(data));
          showToast('Data imported! Reloading…', 'success');
          setTimeout(() => location.reload(), 1200);
        } catch { showToast('Invalid JSON file', 'error'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  window.resetData = () => {
    if (confirm('⚠️ This will delete ALL data. Are you absolutely sure?')) {
      if (confirm('Really delete everything? This cannot be undone.')) {
        localStorage.removeItem('ytjobs_db');
        showToast('Data cleared. Reloading…', 'info');
        setTimeout(() => location.reload(), 1000);
      }
    }
  };
}

function metricRow(label, val, color = 'var(--text-primary)') {
  return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:12px">
    <span style="color:var(--text-muted)">${label}</span>
    <span style="font-weight:700;color:${color}">${val}</span>
  </div>`;
}

function bar(label, pct) {
  return `<div class="analytics-bar-label" style="min-width:130px">${label}</div>
    <div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${pct}%"></div></div>
    <div class="analytics-bar-value">${pct}%</div>`;
}

function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
