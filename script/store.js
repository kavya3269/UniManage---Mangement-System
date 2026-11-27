/**
 * Centralized Data Store for Student Management System
 * Persists in localStorage while preserving & migrating any existing legacy data.
 */

const SMSStore = (() => {
  const KEYS = {
    students: 'students',
    teachers: 'teachers',
    courses: 'courses',
    activities: 'activities',
    initialized: 'sms_v2_initialized',
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function read(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function logActivity(type, title, detail) {
    const activities = read(KEYS.activities, []);
    activities.unshift({
      id: uid('act'),
      type,
      title,
      detail,
      timestamp: new Date().toISOString(),
    });
    write(KEYS.activities, activities.slice(0, 50));
  }

  function ensureInitialized() {
    const alreadyInit = localStorage.getItem(KEYS.initialized);
    const existingStudents = read(KEYS.students, []);
    const existingCourses = read(KEYS.courses, []);
    const existingTeachers = read(KEYS.teachers, []);

    const hasAnyLegacyData =
      existingStudents.length > 0 ||
      existingCourses.length > 0 ||
      existingTeachers.length > 0;

    if (!alreadyInit && !hasAnyLegacyData) {
      seedInitialData();
      localStorage.setItem(KEYS.initialized, '1');
      return;
    }

    migrateLegacyData();
    if (!alreadyInit) {
      localStorage.setItem(KEYS.initialized, '1');
    }
  }

  function migrateLegacyData() {
    const courses = read(KEYS.courses, []);
    let coursesChanged = false;
    const normCourses = courses.map((c, idx) => {
      if (c.id) return c;
      coursesChanged = true;
      return {
        id: c.id || uid(`crs${idx}`),
        code: c.code || `CRS-${100 + idx}`,
        name: c.name || 'General Studies',
        type: c.type || 'Under-Graduate',
        duration: c.duration || '3 Years',
        credits: c.credits || 120,
        createdAt: c.createdAt || new Date().toISOString(),
      };
    });
    if (coursesChanged) write(KEYS.courses, normCourses);

    const students = read(KEYS.students, []);
    let studentsChanged = false;
    const normStudents = students.map((s, idx) => {
      if (s.id && s.status && s.admissionDate) return s;
      studentsChanged = true;
      return {
        id: s.id || uid(`stu${idx}`),
        enroll: s.enroll || `ENR-${1000 + idx}`,
        name: s.name || 'Student',
        email: s.email || `${(s.enroll || `student${idx}`).toLowerCase().replace(/[^a-z0-9]/g, '')}@university.edu`,
        phone: s.phone || '',
        dob: s.dob || '',
        gender: s.gender || 'Male',
        address: s.address || '',
        course: s.course || (normCourses[0] ? normCourses[0].name : ''),
        admissionDate: s.admissionDate || todayISO(),
        avatar: s.avatar || '',
        status: s.status || 'Active',
        createdAt: s.createdAt || new Date().toISOString(),
      };
    });
    if (studentsChanged) write(KEYS.students, normStudents);

    const teachers = read(KEYS.teachers, []);
    let teachersChanged = false;
    const normTeachers = teachers.map((t, idx) => {
      if (t.id) return t;
      teachersChanged = true;
      return {
        id: t.id || uid(`tch${idx}`),
        name: t.name || 'Faculty Member',
        email: t.email || `faculty${idx}@university.edu`,
        phone: t.phone || '',
        course: t.course || (normCourses[0] ? normCourses[0].name : ''),
        gender: t.gender || 'Male',
        designation: t.designation || 'Lecturer',
        status: t.status || 'Active',
        createdAt: t.createdAt || new Date().toISOString(),
      };
    });
    if (teachersChanged) write(KEYS.teachers, normTeachers);
  }

  function seedInitialData() {
    const courses = [
      { id: 'crs_btech_cs', code: 'CS-101', name: 'B.Tech Computer Science', type: 'Under-Graduate', duration: '4 Years', credits: 160, createdAt: '2025-01-12T09:00:00Z' },
      { id: 'crs_msc_ai', code: 'CS-501', name: 'M.Sc Artificial Intelligence', type: 'Post-Graduate', duration: '2 Years', credits: 80, createdAt: '2025-01-12T09:00:00Z' },
      { id: 'crs_btech_ec', code: 'EC-101', name: 'B.Tech Electronics', type: 'Under-Graduate', duration: '4 Years', credits: 160, createdAt: '2025-01-12T09:00:00Z' },
      { id: 'crs_bba', code: 'BA-101', name: 'BBA Finance & Strategy', type: 'Under-Graduate', duration: '3 Years', credits: 120, createdAt: '2025-01-12T09:00:00Z' },
      { id: 'crs_mba', code: 'BA-502', name: 'MBA Business Analytics', type: 'Post-Graduate', duration: '2 Years', credits: 90, createdAt: '2025-01-12T09:00:00Z' },
      { id: 'crs_bsc_ds', code: 'DS-201', name: 'B.Sc Data Science', type: 'Under-Graduate', duration: '3 Years', credits: 120, createdAt: '2025-01-12T09:00:00Z' },
    ];

    const students = [
      { id: 'stu_1', enroll: 'UNI2026001', name: 'Aarav Sharma', email: 'aarav.sharma@university.edu', phone: '+91 9876543210', dob: '2005-04-12', gender: 'Male', address: '42 MG Road, Bengaluru', course: 'B.Tech Computer Science', admissionDate: '2026-07-15', avatar: '', status: 'Active', createdAt: '2026-07-15T10:00:00Z' },
      { id: 'stu_2', enroll: 'UNI2026002', name: 'Sophia Patel', email: 'sophia.patel@university.edu', phone: '+91 9876543211', dob: '2005-08-23', gender: 'Female', address: '18 Park Street, Mumbai', course: 'B.Tech Computer Science', admissionDate: '2026-07-16', avatar: '', status: 'Active', createdAt: '2026-07-16T10:00:00Z' },
      { id: 'stu_3', enroll: 'UNI2026003', name: 'Liam Thompson', email: 'liam.thompson@university.edu', phone: '+91 9876543212', dob: '2003-11-05', gender: 'Male', address: '71 Lakeview Ave, Pune', course: 'M.Sc Artificial Intelligence', admissionDate: '2026-08-01', avatar: '', status: 'Active', createdAt: '2026-08-01T10:00:00Z' },
      { id: 'stu_4', enroll: 'UNI2026004', name: 'Ananya Verma', email: 'ananya.verma@university.edu', phone: '+91 9876543213', dob: '2005-02-19', gender: 'Female', address: '12 Civil Lines, Delhi', course: 'B.Tech Electronics', admissionDate: '2026-08-03', avatar: '', status: 'Active', createdAt: '2026-08-03T10:00:00Z' },
      { id: 'stu_5', enroll: 'UNI2026005', name: 'Rohan Kulkarni', email: 'rohan.kulkarni@university.edu', phone: '+91 9876543214', dob: '2004-09-30', gender: 'Male', address: '9 Koregaon Park, Pune', course: 'BBA Finance & Strategy', admissionDate: '2026-08-12', avatar: '', status: 'Active', createdAt: '2026-08-12T10:00:00Z' },
      { id: 'stu_6', enroll: 'UNI2026006', name: 'Maya Lin', email: 'maya.lin@university.edu', phone: '+91 9876543215', dob: '2002-06-14', gender: 'Female', address: '55 Residency Rd, Chennai', course: 'MBA Business Analytics', admissionDate: '2026-09-02', avatar: '', status: 'Active', createdAt: '2026-09-02T10:00:00Z' },
      { id: 'stu_7', enroll: 'UNI2026007', name: 'Kabir Mehta', email: 'kabir.mehta@university.edu', phone: '+91 9876543216', dob: '2005-01-27', gender: 'Male', address: '30 Jubilee Hills, Hyderabad', course: 'B.Sc Data Science', admissionDate: '2026-09-10', avatar: '', status: 'Inactive', createdAt: '2026-09-10T10:00:00Z' },
      { id: 'stu_8', enroll: 'UNI2026008', name: 'Zoya Khan', email: 'zoya.khan@university.edu', phone: '+91 9876543217', dob: '2004-12-08', gender: 'Female', address: '84 Gomti Nagar, Lucknow', course: 'B.Sc Data Science', admissionDate: '2026-10-05', avatar: '', status: 'Active', createdAt: '2026-10-05T10:00:00Z' },
    ];

    const teachers = [
      { id: 'tch_1', name: 'Dr. Elena Rostova', email: 'elena.rostova@university.edu', phone: '+91 9900112201', course: 'B.Tech Computer Science', gender: 'Female', designation: 'Professor', status: 'Active', createdAt: '2025-02-01T09:00:00Z' },
      { id: 'tch_2', name: 'Prof. Marcus Chen', email: 'marcus.chen@university.edu', phone: '+91 9900112202', course: 'B.Tech Electronics', gender: 'Male', designation: 'Associate Professor', status: 'Active', createdAt: '2025-02-01T09:00:00Z' },
      { id: 'tch_3', name: 'Dr. Priya Nair', email: 'priya.nair@university.edu', phone: '+91 9900112203', course: 'MBA Business Analytics', gender: 'Female', designation: 'Professor', status: 'Active', createdAt: '2025-02-01T09:00:00Z' },
      { id: 'tch_4', name: 'Dr. Samuel Okafor', email: 'samuel.okafor@university.edu', phone: '+91 9900112204', course: 'B.Sc Data Science', gender: 'Male', designation: 'Assistant Professor', status: 'Active', createdAt: '2025-02-01T09:00:00Z' },
    ];

    const activities = [
      { id: 'act_1', type: 'student', title: 'New student enrolled', detail: 'Zoya Khan (UNI2026008) joined B.Sc Data Science', timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
      { id: 'act_2', type: 'teacher', title: 'Faculty assigned', detail: 'Dr. Samuel Okafor assigned to B.Sc Data Science', timestamp: new Date(Date.now() - 3600000 * 14).toISOString() },
      { id: 'act_3', type: 'course', title: 'Course catalog updated', detail: '6 active degree programs configured', timestamp: new Date(Date.now() - 3600000 * 36).toISOString() },
    ];

    write(KEYS.courses, courses);
    write(KEYS.students, students);
    write(KEYS.teachers, teachers);
    write(KEYS.activities, activities);
  }

  ensureInitialized();

  // Validation Helpers
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    if (!phone || !String(phone).trim()) return true;
    return /^[+\d\s()-]{7,20}$/.test(String(phone).trim());
  }

  // Courses CRUD
  function getCourses() {
    return read(KEYS.courses, []);
  }

  function getCourseById(id) {
    return getCourses().find((c) => c.id === id) || null;
  }

  function saveCourse(data, editId = null) {
    const code = (data.code || '').trim().toUpperCase();
    const name = (data.name || '').trim();
    const type = (data.type || '').trim();
    const duration = (data.duration || '3 Years').trim();
    const credits = Number(data.credits) || 120;

    if (!code || !name || !type) {
      return { ok: false, error: 'Course code, name, and level are required.' };
    }

    const courses = getCourses();
    const dup = courses.find(
      (c) => (c.code.toUpperCase() === code || c.name.toLowerCase() === name.toLowerCase()) && c.id !== editId
    );
    if (dup) {
      return { ok: false, error: 'A course with this code or name already exists.' };
    }

    if (editId) {
      const idx = courses.findIndex((c) => c.id === editId);
      if (idx === -1) return { ok: false, error: 'Course not found.' };
      const oldName = courses[idx].name;
      courses[idx] = { ...courses[idx], code, name, type, duration, credits };
      write(KEYS.courses, courses);

      if (oldName !== name) {
        write(KEYS.students, getStudents().map((s) => (s.course === oldName ? { ...s, course: name } : s)));
        write(KEYS.teachers, getTeachers().map((t) => (t.course === oldName ? { ...t, course: name } : t)));
      }
      logActivity('course', 'Course updated', `${name} (${code}) updated`);
      return { ok: true, data: courses[idx] };
    }

    const item = {
      id: uid('crs'),
      code,
      name,
      type,
      duration,
      credits,
      createdAt: new Date().toISOString(),
    };
    courses.push(item);
    write(KEYS.courses, courses);
    logActivity('course', 'Course added', `Added ${name} (${code})`);
    return { ok: true, data: item };
  }

  function deleteCourse(id) {
    const courses = getCourses();
    const target = courses.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Course not found.' };

    const enrolled = getStudents().filter((s) => s.course === target.name);
    if (enrolled.length > 0) {
      return {
        ok: false,
        error: `Cannot delete "${target.name}" because ${enrolled.length} student(s) are currently enrolled.`,
      };
    }

    write(KEYS.courses, courses.filter((c) => c.id !== id));
    logActivity('course', 'Course deleted', `Removed ${target.name}`);
    return { ok: true };
  }

  // Students CRUD
  function getStudents() {
    return read(KEYS.students, []);
  }

  function getStudentById(id) {
    return getStudents().find((s) => s.id === id) || null;
  }

  function saveStudent(data, editId = null) {
    const enroll = (data.enroll || '').trim().toUpperCase();
    const name = (data.name || '').trim();
    const email = (data.email || '').trim().toLowerCase();
    const phone = (data.phone || '').trim();
    const dob = (data.dob || '').trim();
    const gender = (data.gender || '').trim();
    const address = (data.address || '').trim();
    const course = (data.course || '').trim();
    const admissionDate = (data.admissionDate || todayISO()).trim();
    const avatar = data.avatar || '';
    const status = data.status === 'Inactive' ? 'Inactive' : 'Active';

    if (!enroll || !name || !email || !gender || !course) {
      return { ok: false, error: 'Enrollment number, full name, email, gender, and course are required.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!isValidPhone(phone)) {
      return { ok: false, error: 'Please enter a valid phone number.' };
    }

    const students = getStudents();
    const dupEnroll = students.find((s) => s.enroll.toUpperCase() === enroll && s.id !== editId);
    if (dupEnroll) {
      return { ok: false, error: `Enrollment number "${enroll}" is already assigned to ${dupEnroll.name}.` };
    }
    const dupEmail = students.find((s) => s.email.toLowerCase() === email && s.id !== editId);
    if (dupEmail) {
      return { ok: false, error: `Email "${email}" is already registered to ${dupEmail.name}.` };
    }

    if (editId) {
      const idx = students.findIndex((s) => s.id === editId);
      if (idx === -1) return { ok: false, error: 'Student not found.' };
      students[idx] = {
        ...students[idx],
        enroll,
        name,
        email,
        phone,
        dob,
        gender,
        address,
        course,
        admissionDate,
        avatar: avatar !== undefined ? avatar : students[idx].avatar,
        status,
      };
      write(KEYS.students, students);
      logActivity('student', 'Student updated', `Updated profile for ${name} (${enroll})`);
      return { ok: true, data: students[idx] };
    }

    const item = {
      id: uid('stu'),
      enroll,
      name,
      email,
      phone,
      dob,
      gender,
      address,
      course,
      admissionDate,
      avatar,
      status,
      createdAt: new Date().toISOString(),
    };
    students.push(item);
    write(KEYS.students, students);
    logActivity('student', 'Student enrolled', `${name} (${enroll}) enrolled in ${course}`);
    return { ok: true, data: item };
  }

  function deleteStudent(id) {
    const students = getStudents();
    const target = students.find((s) => s.id === id);
    if (!target) return { ok: false, error: 'Student not found.' };

    write(KEYS.students, students.filter((s) => s.id !== id));
    logActivity('student', 'Student removed', `Deleted ${target.name} (${target.enroll})`);
    return { ok: true };
  }

  // Teachers CRUD
  function getTeachers() {
    return read(KEYS.teachers, []);
  }

  function getTeacherById(id) {
    return getTeachers().find((t) => t.id === id) || null;
  }

  function saveTeacher(data, editId = null) {
    const name = (data.name || '').trim();
    const email = (data.email || '').trim().toLowerCase();
    const phone = (data.phone || '').trim();
    const course = (data.course || '').trim();
    const gender = (data.gender || '').trim();
    const designation = (data.designation || 'Lecturer').trim();
    const status = data.status === 'Inactive' ? 'Inactive' : 'Active';

    if (!name || !email || !course || !gender) {
      return { ok: false, error: 'Name, email, course, and gender are required.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!isValidPhone(phone)) {
      return { ok: false, error: 'Please enter a valid phone number.' };
    }

    const teachers = getTeachers();
    const dup = teachers.find((t) => t.email.toLowerCase() === email && t.id !== editId);
    if (dup) {
      return { ok: false, error: 'A faculty member with this email already exists.' };
    }

    if (editId) {
      const idx = teachers.findIndex((t) => t.id === editId);
      if (idx === -1) return { ok: false, error: 'Teacher not found.' };
      teachers[idx] = { ...teachers[idx], name, email, phone, course, gender, designation, status };
      write(KEYS.teachers, teachers);
      logActivity('teacher', 'Faculty updated', `Updated ${name} (${designation})`);
      return { ok: true, data: teachers[idx] };
    }

    const item = {
      id: uid('tch'),
      name,
      email,
      phone,
      course,
      gender,
      designation,
      status,
      createdAt: new Date().toISOString(),
    };
    teachers.push(item);
    write(KEYS.teachers, teachers);
    logActivity('teacher', 'Faculty added', `${name} assigned to ${course}`);
    return { ok: true, data: item };
  }

  function deleteTeacher(id) {
    const teachers = getTeachers();
    const target = teachers.find((t) => t.id === id);
    if (!target) return { ok: false, error: 'Teacher not found.' };
    write(KEYS.teachers, teachers.filter((t) => t.id !== id));
    logActivity('teacher', 'Faculty removed', `Removed ${target.name}`);
    return { ok: true };
  }

  function getActivities() {
    return read(KEYS.activities, []);
  }

  function getNotifications() {
    const alerts = [];
    const students = getStudents();
    const courses = getCourses();

    const inactiveCount = students.filter((s) => s.status === 'Inactive').length;
    if (inactiveCount > 0) {
      alerts.push({
        level: 'warning',
        title: `${inactiveCount} Inactive Student(s)`,
        detail: 'Review inactive student enrollments in the directory.',
        href: 'student.html',
      });
    }

    if (courses.length === 0) {
      alerts.push({
        level: 'warning',
        title: 'No Courses Configured',
        detail: 'Add courses so students can be enrolled.',
        href: 'course.html',
      });
    }

    return alerts;
  }

  return {
    todayISO,
    isValidEmail,
    isValidPhone,
    getCourses,
    getCourseById,
    saveCourse,
    deleteCourse,
    getStudents,
    getStudentById,
    saveStudent,
    deleteStudent,
    getTeachers,
    getTeacherById,
    saveTeacher,
    deleteTeacher,
    getActivities,
    getNotifications,
  };
})();
