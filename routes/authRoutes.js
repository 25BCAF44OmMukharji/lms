const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const DataService = require('../services/dataService');
const { body, validationResult } = require('express-validator');

// Helper for validation errors
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

// register a new user
router.post('/register', [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], validate, async (req, res) => {
    const { fullName, username, password, role, rollNo } = req.body;

    // 1. Check if username exists
    const existingUser = await DataService.findUser({ username });
    if (existingUser) return res.status(400).json({ success: false, message: "Username already taken!" });

    // 2. Check if rollNo exists (case-insensitive)
    if (rollNo) {
        const users = await DataService.getUsers();
        const duplicateRoll = users.find(u => u.rollNo?.toLowerCase() === rollNo.toLowerCase());
        if (duplicateRoll) return res.status(400).json({ success: false, message: "Roll Number is already registered with another user!" });
    }

    try {
        const user = await DataService.addUser({ 
            fullName, 
            username, 
            password, 
            role: role || 'user', 
            rollNo: rollNo ? rollNo.toUpperCase() : undefined 
        });

        // Ensure secret is present
        if (!process.env.JWT_SECRET) {
            console.error("CRITICAL: JWT_SECRET not found in environment");
            return res.status(500).json({ success: false, message: "Server configuration error" });
        }

        const payload = { id: user._id, role: user.role, username: user.username };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.status(201).json({
            success: true,
            message: "Welcome to Bharat Lumina!",
            token,
            user: {
                role: user.role,
                username: user.username,
                fullName: user.fullName
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Registration failed", error: err.message });
    }
});

// login user and return JWT
router.post('/login', [
    body('username').trim().notEmpty(),
    body('password').notEmpty()
], validate, async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await DataService.findUser({ username });

        // Security: Generic error message to prevent enumeration
        const invalidMsg = "Invalid username or password";

        if (!user) return res.status(401).json({ success: false, message: invalidMsg });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: invalidMsg });

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, message: "Server configuration error" });
        }

        const payload = { id: user._id, role: user.role, username: user.username };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.json({
            success: true,
            token,
            user: {
                role: user.role,
                username: user.username,
                fullName: user.fullName
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Login error" });
    }
});

const auth = require('../middleware/auth');

// API to get all users - Admin only
router.get('/users', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    try {
        const users = await DataService.getUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching users" });
    }
});

// API to delete a user - Admin only
router.delete('/users/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    try {
        await DataService.deleteUser(req.params.id);
        res.json({ success: true, message: "User removed from library system." });
    } catch (err) {
        res.status(400).json({ success: false, message: "Error removing user" });
    }
});

// API to get current user profile
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await DataService.findUser({ _id: req.user.id });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        
        // Remove password from response
        const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
        res.json({ success: true, data: userWithoutPassword });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching profile" });
    }
});

// API to update profile
router.put('/profile', auth, async (req, res) => {
    const { fullName, rollNo } = req.body;
    try {
        // Check if rollNo is already taken by another user
        if (rollNo) {
            const users = await DataService.getUsers();
            const duplicate = users.find(u => 
                u.rollNo?.toLowerCase() === rollNo.toLowerCase() && 
                u._id.toString() !== req.user.id.toString()
            );
            if (duplicate) return res.status(400).json({ success: false, message: "Roll Number already registered to another account!" });
        }

        const updateData = { fullName };
        if (rollNo) updateData.rollNo = rollNo.toUpperCase();
        
        const updatedUser = await DataService.updateUser(req.user.id, updateData);
        res.json({ success: true, message: "Profile updated successfully!", data: updatedUser });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error updating profile" });
    }
});

module.exports = router;
