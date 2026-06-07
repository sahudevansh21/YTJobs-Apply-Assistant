// pages/editors.js
import { getAllEditors, saveEditor, deleteEditor, uid } from '../js/db.js';

export function renderEditors(container) {
  const editors = getAllEditors();

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Editors</h2><p>${editors.filter(e=>e.active&&e.availability==='Available').length} available now</p></div>
        <button class="btn btn-primary" onclick="showEditorForm()">+ Add Editor</button>
      </div>
      <div id="editors-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px">
        ${editors.length ? editors.map(e => editorCard(e)).join('') : `
          <div class="empty-state" style="grid-column:1/-1">
            <span class="empty-icon">🎬</span><h3>No editors yet</h3>
            <p>Add editors to your roster for job matching and assignment.</p>
            <button class="btn btn-primary" onclick="showEditorForm()">+ Add Editor</button>
          </div>`}
      </div>
    </div>

    <div id="editor-form-panel" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(6px);z-index:200;align-items:center;justify-content:center;padding:20px">
      <div class="modal" style="max-width:580px">
        <div class="modal-header"><div class="modal-title" id="editor-form-title">Add Editor</div><button class="modal-close" onclick="closeEditorForm()">✕</button></div>
        <div id="editor-form-body">${editorForm(null)}</div>
      </div>
    </div>`;

  window.showEditorForm = (id) => {
    const e = id ? getAllEditors().find(x=>x.id===id) : null;
    document.getElementById('editor-form-title').textContent = e ? 'Edit Editor' : 'Add Editor';
    document.getElementById('editor-form-body').innerHTML = editorForm(e);
    document.getElementById('editor-form-panel').style.display = 'flex';
    window._editEditorId = id || null;
  };

  window.closeEditorForm = () => { document.getElementById('editor-form-panel').style.display = 'none'; };

  window.submitEditor = () => {
    const get = (id) => (document.getElementById(id)||{}).value || '';
    const editor = {
      id: window._editEditorId || uid(),
      name: get('e-name'), location: get('e-loc'),
      skillLevel: get('e-skill'), availability: get('e-avail'),
      specialties: get('e-specs').split(',').map(s=>s.trim()).filter(Boolean),
      nicheStrengths: get('e-niches').split(',').map(s=>s.trim()).filter(Boolean),
      pricePerVideo: get('e-price'), turnaround: get('e-turn'),
      qualityRating: parseFloat(get('e-rating'))||0,
      portfolio: get('e-portfolio'),
      workload: parseInt(get('e-workload'))||0,
      active: document.getElementById('e-active')?.checked !== false
    };
    if (!editor.name) return showToast('Editor name required', 'warning');
    saveEditor(editor);
    showToast('Editor saved!', 'success');
    closeEditorForm();
    renderEditors(container);
  };

  window.deleteEditorConfirm = (id) => {
    if (confirm('Remove this editor?')) { deleteEditor(id); renderEditors(container); showToast('Editor removed', 'info'); }
  };
}

function editorCard(e) {
  const stars = '★'.repeat(Math.round(e.qualityRating||0)) + '☆'.repeat(5-Math.round(e.qualityRating||0));
  const availColor = e.availability==='Available'?'var(--accent-green)':e.availability==='Busy'?'var(--accent-orange)':'var(--text-muted)';
  return `
    <div class="editor-card" onclick="showEditorForm('${e.id}')">
      <div class="editor-avatar">${(e.name||'?')[0]}</div>
      <div class="editor-name">${esc(e.name)}</div>
      <div class="editor-location">${esc(e.location)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
        <span class="badge badge-${e.availability==='Available'?'green':e.availability==='Busy'?'orange':'gray'}">${esc(e.availability)}</span>
        <span class="badge badge-purple">${esc(e.skillLevel)}</span>
        ${!e.active?'<span class="badge badge-gray">Inactive</span>':''}
      </div>
      <div style="font-size:11px;color:var(--accent-orange);margin-bottom:8px">${stars} (${e.qualityRating||0})</div>
      <div class="editor-stats">
        <div class="editor-stat-item"><div class="editor-stat-val">${esc(e.pricePerVideo||'—')}</div><div class="editor-stat-lbl">Per Video</div></div>
        <div class="editor-stat-item"><div class="editor-stat-val">${esc(e.turnaround||'—')}</div><div class="editor-stat-lbl">Turnaround</div></div>
      </div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:8px">${(e.specialties||[]).map(s=>`<span class="badge badge-gray" style="margin-right:3px;font-size:9px">${esc(s)}</span>`).join('')}</div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:4px">Active jobs: ${e.workload||0}</div>
      <div style="margin-top:10px;display:flex;gap:6px" onclick="event.stopPropagation()">
        <button class="btn btn-ghost btn-sm" onclick="showEditorForm('${e.id}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEditorConfirm('${e.id}')">Remove</button>
      </div>
    </div>`;
}

function editorForm(e) {
  const v = (f) => e ? (e[f]||'') : '';
  return `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Name<span class="req">*</span></label><input id="e-name" class="form-input" value="${esc(v('name'))}" placeholder="Arjun Mehta"></div>
      <div class="form-group"><label class="form-label">Location</label><input id="e-loc" class="form-input" value="${esc(v('location'))}" placeholder="Mumbai, India"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Skill Level</label>
        <select id="e-skill" class="form-select">
          ${['Junior','Intermediate','Senior','Expert'].map(s=>`<option ${v('skillLevel')===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Availability</label>
        <select id="e-avail" class="form-select">
          ${['Available','Busy','Unavailable'].map(s=>`<option ${v('availability')===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Specialties (comma-separated)</label><input id="e-specs" class="form-input" value="${esc((e?.specialties||[]).join(', '))}" placeholder="Long-form, Color Grading"></div>
      <div class="form-group"><label class="form-label">Niche Strengths</label><input id="e-niches" class="form-input" value="${esc((e?.nicheStrengths||[]).join(', '))}" placeholder="Tech, Education"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Price/Video</label><input id="e-price" class="form-input" value="${esc(v('pricePerVideo'))}" placeholder="₹3,500"></div>
      <div class="form-group"><label class="form-label">Turnaround</label><input id="e-turn" class="form-input" value="${esc(v('turnaround'))}" placeholder="48 hrs"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Quality Rating (1–5)</label><input id="e-rating" class="form-input" type="number" min="1" max="5" step="0.1" value="${v('qualityRating')||'4'}"></div>
      <div class="form-group"><label class="form-label">Active Workload</label><input id="e-workload" class="form-input" type="number" min="0" value="${v('workload')||'0'}"></div>
    </div>
    <div class="form-group"><label class="form-label">Portfolio URL</label><input id="e-portfolio" class="form-input" type="url" value="${esc(v('portfolio'))}" placeholder="https://..."></div>
    <div class="form-group" style="flex-direction:row;align-items:center;gap:10px">
      <input id="e-active" type="checkbox" ${(!e||e.active!==false)?'checked':''} style="width:16px;height:16px">
      <label class="form-label" style="margin:0">Active (visible for matching)</label>
    </div>
    <div class="flex gap-8">
      <button class="btn btn-primary" onclick="submitEditor()">💾 Save Editor</button>
      <button class="btn btn-ghost" onclick="closeEditorForm()">Cancel</button>
    </div>`;
}

function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
