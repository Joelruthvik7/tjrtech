/* ==========================================================================
   TJR TECH — SHARED RESPONSIVE DRAWER CONTROLLER
   Manages mobile sidebar hamburger menu, tablet/mobile right inspector
   slide-over drawer, backdrop dim, and accessible close controls.
   ========================================================================== */
(function initTjrResponsive() {
  const SHELL = document.getElementById('appShell');
  const SIDEBAR = document.getElementById('appSidebar');
  const RIGHT_PANEL = document.querySelector('.app-right-panel');
  const MENU_BTN = document.getElementById('mobileMenuToggle');
  const PANEL_BTN = document.getElementById('togglePanelBtn');

  if (!SHELL) return;

  const isDrawerBreakpoint = () => window.innerWidth <= 1100;
  const isSidebarDrawer = () => window.innerWidth <= 768;

  // 1. Create shared backdrop dim overlay
  let backdrop = document.querySelector('.responsive-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'responsive-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    SHELL.appendChild(backdrop);
  }

  function syncBackdrop() {
    const sidebarOpen = isSidebarDrawer() && SIDEBAR && SIDEBAR.classList.contains('mobile-open');
    const panelOpen = isDrawerBreakpoint() && SHELL.classList.contains('panel-open');
    backdrop.classList.toggle('active', Boolean(sidebarOpen || panelOpen));
  }

  function closeAllDrawers() {
    if (SIDEBAR) SIDEBAR.classList.remove('mobile-open');
    SHELL.classList.remove('panel-open');
    syncBackdrop();
  }

  // 2. Add close header inside mobile sidebar drawer
  if (SIDEBAR && !SIDEBAR.querySelector('.sidebar-drawer-header')) {
    const header = document.createElement('div');
    header.className = 'sidebar-drawer-header';
    header.innerHTML =
      '<span class="sidebar-drawer-label">NAVIGATION</span>' +
      '<button type="button" class="drawer-close-btn" aria-label="Close navigation menu">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      '</button>';
    header.querySelector('.drawer-close-btn').addEventListener('click', closeAllDrawers);
    SIDEBAR.insertBefore(header, SIDEBAR.firstChild);
  }

  // 3. Add close button inside right Inspector drawer header
  if (RIGHT_PANEL && !RIGHT_PANEL.querySelector('.drawer-close-btn')) {
    const panelHeader = RIGHT_PANEL.querySelector('.panel-header');
    if (panelHeader) {
      const existingClose = panelHeader.querySelector('button[onclick*="toggleRightPanel"]');
      if (existingClose) {
        existingClose.classList.add('drawer-close-btn');
        existingClose.setAttribute('aria-label', 'Close inspector panel');
      } else {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'drawer-close-btn';
        closeBtn.setAttribute('aria-label', 'Close inspector panel');
        closeBtn.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        closeBtn.addEventListener('click', closeAllDrawers);
        panelHeader.appendChild(closeBtn);
      }
    }
  }

  // 4. Add concise "Info" label inside right-panel toggle button for mobile
  if (PANEL_BTN && !PANEL_BTN.querySelector('.inspector-toggle-label')) {
    PANEL_BTN.setAttribute('aria-label', 'Toggle Info / Inspector panel');
    const lbl = document.createElement('span');
    lbl.className = 'inspector-toggle-label';
    lbl.textContent = 'Info';
    PANEL_BTN.appendChild(lbl);
  }

  // 5. Unified right-panel toggle (overrides per-page stubs safely)
  function handleRightPanelToggle() {
    if (isDrawerBreakpoint()) {
      const willOpen = !SHELL.classList.contains('panel-open');
      if (SIDEBAR) SIDEBAR.classList.remove('mobile-open');
      SHELL.classList.toggle('panel-open', willOpen);
    } else {
      SHELL.classList.toggle('panel-collapsed');
    }
    syncBackdrop();
  }

  window.toggleRightPanel = handleRightPanelToggle;

  if (PANEL_BTN) {
    PANEL_BTN.addEventListener(
      'click',
      function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleRightPanelToggle();
      },
      true
    );
  }

  // 6. Unified mobile sidebar hamburger toggle
  if (MENU_BTN && SIDEBAR) {
    MENU_BTN.addEventListener(
      'click',
      function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const willOpen = !SIDEBAR.classList.contains('mobile-open');
        SHELL.classList.remove('panel-open');
        SIDEBAR.classList.toggle('mobile-open', willOpen);
        syncBackdrop();
      },
      true
    );

    // Close sidebar drawer after clicking a link inside it on mobile
    SIDEBAR.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        if (isSidebarDrawer()) closeAllDrawers();
      });
    });
  }

  // 7. Close drawers on backdrop click or Escape key
  backdrop.addEventListener('click', closeAllDrawers);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDrawers();
  });

  // 8. Clean up drawer states when crossing breakpoints
  window.addEventListener('resize', () => {
    if (!isSidebarDrawer() && SIDEBAR) {
      SIDEBAR.classList.remove('mobile-open');
    }
    if (!isDrawerBreakpoint()) {
      SHELL.classList.remove('panel-open');
    }
    syncBackdrop();
  });
})();
