const express = require('express');
const { 
  getAttendance, 
  getAttendanceById, 
  createAttendance, 
  updateAttendance, 
  deleteAttendance,
  getAttendanceStatistics
} = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All attendance routes require authentication
router.use(authenticate);

// @route   GET /api/attendance
// @desc    Get attendance records
// @access  Private
router.get(
  '/', 
  getAttendance
);

// @route   GET /api/attendance/statistics
// @desc    Get attendance statistics
// @access  Private
router.get(
  '/statistics', 
  getAttendanceStatistics
);

// @route   GET /api/attendance/:id
// @desc    Get attendance by ID
// @access  Private
router.get(
  '/:id', 
  getAttendanceById
);

// @route   POST /api/attendance
// @desc    Create attendance record
// @access  Private (Teachers, School Admin, Super Admin)
router.post(
  '/', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  validateWithJoi(validationSchemas.attendanceSchema), 
  createAttendance
);

// @route   PUT /api/attendance/:id
// @desc    Update attendance record
// @access  Private (Teachers, School Admin, Super Admin)
router.put(
  '/:id', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  updateAttendance
);

// @route   DELETE /api/attendance/:id
// @desc    Delete attendance record
// @access  Private (School Admin, Super Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  deleteAttendance
);

module.exports = router;