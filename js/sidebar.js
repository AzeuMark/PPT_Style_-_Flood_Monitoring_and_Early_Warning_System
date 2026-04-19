/* ============================================
   FloodGuard Presentation — Sidebar & Eye Toggle
   Additional sidebar logic
   ============================================ */

(function () {
  'use strict';

  // Sidebar auto-close on small screens when navigating
  function handleResize() {
    if (window.innerWidth < 768) {
      const sidebar = document.querySelector('.sidebar');
      const toggle = document.getElementById('sidebar-toggle');
      const overlay = document.querySelector('.sidebar-overlay');
      if (sidebar) sidebar.classList.remove('open');
      if (toggle) toggle.classList.remove('shifted');
      if (overlay) overlay.classList.remove('active');
    }
  }

  window.addEventListener('resize', handleResize);
})();
