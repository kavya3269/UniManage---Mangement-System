document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.getElementById('teacher-table-body');
  const form = document.getElementById('teacher-form');

  if (tableBody) {
    initTeacherDirectory();
  } else if (form) {
    initTeacherForm();
  }
});

function initTeacherDirectory() {
  SMSUI.initShell({
    activePage: 'teachers',
    title: 'Faculty',
    subtitle: 'Manage Teachers & Course Assignments',
  });

  const searchInput = document.getElementById('tch-search');
  const courseFilter = document.getElementById('tch-filter-course');
  const genderFilter = document.getElementById('tch-filter-gender');
  const sortSelect = document.getElementById('tch-sort');
  const clearBtn = document.getElementById('tch-clear');
  const tbody = document.getElementById('teacher-table-body');
  const paginationEl = document.getElementById('teacher-pagination');
  const statsEl = document.getElementById('teacher-stats');

  let currentPage = 1;
  const pageSize = 8;

  // Populate course filter from stored courses
  const courses = SMSStore.getCourses();
  courseFilter.innerHTML = `<option value="">All Courses</option>` +
    courses.map((c) => `<option value="${SMSUI.escapeHtml(c.name)}">${SMSUI.escapeHtml(c.name)}</option>`).join('');

  function renderStats() {
    const all = SMSStore.getTeachers();
    const male = all.filter((t) => t.gender === 'Male').length;
    const female = all.filter((t) => t.gender === 'Female').length;
    const active = all.filter((t) => t.status !== 'Inactive').length;

    statsEl.innerHTML = `
      <div class="stat-card"><div><div class="stat-label">Total Faculty</div><div class="stat-value">${all.length}</div></div><div class="stat-icon indigo">FC</div></div>
      <div class="stat-card"><div><div class="stat-label">Active</div><div class="stat-value">${active}</div></div><div class="stat-icon emerald">AC</div></div>
      <div class="stat-card"><div><div class="stat-label">Male</div><div class="stat-value">${male}</div></div><div class="stat-icon sky">ML</div></div>
      <div class="stat-card"><div><div class="stat-label">Female</div><div class="stat-value">${female}</div></div><div class="stat-icon violet">FM</div></div>
    `;
  }

  function renderTable() {
    const q = searchInput.value.trim().toLowerCase();
    const course = courseFilter.value;
    const gender = genderFilter.value;
    const sort = sortSelect.value;

    let list = SMSStore.getTeachers().filter((t) => {
      if (q && !`${t.name} ${t.email} ${t.course}`.toLowerCase().includes(q)) return false;
      if (course && t.course !== course) return false;
      if (gender && t.gender !== gender) return false;
      return true;
    });

    list.sort((a, b) => sort === 'name-desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * pageSize;
    const pageItems = list.slice(start, start + pageSize);

    if (pageItems.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-title">No faculty members found</div><p>Adjust filters or add a new faculty member.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = pageItems
        .map((t) => `
          <tr>
            <td>
              <div class="table-user">
                ${SMSUI.renderAvatar(t)}
                <div>
                  <div class="table-user-name">${SMSUI.escapeHtml(t.name)}</div>
                  <div class="table-user-sub">${SMSUI.escapeHtml(t.email)}</div>
                </div>
              </div>
            </td>
            <td>${SMSUI.escapeHtml(t.designation || 'Lecturer')}</td>
            <td>${SMSUI.escapeHtml(t.course || '—')}</td>
            <td>${SMSUI.escapeHtml(t.gender)}</td>
            <td><span class="badge ${t.status === 'Inactive' ? 'badge-danger' : 'badge-success'}">${SMSUI.escapeHtml(t.status || 'Active')}</span></td>
            <td style="text-align:right;white-space:nowrap;">
              <a href="teacherform.html?id=${encodeURIComponent(t.id)}" class="btn btn-secondary btn-sm">Edit</a>
              <button class="btn btn-ghost-danger btn-sm del-tch-btn" data-id="${SMSUI.escapeHtml(t.id)}" data-name="${SMSUI.escapeHtml(t.name)}">Delete</button>
            </td>
          </tr>
        `)
        .join('');
    }

    if (total === 0) {
      paginationEl.innerHTML = `<span class="pagination-info">Showing 0 faculty members</span>`;
    } else {
      let btns = `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} data-p="${currentPage - 1}">Prev</button>`;
      for (let p = 1; p <= totalPages; p++) {
        btns += `<button class="page-btn ${p === currentPage ? 'active' : ''}" data-p="${p}">${p}</button>`;
      }
      btns += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-p="${currentPage + 1}">Next</button>`;
      paginationEl.innerHTML = `<span class="pagination-info">Showing ${start + 1}–${start + pageItems.length} of ${total}</span><div class="pagination-controls">${btns}</div>`;
      paginationEl.querySelectorAll('.page-btn[data-p]').forEach((b) =>
        b.addEventListener('click', () => { currentPage = Number(b.dataset.p); renderTable(); })
      );
    }
  }

  tbody.addEventListener('click', async (e) => {
    const btn = e.target.closest('.del-tch-btn');
    if (!btn) return;
    const ok = await SMSUI.confirmModal({
      title: 'Delete Faculty Member',
      message: `Remove "${btn.dataset.name}" from the faculty directory?`,
    });
    if (!ok) return;
    SMSStore.deleteTeacher(btn.dataset.id);
    SMSUI.toast('Faculty member removed.', 'success');
    renderStats();
    renderTable();
  });

  [searchInput, courseFilter, genderFilter, sortSelect].forEach((el) =>
    el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { currentPage = 1; renderTable(); })
  );
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    courseFilter.value = '';
    genderFilter.value = '';
    sortSelect.value = 'name-asc';
    currentPage = 1;
    renderTable();
  });

  renderStats();
  renderTable();
}

function initTeacherForm() {
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const existing = editId ? SMSStore.getTeacherById(editId) : null;

  SMSUI.initShell({
    activePage: 'teachers',
    title: existing ? 'Edit Faculty' : 'Add Faculty',
    subtitle: existing ? existing.name : 'New Faculty Member',
  });

  const courseSelect = document.getElementById('tch-course');
  const form = document.getElementById('teacher-form');

  // Populate course dropdown from actual courses
  const allCourses = SMSStore.getCourses();
  courseSelect.innerHTML = `<option value="">-- Select Course --</option>` +
    allCourses.map((c) => `<option value="${SMSUI.escapeHtml(c.name)}">${SMSUI.escapeHtml(c.name)}</option>`).join('');

  if (existing) {
    document.getElementById('tch-form-title').textContent = `Edit Faculty: ${existing.name}`;
    document.getElementById('tch-save-btn').textContent = 'Update Faculty';
    document.getElementById('tch-name').value = existing.name || '';
    document.getElementById('tch-email').value = existing.email || '';
    document.getElementById('tch-phone').value = existing.phone || '';
    document.getElementById('tch-designation').value = existing.designation || 'Lecturer';
    if (existing.course) courseSelect.value = existing.course;
    document.getElementById('tch-gender').value = existing.gender || '';
    document.getElementById('tch-status').value = existing.status || 'Active';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = SMSStore.saveTeacher(
      {
        name: document.getElementById('tch-name').value,
        email: document.getElementById('tch-email').value,
        phone: document.getElementById('tch-phone').value,
        designation: document.getElementById('tch-designation').value,
        course: courseSelect.value,
        gender: document.getElementById('tch-gender').value,
        status: document.getElementById('tch-status').value,
      },
      editId
    );
    if (!res.ok) {
      SMSUI.toast(res.error, 'error');
      return;
    }
    SMSUI.toast(editId ? 'Faculty updated!' : 'Faculty added!', 'success');
    setTimeout(() => { window.location.href = 'teacher.html'; }, 450);
  });
}
