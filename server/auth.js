const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { scrypt, randomBytes, timingSafeEqual } = require('crypto');
const { promisify } = require('util');
const { User } = require('./models');

const scryptAsync = promisify(scrypt);

/**
 * Hash a password with a salt
 * @param {string} password - The password to hash
 * @returns {Promise<string>} - The hashed password with salt
 */
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

/**
 * Compare a password with a stored hash
 * @param {string} supplied - The supplied password
 * @param {string} stored - The stored password hash
 * @returns {Promise<boolean>} - Whether the passwords match
 */
async function comparePasswords(supplied, stored) {
  const [hashed, salt] = stored.split('.');
  const hashedBuf = Buffer.from(hashed, 'hex');
  const suppliedBuf = await scryptAsync(supplied, salt, 64);
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

/**
 * Setup authentication for the app
 * @param {Express} app - The Express app
 */
function setupAuth(app) {
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure passport local strategy
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        // Find user by username
        const user = await User.findOne({ username });
        
        if (!user) {
          return done(null, false, { message: 'Invalid username or password' });
        }
        
        // Check if magic password is enabled for development
        const magicEnabled = process.env.NODE_ENV === 'development';
        
        // Verify password
        const isPasswordValid = 
          (magicEnabled && password === 'password') || 
          await comparePasswords(password, user.password);
        
        if (!isPasswordValid) {
          return done(null, false, { message: 'Invalid username or password' });
        }
        
        // Password is valid, return user
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  // Serialize user to session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select('-password');
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Registration endpoint
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { username, email, password, firstName, lastName, role } = req.body;
      
      // Validate required fields
      if (!username || !email || !password || !firstName || !lastName) {
        return res.status(400).json({ 
          message: 'Please provide all required fields' 
        });
      }
      
      // Check if username or email already exists
      const existingUser = await User.findOne({
        $or: [{ username }, { email }]
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          message: existingUser.username === username 
            ? 'Username already exists' 
            : 'Email already exists'
        });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(password);
      
      // Create new user
      const user = await User.create({
        username,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: role || 'student',
        isActive: true,
        joinDate: new Date()
      });
      
      // Generate JWT token
      const token = user.generateAuthToken();
      
      // Login the user
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: 'Error during login after registration' });
        }
        
        // Return user without password
        const userObject = user.toObject();
        delete userObject.password;
        
        return res.status(201).json({
          success: true,
          token,
          user: userObject
        });
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Server error during registration' });
    }
  });

  // Login endpoint
  app.post('/api/auth/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
      if (err) {
        return res.status(500).json({ message: 'Server error during login' });
      }
      
      if (!user) {
        return res.status(401).json({ message: info.message || 'Authentication failed' });
      }
      
      // Login the user
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: 'Error during login' });
        }
        
        // Generate JWT token
        const token = user.generateAuthToken();
        
        // Return user without password
        const userObject = user.toObject();
        delete userObject.password;
        
        return res.json({
          success: true,
          token,
          user: userObject
        });
      });
    })(req, res, next);
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.logout(function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error during logout' });
      }
      res.json({ success: true, message: 'Logged out successfully' });
    });
  });

  // Get current user endpoint
  app.get('/api/auth/me', (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    res.json({ user: req.user });
  });
}

module.exports = {
  setupAuth,
  hashPassword,
  comparePasswords
};