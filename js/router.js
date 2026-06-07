// ═══════════════════════════════════════════════════════════
// ROUTER.JS — Hash-based client-side router
// ═══════════════════════════════════════════════════════════

const routes = {};

function register(hash, renderer) {
  routes[hash] = renderer;
}

function navigate(hash) {
  window.location.hash = hash;
}

function getCurrentRoute() {
  return window.location.hash.replace('#', '') || 'dashboard';
}

function init(updateNav) {
  window.addEventListener('hashchange', () => {
    const route = getCurrentRoute();
    render(route);
    updateNav(route);
  });
  const route = getCurrentRoute();
  render(route);
  updateNav(route);
}

function render(route) {
  const parts = route.split('/');
  const base = parts[0];
  const param = parts[1] || null;

  const content = document.getElementById('main-content');
  if (!content) return;
  content.innerHTML = '';

  const renderer = routes[base] || routes['dashboard'];
  if (renderer) renderer(content, param);
}

export { register, navigate, init, getCurrentRoute };
