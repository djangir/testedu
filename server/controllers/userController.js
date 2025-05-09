const bcrypt = require('bcryptjs');
const { User, Activity } = require('../models');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Super Admin, School Admin)
const getAllUsers = async (req, res) => {
  try {
    // Query parameters
    const { role, schoolId, page = 1, limit = 10, search } = req.query;
    
    // Build query object
    const query = {};
    
    // If not super admin, restrict to user's school
    if (req.user.role !== 'super_admin') {
      query.schoolId = req.user.schoolId;
    } 
    // Otherwise, if schoolId is provided, filter by it
    else if (schoolId) {
      query.schoolId = schoolId;
    }
    
    // Filter by role if provided
    if (role) {
      query.role = role;
    }
    
    // Search by name or email if provided
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get users
    const users = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    
    // Get total count for pagination
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting users: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user has permission to view this user
    // Super admin can view any user
    // School admin can only view users from their school
    // Others can only view themselves or users they have permission to view
    if (
      req.user.role !== 'super_admin' && 
      req.user.role !== 'school_admin' && 
      req.user._id.toString() !== req.params.id
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to view this user' 
      });
    }
    
    // If not super admin and school admin, restrict to same school
    if (
      req.user.role !== 'super_admin' && 
      req.user.role === 'school_admin' && 
      user.schoolId && 
      req.user.schoolId && 
      user.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only view users from your school' 
      });
    }
    
    res.json({ user });
  } catch (error) {
    console.error(`Error getting user: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Find user
    let user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user has permission to update this user
    // Super admin can update any user
    // School admin can only update users from their school
    // Others can only update themselves
    if (
      req.user.role !== 'super_admin' && 
      req.user.role !== 'school_admin' && 
      req.user._id.toString() !== userId
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to update this user' 
      });
    }
    
    // If school admin, restrict to same school
    if (
      req.user.role === 'school_admin' && 
      user.schoolId && 
      req.user.schoolId && 
      user.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only update users from your school' 
      });
    }
    
    // Extract updateable fields
    const { 
      firstName, 
      lastName, 
      email, 
      role, 
      isActive, 
      profileImage,
      gradeLevel,
      section,
      schoolId
    } = req.body;
    
    // Only allow role change by super admin or school admin
    if (
      role && 
      role !== user.role && 
      req.user.role !== 'super_admin' && 
      req.user.role !== 'school_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to change user role' 
      });
    }
    
    // Only allow school change by super admin
    if (
      schoolId && 
      (!user.schoolId || schoolId !== user.schoolId.toString()) && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to change user school' 
      });
    }
    
    // Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (role && (req.user.role === 'super_admin' || req.user.role === 'school_admin')) user.role = role;
    if (typeof isActive === 'boolean' && (req.user.role === 'super_admin' || req.user.role === 'school_admin')) user.isActive = isActive;
    if (profileImage) user.profileImage = profileImage;
    if (gradeLevel && user.role === 'student') user.gradeLevel = gradeLevel;
    if (section && user.role === 'student') user.section = section;
    if (schoolId && req.user.role === 'super_admin') user.schoolId = schoolId;
    
    // Save user
    await user.save();
    
    // Log activity
    const activity = new Activity({
      title: 'User Profile Updated',
      description: `${user.firstName} ${user.lastName}'s profile was updated`,
      type: 'user-updated',
      schoolId: user.schoolId || null,
      userId: req.user._id,
      refId: user._id,
      refModel: 'User',
      visibility: user.schoolId ? 'school' : 'all'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'User updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error(`Error updating user: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Super Admin, School Admin)
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user has permission to delete this user
    // Super admin can delete any user
    // School admin can only delete users from their school (except other school admins)
    if (req.user.role !== 'super_admin') {
      // School admins cannot delete other school admins
      if (req.user.role === 'school_admin' && user.role === 'school_admin') {
        return res.status(403).json({ 
          message: 'Access denied. School admins cannot delete other school admins' 
        });
      }
      
      // Check if same school
      if (
        req.user.role === 'school_admin' && 
        (!user.schoolId || !req.user.schoolId || user.schoolId.toString() !== req.user.schoolId.toString())
      ) {
        return res.status(403).json({ 
          message: 'Access denied. You can only delete users from your school' 
        });
      }
    }
    
    // Prevent self-deletion
    if (req.user._id.toString() === userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    
    // Delete user
    await User.findByIdAndDelete(userId);
    
    // Log activity
    const activity = new Activity({
      title: 'User Deleted',
      description: `${user.firstName} ${user.lastName} (${user.role}) was deleted`,
      type: 'user-deleted',
      schoolId: user.schoolId || null,
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: user.schoolId ? 'school' : 'all'
    });
    
    await activity.save();
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(`Error deleting user: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};