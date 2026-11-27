document.addEventListener('DOMContentLoaded', () => {
  SMSUI.initShell({
    activePage: 'dashboard',
    title: 'Dashboard',
    subtitle: 'Institutional Overview',
  });

  const students = SMSStore.getStudents();
  const teachers = SMSStore.getTeachers();
  const courses = SMSStore.getCourses();
  const activities = SMSStore.getActivities();

  const activeStudents = students.filter((s) => s.status !== 'Inactive').length;
  const inactiveStudents = students.length - activeStudents;

  const statsContainer = document.getElementById('dashboard-stats');
  const stats = [
    {
      label: 'Total Students',
      value: students.length,
      meta: `${activeStudents} Active · ${inactiveStudents} Inactive`,
      color: 'indigo',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    },
    {
      label: 'Active Students',
      value: activeStudents,
      meta: students.length ? `${Math.round((activeStudents / students.length) * 100)}% of total` : 'No students yet',
      color: 'emerald',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    },
    {
      label: 'Total Teachers',
      value: teachers.length,
      meta: `${teachers.filter((t) => t.status !== 'Inactive').length} Active faculty`,
      color: 'violet',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    },
    {
      label: 'Total Courses',
      value: courses.length,
      meta: `${courses.filter((c) => c.type === 'Under-Graduate').length} UG · ${courses.filter((c) => c.type === 'Post-Graduate').length} PG`,
      color: 'sky',
      icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    },
  ];

  statsContainer.innerHTML = stats
    .map(
      (s) => `
      <div class="stat-card">
        <div>
          <div class="stat-label">${SMSUI.escapeHtml(s.label)}</div>
          <div class="stat-value">${SMSUI.escapeHtml(s.value)}</div>
          <div class="stat-meta">${SMSUI.escapeHtml(s.meta)}</div>
        </div>
        <div class="stat-icon ${s.color}">${s.icon}</div>
      </div>
    `
    )
    .join('');

  if (typeof Chart !== 'undefined') {
    Chart.defaults.font.family = "'Inter', 'DM Sans', sans-serif";
    Chart.defaults.color = '#64748b';

    const monthCounts = {};
    students.forEach((s) => {
      const m = (s.admissionDate || '').slice(0, 7) || 'Unknown';
      monthCounts[m] = (monthCounts[m] || 0) + 1;
    });
    const sortedMonths = Object.keys(monthCounts).sort();
    new Chart(document.getElementById('chart-enrollment'), {
      type: 'line',
      data: {
        labels: sortedMonths.length ? sortedMonths : ['No Data'],
        datasets: [
          {
            label: 'New Enrollments',
            data: sortedMonths.length ? sortedMonths.map((m) => monthCounts[m]) : [0],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#4f46e5',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    });

    const courseLabels = courses.map((c) => c.code || c.name);
    const courseCounts = courses.map((c) => students.filter((s) => s.course === c.name).length);
    new Chart(document.getElementById('chart-courses'), {
      type: 'bar',
      data: {
        labels: courseLabels.length ? courseLabels : ['No Courses'],
        datasets: [
          {
            label: 'Students',
            data: courseCounts.length ? courseCounts : [0],
            backgroundColor: '#6366f1',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    });
  }

  const recentStudentsEl = document.getElementById('recent-students-list');
  const recentStudents = [...students]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  if (recentStudents.length === 0) {
    recentStudentsEl.innerHTML = `<div class="empty-state" style="padding:24px 0;">No students enrolled yet.</div>`;
  } else {
    recentStudentsEl.innerHTML = recentStudents
      .map(
        (s) => `
        <a href="student-profile.html?id=${encodeURIComponent(s.id)}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--bg-muted);gap:10px;">
          <div class="table-user">
            ${SMSUI.renderAvatar(s)}
            <div>
              <div class="table-user-name">${SMSUI.escapeHtml(s.name)}</div>
              <div class="table-user-sub">${SMSUI.escapeHtml(s.enroll)} &middot; ${SMSUI.escapeHtml(s.course)}</div>
            </div>
          </div>
          <span class="badge ${s.status === 'Inactive' ? 'badge-neutral' : 'badge-success'}">${SMSUI.escapeHtml(s.status || 'Active')}</span>
        </a>
      `
      )
      .join('');
  }

  const actEl = document.getElementById('recent-activities-list');
  if (activities.length === 0) {
    actEl.innerHTML = `<div class="empty-state" style="padding:24px 0;">No recent activity recorded.</div>`;
  } else {
    actEl.innerHTML = activities
      .slice(0, 5)
      .map(
        (a) => `
        <div style="padding:10px 0;border-bottom:1px solid var(--bg-muted);">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <span style="font-weight:600;font-size:13px;">${SMSUI.escapeHtml(a.title)}</span>
            <span style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;">${SMSUI.timeAgo(a.timestamp)}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">${SMSUI.escapeHtml(a.detail)}</div>
        </div>
      `
      )
      .join('');
  }
});
