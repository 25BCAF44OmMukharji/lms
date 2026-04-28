const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Paths for local JSON storage
const DATA_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const getLocalFile = (collection) => path.join(DATA_DIR, `${collection}.json`);

const readLocal = (collection) => {
    const file = getLocalFile(collection);
    if (!fs.existsSync(file)) return [];
    try {
        const content = fs.readFileSync(file, 'utf8');
        return content ? JSON.parse(content) : [];
    } catch (e) {
        console.error(`Error reading ${collection}:`, e.message);
        return [];
    }
};

// Atomic write to prevent corruption
const writeLocal = (collection, data) => {
    const file = getLocalFile(collection);
    const tempFile = `${file}.tmp`;
    try {
        fs.writeFileSync(tempFile, JSON.stringify(data, null, 2));
        fs.renameSync(tempFile, file);
    } catch (e) {
        console.error(`Error writing ${collection}:`, e.message);
    }
};

// Unified Data Service
const DataService = {
    isMongoAvailable: () => mongoose.connection.readyState === 1,

    // Books
    async getBooks() {
        if (this.isMongoAvailable()) return require('../models/Book').find().lean();
        return readLocal('books');
    },

    async addBook(bookData) {
        if (this.isMongoAvailable()) {
            const Book = require('../models/Book');
            const book = new Book(bookData);
            return await book.save();
        }
        const books = readLocal('books');
        const newBook = { ...bookData, _id: Date.now().toString(), isAvailable: true };
        books.push(newBook);
        writeLocal('books', books);
        return newBook;
    },

    async updateBook(id, updateData) {
        if (this.isMongoAvailable()) return require('../models/Book').findByIdAndUpdate(id, updateData, { new: true });
        let books = readLocal('books');
        const index = books.findIndex(b => b._id === id);
        if (index !== -1) {
            books[index] = { ...books[index], ...updateData };
            writeLocal('books', books);
            return books[index];
        }
        return null;
    },

    async deleteBook(id) {
        if (this.isMongoAvailable()) return require('../models/Book').findByIdAndDelete(id);
        let books = readLocal('books');
        books = books.filter(b => b._id !== id);
        writeLocal('books', books);
    },

    // Users
    async getUsers() {
        if (this.isMongoAvailable()) return require('../models/User').find({}, '-password').lean();
        return readLocal('users').map(({ password, ...u }) => u);
    },

    async addUser(userData) {
        if (this.isMongoAvailable()) {
            const User = require('../models/User');
            const user = new User(userData);
            return await user.save();
        }
        const users = readLocal('users');
        const bcrypt = require('bcryptjs');
        const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;
        const newUser = { ...userData, password: hashedPassword || userData.password, _id: Date.now().toString() };
        users.push(newUser);
        writeLocal('users', users);
        return newUser;
    },

    async deleteUser(id) {
        if (this.isMongoAvailable()) return require('../models/User').findByIdAndDelete(id);
        let users = readLocal('users');
        users = users.filter(u => u._id !== id);
        writeLocal('users', users);
    },

    async findUser(query) {
        if (this.isMongoAvailable()) return require('../models/User').findOne(query);
        const users = readLocal('users');
        return users.find(u => u.username === query.username || u._id === query._id || u.rollNo === query.rollNo);
    },

    async updateUser(id, updateData) {
        if (this.isMongoAvailable()) return require('../models/User').findByIdAndUpdate(id, updateData, { new: true });
        let users = readLocal('users');
        const index = users.findIndex(u => u._id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updateData };
            writeLocal('users', users);
            return users[index];
        }
        return null;
    },

    // Inquiries (Contact)
    async getInquiries() {
        if (this.isMongoAvailable()) return require('../models/Contact').find().sort({ date: -1 }).lean();
        return readLocal('contacts').sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    async deleteInquiry(id) {
        if (this.isMongoAvailable()) return require('../models/Contact').findByIdAndDelete(id);
        let contacts = readLocal('contacts');
        contacts = contacts.filter(c => c._id !== id);
        writeLocal('contacts', contacts);
    },

    async addInquiry(data) {
        if (this.isMongoAvailable()) {
            const Contact = require('../models/Contact');
            const contact = new Contact(data);
            return await contact.save();
        }
        const contacts = readLocal('contacts');
        const newContact = { ...data, _id: Date.now().toString(), date: new Date() };
        contacts.push(newContact);
        writeLocal('contacts', contacts);
        return newContact;
    },

    // Issuance
    async getIssues(query = {}) {
        if (this.isMongoAvailable()) {
            // Handle case-insensitive studentUsername or studentId if provided
            const mongoQuery = { ...query };
            if (query.studentUsername) {
                mongoQuery.$or = [
                    { studentUsername: { $regex: new RegExp(`^${query.studentUsername}$`, 'i') } },
                    { studentId: { $regex: new RegExp(`^${query.studentId || query.studentUsername}$`, 'i') } }
                ];
                delete mongoQuery.studentUsername;
                delete mongoQuery.studentId;
            }
            return require('../models/Issue').find(mongoQuery).lean();
        }
        
        const issues = readLocal('issues');
        if (query.studentUsername) {
            const sid = (query.studentId || query.studentUsername).toLowerCase();
            const sun = query.studentUsername.toLowerCase();
            return issues.filter(i => 
                i.studentUsername?.toLowerCase() === sun || 
                i.studentId?.toLowerCase() === sid
            );
        }
        return issues;
    },

    async findIssue(id) {
        if (this.isMongoAvailable()) return require('../models/Issue').findById(id);
        return readLocal('issues').find(i => i._id === id);
    },

    async addIssue(data) {
        if (this.isMongoAvailable()) {
            const Issue = require('../models/Issue');
            const issue = new Issue(data);
            return await issue.save();
        }
        const issues = readLocal('issues');
        const newIssue = { ...data, _id: Date.now().toString() };
        issues.push(newIssue);
        writeLocal('issues', issues);
        return newIssue;
    },

    async deleteIssue(id) {
        if (this.isMongoAvailable()) return require('../models/Issue').findByIdAndDelete(id);
        let issues = readLocal('issues');
        issues = issues.filter(i => i._id !== id);
        writeLocal('issues', issues);
    },

    // Stats
    async getStats() {
        if (this.isMongoAvailable()) {
            const Book = require('../models/Book');
            const User = require('../models/User');
            return {
                totalBooks: await Book.countDocuments(),
                issuedBooks: await Book.countDocuments({ isAvailable: false }),
                totalUsers: await User.countDocuments({ role: 'user' })
            };
        }
        const books = readLocal('books');
        const users = readLocal('users');
        return {
            totalBooks: books.length,
            issuedBooks: books.filter(b => !b.isAvailable).length,
            totalUsers: users.filter(u => u.role === 'user').length
        };
    }
};

module.exports = DataService;
