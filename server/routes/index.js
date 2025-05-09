const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const schoolRoutes = require('./schoolRoutes');
const courseRoutes = require('./courseRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const liveClassRoutes = require('./liveClassRoutes');
const gradeRoutes = require('./gradeRoutes');
const activityRoutes = require('./activityRoutes');

// Register all API routes
const registerRoutes = (app) => {
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/schools', schoolRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/live-classes', liveClassRoutes);
  app.use('/api/grades', gradeRoutes);
  app.use('/api/activities', activityRoutes);
  
  // Add analytics endpoints (simplified for now)
  app.get('/api/analytics/dashboard', (req, res) => {
    // Placeholder analytics data
    const analyticsData = {
      counts: {
        teachers: 15,
        students: 250,
        courses: 32
      },
      attendance: {
        averagePercentage: 92.5,
        trend: 3.2
      },
      performance: {
        excellent: 38,
        good: 45,
        average: 12,
        needsHelp: 5
      },
      enrollmentTrends: {
        currentYear: [120, 150, 180, 210, 230, 250, null, null, null, null, null, null],
        previousYear: [100, 120, 130, 140, 160, 180, 190, 200, 215, 225, 235, 240]
      },
      recentActivities: []
    };
    
    res.json(analyticsData);
  });
};

module.exports = registerRoutes;