document.addEventListener('DOMContentLoaded', () => {
  SMSUI.initShell({
    activePage: 'reports',
    title: 'Reports',
    subtitle: 'Institutional Analytics & CSV Export',
  });

  const statsEl = document.getElementById('report-stats');
  const filtersEl = document.getElementById('rep-filters');
  const thead = document.getElementById('rep-thead');
  const tbody = document.getElementById('rep-tbody');
  const exportBtn = document.getElementById('rep-export-btn');
  const clearBtn = document.getElementById('rep-clear');

  let activeTab = 'students';
  let currentExport = { filename: 'report.csv', headers: [], rows: [] };

  function renderStats() {
    const students = SMSStore.getStudents();
    const courses = SMSStore.getCourses();
    const active = students.filter((s) => (s.status || 'Active') === 'Active').length;

    statsEl.innerHTML = `
      <div class="stat-card"><div><div class="stat-label">Total Students</div><div class="stat-value">${students.length}</div></div><div class="stat-icon indigo">ST</div></div>
      <div class="stat-card"><div><div class="stat-label">Active Students</div><div class="stat-value">${active}</div></div><div class="stat-icon emerald">AC</div></div>
      <div class="stat-card"><div><div class="stat-label">Total Courses</div><div class="stat-value">${courses.length}</div></div><div class="stat-icon sky">CR</div></div>
      <div class="stat-card"><div><div class="stat-label">Inactive Students</div><div class="stat-value">${students.length - active}</div></div><div class="stat-icon violet">IN</div></div>
    `;
  }

  function courseOptions() {
    return `<option value="">All Courses</option>` +
      SMSStore.getCourses().map((c) => `<option value="${SMSUI.escapeHtml(c.name)}">${SMSUI.escapeHtml(c.name)}</option>`).join('');
  }

  function renderFiltersForTab() {
    if (activeTab === 'students') {
      filtersEl.innerHTML = `
        <select id="rf-course" class="select">${courseOptions()}</select>
        <select id="rf-status" class="select">
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      `;
    } else if (activeTab === 'courses') {
      filtersEl.innerHTML = `
        <select id="rf-type" class="select">
          <option value="">All Levels</option>
          <option value="Under-Graduate">Under-Graduate</option>
          <option value="Post-Graduate">Post-Graduate</option>
        </select>
      `;
    } else {
      filtersEl.innerHTML = `<span style="font-size:13px;color:var(--text-muted);">No additional filters available.</span>`;
    }

    filtersEl.querySelectorAll('select, input').forEach((el) => {
      el.addEventListener('change', renderReport);
    });
  }

  function renderReport() {
    const students = SMSStore.getStudents();

    if (activeTab === 'students') {
      const crs = document.getElementById('rf-course')?.value || '';
      const st = document.getElementById('rf-status')?.value || '';

      const filtered = students.filter((s) => {
        if (crs && s.course !== crs) return false;
        if (st && (s.status || 'Active') !== st) return false;
        return true;
      });

      const headers = ['Enrollment #', 'Name', 'Email', 'Gender', 'Course', 'Admission Date', 'Status'];
      const rows = filtered.map((s) => [
        s.enroll, s.name, s.email, s.gender || '—', s.course || '—', s.admissionDate || '—', s.status || 'Active',
      ]);
      renderTable(headers, rows);
      currentExport = { filename: `student_report_${SMSStore.todayISO()}.csv`, headers, rows };
    } else if (activeTab === 'courses') {
      const typeVal = document.getElementById('rf-type')?.value || '';
      const courses = SMSStore.getCourses().filter((c) => !typeVal || c.type === typeVal);
      const headers = ['Code', 'Course Name', 'Level', 'Duration', 'Credits', 'Enrolled Students'];
      const rows = courses.map((c) => {
        const enrolled = students.filter((s) => s.course === c.name).length;
        return [c.code, c.name, c.type, c.duration || '3 Years', c.credits || '—', enrolled];
      });
      renderTable(headers, rows);
      currentExport = { filename: `course_report_${SMSStore.todayISO()}.csv`, headers, rows };
    }
  }

  function renderTable(headers, rows) {
    thead.innerHTML = `<tr>${headers.map((h) => `<th>${SMSUI.escapeHtml(h)}</th>`).join('')}</tr>`;
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${headers.length}"><div class="empty-state"><div class="empty-state-title">No matching records</div><p>Adjust your filters or add records to generate this report.</p></div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows
      .map((r) => `<tr>${r.map((cell) => `<td>${SMSUI.escapeHtml(cell)}</td>`).join('')}</tr>`)
      .join('');
  }

  document.querySelectorAll('.tab-btn[data-rep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn[data-rep]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.rep;
      renderFiltersForTab();
      renderReport();
    });
  });

  clearBtn.addEventListener('click', () => {
    renderFiltersForTab();
    renderReport();
  });

  exportBtn.addEventListener('click', () => {
    if (currentExport.rows.length === 0) {
      SMSUI.toast('No records to export for the current filters.', 'warning');
      return;
    }
    SMSUI.exportCSV(currentExport.filename, currentExport.headers, currentExport.rows);
    SMSUI.toast(`Exported ${currentExport.rows.length} row(s) to ${currentExport.filename}`, 'success');
  });

  renderStats();
  renderFiltersForTab();
  renderReport();
});
