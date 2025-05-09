const express = require('express');
const { 
  getAllActivities, 
  getActivityById, 
  createActivity, 
  deleteActivity,
  markActivitiesAsRead
} = require('../controllers/activityController');
const { authenticate, authorize } = require('../middleware/auth');
const { USER_ROLES } = require('../models');

const router = express.Router();

// All activity routes require authentication
router.use(authenticate);

// @route   GET /api/activities
// @desc    Get all activities
// @access  Private
router.get(
  '/', 
  getAllActivities
);

// @route   GET /api/activities/:id
// @desc    Get activity by ID
// @access  Private
router.get(
  '/:id', 
  getActivityById
);

// @route   POST /api/activities
// @desc    Create activity
// @access  Private (School Admin, Super Admin)
router.post(
  '/', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  createActivity
);

// @route   DELETE /api/activities/:id
// @desc    Delete activity
// @access  Private (School Admin, Super Admin)
router.delete(
  '/:id', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN), 
  deleteActivity
);

// @route   PUT /api/activities/mark-read
// @desc    Mark activities as read for a user
// @access  Private
router.put(
  '/mark-read', 
  markActivitiesAsRead
);

module.exports = router;