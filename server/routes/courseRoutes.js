const express = require('express');
const { 
  getAllCourses, 
  getCourseById, 
  createCourse, 
  updateCourse, 
  deleteCourse,
  enrollStudent,
  removeStudent
} = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All course routes require authentication
router.use(authenticate);

// @route   GET /api/courses
// @desc    Get all courses
// @access  Private
router.get(
  '/', 
  getAllCourses
);

// @route   GET /api/courses/:id
// @desc    Get course by ID
// @access  Private
router.get(
  '/:id', 
  getCourseById
);

// @route   POST /api/courses
// @desc    Create course
// @access  Private (Super Admin, School Admin)
router.post(
  '/', 
  authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.SCHOOL_ADMIN), 
  validateWithJoi(validationSchemas.courseSchema), 
  createCourse
);

// @route   PUT /api/courses/:id
// @desc    Update course
// @access  Private (Super Admin, School Admin, Teacher of the course)
router.put(
  '/:id', 
  updateCourse
);

// @route   DELETE /api/courses/:id
// @desc    Delete course
// @access  Private (Super Admin, School Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.SCHOOL_ADMIN), 
  deleteCourse
);

// @route   POST /api/courses/:id/enroll
// @desc    Enroll student in course
// @access  Private (Super Admin, School Admin, Teacher of the course)
router.post(
  '/:id/enroll', 
  enrollStudent
);

// @route   DELETE /api/courses/:id/enroll/:studentId
// @desc    Remove student from course
// @access  Private (Super Admin, School Admin, Teacher of the course)
router.delete(
  '/:id/enroll/:studentId', 
  removeStudent
);

module.exports = router;