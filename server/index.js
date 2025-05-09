const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MemoryStore = require('memorystore')(session);
const path = require('path');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { WebSocketServer } = require('ws');
const connectDB = require('./config/database');
const registerRoutes = require('./routes');
const { setupAuth } = require('./auth');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors({
  origin: '*', // In production, restrict to specific domains
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configure session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'edumanage-session-secret',
  resave: false,
  saveUninitialized: false,
  store: new MemoryStore({
    checkPeriod: 86400000 // Prune expired entries every 24h
  }),
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Logging middleware for API routes
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      console.log(`[express] ${logLine}`);
    }
  });

  next();
});

// Setup authentication
setupAuth(app);

// Connect to MongoDB
const startServer = async () => {
  try {
    // Connect to MongoDB - uncomment when ready to use MongoDB
    // await connectDB();
    console.log('MongoDB connection is ready to be enabled when needed');
    
    // Create HTTP server
    const server = createServer(app);
    
    // Initialize WebSocket server for live class streaming
    const wss = new WebSocketServer({ 
      server,
      path: "/ws/edumanage/live",
      perMessageDeflate: false,
      maxPayload: 1024 * 1024 // 1MB max payload
    });
    
    wss.on("connection", (ws) => {
      console.log("EduManage WebSocket connection established on /ws/edumanage/live");
      
      ws.on("error", (error) => {
        console.error("EduManage WebSocket error:", error);
      });
      
      ws.on("message", (message) => {
        try {
          // Safely handle messages
          const messageString = message.toString();
          console.log("EduManage WebSocket message received:", messageString.substring(0, 100));
          
          // Broadcast message to all clients
          wss.clients.forEach((client) => {
            if (client.readyState === 1) { // WebSocket.OPEN
              client.send(messageString);
            }
          });
        } catch (error) {
          console.error("Error handling EduManage WebSocket message:", error);
        }
      });
      
      // Send a welcome message
      ws.send(JSON.stringify({ type: "connection", message: "Connected to EduManage" }));
    });

    // Register API routes
    registerRoutes(app);
    
    // Error handling middleware
    app.use((err, req, res, next) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      
      console.error(`[ERROR] ${message}`, err);
      res.status(status).json({ message });
    });
    
    // Serve static files in production
    if (process.env.NODE_ENV === 'production') {
      app.use(express.static(path.join(__dirname, '../client/dist')));
      
      app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
      });
    }
    
    // Start server
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`[express] serving on port ${PORT}`);
    });
    
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

startServer();