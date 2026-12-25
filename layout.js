/* =========================================================
   CareerConnect — Working Navigation, Notifications & Shell
   Fixes Sidebar Navigation, Mobile Drawer & Interactive Bell
   ========================================================= */

const CC_LOGO_SVG = `
<svg class="brand-logo-svg" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ccGrad" x1="4" y1="6" x2="40" y2="38" gradientUnits="userSpaceOnUse">
      <stop stop-color="#4F46E5"/>
      <stop offset="1" stop-color="#0D9488"/>
    </linearGradient>
  </defs>
  <circle cx="9" cy="11" r="2.7" stroke="#4F46E5" stroke-width="2" fill="#fff"/>
  <circle cx="35" cy="11" r="2.7" stroke="#0D9488" stroke-width="2" fill="#fff"/>
  <circle cx="9" cy="33" r="2.7" stroke="#4F46E5" stroke-width="2" fill="#fff"/>
  <circle cx="35" cy="33" r="2.7" stroke="#0D9488" stroke-width="2" fill="#fff"/>
  <path d="M11.2 12.6L16.5 16M32.8 12.6L27.5 16M11.2 31.4L16.5 27.5M32.8 31.4L27.5 27.5" stroke="url(#ccGrad)" stroke-width="2" stroke-linecap="round"/>
  <path d="M22 12L33 17.5L22 23L11 17.5L22 12Z" stroke="url(#ccGrad)" stroke-width="2.2" stroke-linejoin="round" fill="#EEF2FF"/>
  <path d="M15.5 20.5V26.5C15.5 28.4 18.4 30 22 30C25.6 30 28.5 28.4 28.5 26.5V20.5" stroke="url(#ccGrad)" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

const STUDENT_NAV = [
  { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'bi-grid' },
  { id: 'feed', label: 'Community Feed', href: 'feed.html', icon: 'bi-newspaper' },
  { id: 'messages', label: 'Messages', href: 'messages.html', icon: 'bi-chat-dots', badgeKey: 'unreadMessages' },
  { id: 'learning', label: 'Learning Hub', href: 'learning.html', icon: 'bi-book' },
  { id: 'skills', label: 'Skill Development', href: 'skills.html', icon: 'bi-graph-up-arrow' },
  { id: 'projects', label: 'Project Hub', href: 'projects.html', icon: 'bi-folder2-open' },
  { id: 'collaborate', label: 'Collaboration Hub', href: 'collaborate.html', icon: 'bi-people' },
  { id: 'portfolio', label: 'Portfolio Hub', href: 'portfolio.html', icon: 'bi-briefcase' },
  { id: 'internships', label: 'Internship Hub', href: 'internships.html', icon: 'bi-suitcase-lg' }
];

const ADMIN_NAV = [
  { id: 'admin-overview', label: 'Admin Overview', href: 'admin-overview.html', icon: 'bi-grid' },
  { id: 'admin-projects', label: 'Manage Projects', href: 'admin-projects.html', icon: 'bi-folder-check' },
  { id: 'admin-datasets', label: 'Dataset Registry', href: 'admin-datasets.html', icon: 'bi-database' },
  { id: 'admin-internships', label: 'Approve Internships', href: 'admin-internships.html', icon: 'bi-briefcase', badgeKey: 'pendingInternships' },
  { id: 'admin-courses', label: 'Manage Courses', href: 'admin-courses.html', icon: 'bi-book' },
  { id: 'admin-analytics', label: 'Student Analytics', href: 'admin-analytics.html', icon: 'bi-bar-chart-line' },
  { id: 'admin-users', label: 'User Roles', href: 'admin-users.html', icon: 'bi-people' },
  { id: 'feed', label: 'Community Feed', href: 'feed.html', icon: 'bi-newspaper' },
  { id: 'messages', label: 'Messages', href: 'messages.html', icon: 'bi-chat-dots', badgeKey: 'unreadMessages' }
];

function renderAppShell({ mode = 'student', activePage = 'dashboard', title = '', subtitle = '', searchPlaceholder = '', searchId = '', rightButtonsHtml = '' }) {
  // Real Sign-Out Auth Guard: if explicitly signed out, send to login
  if (API.isSignedOut()) {
    window.location.href = 'index.html';
    return;
  }

  const state = getCCState();
  const isAdmin = mode === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : STUDENT_NAV;
  const pendingInternCount = state.adminInternQueue.filter(p => p.status === 'Pending').length;
  const unreadMsgCount = Object.values(state.conversations).reduce((sum, c) => sum + (c.unread || 0), 0);

  const userName = isAdmin ? state.adminProfile.name : state.currentUser.name;
  const userRole = isAdmin ? '(Admin)' : '(Student)';
  const avatarSrc = getAvatarUrl(isAdmin ? 'meera_admin' : state.currentUser.avatarKey);
  const settingsHref = isAdmin ? 'admin-settings.html' : 'settings.html';
  const publicHref = isAdmin ? 'faculty.html' : `profile.html?u=${state.currentUser.slug}`;
  const isSettingsActive = activePage === 'settings' || activePage === 'admin-settings';

  // Render Sidebar
  const sidebarEl = document.getElementById('cc-sidebar');
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <a href="${isAdmin ? 'admin-overview.html' : 'dashboard.html'}" class="sidebar-brand">
        ${CC_LOGO_SVG}
        <div>
          <div class="brand-title">CareerConnect</div>
          ${isAdmin
            ? `<span class="admin-mode-pill">Admin Mode</span>`
            : `<span class="brand-subtitle">Your Career Pathway</span>`
          }
        </div>
      </a>
      <nav class="sidebar-nav" aria-label="Primary Navigation">
        ${navItems.map(item => {
          let badge = '';
          if (item.badgeKey === 'pendingInternships' && pendingInternCount > 0) {
            badge = `<span class="nav-badge-amber" id="sidebar-pending-badge">${pendingInternCount}</span>`;
          } else if (item.badgeKey === 'unreadMessages' && unreadMsgCount > 0) {
            badge = `<span class="nav-badge-indigo" id="sidebar-msg-badge">${unreadMsgCount}</span>`;
          }
          return `
            <a href="${item.href}" class="nav-item-link ${activePage === item.id ? 'active' : ''}">
              <span class="nav-left"><i class="bi ${item.icon}"></i><span>${item.label}</span></span>
              ${badge}
            </a>`;
        }).join('')}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user-row">
          <a href="${publicHref}" class="sidebar-user-info" title="Open Public Profile">
            <img src="${avatarSrc}" alt="${userName}" class="avatar-img" width="38" height="38">
            <div style="min-width:0">
              <div class="sidebar-user-name">${userName}</div>
              <div class="sidebar-user-role">${userRole}</div>
            </div>
          </a>
          <a href="${settingsHref}" class="settings-icon-btn ${isSettingsActive ? 'active' : ''}" title="Settings">
            <i class="bi bi-gear fs-5"></i>
          </a>
        </div>
        <button type="button" class="signout-btn" id="cc-signout-btn">
          <i class="bi bi-box-arrow-right"></i>
          <span>Sign Out</span>
        </button>
      </div>
    `;
  }

  // Notifications data
  const notifKey = isAdmin ? 'admin' : 'student';
  const notifList = state.notifications[notifKey] || [];
  const unreadNotifCount = notifList.filter(n => n.unread).length;

  const searchHtml = searchPlaceholder
    ? `<div class="search-box"><i class="bi bi-search"></i><input id="${searchId}" type="text" placeholder="${searchPlaceholder}"></div>`
    : '';

  const topbarEl = document.getElementById('cc-topbar');
  if (topbarEl) {
    topbarEl.innerHTML = `
      <div class="topbar-title-group">
        <button type="button" class="mobile-menu-btn" id="cc-mobile-toggle" aria-label="Toggle Menu">
          <i class="bi bi-list fs-4"></i>
        </button>
        <div>
          <h1 class="page-title">${title}</h1>
          ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ''}
        </div>
      </div>
      <div class="topbar-actions">
        ${searchHtml}
        ${rightButtonsHtml}
        <div class="notif-wrap">
          <button type="button" class="notif-btn" id="cc-notif-btn" title="Notifications" aria-expanded="false">
            <i class="bi bi-bell fs-5"></i>
            <span class="notif-count" id="cc-notif-badge" style="${unreadNotifCount ? '' : 'display:none'}">${unreadNotifCount}</span>
          </button>
        </div>
        <a href="${publicHref}" class="avatar-wrap avatar-online" title="Open Public Profile">
          <img src="${avatarSrc}" alt="${userName}" class="avatar-img" width="38" height="38">
        </a>
      </div>
    `;
  }

  function renderNotifications() {
    const s = getCCState();
    const list = s.notifications[notifKey] || [];
    const unread = list.filter(n => n.unread).length;
    const badge = document.getElementById('cc-notif-badge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'flex' : 'none';
    }
    const listEl = document.getElementById('cc-notif-list');
    if (listEl) {
      listEl.innerHTML = list.map(n => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="openNotification('${notifKey}', ${n.id})">
          <div style="width:32px;height:32px;border-radius:9px;background:#EEF2FF;color:#4F46E5;display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <i class="bi ${n.icon}"></i>
          </div>
          <div class="flex-grow-1">
            <div class="fw-semibold" style="font-size:13px">${n.title}</div>
            <div class="text-muted" style="font-size:12px">${n.text}</div>
            <div class="text-muted mt-1" style="font-size:11px">${n.time}</div>
          </div>
          ${n.unread ? `<span class="notif-dot"></span>` : ''}
        </div>
      `).join('') || `<div class="p-4 text-center text-muted small">You're all caught up!</div>`;
    }
  }

  window.openNotification = (key, id) => {
    const s = getCCState();
    const item = (s.notifications[key] || []).find(n => n.id === id);
    if (item) {
      item.unread = false;
      saveCCState(s);
      window.location.href = item.href;
    }
  };

  // Mount notification backdrop & panel directly in document.body so it never gets clipped on mobile
  let notifBackdrop = document.getElementById('cc-notif-backdrop');
  if (!notifBackdrop) {
    notifBackdrop = document.createElement('div');
    notifBackdrop.id = 'cc-notif-backdrop';
    notifBackdrop.className = 'notif-backdrop';
    document.body.appendChild(notifBackdrop);
  }
  let notifDrop = document.getElementById('cc-notif-dropdown');
  if (!notifDrop) {
    notifDrop = document.createElement('div');
    notifDrop.id = 'cc-notif-dropdown';
    notifDrop.className = 'notif-dropdown';
    notifDrop.innerHTML = `
      <div class="notif-header">
        <span class="fw-bold small">Notifications</span>
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="border-0 bg-transparent text-indigo fw-semibold" style="font-size:12px" id="cc-mark-all-read">Mark all read</button>
          <button type="button" class="notif-close-btn" id="cc-notif-close" aria-label="Close notifications">&times;</button>
        </div>
      </div>
      <div class="notif-list" id="cc-notif-list"></div>
    `;
    document.body.appendChild(notifDrop);
  }

  renderNotifications();

  const notifBtn = document.getElementById('cc-notif-btn');

  function positionNotifPanel() {
    if (!notifDrop || !notifBtn) return;
    if (window.innerWidth <= 991.98) {
      notifDrop.style.top = '68px';
      notifDrop.style.left = '12px';
      notifDrop.style.right = '12px';
    } else {
      const rect = notifBtn.getBoundingClientRect();
      notifDrop.style.top = `${Math.round(rect.bottom + 8)}px`;
      notifDrop.style.left = 'auto';
      notifDrop.style.right = `${Math.max(12, Math.round(window.innerWidth - rect.right))}px`;
    }
  }

  function closeNotifPanel() {
    notifDrop?.classList.remove('open');
    notifBackdrop?.classList.remove('open');
    notifBtn?.setAttribute('aria-expanded', 'false');
  }

  function toggleNotifPanel(e) {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = !notifDrop.classList.contains('open');
    // Close mobile sidebar if open
    sidebarEl?.classList.remove('open');
    document.getElementById('cc-backdrop')?.classList.remove('show');
    if (willOpen) {
      renderNotifications();
      positionNotifPanel();
      notifDrop.classList.add('open');
      if (window.innerWidth <= 991.98) notifBackdrop.classList.add('open');
      notifBtn?.setAttribute('aria-expanded', 'true');
    } else {
      closeNotifPanel();
    }
  }

  notifBtn?.addEventListener('click', toggleNotifPanel);
  notifBackdrop?.addEventListener('click', closeNotifPanel);
  document.getElementById('cc-notif-close')?.addEventListener('click', closeNotifPanel);
  document.addEventListener('click', (e) => {
    if (notifDrop?.classList.contains('open') && !notifDrop.contains(e.target) && !notifBtn?.contains(e.target)) {
      closeNotifPanel();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNotifPanel();
  });
  window.addEventListener('resize', () => {
    if (notifDrop?.classList.contains('open')) positionNotifPanel();
  });

  document.getElementById('cc-mark-all-read')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const s = getCCState();
    (s.notifications[notifKey] || []).forEach(n => { n.unread = false; });
    saveCCState(s);
    renderNotifications();
    showToast('All notifications marked as read');
  });

  // Mobile sidebar backdrop
  let backdrop = document.getElementById('cc-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'cc-backdrop';
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }
  if (!document.getElementById('cc-toasts')) {
    const tc = document.createElement('div');
    tc.id = 'cc-toasts';
    tc.className = 'cc-toast-container';
    document.body.appendChild(tc);
  }

  document.getElementById('cc-mobile-toggle')?.addEventListener('click', () => {
    sidebarEl?.classList.toggle('open');
    backdrop.classList.toggle('show');
  });
  backdrop.addEventListener('click', () => {
    sidebarEl?.classList.remove('open');
    backdrop.classList.remove('show');
  });
  document.getElementById('cc-signout-btn')?.addEventListener('click', () => {
    API.clearSession();
    showToast('Signed out securely');
    setTimeout(() => { window.location.href = 'index.html'; }, 350);
  });
}

function showToast(msg) {
  let box = document.getElementById('cc-toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'cc-toasts';
    box.className = 'cc-toast-container';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'cc-toast';
  el.innerHTML = `<i class="bi bi-check-circle-fill text-teal"></i><span>${msg}</span>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function copyText(text, label = 'Copied to clipboard!') {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => showToast(label));
  } else {
    showToast(label);
  }
}
