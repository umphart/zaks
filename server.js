// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const recordsRoutes = require('./routes/records');
const authRoutes = require('./routes/auth');

// Import database connection
const pool = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS Configuration for production
const allowedOrigins = [
  'https://malxas.vercel.app',        // Your Vercel frontend
  'https://xas-metal.onrender.com',   // Your Render backend (for direct access)
  'http://localhost:3000',            // Local development
  'http://localhost:5000'             // Local API
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️  CORS blocked: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400 // 24 hours
};

// Middleware
app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware - enhanced
app.use((req, res, next) => {
  const start = Date.now();
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  
  // Log request body for POST/PUT/PATCH (excluding sensitive data)
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const safeBody = { ...req.body };
    // Remove sensitive fields from logs
    if (safeBody.password) delete safeBody.password;
    if (safeBody.token) delete safeBody.token;
    if (safeBody.secret) delete safeBody.secret;
    console.log('Request Body:', JSON.stringify(safeBody, null, 2));
  }
  
  // Capture response finish to log time
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  
  next();
});

// Enhanced health check route with database test
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    const dbResult = await pool.query('SELECT NOW() as time, version() as version');
    
    res.json({
      success: true,
      message: 'Scrap Management API is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: true,
        timestamp: dbResult.rows[0].time,
        version: dbResult.rows[0].version.split(' ')[1]
      },
      system: {
        node: process.version,
        platform: process.platform,
        memory: process.memoryUsage()
      },
      urls: {
        frontend: process.env.CLIENT_URL,
        database: process.env.DB_HOST
      }
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Service partially available - Database connection failed',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: false,
        error: error.message
      },
      api: {
        status: 'running'
      }
    });
  }
});

// Database connection test route
app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT current_database() as db, current_user as user, inet_client_addr() as client_ip');
    
    res.json({
      success: true,
      message: 'Database connection successful',
      database: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message,
      details: {
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        ssl: process.env.DB_SSL || 'not set'
      }
    });
  }
});

// API routes
app.use('/api/records', recordsRoutes);
app.use('/api/auth', authRoutes);

// API Documentation route
app.get('/api', (req, res) => {
  res.json({
    api: 'Scrap Management API',
    version: '1.0.0',
    endpoints: {
      health: {
        method: 'GET',
        path: '/api/health',
        description: 'Health check and system status'
      },
      records: {
        method: 'GET, POST',
        path: '/api/records',
        description: 'Manage scrap records'
      },
      auth: {
        method: 'POST',
        path: '/api/auth/login',
        description: 'User authentication'
      }
    },
    documentation: 'Add your API documentation URL here'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    requested: req.originalUrl,
    available: ['/api/health', '/api/records', '/api/auth']
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('🚨 Global error handler:', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    body: req.body
  });
  
  // Handle CORS errors
  if (error.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'Cross-Origin Request Blocked',
      error: error.message,
      allowedOrigins: allowedOrigins
    });
  }
  
  // Handle database errors
  if (error.code && error.code.startsWith('28') || error.code.startsWith('53')) {
    return res.status(503).json({
      success: false,
      message: 'Database connection error',
      error: 'Service temporarily unavailable'
    });
  }
  
  res.status(error.status || 500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? {
      message: error.message,
      stack: error.stack,
      code: error.code
    } : 'Something went wrong. Please try again later.'
  });
});

// Start server with enhanced logging
const server = app.listen(PORT, async () => {
  try {
    console.log('='.repeat(60));
    console.log('🚀 Starting Scrap Management API Server');
    console.log('='.repeat(60));
    
    // Test database connection
    const dbResult = await pool.query('SELECT version()');
    console.log('✅ Database connection established');
    console.log(`   PostgreSQL: ${dbResult.rows[0].version.split(' ')[1]}`);
    console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`   Database: ${process.env.DB_NAME}`);
    
    console.log(`\n📊 Server Information:`);
    console.log(`   Port: ${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Node: ${process.version}`);
    
    console.log(`\n🌐 CORS Allowed Origins:`);
    allowedOrigins.forEach(origin => console.log(`   ✓ ${origin}`));
    
    console.log(`\n🔗 API Endpoints:`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Database Test: http://localhost:${PORT}/api/db-test`);
    console.log(`   Records API: http://localhost:${PORT}/api/records`);
    console.log(`   Auth API: http://localhost:${PORT}/api/auth`);
    
    console.log(`\n🎯 Production URLs:`);
    console.log(`   Frontend: https://malxas.vercel.app`);
    console.log(`   Backend API: https://xas-metal.onrender.com`);
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Server is ready to accept requests');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Failed to start server:', error);
    console.error('\n🔧 Troubleshooting steps:');
    console.error('   1. Check database credentials in .env file');
    console.error('   2. Verify database is running on Render');
    console.error('   3. Check network connectivity');
    console.error('   4. Ensure SSL is properly configured');
    
    if (error.code === '28P01') {
      console.error('\n💡 Password authentication failed. Did you reset your password?');
      console.error('   Go to Render dashboard → Database → Connect → Reset Password');
    }
    
    process.exit(1);
  }
});

// Graceful shutdown with timeout
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT. Shutting down gracefully...');
  
  // Close server first (stop accepting new connections)
  server.close(async () => {
    console.log('   HTTP server closed');
    
    // Close database pool
    try {
      await pool.end();
      console.log('   Database connections closed');
    } catch (error) {
      console.error('   Error closing database pool:', error);
    }
    
    console.log('👋 Server shutdown complete');
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️  Forcing shutdown after timeout');
    process.exit(1);
  }, 10000);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  // Don't exit in production, let the error handler deal with it
  if (process.env.NODE_ENV === 'development') {
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('⚠️  Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;