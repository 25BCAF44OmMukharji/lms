const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const DataService = require('../services/dataService');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
};

// API to get all books (public)
router.get('/books', async (req, res) => {
    try {
        const books = await DataService.getBooks();
        res.json({ success: true, data: books });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching books" });
    }
});

// API to add a new book - Admin only
router.post('/addBook', auth, [
    body('title').trim().notEmpty(),
    body('author').trim().notEmpty(),
    body('category').isIn(['Science', 'Technology', 'Literature', 'History', 'Arts']),
    body('isbn').trim().isLength({ min: 10, max: 13 })
], validate, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    const { title, author, category, isbn } = req.body;
    try {
        await DataService.addBook({ title, author, category, isbn });
        res.status(201).json({ success: true, message: "Book added successfully!" });
    } catch (err) {
        res.status(400).json({ success: false, message: "Error adding book (Check if ISBN is duplicate)" });
    }
});

// API to delete a book - Admin only
router.delete('/books/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    try {
        await DataService.deleteBook(req.params.id);
        res.json({ success: true, message: "Book deleted successfully!" });
    } catch (err) {
        res.status(400).json({ success: false, message: "Error deleting book" });
    }
});

// API to get library stats
router.get('/stats', async (req, res) => {
    try {
        const stats = await DataService.getStats();
        res.json({ success: true, data: stats });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
});

module.exports = router;
