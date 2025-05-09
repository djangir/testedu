const express = require('express');
const { 
  getAllSchools, 
  getSchoolById, 
  createSchool, 
  updateSchool, 
  deleteSchool 
} = require('../controllers/schoolController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All school routes require authentication
router.use(authenticate);

// @route   GET /api/schools
// @desc    Get all schools
// @access  Private
router.get(
  '/', 
  getAllSchools
);

// @route   GET /api/schools/:id
// @desc    Get school by ID
// @access  Private
router.get(
  '/:id', 
  getSchoolById
);

// @route   POST /api/schools
// @desc    Create school
// @access  Private (Super Admin)
router.post(
  '/', 
  authorize(USER_ROLES.SUPER_ADMIN), 
  validateWithJoi(validationSchemas.schoolSchema), 
  createSchool
);

// @route   PUT /api/schools/:id
// @desc    Update school
// @access  Private (Super Admin, School Admin)
router.put(
  '/:id', 
  authorize(USER_ROLES.SUPER_ADMIN, USER_ROLES.SCHOOL_ADMIN), 
  updateSchool
);

// @route   DELETE /api/schools/:id
// @desc    Delete school
// @access  Private (Super Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SUPER_ADMIN), 
  deleteSchool
);

module.exports = router;