import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============ MIDDLEWARE ============
// Enable CORS for cross-origin requests (allows frontend to communicate)
app.use(cors());
// Parse JSON request bodies
app.use(bodyParser.json());

// Request logger middleware - logs every incoming request
app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.path}`);
    next();
});

// ============ TEST ROUTES ============

// Home route - check if API is running
app.get('/', (req, res) => {
    res.json({ 
        message: 'Shopping Cart API is running...',
        version: '1.0.0',
        status: 'active'
    });
});

// Test API route - check database connection status
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'API is working!', 
        timestamp: new Date(),
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// ============ DATABASE CONNECTION ============

// Function to connect to MongoDB Atlas
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URL;
        
        // Check if MongoDB URL exists in environment variables
        if (!mongoURI) {
            throw new Error('MONGO_URL is not defined in .env file');
        }
        
        console.log('📡 Connecting to MongoDB Atlas...');
        
        // Connect to MongoDB database
        await mongoose.connect(mongoURI);
        
        console.log('✅ MongoDB Atlas Connected Successfully');
        
        // Test the connection by listing collections
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log(`📁 Database: ${db.databaseName}`);
        console.log(`📁 Collections count: ${collections.length}`);
        
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        console.error('💡 Please check:');
        console.error('   1. Your .env file has MONGO_URL');
        console.error('   2. MongoDB Atlas cluster is active');
        console.error('   3. IP address is whitelisted (0.0.0.0/0)');
        console.error('   4. Username and password are correct');
        console.error('   5. Special characters in password are URL encoded (# = %23)');
        process.exit(1);
    }
};

// MongoDB connection event listeners
mongoose.connection.on('connected', () => {
    console.log('🔌 Mongoose connected to MongoDB Atlas');
});

mongoose.connection.on('error', (err) => {
    console.log('🔌 Mongoose connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
    console.log('🔌 Mongoose disconnected from MongoDB Atlas');
});

// ============ USER ROUTES (Temporary - for testing) ============

/**
 * Register a new user
 * POST /api/users/register
 * Body: { firstName, lastName, email, password }
 */
app.post('/api/users/register', (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ 
            message: 'All fields are required: firstName, lastName, email, password' 
        });
    }
    
    // Temporary response - will be replaced with actual database save
    res.json({ 
        message: 'User registered successfully (temporary response)',
        user: { firstName, lastName, email }
    });
});

/**
 * Login user
 * POST /api/users/login
 * Body: { email, password }
 */
app.post('/api/users/login', (req, res) => {
    const { email, password } = req.body;
    
    // Validate required fields
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    
    // Temporary response - will be replaced with actual authentication
    res.json({ 
        message: 'Login successful (temporary response)',
        token: 'dummy_token_for_testing',
        user: { email }
    });
});

// ============ PRODUCT ROUTES (Temporary - for testing) ============

/**
 * Get all products
 * GET /api/products
 */
app.get('/api/products', (req, res) => {
    // Temporary response - will be replaced with actual database query
    res.json({ 
        message: 'Products API working',
        products: []
    });
});

// ============ ORDER ROUTES (Temporary - for testing) ============

/**
 * Get all orders
 * GET /api/orders
 */
app.get('/api/orders', (req, res) => {
    // Temporary response - will be replaced with actual database query
    res.json({ 
        message: 'Orders API working',
        orders: []
    });
});

// ============ START SERVER ============

/**
 * Initialize and start the server
 * First connect to database, then start listening for requests
 */
const startServer = async () => {
    // Connect to MongoDB Atlas
    await connectDB();
    
    // Start Express server
    app.listen(PORT, () => {
        console.log(`\n🚀 Server running on http://localhost:${PORT}`);
        console.log(`\n📡 Test URLs:`);
        console.log(`   → http://localhost:${PORT}/`);
        console.log(`   → http://localhost:${PORT}/api/test`);
        console.log(`   → http://localhost:${PORT}/api/users/register (POST)`);
        console.log(`   → http://localhost:${PORT}/api/users/login (POST)`);
        console.log(`   → http://localhost:${PORT}/api/products (GET)`);
        console.log(`   → http://localhost:${PORT}/api/orders (GET)`);
    });
};

// Handle process termination (Ctrl+C)
process.on('SIGINT', async () => {
    // Close MongoDB connection before exiting
    await mongoose.connection.close();
    console.log('\n👋 MongoDB connection closed. Server shutting down...');
    process.exit(0);
});

// Start the application
startServer();