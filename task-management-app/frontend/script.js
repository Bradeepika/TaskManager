// User database (stored in localStorage)
let users = JSON.parse(localStorage.getItem('users')) || [];

// Initialize with demo user if no users exist
if (users.length === 0) {
    users.push({
        id: '1',
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'demo123'
    });
    localStorage.setItem('users', JSON.stringify(users));
}

// Show signup form
function showSignup() {
    document.getElementById('loginForm').classList.remove('active');
    document.getElementById('signupForm').classList.add('active');
}

// Show login form
function showLogin() {
    document.getElementById('signupForm').classList.remove('active');
    document.getElementById('loginForm').classList.add('active');
}

// Handle Signup
document.getElementById('signup').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    // Validation
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Check if user exists
    const userExists = users.find(user => user.email === email);
    if (userExists) {
        showAlert('Email already registered!', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showAlert('Account created successfully! Please login.', 'success');
    showLogin();
    
    // Clear form
    document.getElementById('signup').reset();
});

// Handle Login
document.getElementById('login').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user in session
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email
        }));
        
        showAlert('Login successful! Redirecting...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showAlert('Invalid email or password!', 'error');
    }
});

// Show alert message
function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// Check if user is already logged in
if (sessionStorage.getItem('currentUser') && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'dashboard.html';
}