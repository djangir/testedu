const express = require('express');
const { 
  getAllGrades, 
  getGradeById, 
  createGrade, 
  updateGrade, 
  deleteGrade,
  getStudentGradeReport
} = require('../controllers/gradeController');
const { authenticate, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All grade routes require authentication
router.use(authenticate);

// @route   GET /api/grades
// @desc    Get all grades
// @access  Private
router.get(
  '/', 
  getAllGrades
);

// @route   GET /api/grades/report/:studentId
// @desc    Get student grade report
// @access  Private
router.get(
  '/report/:studentId', 
  getStudentGradeReport
);

// @route   GET /api/grades/:id
// @desc    Get grade by ID
// @access  Private
router.get(
  '/:id', 
  getGradeById
);

// @route   POST /api/grades
// @desc    Create grade
// @access  Private (Teachers, School Admin, Super Admin)
router.post(
  '/', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  createGrade
);

// @route   PUT /api/grades/:id
// @desc    Update grade
// @access  Private (Teachers, School Admin, Super Admin)
router.put(
  '/:id', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  updateGrade
);

// @route   DELETE /api/grades/:id
// @desc    Delete grade
// @access  Private (School Admin, Super Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  deleteGrade
);

module.exports = router;