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

// API to issue a book
router.post('/issueBook', auth, [
    body('bookId').notEmpty(),
    body('studentName').trim().notEmpty(),
    body('studentId').trim().notEmpty(),
    body('returnDate').isISO8601().toDate()
], validate, async (req, res) => {
    const { bookId, studentName, studentId, returnDate } = req.body;
    
    try {
        const books = await DataService.getBooks();
        let book = books.find(b => b._id.toString() === bookId.toString() || b.isbn === bookId);

        if (!book) return res.status(404).json({ success: false, message: "Book not found" });
        if (!book.isAvailable) return res.status(400).json({ success: false, message: "This book is currently issued" });

        const today = new Date();
        if (returnDate <= today) {
            return res.status(400).json({ success: false, message: "Return date must be in the future" });
        }

        await DataService.addIssue({
            bookId: book._id,
            bookTitle: book.title,
            studentName,
            studentId: studentId.toUpperCase(),
            returnDate,
            studentUsername: studentId.toUpperCase() // Align with studentId
        });

        await DataService.updateBook(book._id, { isAvailable: false });

        res.status(201).json({ success: true, message: `Book "${book.title}" issued successfully!` });
    } catch (err) {
        res.status(500).json({ success: false, message: "Issuance failed" });
    }
});

// API to get issues for the logged-in user
router.get('/myIssues', auth, async (req, res) => {
    try {
        const user = await DataService.findUser({ _id: req.user.id });
        const issues = await DataService.getIssues({ 
            studentUsername: req.user.username,
            studentId: user?.rollNo 
        });
        res.json({ success: true, data: issues });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching history" });
    }
});

// API to get all issued books - Admin only
router.get('/issuedBooks', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied." });
    }
    try {
        const issues = await DataService.getIssues();
        res.json({ success: true, data: issues });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching issued books" });
    }
});

// API to return a book
router.delete('/issues/:id', auth, async (req, res) => {
    try {
        const issue = await DataService.findIssue(req.params.id);
        if (!issue) return res.status(404).json({ success: false, message: "Issue record not found" });

        // Authorization: Admin or the student themselves
        const user = await DataService.findUser({ _id: req.user.id });
        const isOwner = issue.studentUsername?.toLowerCase() === req.user.username.toLowerCase() || 
                        issue.studentId?.toLowerCase() === user?.rollNo?.toLowerCase();
                        
        if (req.user.role !== 'admin' && !isOwner) {
            return res.status(403).json({ success: false, message: "Access denied. You can only return books issued to you." });
        }

        await DataService.updateBook(issue.bookId, { isAvailable: true });
        await DataService.deleteIssue(req.params.id);
        
        res.json({ success: true, message: "Book returned successfully!" });
    } catch (err) {
        res.status(400).json({ success: false, message: "Error returning book" });
    }
});

module.exports = router;
