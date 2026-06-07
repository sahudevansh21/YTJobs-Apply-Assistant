// pages/templates.js
import { getAllTemplates, saveTemplate } from '../js/db.js';

const TYPE_LABELS = {
  platform_application: '🌐 Platform Application',
  email_application: '📧 Email Application',
  followup: '📬 Follow-up',
  test_task: '📝 Test Task Reply',
  onboarding: '🤝 Onboarding Reply',
  interview_confirm: '🎙️ Interview Confirm'
};

export function renderTemplates(container) {
  const templates = getAllTemplates();

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Templates</h2><p>Editable message templates for every stage of the workflow</p></div>
        <button class="btn btn-primary" onclick="showNewTemplate()">+ New Template</button>
      </div>
      <div id="templates-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px">
        ${templates.map(t => templateCard(t)).join('')}
      </div>
    </div>

    <div id="tpl-form-panel" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(6px);z-index:200;align-items:center;justify-content:center;padding:20px">
      <div class="modal" style="max-width:660px">
        <div class="modal-header"><div class="modal-title" id="tpl-form-title">Edit Template</div><button class="modal-close" onclick="closeTplForm()">✕</button></div>
        <div id="tpl-form-body"></div>
      </div>
    </div>`;

  window.editTemplate = (id) => {
    const t = getAllTemplates().find(x=>x.id===id);
    if (!t) return;
    document.getElementById('tpl-form-title').textContent = 'Edit: ' + t.name;
    document.getElementById('tpl-form-body').innerHTML = `
      <div class="form-group"><label class="form-label">Template Name</label><input id="tpl-name" class="form-input" value="${esc(t.name)}"></div>
      <div class="form-group"><label class="form-label">Type</label>
        <select id="tpl-type" class="form-select">
          ${Object.entries(TYPE_LABELS).map(([k,v])=>`<option value="${k}" ${t.type===k?'selected':''}>${v}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Content <span style="color:var(--text-muted);font-weight:400">— use [CREATOR_NAME], [PROPOSAL_TEXT], [PORTFOLIO_URL] as placeholders</span></label>
        <textarea id="tpl-content" class="form-textarea" style="min-height:220px">${esc(t.content)}</textarea>
      </div>
      <div style="display:flex;gap:8px;justify-content:space-between;align-items:center">
        <div class="flex gap-8">
          <button class="btn btn-primary" onclick="saveTpl('${id}')">💾 Save Template</button>
          <button class="btn btn-ghost" onclick="closeTplForm()">Cancel</button>
        </div>
        <button class="copy-btn" onclick="copyText(document.getElementById('tpl-content').value,this)">Copy Content</button>
      </div>`;
    document.getElementById('tpl-form-panel').style.display = 'flex';
  };

  window.showNewTemplate = () => {
    document.getElementById('tpl-form-title').textContent = 'New Template';
    document.getElementById('tpl-form-body').innerHTML = `
      <div class="form-group"><label class="form-label">Template Name</label><input id="tpl-name" class="form-input" placeholder="e.g. Follow-up 3"></div>
      <div class="form-group"><label class="form-label">Type</label>
        <select id="tpl-type" class="form-select">
          ${Object.entries(TYPE_LABELS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Content</label>
        <textarea id="tpl-content" class="form-textarea" style="min-height:200px" placeholder="Write your template here…"></textarea>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-primary" onclick="saveTpl(null)">💾 Create Template</button>
        <button class="btn btn-ghost" onclick="closeTplForm()">Cancel</button>
      </div>`;
    document.getElementById('tpl-form-panel').style.display = 'flex';
  };

  window.saveTpl = (id) => {
    const name = document.getElementById('tpl-name').value.trim();
    const type = document.getElementById('tpl-type').value;
    const content = document.getElementById('tpl-content').value;
    if (!name) return showToast('Name required', 'warning');
    saveTemplate({ id: id || ('tpl_'+Date.now()), name, type, content });
    showToast('Template saved!', 'success');
    closeTplForm();
    renderTemplates(container);
  };

  window.closeTplForm = () => { document.getElementById('tpl-form-panel').style.display = 'none'; };
}

function templateCard(t) {
  const preview = (t.content||'').substring(0,180) + ((t.content||'').length > 180 ? '…' : '');
  return `
    <div class="template-card">
      <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:6px">
        <div>
          <div class="template-name">${esc(t.name)}</div>
          <div class="template-type">${TYPE_LABELS[t.type]||t.type}</div>
        </div>
        <div class="flex gap-8">
          <button class="copy-btn" onclick="copyText(${JSON.stringify(t.content)},this)">Copy</button>
        </div>
      </div>
      <div class="template-preview">${esc(preview)}</div>
      <div style="margin-top:10px">
        <button class="btn btn-ghost btn-sm" onclick="editTemplate('${t.id}')">✏️ Edit Template</button>
      </div>
    </div>`;
}

function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
