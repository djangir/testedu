const { School, User, Activity } = require('../models');

// @desc    Get all schools
// @route   GET /api/schools
// @access  Private (Super Admin, or filtered for others)
const getAllSchools = async (req, res) => {
  try {
    // Query parameters
    const { page = 1, limit = 10, search, type, isActive } = req.query;
    
    // Build query object
    const query = {};
    
    // For non-super admin users, restrict to their school
    if (req.user.role !== 'super_admin') {
      query._id = req.user.schoolId;
    }
    
    // Apply filters
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { 'contactInfo.email': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type) {
      query.type = type;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get schools
    const schools = await School.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ name: 1 });
    
    // Get total count for pagination
    const total = await School.countDocuments(query);
    
    res.json({
      schools,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting schools: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get school by ID
// @route   GET /api/schools/:id
// @access  Private
const getSchoolById = async (req, res) => {
  try {
    const school = await School.findById(req.params.id);
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Check if user has permission to view this school
    // Super admin can view any school
    // Others can only view their own school
    if (
      req.user.role !== 'super_admin' && 
      (!req.user.schoolId || req.user.schoolId.toString() !== req.params.id)
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to view this school' 
      });
    }
    
    // Get school admin users
    const schoolAdmins = await User.find({ 
      schoolId: school._id, 
      role: 'school_admin' 
    }).select('-password');
    
    // Get school stats
    const stats = {
      totalStudents: await User.countDocuments({ schoolId: school._id, role: 'student' }),
      totalTeachers: await User.countDocuments({ schoolId: school._id, role: 'teacher' }),
      totalAdmins: schoolAdmins.length
    };
    
    res.json({ 
      school,
      schoolAdmins,
      stats
    });
  } catch (error) {
    console.error(`Error getting school: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create school
// @route   POST /api/schools
// @access  Private (Super Admin)
const createSchool = async (req, res) => {
  try {
    // Only super admin can create schools
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only super admins can create schools' 
      });
    }
    
    // Extract school data
    const { 
      name, 
      code, 
      address, 
      contactInfo, 
      logo, 
      establishedYear, 
      type 
    } = req.body;
    
    // Check if school with this name or code already exists
    const existingSchool = await School.findOne({ 
      $or: [{ name }, { code }] 
    });
    
    if (existingSchool) {
      return res.status(400).json({ 
        message: 'School already exists with this name or code' 
      });
    }
    
    // Create school
    const newSchool = new School({
      name,
      code,
      address,
      contactInfo,
      logo,
      establishedYear,
      type,
      createdBy: req.user._id
    });
    
    // Save school
    await newSchool.save();
    
    // Log activity
    const activity = new Activity({
      title: 'New School Created',
      description: `${name} (${code}) was created`,
      type: 'school-created',
      userId: req.user._id,
      refId: newSchool._id,
      refModel: 'School',
      visibility: 'all'
    });
    
    await activity.save();
    
    res.status(201).json({ 
      message: 'School created successfully',
      school: newSchool
    });
  } catch (error) {
    console.error(`Error creating school: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update school
// @route   PUT /api/schools/:id
// @access  Private (Super Admin, School Admin)
const updateSchool = async (req, res) => {
  try {
    const schoolId = req.params.id;
    
    // Find school
    let school = await School.findById(schoolId);
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Check if user has permission to update this school
    // Super admin can update any school
    // School admin can only update their own school
    if (
      req.user.role !== 'super_admin' && 
      (req.user.role !== 'school_admin' || req.user.schoolId.toString() !== schoolId)
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to update this school' 
      });
    }
    
    // Extract updateable fields
    const { 
      name, 
      address, 
      contactInfo, 
      logo, 
      type,
      isActive
    } = req.body;
    
    // Restrict certain updates to super admin only
    if (req.user.role !== 'super_admin') {
      // School admin cannot change name, code, or deactivate school
      if (name && name !== school.name) {
        return res.status(403).json({ 
          message: 'Access denied. School admins cannot change school name' 
        });
      }
      
      if (typeof isActive === 'boolean' && isActive !== school.isActive) {
        return res.status(403).json({ 
          message: 'Access denied. School admins cannot change school activation status' 
        });
      }
      
      if (type && type !== school.type) {
        return res.status(403).json({ 
          message: 'Access denied. School admins cannot change school type' 
        });
      }
    }
    
    // Update fields
    if (name) school.name = name;
    if (address) school.address = { ...school.address, ...address };
    if (contactInfo) school.contactInfo = { ...school.contactInfo, ...contactInfo };
    if (logo) school.logo = logo;
    if (type && req.user.role === 'super_admin') school.type = type;
    if (typeof isActive === 'boolean' && req.user.role === 'super_admin') school.isActive = isActive;
    
    // Save school
    await school.save();
    
    // Log activity
    const activity = new Activity({
      title: 'School Updated',
      description: `${school.name} (${school.code}) was updated`,
      type: 'school-updated',
      schoolId: school._id,
      userId: req.user._id,
      refId: school._id,
      refModel: 'School',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'School updated successfully',
      school
    });
  } catch (error) {
    console.error(`Error updating school: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete school
// @route   DELETE /api/schools/:id
// @access  Private (Super Admin)
const deleteSchool = async (req, res) => {
  try {
    const schoolId = req.params.id;
    
    // Only super admin can delete schools
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only super admins can delete schools' 
      });
    }
    
    // Find school
    const school = await School.findById(schoolId);
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Check if school has users
    const userCount = await User.countDocuments({ schoolId });
    
    if (userCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete school with existing users. Deactivate it instead.' 
      });
    }
    
    // Delete school
    await School.findByIdAndDelete(schoolId);
    
    // Log activity
    const activity = new Activity({
      title: 'School Deleted',
      description: `${school.name} (${school.code}) was deleted`,
      type: 'school-deleted',
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: 'all'
    });
    
    await activity.save();
    
    res.json({ message: 'School deleted successfully' });
  } catch (error) {
    console.error(`Error deleting school: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllSchools,
  getSchoolById,
  createSchool,
  updateSchool,
  deleteSchool
};