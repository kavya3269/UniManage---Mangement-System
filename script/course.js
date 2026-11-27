document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('course-table-body')) {
    initCourseDirectory();
  } else if (document.getElementById('course-form')) {
    initCourseForm();
  }
});

function initCourseDirectory() {
  SMSUI.initShell({
    activePage: 'courses',
    title: 'Courses',
    subtitle: 'Degree Programs & Enrollment Counts',
  });

  const searchInput = document.getElementById('crs-search');
  const typeFilter = document.getElementById('crs-filter-type');
  const sortSelect = document.getElementById('crs-sort');
  const clearBtn = document.getElementById('crs-clear');
  const tbody = document.getElementById('course-table-body');
  const paginationEl = document.getElementById('course-pagination');
  const statsEl = document.getElementById('course-stats');

  let currentPage = 1;
  const pageSize = 8;

  function renderStats() {
    const courses = SMSStore.getCourses();
    const ug = courses.filter((c) => c.type === 'Under-Graduate').length;
    const pg = courses.filter((c) => c.type === 'Post-Graduate').length;
    const totalEnrolled = SMSStore.getStudents().length;

    statsEl.innerHTML = `
      <div class="stat-card"><div><div class="stat-label">Total Courses</div><div class="stat-value">${courses.length}</div></div><div class="stat-icon indigo">CR</div></div>
      <div class="stat-card"><div><div class="stat-label">Under-Graduate</div><div class="stat-value">${ug}</div></div><div class="stat-icon emerald">UG</div></div>
      <div class="stat-card"><div><div class="stat-label">Post-Graduate</div><div class="stat-value">${pg}</div></div><div class="stat-icon violet">PG</div></div>
      <div class="stat-card"><div><div class="stat-label">Total Enrollments</div><div class="stat-value">${totalEnrolled}</div></div><div class="stat-icon sky">EN</div></div>
    `;
  }

  function renderTable() {
    const q = searchInput.value.trim().toLowerCase();
    const type = typeFilter.value;
    const sort = sortSelect.value;

    const students = SMSStore.getStudents();

    let list = SMSStore.getCourses().filter((c) => {
      if (q && !`${c.name} ${c.code}`.toLowerCase().includes(q)) return false;
      if (type && c.type !== type) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sort === 'name-desc') return b.name.localeCompare(a.name);
      if (sort === 'code-asc') return a.code.localeCompare(b.code);
      return a.name.localeCompare(b.name);
    });

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * pageSize;
    const pageItems = list.slice(start, start + pageSize);

    if (pageItems.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-title">No courses found</div><p>Add a new course or clear active filters.</p></div></td></tr>`;
    } else {
      tbody.innerHTML = pageItems
        .map((c) => {
          const enrolledCount = students.filter((s) => s.course === c.name).length;
          return `
            <tr>
              <td><span class="badge badge-neutral">${SMSUI.escapeHtml(c.code)}</span></td>
              <td style="font-weight:600;">${SMSUI.escapeHtml(c.name)}</td>
              <td><span class="badge ${c.type === 'Post-Graduate' ? 'badge-primary' : 'badge-info'}">${SMSUI.escapeHtml(c.type)}</span></td>
              <td>${SMSUI.escapeHtml(c.duration || '3 Years')}</td>
              <td><span class="badge badge-success">${enrolledCount} Student(s)</span></td>
              <td style="text-align:right;white-space:nowrap;">
                <a href="courseform.html?id=${encodeURIComponent(c.id)}" class="btn btn-secondary btn-sm">Edit</a>
                <button class="btn btn-ghost-danger btn-sm del-crs-btn" data-id="${SMSUI.escapeHtml(c.id)}" data-name="${SMSUI.escapeHtml(c.name)}">Delete</button>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    if (total === 0) {
      paginationEl.innerHTML = `<span class="pagination-info">Showing 0 courses</span>`;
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
    const btn = e.target.closest('.del-crs-btn');
    if (!btn) return;
    const ok = await SMSUI.confirmModal({
      title: 'Delete Course',
      message: `Are you sure you want to delete "${btn.dataset.name}"? Courses with enrolled students cannot be deleted.`,
    });
    if (!ok) return;
    const res = SMSStore.deleteCourse(btn.dataset.id);
    if (!res.ok) {
      SMSUI.toast(res.error, 'error');
      return;
    }
    SMSUI.toast('Course deleted.', 'success');
    renderStats();
    renderTable();
  });

  [searchInput, typeFilter, sortSelect].forEach((el) =>
    el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { currentPage = 1; renderTable(); })
  );
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    typeFilter.value = '';
    sortSelect.value = 'name-asc';
    currentPage = 1;
    renderTable();
  });

  renderStats();
  renderTable();
}

function initCourseForm() {
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const existing = editId ? SMSStore.getCourseById(editId) : null;

  SMSUI.initShell({
    activePage: 'courses',
    title: existing ? 'Edit Course' : 'Add Course',
    subtitle: existing ? existing.name : 'Create Academic Program',
  });

  const form = document.getElementById('course-form');

  if (existing) {
    document.getElementById('crs-form-title').textContent = `Edit Course: ${existing.name}`;
    document.getElementById('crs-save-btn').textContent = 'Update Course';
    document.getElementById('crs-code').value = existing.code || '';
    document.getElementById('crs-name').value = existing.name || '';
    document.getElementById('crs-type').value = existing.type || '';
    document.getElementById('crs-duration').value = existing.duration || '3 Years';
    document.getElementById('crs-credits').value = existing.credits || 120;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = SMSStore.saveCourse(
      {
        code: document.getElementById('crs-code').value,
        name: document.getElementById('crs-name').value,
        type: document.getElementById('crs-type').value,
        duration: document.getElementById('crs-duration').value,
        credits: document.getElementById('crs-credits').value,
      },
      editId
    );
    if (!res.ok) {
      SMSUI.toast(res.error, 'error');
      return;
    }
    SMSUI.toast(editId ? 'Course updated!' : 'Course added!', 'success');
    setTimeout(() => { window.location.href = 'course.html'; }, 450);
  });
}
