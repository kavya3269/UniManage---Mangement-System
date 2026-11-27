document.addEventListener('DOMContentLoaded', () => {
  SMSUI.initShell({
    activePage: 'students',
    title: 'Students',
    subtitle: 'Manage Student Enrollments & Profiles',
  });

  const searchInput = document.getElementById('stu-search');
  const courseFilter = document.getElementById('stu-filter-course');
  const statusFilter = document.getElementById('stu-filter-status');
  const sortSelect = document.getElementById('stu-sort');
  const clearBtn = document.getElementById('stu-clear-filters');
  const tbody = document.getElementById('student-table-body');
  const paginationEl = document.getElementById('student-pagination');
  const statsEl = document.getElementById('student-stats');
  const exportBtn = document.getElementById('export-students-btn');

  let currentPage = 1;
  const pageSize = 8;

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('q')) {
    searchInput.value = urlParams.get('q');
  }

  function populateFilters() {
    const courses = SMSStore.getCourses();
    courseFilter.innerHTML = `<option value="">All Courses</option>` +
      courses.map((c) => `<option value="${SMSUI.escapeHtml(c.name)}">${SMSUI.escapeHtml(c.name)}</option>`).join('');
  }

  function renderStats() {
    const all = SMSStore.getStudents();
    const active = all.filter((s) => s.status !== 'Inactive').length;
    const inactive = all.length - active;
    const male = all.filter((s) => s.gender === 'Male').length;
    const female = all.filter((s) => s.gender === 'Female').length;

    statsEl.innerHTML = `
      <div class="stat-card"><div><div class="stat-label">Total Students</div><div class="stat-value">${all.length}</div></div><div class="stat-icon indigo">ST</div></div>
      <div class="stat-card"><div><div class="stat-label">Active</div><div class="stat-value">${active}</div></div><div class="stat-icon emerald">AC</div></div>
      <div class="stat-card"><div><div class="stat-label">Inactive</div><div class="stat-value">${inactive}</div></div><div class="stat-icon rose">IN</div></div>
      <div class="stat-card"><div><div class="stat-label">Male / Female</div><div class="stat-value">${male} / ${female}</div></div><div class="stat-icon sky">MF</div></div>
    `;
  }

  function getFilteredStudents() {
    const q = searchInput.value.trim().toLowerCase();
    const course = courseFilter.value;
    const status = statusFilter.value;
    const sort = sortSelect.value;

    let list = SMSStore.getStudents().filter((s) => {
      if (q) {
        const hay = `${s.name} ${s.enroll} ${s.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (course && s.course !== course) return false;
      if (status && (s.status || 'Active') !== status) return false;
      return true;
    });

    list.sort((a, b) => {
      switch (sort) {
        case 'name-desc': return b.name.localeCompare(a.name);
        case 'enroll-asc': return a.enroll.localeCompare(b.enroll);
        case 'enroll-desc': return b.enroll.localeCompare(a.enroll);
        case 'date-desc': return (b.admissionDate || '').localeCompare(a.admissionDate || '');
        case 'date-asc': return (a.admissionDate || '').localeCompare(b.admissionDate || '');
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return list;
  }

  function renderTable() {
    const filtered = getFilteredStudents();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * pageSize;
    const pageItems = filtered.slice(start, start + pageSize);

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <div class="empty-state-title">No matching students found</div>
              <p>Try adjusting your search or filter criteria, or add a new student.</p>
            </div>
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = pageItems
        .map((s) => {
          const status = s.status || 'Active';
          return `
            <tr>
              <td>
                <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="table-user">
                  ${SMSUI.renderAvatar(s)}
                  <div>
                    <div class="table-user-name">${SMSUI.escapeHtml(s.name)}</div>
                    <div class="table-user-sub">${SMSUI.escapeHtml(s.email)}</div>
                  </div>
                </a>
              </td>
              <td><span class="badge badge-neutral">${SMSUI.escapeHtml(s.enroll)}</span></td>
              <td>${SMSUI.escapeHtml(s.course)}</td>
              <td>${SMSUI.escapeHtml(s.gender)}</td>
              <td>${SMSUI.formatDate(s.admissionDate)}</td>
              <td><span class="badge ${status === 'Inactive' ? 'badge-danger' : 'badge-success'}">${SMSUI.escapeHtml(status)}</span></td>
              <td style="text-align:right;white-space:nowrap;">
                <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="btn btn-ghost btn-sm">View</a>
                <a href="studentform.html?id=${encodeURIComponent(s.id)}" class="btn btn-secondary btn-sm">Edit</a>
                <button class="btn btn-ghost-danger btn-sm delete-stu-btn" data-id="${SMSUI.escapeHtml(s.id)}" data-name="${SMSUI.escapeHtml(s.name)}">Delete</button>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    renderPagination(total, totalPages, start, pageItems.length);
  }

  function renderPagination(total, totalPages, start, count) {
    if (total === 0) {
      paginationEl.innerHTML = `<span class="pagination-info">Showing 0 students</span>`;
      return;
    }
    const from = start + 1;
    const to = start + count;
    let buttons = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">Prev</button>`;
    for (let p = 1; p <= totalPages; p++) {
      buttons += `<button class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }
    buttons += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">Next</button>`;

    paginationEl.innerHTML = `
      <span class="pagination-info">Showing ${from}–${to} of ${total} student(s)</span>
      <div class="pagination-controls">${buttons}</div>
    `;

    paginationEl.querySelectorAll('.page-btn[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.page);
        if (p >= 1 && p <= totalPages) {
          currentPage = p;
          renderTable();
        }
      });
    });
  }

  tbody.addEventListener('click', async (e) => {
    const btn = e.target.closest('.delete-stu-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const confirmed = await SMSUI.confirmModal({
      title: 'Delete Student Record',
      message: `Are you sure you want to delete "${name}"?`,
      confirmText: 'Delete Student',
    });
    if (!confirmed) return;

    const res = SMSStore.deleteStudent(id);
    if (res.ok) {
      SMSUI.toast(`Deleted ${name}.`, 'success');
      renderStats();
      renderTable();
    } else {
      SMSUI.toast(res.error || 'Could not delete student.', 'error');
    }
  });

  searchInput.addEventListener('input', () => { currentPage = 1; renderTable(); });
  courseFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });
  statusFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });
  sortSelect.addEventListener('change', () => { currentPage = 1; renderTable(); });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    courseFilter.value = '';
    statusFilter.value = '';
    sortSelect.value = 'name-asc';
    currentPage = 1;
    renderTable();
  });

  exportBtn.addEventListener('click', () => {
    const list = getFilteredStudents();
    const headers = ['Enrollment #', 'Full Name', 'Email', 'Phone', 'Gender', 'Course', 'Admission Date', 'Status'];
    const rows = list.map((s) => [
      s.enroll, s.name, s.email, s.phone || '', s.gender, s.course, s.admissionDate, s.status || 'Active',
    ]);
    SMSUI.exportCSV(`students_${SMSStore.todayISO()}.csv`, headers, rows);
    SMSUI.toast(`Exported ${list.length} student record(s) to CSV.`, 'success');
  });

  populateFilters();
  renderStats();
  renderTable();
});
