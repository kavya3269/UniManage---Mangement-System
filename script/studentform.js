document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const existing = editId ? SMSStore.getStudentById(editId) : null;

  SMSUI.initShell({
    activePage: 'students',
    title: existing ? 'Edit Student' : 'Add Student',
    subtitle: existing ? `Updating ${existing.name}` : 'New Student Enrollment',
  });

  if (editId && !existing) {
    SMSUI.toast('Student record not found.', 'error');
    setTimeout(() => { window.location.href = 'student.html'; }, 1000);
    return;
  }

  const form = document.getElementById('student-form');
  const courseSelect = document.getElementById('stu-course');
  const avatarInput = document.getElementById('stu-avatar');
  const avatarPreviewBox = document.getElementById('avatar-preview-box');
  const removeAvatarBtn = document.getElementById('remove-avatar-btn');

  let currentAvatar = existing ? existing.avatar || '' : '';

  function updateAvatarPreview() {
    const name = document.getElementById('stu-name').value || (existing ? existing.name : 'ST');
    avatarPreviewBox.innerHTML = SMSUI.renderAvatar({ name, avatar: currentAvatar }, 'avatar-lg');
  }

  function populateCourses(preselectCourse = '') {
    const courses = SMSStore.getCourses();
    courseSelect.innerHTML = `<option value="">-- Select Course --</option>` +
      courses.map((c) => `<option value="${SMSUI.escapeHtml(c.name)}">${SMSUI.escapeHtml(c.name)} (${SMSUI.escapeHtml(c.code)})</option>`).join('');
    if (preselectCourse && courses.some((c) => c.name === preselectCourse)) {
      courseSelect.value = preselectCourse;
    }
  }

  if (existing) {
    document.getElementById('form-page-title').textContent = `Edit Student: ${existing.name}`;
    document.getElementById('form-page-desc').textContent = `Enrollment # ${existing.enroll}`;
    document.getElementById('save-stu-btn').textContent = 'Update Student';

    document.getElementById('stu-enroll').value = existing.enroll || '';
    document.getElementById('stu-name').value = existing.name || '';
    document.getElementById('stu-email').value = existing.email || '';
    document.getElementById('stu-phone').value = existing.phone || '';
    document.getElementById('stu-dob').value = existing.dob || '';
    document.getElementById('stu-gender').value = existing.gender || '';
    populateCourses(existing.course);
    document.getElementById('stu-admission').value = existing.admissionDate || SMSStore.todayISO();
    document.getElementById('stu-status').value = existing.status || 'Active';
    document.getElementById('stu-address').value = existing.address || '';
  } else {
    document.getElementById('stu-admission').value = SMSStore.todayISO();
    populateCourses('');
  }
  updateAvatarPreview();

  document.getElementById('stu-name').addEventListener('input', updateAvatarPreview);

  avatarInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      SMSUI.toast('Image must be smaller than 500 KB.', 'error');
      avatarInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      currentAvatar = reader.result;
      updateAvatarPreview();
    };
    reader.readAsDataURL(file);
  });

  removeAvatarBtn.addEventListener('click', () => {
    currentAvatar = '';
    avatarInput.value = '';
    updateAvatarPreview();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));

    const payload = {
      enroll: document.getElementById('stu-enroll').value,
      name: document.getElementById('stu-name').value,
      email: document.getElementById('stu-email').value,
      phone: document.getElementById('stu-phone').value,
      dob: document.getElementById('stu-dob').value,
      gender: document.getElementById('stu-gender').value,
      course: courseSelect.value,
      admissionDate: document.getElementById('stu-admission').value,
      status: document.getElementById('stu-status').value,
      address: document.getElementById('stu-address').value,
      avatar: currentAvatar,
    };

    let hasErr = false;
    if (!payload.enroll.trim()) { document.getElementById('err-enroll').textContent = 'Enrollment number is required.'; hasErr = true; }
    if (!payload.name.trim()) { document.getElementById('err-name').textContent = 'Full name is required.'; hasErr = true; }
    if (!SMSStore.isValidEmail(payload.email)) { document.getElementById('err-email').textContent = 'Valid email is required.'; hasErr = true; }
    if (!SMSStore.isValidPhone(payload.phone)) { document.getElementById('err-phone').textContent = 'Invalid phone format.'; hasErr = true; }
    if (!payload.gender) { document.getElementById('err-gender').textContent = 'Please select gender.'; hasErr = true; }
    if (!payload.course) { document.getElementById('err-course').textContent = 'Please select course.'; hasErr = true; }

    if (hasErr) {
      SMSUI.toast('Please fix the highlighted fields.', 'error');
      return;
    }

    const res = SMSStore.saveStudent(payload, editId);
    if (!res.ok) {
      SMSUI.toast(res.error, 'error');
      return;
    }

    SMSUI.toast(editId ? 'Student updated successfully!' : 'Student enrolled successfully!', 'success');
    setTimeout(() => {
      window.location.href = `student-profile.html?id=${encodeURIComponent(res.data.id)}`;
    }, 500);
  });
});
