/**
 * Shared UI Shell, Icons, Toasts, Confirm Modals, Escaping & CSV Export
 */

const SMSUI = (() => {
  const ICONS = {
    dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
    students: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    teachers: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    courses: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    reports: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderAvatar(person, sizeClass = '') {
    if (person && person.avatar) {
      return `<span class="avatar ${sizeClass}"><img src="${escapeHtml(person.avatar)}" alt="${escapeHtml(person.name)}"></span>`;
    }
    return `<span class="avatar ${sizeClass}">${escapeHtml(initials(person ? person.name : 'U'))}</span>`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return escapeHtml(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function initShell({ activePage, title, subtitle }) {
    const shell = document.getElementById('app-shell');
    if (!shell) return;

    const navGroups = [
      {
        label: 'Overview',
        items: [{ id: 'dashboard', href: 'index.html', label: 'Dashboard', icon: ICONS.dashboard }],
      },
      {
        label: 'Academics',
        items: [
          { id: 'students', href: 'student.html', label: 'Students', icon: ICONS.students },
          { id: 'teachers', href: 'teacher.html', label: 'Teachers', icon: ICONS.teachers },
          { id: 'courses', href: 'course.html', label: 'Courses', icon: ICONS.courses },
        ],
      },
      {
        label: 'Analytics',
        items: [
          { id: 'reports', href: 'report.html', label: 'Reports', icon: ICONS.reports },
        ],
      },
    ];

    const navHtml = navGroups
      .map(
        (g) => `
        <div class="nav-section-label">${g.label}</div>
        ${g.items
          .map(
            (item) => `
          <a href="${item.href}" class="nav-item ${activePage === item.id ? 'active' : ''}" title="${item.label}">
            <span class="nav-icon">${item.icon}</span>
            <span class="nav-label">${item.label}</span>
          </a>
        `
          )
          .join('')}
      `
      )
      .join('');

    const notifications = typeof SMSStore !== 'undefined' ? SMSStore.getNotifications() : [];

    const sidebarHtml = `
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <aside class="app-sidebar" aria-label="Main Navigation">
        <div class="sidebar-brand">
          <div class="sidebar-brand-icon">UM</div>
          <div class="sidebar-brand-text">
            <span class="sidebar-brand-title">UniManage</span>
            <span class="sidebar-brand-sub">Academic Portal</span>
          </div>
        </div>
        <nav class="sidebar-nav">${navHtml}</nav>
        <div class="sidebar-footer">
          <div class="sidebar-footer-avatar">AD</div>
          <div class="sidebar-footer-info">
            <div class="sidebar-footer-name">Registrar Admin</div>
            <div class="sidebar-footer-role">Academic Office</div>
          </div>
        </div>
      </aside>
    `;

    const topbarHtml = `
      <header class="app-topbar">
        <div class="topbar-left">
          <button class="icon-btn" id="sidebar-toggle" aria-label="Toggle Sidebar">${ICONS.menu}</button>
          <div class="topbar-breadcrumb">
            <span class="topbar-title">${escapeHtml(title)}</span>
            <span class="topbar-subtitle">${escapeHtml(subtitle || 'Student Management System')}</span>
          </div>
        </div>
        <div class="topbar-right">
          <form class="topbar-search" id="global-search-form">
            <span class="topbar-search-icon">${ICONS.search}</span>
            <input type="search" id="global-search-input" placeholder="Quick search students..." aria-label="Quick search students">
          </form>
          <div class="notif-wrapper">
            <button class="icon-btn" id="notif-btn" aria-label="Notifications">
              ${ICONS.bell}
              ${notifications.length > 0 ? '<span class="notif-dot"></span>' : ''}
            </button>
            <div class="notif-dropdown" id="notif-dropdown">
              <div class="notif-header">
                <span>Notifications</span>
                <span class="badge ${notifications.length ? 'badge-primary' : 'badge-neutral'}">${notifications.length}</span>
              </div>
              <div class="notif-list">
                ${
                  notifications.length === 0
                    ? `<div class="notif-item" style="color:var(--text-muted)">All systems normal. No pending alerts.</div>`
                    : notifications
                        .map(
                          (n) => `
                        <a href="${n.href}" class="notif-item">
                          <span class="badge badge-${n.level === 'danger' ? 'danger' : n.level === 'warning' ? 'warning' : 'info'}">!</span>
                          <div>
                            <div style="font-weight:600;color:var(--text-primary)">${escapeHtml(n.title)}</div>
                            <div style="color:var(--text-muted)">${escapeHtml(n.detail)}</div>
                          </div>
                        </a>
                      `
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
          <div class="profile-pill">
            <span class="profile-pill-avatar">AD</span>
            <span class="profile-pill-name">Admin</span>
          </div>
        </div>
      </header>
    `;

    const mainEl = shell.querySelector('.app-main');
    shell.insertAdjacentHTML('afterbegin', sidebarHtml);
    if (mainEl) {
      mainEl.insertAdjacentHTML('afterbegin', topbarHtml);
    }

    if (!document.getElementById('toast-container')) {
      document.body.insertAdjacentHTML('beforeend', `<div class="toast-container" id="toast-container"></div>`);
    }

    const toggleBtn = document.getElementById('sidebar-toggle');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (localStorage.getItem('sms_sidebar_collapsed') === '1' && window.innerWidth > 768) {
      shell.classList.add('sidebar-collapsed');
    }

    toggleBtn?.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        shell.classList.toggle('mobile-open');
      } else {
        shell.classList.toggle('sidebar-collapsed');
        localStorage.setItem('sms_sidebar_collapsed', shell.classList.contains('sidebar-collapsed') ? '1' : '0');
      }
    });

    backdrop?.addEventListener('click', () => {
      shell.classList.remove('mobile-open');
    });

    const notifBtn = document.getElementById('notif-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown?.classList.toggle('open');
    });
    document.addEventListener('click', () => notifDropdown?.classList.remove('open'));

    const globalForm = document.getElementById('global-search-form');
    const globalInput = document.getElementById('global-search-input');
    globalForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (globalInput?.value || '').trim();
      if (q) {
        window.location.href = `student.html?q=${encodeURIComponent(q)}`;
      }
    });
  }

  function toast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      document.body.insertAdjacentHTML('beforeend', `<div class="toast-container" id="toast-container"></div>`);
      container = document.getElementById('toast-container');
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function confirmModal({ title = 'Confirm Action', message = 'Are you sure?', confirmText = 'Delete', danger = true }) {
    return new Promise((resolve) => {
      const id = 'sms-confirm-modal';
      document.getElementById(id)?.remove();
      const html = `
        <div class="modal-backdrop open" id="${id}">
          <div class="modal" style="max-width:420px;">
            <div class="modal-header">
              <h3 class="modal-title">${escapeHtml(title)}</h3>
              <button class="btn btn-ghost btn-sm" id="${id}-close">&times;</button>
            </div>
            <div class="modal-body">
              <p style="color:var(--text-secondary);">${escapeHtml(message)}</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" id="${id}-cancel">Cancel</button>
              <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="${id}-ok">${escapeHtml(confirmText)}</button>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', html);
      const modal = document.getElementById(id);
      const cleanup = (val) => {
        modal?.remove();
        resolve(val);
      };
      document.getElementById(`${id}-close`)?.addEventListener('click', () => cleanup(false));
      document.getElementById(`${id}-cancel`)?.addEventListener('click', () => cleanup(false));
      document.getElementById(`${id}-ok`)?.addEventListener('click', () => cleanup(true));
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) cleanup(false);
      });
    });
  }

  function exportCSV(filename, headers, rows) {
    const escapeCell = (val) => {
      const s = String(val ?? '');
      if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };
    const lines = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))];
    const csvContent = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return {
    escapeHtml,
    initials,
    renderAvatar,
    formatDate,
    timeAgo,
    initShell,
    toast,
    confirmModal,
    exportCSV,
  };
})();
