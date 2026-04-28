// Sidebar Navigation Logic
function showSection(sectionId) {
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sectionTitle = document.getElementById('section-title');
    
    const token = localStorage.getItem('token');
    
    // Protect administrative sections
    if ((sectionId === 'add-book' || sectionId === 'issued-books') && !token) {
        alert("Access Denied: Please login as Administrator");
        window.location.href = 'login.html';
        return;
    }

    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionId) {
            link.classList.add('active');
        }
    });

    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.classList.add('active');
        if (sectionId === 'profile-section') loadProfileData();
    }
    
    // Update header title
    const titles = {
        'dashboard': 'Library Dashboard',
        'books-list': 'Books Catalog',
        'add-book': 'Register New Book',
        'issue-book': 'Issue a Book',
        'issued-books': 'Issuance History',
        'contact': 'Support & Feedback',
        'members-list': 'Library Members',
        'inquiries-list': 'Member Inquiries',
        'profile-section': 'My Profile'
    };
    if(sectionTitle) sectionTitle.innerText = titles[sectionId] || 'Library System';
}

// Auth Check & Access Control
function checkAuth() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');
    
    const sidebar = document.getElementById('sidebar');
    const header = document.getElementById('header');
    const mainContent = document.getElementById('mainContent');
    const logoutLink = document.getElementById('nav-logout');
    const userInfo = document.getElementById('user-info');
    
    const navItems = {
        addBook: document.getElementById('nav-add-book'),
        issuedBooks: document.getElementById('nav-issued-books'),
        members: document.getElementById('nav-members'),
        inquiries: document.getElementById('nav-inquiries'),
        myBorrowings: document.getElementById('nav-my-borrowings'),
        issueBook: document.getElementById('nav-issue-book'),
        dashboard: document.getElementById('nav-dashboard'),
        catalog: document.getElementById('nav-catalog'),
        support: document.getElementById('nav-support'),
        about: document.getElementById('nav-about'),
        profile: document.getElementById('nav-profile')
    };

    const isAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html');

    if (token) {
        // If logged in but on login/register page, redirect to index
        if (isAuthPage) {
            window.location.href = 'index.html';
            return;
        }

        // Logged in state
        if (sidebar) sidebar.classList.remove('hide');
        if (header) header.classList.remove('hide');
        if (logoutLink) logoutLink.classList.remove('hide');
        if (mainContent) mainContent.style.marginLeft = '280px';
        
        const displayName = localStorage.getItem('fullName') || username;
        if (userInfo) userInfo.innerHTML = `<span>Hi, <strong>${displayName}</strong> (${role.toUpperCase()})</span>`;
        
        if (role === 'admin') {
            // Admin can see management tools
            if (navItems.addBook) navItems.addBook.classList.remove('hide');
            if (navItems.issuedBooks) navItems.issuedBooks.classList.remove('hide');
            if (navItems.members) navItems.members.classList.remove('hide');
            if (navItems.inquiries) navItems.inquiries.classList.remove('hide');
            if (navItems.issueBook) navItems.issueBook.classList.remove('hide');
            
            // Admins don't need 'My Borrowings' or the 'Support' form
            if (navItems.myBorrowings) navItems.myBorrowings.classList.add('hide');
            if (navItems.support) navItems.support.classList.add('hide');
        } else {
            // Student role
            if (navItems.addBook) navItems.addBook.classList.add('hide');
            if (navItems.issuedBooks) navItems.issuedBooks.classList.add('hide');
            if (navItems.members) navItems.members.classList.add('hide');
            if (navItems.inquiries) navItems.inquiries.classList.add('hide');
            
            // Student can see Catalog, My Borrowings, and Issue Book (to request)
            if (navItems.myBorrowings) navItems.myBorrowings.classList.remove('hide');
            if (navItems.issueBook) navItems.issueBook.classList.remove('hide');
        }
        
        // Hide landing and show dashboard
        showSection('dashboard');
    } else {
        // Guest state
        if (sidebar) sidebar.classList.add('hide');
        if (header) header.classList.add('hide');
        if (mainContent) mainContent.style.marginLeft = '0';
        
        // If not on an auth page, redirect to login
        if (!isAuthPage && window.location.pathname.endsWith('.html') && !window.location.pathname.includes('index.html')) {
             window.location.href = 'login.html';
        } else if (!isAuthPage && window.location.pathname.includes('index.html')) {
             // Let them see landing page on index.html
             showSection('landing');
        }
    }
}

