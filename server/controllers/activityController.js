const { Activity } = require('../models');

// @desc    Get all activities
// @route   GET /api/activities
// @access  Private
const getAllActivities = async (req, res) => {
  try {
    // Query parameters
    const { 
      type, 
      userId, 
      refModel, 
      refId,
      visibility,
      schoolId,
      fromDate,
      toDate,
      page = 1, 
      limit = 10 
    } = req.query;
    
    // Build query object
    const query = {};
    
    // If not super admin, restrict to user's school or public activities
    if (req.user.role !== 'super_admin') {
      query.$or = [
        { schoolId: req.user.schoolId },
        { visibility: 'all' }
      ];
    } 
    // Otherwise, if schoolId is provided, filter by it
    else if (schoolId) {
      query.schoolId = schoolId;
    }
    
    // Filter by type
    if (type) {
      query.type = type;
    }
    
    // Filter by user
    if (userId) {
      query.userId = userId;
    }
    
    // Filter by reference model
    if (refModel) {
      query.refModel = refModel;
    }
    
    // Filter by reference ID
    if (refId) {
      query.refId = refId;
    }
    
    // Filter by visibility
    if (visibility) {
      query.visibility = visibility;
    }
    
    // Filter by date range
    if (fromDate && toDate) {
      const startDate = new Date(fromDate);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get activities
    const activities = await Activity.find(query)
      .populate('userId', 'firstName lastName role profileImage')
      .skip(skip)
      .limit(Number(limit))
      .sort({ date: -1 });
    
    // Get total count for pagination
    const total = await Activity.countDocuments(query);
    
    res.json({
      activities,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting activities: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get activity by ID
// @route   GET /api/activities/:id
// @access  Private
const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id)
      .populate('userId', 'firstName lastName role profileImage');
    
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    
    // Check if user has permission to view this activity
    // Super admin can view any activity
    // Others can only view activities from their school or public activities
    if (
      req.user.role !== 'super_admin' && 
      activity.visibility !== 'all' && 
      (!activity.schoolId || activity.schoolId.toString() !== req.user.schoolId.toString())
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to view this activity' 
      });
    }
    
    res.json({ activity });
  } catch (error) {
    console.error(`Error getting activity: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create activity
// @route   POST /api/activities
// @access  Private (School Admin, Super Admin)
const createActivity = async (req, res) => {
  try {
    // Only school admins and super admins can create activities manually
    if (req.user.role !== 'school_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can create activities manually' 
      });
    }
    
    const { 
      title, 
      description, 
      type, 
      schoolId, 
      refId, 
      refModel,
      visibility
    } = req.body;
    
    // Determine which school ID to use
    let activitySchoolId;
    
    if (req.user.role === 'super_admin' && schoolId) {
      // Super admin can specify any school
      activitySchoolId = schoolId;
    } else if (req.user.role === 'school_admin') {
      // School admin can only create activities for their school
      activitySchoolId = req.user.schoolId;
    }
    
    // Create activity
    const newActivity = new Activity({
      title,
      description,
      type,
      schoolId: activitySchoolId,
      userId: req.user._id,
      refId: refId || null,
      refModel: refModel || null,
      visibility: visibility || 'school',
      date: new Date()
    });
    
    // Save activity
    await newActivity.save();
    
    res.status(201).json({ 
      message: 'Activity created successfully',
      activity: newActivity
    });
  } catch (error) {
    console.error(`Error creating activity: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private (School Admin, Super Admin)
const deleteActivity = async (req, res) => {
  try {
    // Only school admins and super admins can delete activities
    if (req.user.role !== 'school_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can delete activities' 
      });
    }
    
    const activityId = req.params.id;
    
    // Find activity
    const activity = await Activity.findById(activityId);
    
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    
    // Check if user has permission to delete this activity
    // Super admin can delete any activity
    // School admin can only delete activities from their school
    if (
      req.user.role === 'school_admin' && 
      activity.schoolId && 
      activity.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only delete activities from your school' 
      });
    }
    
    // Delete activity
    await Activity.findByIdAndDelete(activityId);
    
    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error(`Error deleting activity: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark activities as read for a user
// @route   PUT /api/activities/mark-read
// @access  Private
const markActivitiesAsRead = async (req, res) => {
  try {
    const { activityIds } = req.body;
    
    if (!activityIds || !Array.isArray(activityIds) || activityIds.length === 0) {
      return res.status(400).json({ message: 'Activity IDs array is required' });
    }
    
    // Build query to find activities
    const query = {
      _id: { $in: activityIds },
      isRead: false
    };
    
    // If not super admin, restrict to user's school or public activities
    if (req.user.role !== 'super_admin') {
      query.$or = [
        { schoolId: req.user.schoolId },
        { visibility: 'all' }
      ];
    }
    
    // Mark activities as read
    const result = await Activity.updateMany(query, { isRead: true });
    
    res.json({ 
      message: 'Activities marked as read successfully',
      count: result.nModified
    });
  } catch (error) {
    console.error(`Error marking activities as read: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllActivities,
  getActivityById,
  createActivity,
  deleteActivity,
  markActivitiesAsRead
};