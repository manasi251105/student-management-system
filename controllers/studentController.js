const db = require('../database/db');

function validateStudent(data) {
  const errors = [];

  const fullName = (data.full_name || '').trim();
  const email = (data.email || '').trim();
  const mobile = (data.mobile || '').trim();
  const course = (data.course || '').trim();
  const collegeName = (data.college_name || '').trim();

  if (fullName.length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    errors.push('Please enter a valid email address.');
  }

  const mobilePattern = /^\+?[0-9]{10,15}$/;

  if (!mobilePattern.test(mobile)) {
    errors.push('Mobile number must contain 10 to 15 digits.');
  }

  if (course.length < 2) {
    errors.push('Course is required.');
  }

  if (collegeName.length < 2) {
    errors.push('College name is required.');
  }

  return errors;
}

function cleanStudent(data) {
  return {
    full_name: (data.full_name || '').trim(),
    email: (data.email || '').trim().toLowerCase(),
    mobile: (data.mobile || '').trim(),
    course: (data.course || '').trim(),
    college_name: (data.college_name || '').trim()
  };
}

// Dashboard

function showDashboard(req, res) {
  const totalStudents = db
    .prepare('SELECT COUNT(*) AS count FROM students')
    .get().count;

  const totalCourses = db
    .prepare('SELECT COUNT(DISTINCT course) AS count FROM students')
    .get().count;

  const totalColleges = db
    .prepare('SELECT COUNT(DISTINCT college_name) AS count FROM students')
    .get().count;

  const addedToday = db
    .prepare("SELECT COUNT(*) AS count FROM students WHERE date(created_at) = date('now', 'localtime')")
    .get().count;

  const recentStudents = db
    .prepare('SELECT * FROM students ORDER BY id DESC LIMIT 5')
    .all();

  res.render('index', {
    pageTitle: 'Dashboard',
    activePage: 'dashboard',
    stats: { totalStudents, totalCourses, totalColleges, addedToday },
    recentStudents
  });
}

// All students

function showAllStudents(req, res) {
  const searchText = (req.query.search || '').trim();
  let students;

  if (searchText) {
    const likeValue = '%' + searchText + '%';

    students = db
      .prepare('SELECT * FROM students WHERE full_name LIKE ? OR email LIKE ? ORDER BY id DESC')
      .all(likeValue, likeValue);
  } else {
    students = db
      .prepare('SELECT * FROM students ORDER BY id DESC')
      .all();
  }

  res.render('students', {
    pageTitle: 'All Students',
    activePage: 'students',
    students,
    searchText
  });
}

// Add student form

function showAddForm(req, res) {
  res.render('add-student', {
    pageTitle: 'Add Student',
    activePage: 'add'
  });
}

// Edit student form

function showEditForm(req, res) {
  const student = db
    .prepare('SELECT * FROM students WHERE id = ?')
    .get(req.params.id);

  if (!student) {
    return res.status(404).render('404', {
      pageTitle: 'Not Found',
      activePage: ''
    });
  }

  res.render('edit-student', {
    pageTitle: 'Edit Student',
    activePage: 'students',
    student
  });
}

// Student details

function showStudentDetails(req, res) {
  const student = db
    .prepare('SELECT * FROM students WHERE id = ?')
    .get(req.params.id);

  if (!student) {
    return res.status(404).render('404', {
      pageTitle: 'Not Found',
      activePage: ''
    });
  }

  res.render('student-details', {
    pageTitle: 'Student Details',
    activePage: 'students',
    student
  });
}

// GET all students

function getStudents(req, res) {
  const searchText = (req.query.search || '').trim();
  let students;

  if (searchText) {
    const likeValue = '%' + searchText + '%';

    students = db
      .prepare('SELECT * FROM students WHERE full_name LIKE ? OR email LIKE ? ORDER BY id DESC')
      .all(likeValue, likeValue);
  } else {
    students = db
      .prepare('SELECT * FROM students ORDER BY id DESC')
      .all();
  }

  res.json({ success: true, students });
}

// GET student by ID

function getStudentById(req, res) {
  const student = db
    .prepare('SELECT * FROM students WHERE id = ?')
    .get(req.params.id);

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student not found.'
    });
  }

  res.json({ success: true, student });
}

// POST student

function createStudent(req, res) {
  const errors = validateStudent(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(' ')
    });
  }

  const student = cleanStudent(req.body);

  const existing = db
    .prepare('SELECT id FROM students WHERE email = ?')
    .get(student.email);

  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'A student with this email already exists.'
    });
  }

  const result = db
    .prepare(
      `INSERT INTO students (full_name, email, mobile, course, college_name)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      student.full_name,
      student.email,
      student.mobile,
      student.course,
      student.college_name
    );

  res.status(201).json({
    success: true,
    message: 'Student added successfully!',
    id: result.lastInsertRowid
  });
}

// PUT student

function updateStudent(req, res) {
  const id = req.params.id;

  const existingStudent = db
    .prepare('SELECT id FROM students WHERE id = ?')
    .get(id);

  if (!existingStudent) {
    return res.status(404).json({
      success: false,
      message: 'Student not found.'
    });
  }

  const errors = validateStudent(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(' ')
    });
  }

  const student = cleanStudent(req.body);

  const emailTaken = db
    .prepare('SELECT id FROM students WHERE email = ? AND id != ?')
    .get(student.email, id);

  if (emailTaken) {
    return res.status(409).json({
      success: false,
      message: 'Another student already uses this email.'
    });
  }

  db.prepare(
    `UPDATE students
     SET full_name = ?, email = ?, mobile = ?, course = ?, college_name = ?
     WHERE id = ?`
  ).run(
    student.full_name,
    student.email,
    student.mobile,
    student.course,
    student.college_name,
    id
  );

  res.json({
    success: true,
    message: 'Student updated successfully!'
  });
}

// DELETE student

function deleteStudent(req, res) {
  const result = db
    .prepare('DELETE FROM students WHERE id = ?')
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      success: false,
      message: 'Student not found.'
    });
  }

  res.json({
    success: true,
    message: 'Student deleted successfully!'
  });
}

module.exports = {
  showDashboard,
  showAllStudents,
  showAddForm,
  showEditForm,
  showStudentDetails,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};