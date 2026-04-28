const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const auth = (req, res, next) => {
    let token = req.header('Authorization');
    
    // Check for Bearer token format
    if (token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length).trimLeft();
    }
    
    // check if token exists
    if (!token) {
        return res.status(401).json({ message: "Access denied. No authentication token provided." });
    }

    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error("JWT_SECRET is not defined in environment variables!");
            return res.status(500).json({ message: "Internal server authentication configuration error." });
        }

        // verify token
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: "Authentication failed. Token is invalid or expired." });
    }
};

module.exports = auth;
