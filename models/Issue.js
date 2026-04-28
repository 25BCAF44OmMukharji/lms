const mongoose = require('mongoose');

// Issue Schema to track who took which book
const issueSchema = new mongoose.Schema({
    bookId: { type: String, required: true }, // Changed to String for Hybrid Support
    bookTitle: { type: String, required: true },
    studentName: { type: String, required: true },
    studentId: { type: String, required: true },
    studentUsername: { type: String },
    issueDate: { type: Date, default: Date.now },
    returnDate: { type: Date }
});

module.exports = mongoose.model('Issue', issueSchema);