// Logout
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

let allBooksCache = [];

// Load All Books
async function loadBooks() {
    const booksBody = document.getElementById('booksBody');
    if (!booksBody) return;
    booksBody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Synchronizing collection...</td></tr>';
    
    try {
        const response = await fetch('/api/books');
        const result = await response.json();
        const data = result.data || result;
        allBooksCache = data; // Cache for ISBN lookup
        
        booksBody.innerHTML = '';
        const role = localStorage.getItem('role');

        data.forEach((book, index) => {
            const statusClass = book.isAvailable ? 'style="color:#22c55e; font-weight:600;"' : 'style="color:#ef4444; font-weight:600;"';
            const row = `
                <tr>
                    <td>${index + 1}</td>
                    <td><strong style="color:var(--text-main)">${book.title}</strong></td>
                    <td>${book.author}</td>
                    <td><span style="background:var(--glass); padding: 4px 10px; border-radius: 6px; font-size: 0.8rem;">${book.category}</span></td>
                    <td><code>${book.isbn}</code></td>
                    <td ${statusClass}>${book.isAvailable ? '<i class="fas fa-check-circle"></i> Available' : '<i class="fas fa-clock"></i> Issued'}</td>
                    <td>
                        ${role === 'admin' ? `<button class="btn btn-sm btn-danger delete-book-btn" data-id="${book._id}"><i class="fas fa-trash-alt"></i></button>` : '---'}
                    </td>
                </tr>
            `;
            booksBody.innerHTML += row;
        });
    } catch (err) {
        booksBody.innerHTML = '<tr><td colspan="7">System synchronization failed.</td></tr>';
    }
}

async function preloadBooks() {
    try {
        const response = await fetch('/api/books');
        const result = await response.json();
        allBooksCache = result.data || result;
    } catch (err) { console.warn("Preload failed"); }
}

// Load New Arrivals
async function loadNewArrivals() {
    const list = document.getElementById('new-arrivals-list');
    if (!list) return;

    try {
        const res = await fetch('/api/books');
        const result = await res.json();
        const books = result.data || result;
        
        // Take last 4 added books
        const recent = books.slice(-4).reverse();
        
        list.innerHTML = '';
        recent.forEach(book => {
            list.innerHTML += `
                <div class="arrival-card" style="min-width: 180px; background: rgba(255,255,255,0.03); padding: 1.5rem; border-radius: 16px; border: 1px solid var(--glass-border); text-align: center;">
                    <div style="font-size: 2rem; color: var(--primary); margin-bottom: 1rem;"><i class="fas fa-book"></i></div>
                    <div style="font-weight: 600; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${book.title}</div>
                    <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 5px;">${book.author}</div>
                </div>
            `;
        });
    } catch (err) {
        list.innerHTML = 'Failed to fetch new arrivals.';
    }
}

// Load Dashboard Stats
async function loadDashboardStats() {
    try {
        const res = await fetch('/api/stats');
        const result = await res.json();
        const data = result.data || result; // Fallback in case API changes
        
        const totalEl = document.getElementById('stat-total-books');
        const issuedEl = document.getElementById('stat-issued-books');
        const membersEl = document.getElementById('stat-total-users');
        
        if (totalEl) totalEl.innerText = data.totalBooks;
        if (issuedEl) issuedEl.innerText = data.issuedBooks;
        if (membersEl) membersEl.innerText = data.totalUsers;

        // Also update landing stats if present
        const lTotal = document.getElementById('l-stat-total');
        const lIssued = document.getElementById('l-stat-issued');
        const lMembers = document.getElementById('l-stat-members');
        
        if (lTotal) lTotal.innerText = data.totalBooks;
        if (lIssued) lIssued.innerText = data.issuedBooks;
        if (lMembers) lMembers.innerText = data.totalUsers;

    } catch (err) {
        console.error("Failed to load stats");
    }
}

