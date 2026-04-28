const DataService = require('../services/dataService');

const seedData = async () => {
    try {
        // Ensure Admin exists
        let admin = await DataService.findUser({ username: 'admin' });
        if (!admin) {
            console.log("🛡️ Seeding Default System Admin...");
            await DataService.addUser({ fullName: "System Admin", username: "admin", password: "password123", role: "admin" });
        }

        // Check if data already exists
        const stats = await DataService.getStats();

        if (stats.totalUsers === 0) {
            console.log("🌱 Seeding Bharat Lumina Users...");
            const users = [
                { fullName: "Aryan Sharma", username: "aryan", password: "password123", role: "user" },
                { fullName: "Isha Gupta", username: "isha", password: "password123", role: "user" },
                { fullName: "Rohan Varma", username: "rohan", password: "password123", role: "user" },
                { fullName: "Ananya Iyer", username: "ananya", password: "password123", role: "user" },
                { fullName: "Vikram Singh", username: "vikram", password: "password123", role: "user" },
                { fullName: "Sanya Malhotra", username: "sanya", password: "password123", role: "user" },
                { fullName: "Kabir Das", username: "kabir", password: "password123", role: "user" },
                { fullName: "Meera Bai", username: "meera", password: "password123", role: "user" },
                { fullName: "Arjun Reddy", username: "arjun", password: "password123", role: "user" }
            ];
            
            for (let u of users) {
                await DataService.addUser(u);
            }
            console.log("✅ 10 Users Seeded");
        }

        if (stats.totalBooks === 0) {
            console.log("📚 Seeding Bharat Lumina Collection...");
            const books = [
                { title: "Discovery of India", author: "Jawaharlal Nehru", category: "History", isbn: "978-0143031031" },
                { title: "The Guide", author: "R.K. Narayan", category: "Fiction", isbn: "978-0143039648" },
                { title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "Autobiography", isbn: "978-8173711466" },
                { title: "Godaan", author: "Munshi Premchand", category: "Classic", isbn: "978-8121606455" },
                { title: "Train to Pakistan", author: "Khushwant Singh", category: "History", isbn: "978-0143065883" },
                { title: "The God of Small Things", author: "Arundhati Roy", category: "Fiction", isbn: "978-0143033318" },
                { title: "Mahabharata", author: "C. Rajagopalachari", category: "Epic", isbn: "978-8172763688" },
                { title: "The White Tiger", author: "Aravind Adiga", category: "Fiction", isbn: "978-1416562603" },
                { title: "The Argumentative Indian", author: "Amartya Sen", category: "Philosophy", isbn: "978-0312426026" },
                { title: "Malgudi Days", author: "R.K. Narayan", category: "Short Stories", isbn: "978-0142437360" }
            ];
            for (let b of books) {
                await DataService.addBook(b);
            }
            console.log("✅ 10 Classic Books Seeded");
        }
    } catch (err) {
        console.error("❌ Seeding failed:", err.message);
    }
};

module.exports = seedData;
