// ═══════════════════════════════════════════════════════════
// APP.JS — Main entry: UI rendering, toast, modal, nav
// ═══════════════════════════════════════════════════════════

import { seedDB, getAnalytics, getAllListings } from './db.js';
import * as Router from './router.js';
import { renderDashboard } from '../pages/dashboard.js';
import { renderInbox } from '../pages/inbox.js';
import { renderExtractor } from '../pages/extractor.js';
import { renderProposals } from '../pages/proposals.js';
import { renderApproval } from '../pages/approval.js';
import { renderPipeline } from '../pages/pipeline.js';
import { renderClients } from '../pages/clients.js';
import { renderEditors } from '../pages/editors.js';
import { renderTemplates } from '../pages/templates.js';
import { renderSettings } from '../pages/settings.js';

seedDB();

// ─── NAV CONFIG ──────────────────────────────────────────
const NAV = [
  { hash: 'dashboard',  icon: '🏠', label: 'Dashboard',    section: 'main' },
  { hash: 'inbox',      icon: '📥', label: 'Listings Inbox', section: 'main', badgeKey: 'new' },
  { hash: 'extractor',  icon: '🔍', label: 'Extractor',    section: 'main' },
  { hash: 'proposals',  icon: '✍️', label: 'Proposals',    section: 'main' },
  { hash: 'approval',   icon: '✅', label: 'Approval Queue', section: 'main', badgeKey: 'pendingApproval', badgeColor: 'orange' },
  { hash: 'pipeline',   icon: '📊', label: 'Pipeline',     section: 'main' },
  null, // divider
  { hash: 'clients',    icon: '🤝', label: 'Clients',      section: 'data' },
  { hash: 'editors',    icon: '🎬', label: 'Editors',      section: 'data' },
  { hash: 'templates',  icon: '📝', label: 'Templates',    section: 'data' },
  { hash: 'settings',   icon: '⚙️', label: 'Settings',     section: 'data' }
];

const SECTION_TITLES = {
  dashboard: 'Dashboard', inbox: 'Listings Inbox', extractor: 'Listing Extractor',
  proposals: 'Proposal Generator', approval: 'Approval Queue',
  pipeline: 'Applications Pipeline', clients: 'Clients', editors: 'Editors',
  templates: 'Templates', settings: 'Settings'
};

// ─── SIDEBAR BUILD ────────────────────────────────────────
function buildSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-icon">🎯</div>
      <div class="logo-text">
        <h1>YTJobs Intelligence</h1>
        <p>NLP & IR System</p>
      </div>
    </div>
    <nav class="sidebar-nav" id="sidebar-nav"></nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="user-avatar">D</div>
        <div class="user-info">
          <div class="user-name">Devansh</div>
          <div class="user-role">YouTube Editor · India</div>
        </div>
      </div>
    </div>`;

  const nav = document.getElementById('sidebar-nav');
  let lastSection = '';
  NAV.forEach(item => {
    if (!item) { nav.innerHTML += `<div style="height:8px"></div>`; return; }
    if (item.section !== lastSection) {
      lastSection = item.section;
      nav.innerHTML += `<div class="nav-section-label">${item.section === 'main' ? 'Workflow' : 'Data & Config'}</div>`;
    }
    nav.innerHTML += `
      <div class="nav-item" data-hash="${item.hash}" onclick="Router.navigate('${item.hash}')">
        <span class="nav-icon">${item.icon}</span>
        <span>${item.label}</span>
        ${item.badgeKey ? `<span class="nav-badge ${item.badgeColor||''}" id="badge-${item.badgeKey}">0</span>` : ''}
      </div>`;
  });
}

function updateNav(route) {
  const base = route.split('/')[0];
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.hash === base);
  });
  const topTitle = document.getElementById('topbar-title');
  if (topTitle) topTitle.textContent = SECTION_TITLES[base] || base;
  updateBadges();
}

function updateBadges() {
  const stats = getAnalytics();
  const newCount = getAllListings({ status: 'New' }).length;
  const el1 = document.getElementById('badge-new');
  const el2 = document.getElementById('badge-pendingApproval');
  if (el1) { el1.textContent = newCount; el1.style.display = newCount ? '' : 'none'; }
  if (el2) { el2.textContent = stats.pendingApproval; el2.style.display = stats.pendingApproval ? '' : 'none'; }
}

// ─── TOPBAR ───────────────────────────────────────────────
function buildTopbar() {
  document.getElementById('topbar').innerHTML = `
    <div class="topbar-title" id="topbar-title">Dashboard</div>
    <div class="topbar-actions">
      <div class="topbar-search">
        <span>🔍</span>
        <input type="text" placeholder="Search listings…" id="global-search" oninput="handleSearch(this.value)">
      </div>
      <button class="btn btn-primary btn-sm" onclick="Router.navigate('inbox')">+ Add Listing</button>
    </div>`;
}

// ─── TOAST ────────────────────────────────────────────────
window.showToast = function(msg, type = 'info', dur = 3200) {
  const icons = { success: '✅', warning: '⚠️', error: '❌', info: '💡' };
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]||'💡'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => {
    t.style.animation = 'fadeOutToast 0.3s ease forwards';
    setTimeout(() => t.remove(), 320);
  }, dur);
};

// ─── MODAL ────────────────────────────────────────────────
window.openModal = function(titleHTML, bodyHTML, footerHTML = '') {
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-content').innerHTML = `
    <div class="modal-header">
      <div class="modal-title">${titleHTML}</div>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">${bodyHTML}</div>
    ${footerHTML ? `<div class="modal-footer" style="margin-top:20px;display:flex;gap:8px;justify-content:flex-end">${footerHTML}</div>` : ''}`;
};

window.closeModal = function() {
  document.getElementById('modal-overlay').classList.add('hidden');
};

// ─── SEARCH ───────────────────────────────────────────────
window.handleSearch = function(q) {
  if (q.length > 1) Router.navigate('inbox?q=' + encodeURIComponent(q));
};

// ─── COPY ─────────────────────────────────────────────────
window.copyText = function(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    if (btn) { btn.textContent = '✓ Copied'; btn.classList.add('copied'); setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1800); }
    showToast('Copied to clipboard', 'success', 1800);
  });
};

// ─── ROUTE REGISTRY ───────────────────────────────────────
Router.register('dashboard', renderDashboard);
Router.register('inbox',     renderInbox);
Router.register('extractor', renderExtractor);
Router.register('proposals', renderProposals);
Router.register('approval',  renderApproval);
Router.register('pipeline',  renderPipeline);
Router.register('clients',   renderClients);
Router.register('editors',   renderEditors);
Router.register('templates', renderTemplates);
Router.register('settings',  renderSettings);

// Make Router available globally for nav links
window.Router = Router;

// ─── INIT ─────────────────────────────────────────────────
buildSidebar();
buildTopbar();
Router.init(updateNav);
window.updateBadges = updateBadges;