// Load My Borrowings
async function loadMyIssues() {
    const tableBody = document.getElementById('myIssuesBody');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Retrieving your records...</td></tr>';

    try {
        const res = await fetch('/api/myIssues', {
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const result = await res.json();
        const items = result.data || result;
        
        tableBody.innerHTML = '';
        if (!Array.isArray(items) || items.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;">No books borrowed yet.</td></tr>';
            return;
        }

        items.forEach((issue, index) => {
            const row = `
                <tr>
                    <td>${index + 1}</td>
                    <td><strong style="color:var(--text-main)">${issue.bookTitle}</strong></td>
                    <td><i class="far fa-calendar-alt"></i> ${new Date(issue.returnDate).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm return-book-btn" data-id="${issue._id}"><i class="fas fa-undo"></i> Return Now</button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    } catch (err) {
        tableBody.innerHTML = '<tr><td colspan="4">Failed to retrieve records.</td></tr>';
    }
}

// Load All Issued Books - Admin Only
async function loadIssuedBooks() {
    const tableBody = document.getElementById('issuedBooksBody');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Retrieving issuance history...</td></tr>';

    try {
        const res = await fetch('/api/issuedBooks', {
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const result = await res.json();
        const items = result.data || result;
        
        tableBody.innerHTML = '';
        if (!Array.isArray(items) || items.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;">No issuance records found.</td></tr>';
            return;
        }

        items.forEach((issue, index) => {
            const row = `
                <tr>
                    <td>${index + 1}</td>
                    <td><strong style="color:var(--text-main)">${issue.bookTitle}</strong></td>
                    <td>${issue.studentName}</td>
                    <td><code>${issue.studentId}</code></td>
                    <td><i class="far fa-calendar-alt"></i> ${new Date(issue.returnDate).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm return-book-btn" data-id="${issue._id}"><i class="fas fa-undo"></i> Return</button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    } catch (err) {
        tableBody.innerHTML = '<tr><td colspan="6">Failed to retrieve records.</td></tr>';
    }
}

// Return a Book
async function returnBook(issueId) {
    if (!issueId) {
        console.error("Bharat Lumina: Missing Issue ID for return.");
        return;
    }
    
    if (!confirm("Confirm book return? The book will be marked as available immediately.")) return;

    try {
        console.log(`System: Initiating return for Issue ID: ${issueId}`);
        const res = await fetch(`/api/issues/${issueId}`, {
            method: 'DELETE',
            headers: { 
                'Authorization': localStorage.getItem('token'),
                'Content-Type': 'application/json'
            }
        });
        const result = await res.json();
        
        if (res.ok) {
            alert("Dhanyawad! Book returned successfully.");
            // Refresh views based on role
            const role = localStorage.getItem('role');
            if (role === 'admin') {
                loadIssuedBooks();
            } else {
                loadMyIssues();
            }
            if (typeof loadDashboardStats === 'function') loadDashboardStats();
            if (typeof loadBooks === 'function') loadBooks();
        } else {
            console.error("Return failed:", result.message);
            alert(result.message || "Return operation failed.");
        }
    } catch (err) {
        console.error("System Error during return:", err);
        alert("Bharat Lumina System: Return operation failed. Please check connection.");
    }
}

// Load Users - Admin Only
async function loadUsers() {
    const tableBody = document.getElementById('membersBody');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Loading library members...</td></tr>';

    try {
        const res = await fetch('/api/auth/users', {
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const result = await res.json();
        const data = result.data || result;
        
        tableBody.innerHTML = '';
        if (Array.isArray(data)) {
            data.forEach((user, index) => {
                const row = `
                    <tr>
                        <td>${index + 1}</td>
                        <td><strong style="color:var(--text-main)">${user.fullName || 'N/A'}</strong></td>
                        <td>${user.username}</td>
                        <td>${user.rollNo || 'N/A'}</td>
                        <td><span style="background:var(--glass); padding: 4px 10px; border-radius: 6px; font-size: 0.8rem;">${(user.role || 'user').toUpperCase()}</span></td>
                        <td><span style="color:#22c55e;"><i class="fas fa-check-circle"></i> Active</span></td>
                        <td>
                            ${user.username !== localStorage.getItem('username') ? 
                                `<button class="btn btn-sm btn-danger delete-user-btn" data-id="${user._id}"><i class="fas fa-user-minus"></i> Remove</button>` : 
                                `<span style="font-size:0.8rem; color:var(--text-muted)">Current User</span>`
                            }
                        </td>
                    </tr>
                `;
                tableBody.innerHTML += row;
            });
        }
    } catch (err) {
        tableBody.innerHTML = '<tr><td colspan="6">Failed to load members.</td></tr>';
    }
}

async function deleteUser(userId) {
    if (!confirm("Caution: Are you sure you want to remove this member from Bharat Lumina? All their records will be detached.")) return;
    try {
        const res = await fetch(`/api/auth/users/${userId}`, {
            method: 'DELETE',
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const data = await res.json();
        alert(data.message);
        loadUsers();
    } catch (err) { alert("Failed to remove user."); }
}

// Load Inquiries - Admin Only
async function loadInquiries() {
    const tableBody = document.getElementById('inquiriesBody');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Retrieving messages...</td></tr>';

    try {
        const res = await fetch('/api/inquiries', {
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const result = await res.json();
        const data = result.data || result;
        
        tableBody.innerHTML = '';
        if (!data || data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;">No inquiries found.</td></tr>';
            return;
        }

        data.forEach((contact, index) => {
            let categoryClass = 'badge-support';
            if (contact.category === 'Grievance') categoryClass = 'badge-grievance';
            if (contact.category === 'Feedback') categoryClass = 'badge-feedback';

            const row = `
                <tr>
                    <td style="font-size: 0.8rem; color: var(--text-muted)">${new Date(contact.date).toLocaleString()}</td>
                    <td><span class="badge ${categoryClass}">${contact.category || 'Support'}</span></td>
                    <td><strong style="color:var(--text-main)">${contact.name}</strong></td>
                    <td>${contact.email}</td>
                    <td title="${contact.message}">${contact.message.substring(0, 50)}${contact.message.length > 50 ? '...' : ''}</td>
                    <td>
                        <button class="btn btn-sm btn-danger delete-inquiry-btn" data-id="${contact._id}"><i class="fas fa-trash-alt"></i> Clear</button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    } catch (err) {
        tableBody.innerHTML = '<tr><td colspan="7">Failed to load inquiries.</td></tr>';
    }
}

async function deleteInquiry(id) {
    try {
        const res = await fetch(`/api/inquiries/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const data = await res.json();
        alert(data.message);
        loadInquiries();
    } catch (err) { alert("Failed to clear inquiry."); }
}

// AI Chat Functionality
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (!chatWindow) return;
    chatWindow.style.display = (chatWindow.style.display === 'flex') ? 'none' : 'flex';
}

async function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const chatBody = document.getElementById('chatBody');
    if (!input || !chatBody) return;

    const message = input.value.trim();
    if (!message) return;

    // Add user message to UI
    chatBody.innerHTML += `<div class="message user">${message}</div>`;
    input.value = '';
    chatBody.scrollTop = chatBody.scrollHeight;

    // Add typing indicator
    const typingId = 'typing-' + Date.now();
    chatBody.innerHTML += `<div class="message ai" id="${typingId}"><i class="fas fa-circle-notch fa-spin"></i> Thinking...</div>`;
    chatBody.scrollTop = chatBody.scrollHeight;

    try {
        const response = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        
        // Handle error vs success
        const indicator = document.getElementById(typingId);
        if (response.ok) {
            indicator.innerHTML = data.reply;
        } else {
            indicator.style.color = "#f43f5e";
            indicator.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${data.message || "Archive connection failed."}`;
        }
        chatBody.scrollTop = chatBody.scrollHeight;
    } catch (err) {
        const ind = document.getElementById(typingId);
        if(ind) ind.innerHTML = "Sorry, I'm having trouble connecting to the library archives.";
    }
}

// Initialization
window.onload = () => {
    checkAuth();
    loadDashboardStats();
    loadNewArrivals();
    preloadBooks();

    // Attach event listeners to navigation links
    document.querySelectorAll('.nav-links a[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            showSection(section);
            
            // Special cases for loading data
            if (section === 'books-list') loadBooks();
            if (section === 'my-borrowings') loadMyIssues();
            if (section === 'members-list') loadUsers();
            if (section === 'issued-books') loadIssuedBooks();
            if (section === 'inquiries-list') loadInquiries();
        });
    });

    // Attach listener for About Lumina
    const aboutBtn = document.querySelector('li#nav-about a');
    const aboutBtnLanding = document.getElementById('about-btn-landing');
    
    const scrollToAbout = (e) => {
        if(e) e.preventDefault();
        showSection('landing');
        setTimeout(() => {
            const aboutEl = document.getElementById('about-lumina');
            if (aboutEl) aboutEl.scrollIntoView({ behavior: 'smooth' });
        }, 150);
    };

    if (aboutBtn) aboutBtn.addEventListener('click', scrollToAbout);
    if (aboutBtnLanding) aboutBtnLanding.addEventListener('click', scrollToAbout);

    // Attach logout listener
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Attach AI toggle listener
    const aiToggleBtn = document.querySelector('.ai-toggle');
    if (aiToggleBtn) {
        aiToggleBtn.addEventListener('click', toggleChat);
    }
    const aiCloseBtn = document.querySelector('.chat-header button');
    if (aiCloseBtn) {
        aiCloseBtn.addEventListener('click', toggleChat);
    }

    // Attach AI send listener
    const aiSendBtn = document.querySelector('.chat-footer button');
    if (aiSendBtn) {
        aiSendBtn.addEventListener('click', sendChatMessage);
    }

    // Handle Enter key for AI Chat
    const chatInput = document.getElementById('chatInput');
    if(chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    // Attach landing page buttons
    const exploreBtn = document.querySelector('.welcome-banner button');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            showSection('books-list');
            loadBooks();
        });
    }

    // Add Book Form
    const addBookForm = document.getElementById('addBookForm');
    if(addBookForm) {
        addBookForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
                title: document.getElementById('title').value,
                author: document.getElementById('author').value,
                category: document.getElementById('category').value,
                isbn: document.getElementById('isbn').value
            };
            try {
                const res = await fetch('/api/addBook', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': localStorage.getItem('token') },
                    body: JSON.stringify(formData)
                });
                const data = await res.json();
                alert(data.message);
                if (res.ok) {
                    e.target.reset();
                    loadDashboardStats();
                    loadBooks();
                    showSection('dashboard');
                }
            } catch (err) { alert("Failed to add book."); }
        });
    }

    // Issue Book Form
    const issueBookForm = document.getElementById('issueBookForm');
    if(issueBookForm) {
        issueBookForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
                bookId: document.getElementById('bookId').value,
                studentName: document.getElementById('studentName').value,
                studentId: document.getElementById('studentId').value,
                returnDate: document.getElementById('returnDate').value
            };
            try {
                const res = await fetch('/api/issueBook', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': localStorage.getItem('token') },
                    body: JSON.stringify(formData)
                });
                const data = await res.json();
                alert(data.message);
                if (res.ok) {
                    e.target.reset();
                    const preview = document.getElementById('bookNamePreview');
                    if (preview) preview.innerHTML = '';
                    loadBooks(); 
                    loadDashboardStats();
                    showSection('dashboard');
                }
            } catch (err) { alert("Failed to issue book."); }
        });
    }

    // Auto-fetch Book Name from ISBN/ID
    document.getElementById('bookId')?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        const preview = document.getElementById('bookNamePreview');
        if (val.length >= 3) {
            const book = allBooksCache.find(b => b.isbn === val || b._id === val);
            if (book) {
                if (preview) preview.innerHTML = `<i class="fas fa-book"></i> Found: ${book.title}`;
            } else {
                if (preview) preview.innerHTML = '';
            }
        } else {
            if (preview) preview.innerHTML = '';
        }
    });

    // Search functionality with debounce
    let searchTimeout;
    document.getElementById('searchInput')?.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#booksBody tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        }, 300);
    });

    const contactForm = document.getElementById('contactForm');
    if(contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
                name: document.getElementById('contactName').value,
                email: document.getElementById('contactEmail').value,
                category: document.getElementById('contactCategory').value,
                message: document.getElementById('contactMessage').value
            };
            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const data = await res.json();
                alert(data.message);
                if (res.ok) {
                    e.target.reset();
                    showSection('dashboard');
                }
            } catch (err) { alert("Failed to send message."); }
        });
    }

    // Event Delegation for dynamically generated table buttons
    document.addEventListener('click', async (e) => {
        // Find closest button element in case an icon inside the button was clicked
        const btn = e.target.closest('button');
        if (!btn) return;

        if (btn.classList.contains('delete-book-btn')) {
            const id = btn.getAttribute('data-id');
            if(!confirm("Are you sure you want to delete this book?")) return;
            try {
                await fetch(`/api/books/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': localStorage.getItem('token') }
                });
                loadBooks();
                loadDashboardStats();
            } catch (err) {
                alert("Operation failed.");
            }
        }
        else if (btn.classList.contains('return-book-btn')) {
            const id = btn.getAttribute('data-id');
            returnBook(id);
        }
        else if (btn.classList.contains('delete-user-btn')) {
            const id = btn.getAttribute('data-id');
            deleteUser(id);
        }
        else if (btn.classList.contains('delete-inquiry-btn')) {
            const id = btn.getAttribute('data-id');
            deleteInquiry(id);
        }
    });
};

// Member Search Logic for Issuance
const memberSearchInput = document.getElementById('memberSearch');
const memberSearchResults = document.getElementById('memberSearchResults');

if (memberSearchInput) {
    memberSearchInput.addEventListener('input', async (e) => {
        const val = e.target.value.toLowerCase();
        if (val.length < 2) {
            memberSearchResults.style.display = 'none';
            return;
        }

        try {
            const res = await fetch('/api/auth/users', {
                headers: { 'Authorization': localStorage.getItem('token') }
            });
            const result = await res.json();
            const users = result.data || result;
            
            const matches = users.filter(u => 
                u.fullName?.toLowerCase().includes(val) || 
                u.username?.toLowerCase().includes(val) || 
                u.rollNo?.toLowerCase().includes(val)
            ).slice(0, 5);

            if (matches.length > 0) {
                memberSearchResults.innerHTML = matches.map(u => `
                    <div class="search-result-item" 
                         style="padding: 12px 15px; cursor: pointer; border-bottom: 1px solid var(--glass-border); transition: 0.2s;"
                         onmouseover="this.style.background='rgba(255,153,51,0.1)'"
                         onmouseout="this.style.background='transparent'"
                         onclick="selectMember('${u.fullName}', '${u.rollNo || u.username}')">
                        <div style="font-weight: 600; color: white;">${u.fullName}</div>
                        <div style="font-size: 0.8rem; color: var(--text-muted)">ID: ${u.rollNo || u.username} | ${u.role.toUpperCase()}</div>
                    </div>
                `).join('');
                memberSearchResults.style.display = 'block';
            } else {
                memberSearchResults.style.display = 'none';
            }
        } catch (err) {
            console.error("Member search failed", err);
        }
    });
}

function selectMember(name, id) {
    document.getElementById('studentName').value = name;
    document.getElementById('studentId').value = id;
    if (memberSearchResults) memberSearchResults.style.display = 'none';
    if (memberSearchInput) memberSearchInput.value = name;
    
    // Smooth transition highlight
    const nameInput = document.getElementById('studentName');
    if (nameInput) {
        const group = nameInput.closest('.form-group');
        if (group) {
            group.style.borderLeft = '4px solid var(--secondary)';
            setTimeout(() => group.style.borderLeft = 'none', 1500);
        }
    }
}
window.selectMember = selectMember; // Expose to inline onclick
// Auto-fetch Student Name when Roll No is entered
const studentIdInput = document.getElementById('studentId');
const studentNameInput = document.getElementById('studentName');

if (studentIdInput && studentNameInput) {
    studentIdInput.addEventListener('input', async (e) => {
        const id = e.target.value.trim();
        if (id.length < 3) return;

        try {
            const res = await fetch('/api/auth/users', {
                headers: { 'Authorization': localStorage.getItem('token') }
            });
            const result = await res.json();
            const users = result.data || result;
            
            const match = users.find(u => 
                u.rollNo === id || u.username === id
            );

            if (match) {
                studentNameInput.value = match.fullName;
                studentNameInput.classList.add('success-glow');
                setTimeout(() => studentNameInput.classList.remove('success-glow'), 1000);
            }
        } catch (err) { console.error("Auto-fetch user failed"); }
    });
}

// Auto-fetch Book Title when ISBN/ID is entered
const bookIdInput = document.getElementById('bookId');
const bookNamePreview = document.getElementById('bookNamePreview');

if (bookIdInput && bookNamePreview) {
    bookIdInput.addEventListener('input', async (e) => {
        const id = e.target.value.trim();
        if (id.length < 3) {
            bookNamePreview.innerText = '';
            return;
        }

        try {
            const res = await fetch('/api/books');
            const result = await res.json();
            const books = result.data || result;
            
            const book = books.find(b => b.isbn === id || b._id === id);
            if (book) {
                bookNamePreview.innerText = `✅ Found: ${book.title} by ${book.author}`;
                bookNamePreview.style.color = '#22c55e';
            } else {
                bookNamePreview.innerText = '❌ Book not found in library';
                bookNamePreview.style.color = '#ef4444';
            }
        } catch (err) { console.error("Auto-fetch book failed"); }
    });
}

// Profile Management
async function loadProfileData() {
    try {
        const res = await fetch('/api/auth/profile', {
            headers: { 'Authorization': localStorage.getItem('token') }
        });
        const result = await res.json();
        const user = result.data;

        if (user) {
            document.getElementById('profileFullName').value = user.fullName;
            document.getElementById('profileUsername').value = user.username;
            document.getElementById('profileRole').value = user.role.toUpperCase();
            document.getElementById('profileRollNo').value = user.rollNo || '';

            // Show/hide roll group based on role
            const rollGroup = document.getElementById('profileRollGroup');
            if (user.role === 'admin') {
                rollGroup.style.display = 'none';
            } else {
                rollGroup.style.display = 'block';
                // Show warning if roll number is missing for students
                const warning = document.getElementById('profile-warning');
                if (warning) {
                    if (!user.rollNo) {
                        warning.classList.remove('hide');
                    } else {
                        warning.classList.add('hide');
                    }
                }
            }
        }
    } catch (err) { console.error("Profile load failed"); }
}

const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('profileFullName').value;
        const rollNo = document.getElementById('profileRollNo').value;

        try {
            const res = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': localStorage.getItem('token')
                },
                body: JSON.stringify({ fullName, rollNo })
            });
            const result = await res.json();
            if (res.ok) {
                alert("Profile updated successfully!");
                localStorage.setItem('fullName', fullName);
                loadProfileData(); // Refresh UI
                checkAuth(); // Update header
            } else {
                alert(result.message);
            }
        } catch (err) { alert("Update failed!"); }
    });
}
