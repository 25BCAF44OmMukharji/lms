document.addEventListener('DOMContentLoaded', () => {
    async function loadStatsOnAuth() {
        try {
            const res = await fetch('/api/stats');
            const result = await res.json();
            const data = result.data || result;
            const totalBooksEl = document.getElementById('stat-total-books');
            const issuedBooksEl = document.getElementById('stat-issued-books');
            const totalUsersEl = document.getElementById('stat-total-users');
            
            if (totalBooksEl) totalBooksEl.innerText = data.totalBooks;
            if (issuedBooksEl) issuedBooksEl.innerText = data.issuedBooks;
            if (totalUsersEl) totalUsersEl.innerText = data.totalUsers;
        } catch (err) { console.error("Stats load failed"); }
    }

    // Login logic
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loadStatsOnAuth();
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('role', data.user.role);
                    localStorage.setItem('username', data.user.username);
                    localStorage.setItem('fullName', data.user.fullName);
                    window.location.href = 'index.html';
                } else {
                    alert(data.message || "Invalid credentials.");
                }
            } catch (err) { alert("Login failed! Please check if the server is running."); }
        });
    }

    // Register logic
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('regUsername').value;
            const fullName = document.getElementById('fullName').value;
            const password = document.getElementById('regPassword').value;
            
            const role = document.getElementById('regRole') ? document.getElementById('regRole').value : 'user';
            const rollNo = document.getElementById('rollNo') ? document.getElementById('rollNo').value : '';

            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fullName, username, password, role, rollNo })
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('role', data.user.role);
                    localStorage.setItem('username', data.user.username);
                    localStorage.setItem('fullName', data.user.fullName);
                    
                    alert("Account created! Navigating to dashboard...");
                    window.location.href = 'index.html';
                } else {
                    alert(data.message || "Registration failed. Please check inputs.");
                }
            } catch (err) { alert("Registration failed! Please check if the server is running."); }
        });
    }
});
