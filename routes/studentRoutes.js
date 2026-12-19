// routes/studentRoutes.js

const express = require('express');
const controller = require('../controllers/studentController');

const router = express.Router();

// Page routes
router.get('/', controller.showDashboard);
router.get('/students', controller.showAllStudents);
router.get('/students/add', controller.showAddForm);
router.get('/students/:id', controller.showStudentDetails);
router.get('/students/:id/edit', controller.showEditForm);

// API routes
router.get('/api/students', controller.getStudents);
router.get('/api/students/:id', controller.getStudentById);
router.post('/api/students', controller.createStudent);
router.put('/api/students/:id', controller.updateStudent);
router.delete('/api/students/:id', controller.deleteStudent);

module.exports = router;