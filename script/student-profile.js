document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const studentId = params.get('id');
  const student = studentId ? SMSStore.getStudentById(studentId) : null;

  SMSUI.initShell({
    activePage: 'students',
    title: student ? student.name : 'Student Profile',
    subtitle: student ? `Enrollment # ${student.enroll}` : 'Profile Details',
  });

  const root = document.getElementById('profile-root');
  const actionsEl = document.getElementById('profile-actions');

  if (!student) {
    root.innerHTML = `
      <div class="card"><div class="empty-state">
        <div class="empty-state-title">Student Not Found</div>
        <p>The requested student record does not exist or was deleted.</p>
        <a href="student.html" class="btn btn-primary" style="margin-top:14px;">Return to Students</a>
      </div></div>
    `;
    return;
  }

  actionsEl.innerHTML = `
    <a href="student.html" class="btn btn-secondary">Back to Directory</a>
    <a href="studentform.html?id=${encodeURIComponent(student.id)}" class="btn btn-primary">Edit Profile</a>
    <button class="btn btn-danger" id="profile-delete-btn">Delete</button>
  `;

  const courseObj = SMSStore.getCourses().find((c) => c.name === student.course);

  root.innerHTML = `
    <section class="card" style="margin-bottom:20px;">
      <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:18px;">
          ${SMSUI.renderAvatar(student, 'avatar-lg')}
          <div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <h2 style="font-size:20px;font-weight:700;">${SMSUI.escapeHtml(student.name)}</h2>
              <span class="badge ${student.status === 'Inactive' ? 'badge-danger' : 'badge-success'}">${SMSUI.escapeHtml(student.status || 'Active')}</span>
            </div>
            <div style="color:var(--text-muted);font-size:13.5px;margin-top:4px;">
              ${SMSUI.escapeHtml(student.enroll)} &middot; ${SMSUI.escapeHtml(student.course)}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Personal Information</h3></div>
        <div class="card-body" style="display:grid;grid-template-columns:140px 1fr;row-gap:12px;font-size:13.5px;">
          <span style="color:var(--text-muted);">Email</span><span>${SMSUI.escapeHtml(student.email)}</span>
          <span style="color:var(--text-muted);">Phone</span><span>${SMSUI.escapeHtml(student.phone || '—')}</span>
          <span style="color:var(--text-muted);">Date of Birth</span><span>${SMSUI.formatDate(student.dob)}</span>
          <span style="color:var(--text-muted);">Gender</span><span>${SMSUI.escapeHtml(student.gender)}</span>
          <span style="color:var(--text-muted);">Address</span><span>${SMSUI.escapeHtml(student.address || '—')}</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">Academic Information</h3></div>
        <div class="card-body" style="display:grid;grid-template-columns:140px 1fr;row-gap:12px;font-size:13.5px;">
          <span style="color:var(--text-muted);">Enrollment #</span><span>${SMSUI.escapeHtml(student.enroll)}</span>
          <span style="color:var(--text-muted);">Course</span><span>${SMSUI.escapeHtml(student.course)}</span>
          <span style="color:var(--text-muted);">Program Level</span><span>${SMSUI.escapeHtml(courseObj ? courseObj.type : '—')}</span>
          <span style="color:var(--text-muted);">Admission Date</span><span>${SMSUI.formatDate(student.admissionDate)}</span>
          <span style="color:var(--text-muted);">Status</span><span>${SMSUI.escapeHtml(student.status || 'Active')}</span>
        </div>
      </div>
    </section>
  `;

  document.getElementById('profile-delete-btn')?.addEventListener('click', async () => {
    const ok = await SMSUI.confirmModal({
      title: 'Delete Student',
      message: `Delete "${student.name}" from the directory?`,
      confirmText: 'Delete',
    });
    if (!ok) return;
    SMSStore.deleteStudent(student.id);
    SMSUI.toast('Student deleted.', 'success');
    setTimeout(() => { window.location.href = 'student.html'; }, 400);
  });
});
