const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const DataService = require('../services/dataService');

// Initialize Gemini AI
let model;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_api_key_here') {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        console.log("Gemini AI initialized with gemini-2.5-flash.");
    } catch (err) {
        console.error("Gemini AI Initialization Failed:", err.message);
    }
} else {
    console.warn("Gemini API Key is missing or default. AI features will be disabled.");
}

// API for AI Chat Assistant
router.post('/chat', async (req, res) => {
    const { message } = req.body;

    if (!model) {
        return res.status(503).json({
            message: "AI services are currently offline. Please contact the administrator to verify the Gemini API Key."
        });
    }

    try {
        // Fetch books and current issues for deep context via DataService
        const [books, issues] = await Promise.all([
            DataService.getBooks(),
            DataService.getIssues()
        ]);

        const bookList = books.map(b => {
            const issue = issues.find(i => i.bookTitle === b.title || i.bookId === b._id);
            let status = b.isAvailable ? 'Available' : 'Issued';
            if (issue && !b.isAvailable) {
                status += ` (Due back: ${new Date(issue.returnDate).toLocaleDateString()})`;
            }
            return `- ${b.title} by ${b.author} [Category: ${b.category}] [Status: ${status}]`;
        }).join('\n');

        const prompt = `
            You are "Bharat Lumina AI", the intelligent assistant for Bharat Lumina Library Management System in India.
            
            LIBRARY ARCHIVES:
            ${bookList}
            
            Current Library Stats:
            - Total Books: ${books.length}
            - Currently Issued: ${books.filter(b => !b.isAvailable).length}
            - Available: ${books.filter(b => b.isAvailable).length}

            USER CAPABILITIES:
            - Guest: Can search and view availability.
            - Student: Can issue books (must provide Title, Name, ID, Return Date).
            - Admin: Full control over catalog.

            INSTRUCTIONS:
            1. Start your response with a friendly Indian greeting like "Namaste!" or "Swagat Hai!".
            2. Use the LIBRARY ARCHIVES above to answer questions accurately.
            3. If someone asks for a recommendation, prioritize Picking 2-3 books from the archives, including any Indian authors if available.
            4. Mention: "Return books by the due date to avoid fine of ₹10 per day. Please maintain silence in the library."
            5. Be helpful, polite, and professional in an Indian context.
            6. User message: "${message}"
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });
    } catch (err) {
        console.error("Gemini AI Error:", err);
        res.status(500).json({ message: "AI assistant is currently unavailable", error: err.message });
    }
});

module.exports = router;
