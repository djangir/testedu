const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { validateWithJoi, validationSchemas } = require('../middleware/validator');
const { USER_ROLES } = require('../models');
const { User } = require('../models');
const bcrypt = require('bcryptjs');

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get users (filtered by role)
 * @access  Private (Admin, SuperAdmin)
 */
router.get(
  '/', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN),
  async (req, res) => {
    try {
      const { role, schoolId } = req.query;
      
      // Build filter object
      const filter = {};
      
      if (role) {
        filter.role = role;
      }
      
      // School admins can only see users from their school
      if (req.user.role === USER_ROLES.SCHOOL_ADMIN) {
        filter.schoolId = req.user.schoolId;
      } else if (schoolId) {
        filter.schoolId = schoolId;
      }
      
      const users = await User.find(filter).select('-password');
      
      res.json(users);
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get(
  '/:id', 
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id).select('-password');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Users can only view their own profile or users from their school
      if (
        req.user.id !== user.id && 
        req.user.role !== USER_ROLES.SUPER_ADMIN &&
        (req.user.role !== USER_ROLES.SCHOOL_ADMIN || !user.schoolId.equals(req.user.schoolId))
      ) {
        return res.status(403).json({ message: 'Not authorized to view this user' });
      }
      
      res.json(user);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Private (Admin, SuperAdmin)
 */
router.post(
  '/', 
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN),
  validateWithJoi(validationSchemas.userSchema),
  async (req, res) => {
    try {
      const userData = req.body;
      
      // Check if username or email already exists
      const existingUser = await User.findOne({ 
        $or: [
          { username: userData.username }, 
          { email: userData.email }
        ] 
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          message: existingUser.username === userData.username 
            ? 'Username already exists' 
            : 'Email already exists' 
        });
      }
      
      // School admins can only create users for their school
      if (
        req.user.role === USER_ROLES.SCHOOL_ADMIN && 
        (!userData.schoolId || !userData.schoolId.equals(req.user.schoolId))
      ) {
        userData.schoolId = req.user.schoolId;
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      userData.password = await bcrypt.hash(userData.password, salt);
      
      // Create user
      const user = await User.create(userData);
      
      // Don't return password
      user.password = undefined;
      
      res.status(201).json(user);
    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update a user
 * @access  Private
 */
router.put(
  '/:id',
  async (req, res) => {
    try {
      const userId = req.params.id;
      const updateData = req.body;
      
      // Find user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check permissions - users can update their own profile
      // Admins can update users from their school, super admins can update anyone
      if (
        req.user.id !== userId && 
        req.user.role !== USER_ROLES.SUPER_ADMIN &&
        (req.user.role !== USER_ROLES.SCHOOL_ADMIN || !user.schoolId.equals(req.user.schoolId))
      ) {
        return res.status(403).json({ message: 'Not authorized to update this user' });
      }
      
      // School admin can't change user's role to admin or super admin
      if (
        req.user.role === USER_ROLES.SCHOOL_ADMIN && 
        updateData.role && 
        [USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN].includes(updateData.role)
      ) {
        return res.status(403).json({ message: 'Not authorized to set this role' });
      }
      
      // Don't allow changing username or email to one that already exists
      if (updateData.username && updateData.username !== user.username) {
        const existingUser = await User.findOne({ username: updateData.username });
        if (existingUser) {
          return res.status(400).json({ message: 'Username already exists' });
        }
      }
      
      if (updateData.email && updateData.email !== user.email) {
        const existingUser = await User.findOne({ email: updateData.email });
        if (existingUser) {
          return res.status(400).json({ message: 'Email already exists' });
        }
      }
      
      // If updating password, hash it
      if (updateData.password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(updateData.password, salt);
      }
      
      // School admins can't move users to another school
      if (
        req.user.role === USER_ROLES.SCHOOL_ADMIN && 
        updateData.schoolId && 
        !updateData.schoolId.equals(req.user.schoolId)
      ) {
        updateData.schoolId = req.user.schoolId;
      }
      
      // Update user
      const updatedUser = await User.findByIdAndUpdate(
        userId, 
        { $set: updateData },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json(updatedUser);
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete a user
 * @access  Private (Admin, SuperAdmin)
 */
router.delete(
  '/:id',
  authorize(USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN),
  async (req, res) => {
    try {
      const userId = req.params.id;
      
      // Find user
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // School admins can only delete users from their school
      if (
        req.user.role === USER_ROLES.SCHOOL_ADMIN && 
        (!user.schoolId || !user.schoolId.equals(req.user.schoolId))
      ) {
        return res.status(403).json({ message: 'Not authorized to delete this user' });
      }
      
      // School admins can't delete other admins
      if (
        req.user.role === USER_ROLES.SCHOOL_ADMIN && 
        [USER_ROLES.SCHOOL_ADMIN, USER_ROLES.SUPER_ADMIN].includes(user.role)
      ) {
        return res.status(403).json({ message: 'Not authorized to delete admin users' });
      }
      
      // Delete user
      await User.findByIdAndDelete(userId);
      
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   GET /api/users/teachers
 * @desc    Get all teachers
 * @access  Private
 */
router.get(
  '/role/teachers',
  async (req, res) => {
    try {
      const filter = { role: USER_ROLES.TEACHER };
      
      // School admins and teachers can only see teachers from their school
      if ([USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER].includes(req.user.role)) {
        filter.schoolId = req.user.schoolId;
      } else if (req.query.schoolId) {
        filter.schoolId = req.query.schoolId;
      }
      
      const teachers = await User.find(filter).select('-password');
      
      res.json(teachers);
    } catch (error) {
      console.error('Get teachers error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

/**
 * @route   GET /api/users/students
 * @desc    Get all students
 * @access  Private
 */
router.get(
  '/role/students',
  async (req, res) => {
    try {
      const filter = { role: USER_ROLES.STUDENT };
      
      // School admins and teachers can only see students from their school
      if ([USER_ROLES.SCHOOL_ADMIN, USER_ROLES.TEACHER].includes(req.user.role)) {
        filter.schoolId = req.user.schoolId;
      } else if (req.query.schoolId) {
        filter.schoolId = req.query.schoolId;
      }
      
      // Filter by grade and section if provided
      if (req.query.gradeLevel) {
        filter.gradeLevel = req.query.gradeLevel;
      }
      
      if (req.query.section) {
        filter.section = req.query.section;
      }
      
      const students = await User.find(filter).select('-password');
      
      res.json(students);
    } catch (error) {
      console.error('Get students error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;