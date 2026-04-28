const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const DataService = require('../services/dataService');

// API to submit a contact message
router.post('/contact', async (req, res) => {
    const { name, email, message, category } = req.body;
    try {
        await DataService.addInquiry({ name, email, message, category });
        res.status(201).json({ message: "Inquiry submitted successfully!" });
    } catch (err) {
        res.status(400).json({ message: "Error submitting inquiry" });
    }
});

// API to get all inquiries (Admin Only)
router.get('/inquiries', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    try {
        const inquiries = await DataService.getInquiries();
        res.json({ success: true, data: inquiries });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching inquiries" });
    }
});

// API to delete an inquiry (Admin Only)
router.delete('/inquiries/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }
    try {
        await DataService.deleteInquiry(req.params.id);
        res.json({ success: true, message: "Inquiry cleared successfully!" });
    } catch (err) {
        res.status(400).json({ success: false, message: "Error clearing inquiry" });
    }
});

module.exports = router;
