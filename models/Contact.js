const mongoose = require('mongoose');

// Contact Schema for the contact us form
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    category: { type: String, default: 'Support' }, // 'Support' or 'Grievance'
    message: { type: String, required: true },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', contactSchema);
