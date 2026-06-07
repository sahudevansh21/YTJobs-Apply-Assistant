// pages/clients.js
import { getAllClients, saveClient, deleteClient, getAllEditors, uid } from '../js/db.js';

export function renderClients(container) {
  const clients = getAllClients();
  const editors = getAllEditors();

  container.innerHTML = `
    <div class="section-wrapper">
      <div class="page-header">
        <div class="page-title"><h2>Clients</h2><p>${clients.length} active client${clients.length!==1?'s':''}</p></div>
        <button class="btn btn-primary" onclick="showClientForm()">+ Add Client</button>
      </div>
      <div id="clients-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
        ${clients.length ? clients.map(c => clientCard(c)).join('') : `
          <div class="empty-state" style="grid-column:1/-1">
            <span class="empty-icon">🤝</span><h3>No clients yet</h3>
            <p>Win a job then add your client here to track the relationship.</p>
            <button class="btn btn-primary" onclick="showClientForm()">+ Add Client</button>
          </div>`}
      </div>
    </div>

    <div id="client-form-panel" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(6px);z-index:200;align-items:center;justify-content:center;padding:20px">
      <div class="modal" style="max-width:600px">
        <div class="modal-header"><div class="modal-title" id="client-form-title">Add Client</div><button class="modal-close" onclick="closeClientForm()">✕</button></div>
        <div id="client-form-body">${clientForm(null, editors)}</div>
      </div>
    </div>`;

  window.showClientForm = (id) => {
    const c = id ? getAllClients().find(x=>x.id===id) : null;
    document.getElementById('client-form-title').textContent = c ? 'Edit Client' : 'Add Client';
    document.getElementById('client-form-body').innerHTML = clientForm(c, editors);
    document.getElementById('client-form-panel').style.display = 'flex';
    window._editClientId = id || null;
  };

  window.closeClientForm = () => { document.getElementById('client-form-panel').style.display = 'none'; };

  window.submitClient = () => {
    const get = (id) => (document.getElementById(id)||{}).value || '';
    const client = {
      id: window._editClientId || uid(),
      clientName: get('c-name'), channelName: get('c-channel'),
      niche: get('c-niche'), serviceSold: get('c-service'),
      value: get('c-value'), contractType: get('c-type'),
      startDate: get('c-start'), editorAssigned: get('c-editor'),
      paymentStatus: get('c-payment'), onboardingStatus: get('c-onboard'), notes: get('c-notes')
    };
    if (!client.clientName) return showToast('Client name required', 'warning');
    saveClient(client);
    showToast(window._editClientId ? 'Client updated' : 'Client added!', 'success');
    closeClientForm();
    renderClients(container);
  };

  window.deleteClientConfirm = (id) => {
    if (confirm('Delete this client?')) { deleteClient(id); renderClients(container); showToast('Client removed', 'info'); }
  };
}

function clientCard(c) {
  const statusColor = c.paymentStatus === 'Paid' ? 'var(--accent-green)' : c.paymentStatus === 'Pending' ? 'var(--accent-orange)' : 'var(--text-muted)';
  return `
    <div class="client-card" onclick="showClientForm('${c.id}')">
      <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:12px">
        <div>
          <div class="client-name">${esc(c.clientName)}</div>
          <div class="client-channel">📺 ${esc(c.channelName)}</div>
        </div>
        <span class="badge badge-${c.onboardingStatus==='Active'?'green':'gray'}">${esc(c.onboardingStatus)}</span>
      </div>
      <div class="client-value">${esc(c.value)}</div>
      <div class="client-type">${esc(c.contractType)} · ${esc(c.niche)}</div>
      <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
        ${sf('Service', c.serviceSold)} ${sf('Editor', c.editorAssigned||'—')}
        ${sf('Payment', c.paymentStatus, statusColor)} ${sf('Since', c.startDate)}
      </div>
      <div style="margin-top:12px;display:flex;gap:6px" onclick="event.stopPropagation()">
        <button class="btn btn-ghost btn-sm" onclick="showClientForm('${c.id}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteClientConfirm('${c.id}')">Delete</button>
      </div>
    </div>`;
}

function clientForm(c, editors) {
  const v = (f) => c ? (c[f]||'') : '';
  return `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Client Name<span class="req">*</span></label><input id="c-name" class="form-input" value="${esc(v('clientName'))}" placeholder="Alex Turner"></div>
      <div class="form-group"><label class="form-label">Channel Name</label><input id="c-channel" class="form-input" value="${esc(v('channelName'))}" placeholder="TechWithAlex"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Niche</label><input id="c-niche" class="form-input" value="${esc(v('niche'))}" placeholder="Tech, Lifestyle…"></div>
      <div class="form-group"><label class="form-label">Contract Type</label>
        <select id="c-type" class="form-select"><option ${v('contractType')==='Retainer'?'selected':''}>Retainer</option><option ${v('contractType')==='One-time'?'selected':''}>One-time</option></select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Value</label><input id="c-value" class="form-input" value="${esc(v('value'))}" placeholder="$800/month"></div>
      <div class="form-group"><label class="form-label">Start Date</label><input id="c-start" class="form-input" type="date" value="${v('startDate')}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Service Sold</label><input id="c-service" class="form-input" value="${esc(v('serviceSold'))}" placeholder="Long-form editing + Thumbnails"></div>
      <div class="form-group"><label class="form-label">Editor Assigned</label>
        <select id="c-editor" class="form-select">
          <option value="">— None —</option>
          ${editors.map(e=>`<option ${v('editorAssigned')===e.name?'selected':''}>${esc(e.name)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Payment Status</label>
        <select id="c-payment" class="form-select"><option ${v('paymentStatus')==='Paid'?'selected':''}>Paid</option><option ${v('paymentStatus')==='Pending'?'selected':''}>Pending</option><option ${v('paymentStatus')==='Overdue'?'selected':''}>Overdue</option></select>
      </div>
      <div class="form-group"><label class="form-label">Onboarding Status</label>
        <select id="c-onboard" class="form-select"><option ${v('onboardingStatus')==='Active'?'selected':''}>Active</option><option ${v('onboardingStatus')==='Onboarding'?'selected':''}>Onboarding</option><option ${v('onboardingStatus')==='Paused'?'selected':''}>Paused</option><option ${v('onboardingStatus')==='Ended'?'selected':''}>Ended</option></select>
      </div>
    </div>
    <div class="form-group"><label class="form-label">Notes</label><textarea id="c-notes" class="form-textarea" style="min-height:70px">${esc(v('notes'))}</textarea></div>
    <div class="flex gap-8">
      <button class="btn btn-primary" onclick="submitClient()">💾 Save Client</button>
      <button class="btn btn-ghost" onclick="closeClientForm()">Cancel</button>
    </div>`;
}

function sf(l,v,color='var(--text-primary)'){return `<div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0;border-bottom:1px solid var(--border)"><span style="color:var(--text-muted)">${l}</span><span style="color:${color};font-weight:600">${esc(v||'—')}</span></div>`;}
function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
