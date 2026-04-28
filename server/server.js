const dotenv = require('dotenv');
dotenv.config();

// Production Check: Ensure critical environment variables are present
if (!process.env.JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET is not defined. Server cannot start.");
    process.exit(1);
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const connectDB = require('../config/db');

// import routes
const authRoutes = require('../routes/authRoutes');
const bookRoutes = require('../routes/bookRoutes');
const issueRoutes = require('../routes/issueRoutes');
const contactRoutes = require('../routes/contactRoutes');
const aiRoutes = require('../routes/aiRoutes');

// configurations
const app = express();
const PORT = process.env.PORT || 5000;

// connect database
connectDB().then(() => {
    const seedData = require('./seed');
    seedData();
});

// Security Middlewares
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            "script-src": ["'self'", "https://cdnjs.cloudflare.com"],
            "img-src": ["'self'", "data:", "https://images.unsplash.com"],
            "style-src": ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
            "font-src": ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
        },
    },
    crossOriginEmbedderPolicy: false,
}));

app.use(cors());
app.use(express.json());
app.use(express.static('client')); // serve frontend static files

// routes middleware
app.use('/api/auth', authRoutes);
app.use('/api', bookRoutes);
app.use('/api', issueRoutes);
app.use('/api', contactRoutes);
app.use('/api/ai', aiRoutes);

// Generic Status Check
app.get('/api/status', (req, res) => {
    res.json({ success: true, status: 'Operational', mode: process.env.NODE_ENV || 'development' });
});

// start local server
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}

module.exports = app;
