const express = require('express');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const courseRoutes = require('./routes/courseRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const liveClassRoutes = require('./routes/liveClassRoutes');
const gradeRoutes = require('./routes/gradeRoutes');
const activityRoutes = require('./routes/activityRoutes');

/**
 * Register all API routes
 * @param {Express} app - The Express application
 */
const registerRoutes = (app) => {
  // Register API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/schools', schoolRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/live-classes', liveClassRoutes);
  app.use('/api/grades', gradeRoutes);
  app.use('/api/activities', activityRoutes);
  
  // Dashboard analytics endpoint
  app.get('/api/analytics/dashboard', (req, res) => {
    // Sample analytics data - in a real implementation, this would come from the database
    const analyticsData = {
      counts: {
        teachers: 3,
        students: 25,
        courses: 8
      },
      attendance: {
        averagePercentage: 92,
        trend: 2.5
      },
      performance: {
        excellent: 40,
        good: 45,
        average: 10,
        needsHelp: 5
      },
      enrollmentTrends: {
        currentYear: [20, 22, 24, 25, null, null, null, null, null, null, null, null],
        previousYear: [15, 17, 19, 20, 21, 22, 22, 23, 23, 24, 24, 25]
      },
      recentActivities: []
    };
    
    res.json(analyticsData);
  });

  // Handle 404 for API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
  });
};

module.exports = registerRoutes;