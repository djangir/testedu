const express = require('express');
const { 
  getAllLiveClasses, 
  getLiveClassById, 
  createLiveClass, 
  updateLiveClass, 
  deleteLiveClass,
  recordAttendance
} = require('../controllers/liveClassController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All live class routes require authentication
router.use(authenticate);

// @route   GET /api/live-classes
// @desc    Get all live classes
// @access  Private
router.get(
  '/', 
  getAllLiveClasses
);

// @route   GET /api/live-classes/:id
// @desc    Get live class by ID
// @access  Private
router.get(
  '/:id', 
  getLiveClassById
);

// @route   POST /api/live-classes
// @desc    Create live class
// @access  Private (Teachers, School Admin, Super Admin)
router.post(
  '/', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  validateWithJoi(validationSchemas.liveClassSchema), 
  createLiveClass
);

// @route   PUT /api/live-classes/:id
// @desc    Update live class
// @access  Private (Teachers, School Admin, Super Admin)
router.put(
  '/:id', 
  authorize(USER_ROLES.TEACHER, USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  updateLiveClass
);

// @route   DELETE /api/live-classes/:id
// @desc    Delete live class
// @access  Private (School Admin, Super Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  deleteLiveClass
);

// @route   POST /api/live-classes/:id/attend
// @desc    Record student attendance in live class
// @access  Private
router.post(
  '/:id/attend', 
  recordAttendance
);

module.exports = router;