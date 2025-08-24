// auth.js

// Shared DES key/IV (hex) — must match your backend .env
const keyHex = "0123456789ABCDEF";
const ivHex  = "A1B2C3D4E5F60708";

// Initialize Lucide icons
if (typeof lucide !== 'undefined') lucide.createIcons();

// Redirect helpers
function handleLogin() {
  window.location.href = 'login.html';
}
function handleSignup() {
  window.location.href = 'signup.html';
}

// Login form submit (with DES encryption)
async function handleLoginSubmit(event) {
  event.preventDefault();

  // 1) Grab plaintext credentials
  const emailPlain    = document.getElementById('email').value;
  const passwordPlain = document.getElementById('password').value;

  // 2) Encrypt using DES/CBC
  const email    = encryptCBC(emailPlain, keyHex, ivHex);
  const password = encryptCBC(passwordPlain, keyHex, ivHex);
    // after encryption
  console.log('🔒 Encrypted login payload:', { email, password });


  try {
    const response = await fetch('http://localhost:9000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Login failed');
    }

    const data = await response.json();
    const token = data.token;
    const returnedEmail = data.email || emailPlain;
    localStorage.setItem('jwtToken', token);
    localStorage.setItem('email', returnedEmail);

    alert('Login successful!');
    window.location.href = 'index.html';
  } catch (error) {
    alert(`Login failed: ${error.message}`);
  }
}

// Signup form submit (with DES encryption)
async function handleSignupSubmit(event) {
  event.preventDefault();

  const usernamePlain = document.getElementById('username').value;
  const emailPlain    = document.getElementById('email').value;
  const passwordPlain = document.getElementById('password').value;
  const roleElem      = document.getElementById('role');
  const role          = roleElem ? roleElem.value : 'USER';

  const username = encryptCBC(usernamePlain, keyHex, ivHex);
  const email    = encryptCBC(emailPlain, keyHex, ivHex);
  const password = encryptCBC(passwordPlain, keyHex, ivHex);
  
  console.log('🔒 Encrypted signup payload:', { username, email, password, role });

  try {
    const payload = { username, email, password };
    if (role !== 'USER') payload.role = role;

    const response = await fetch('http://localhost:9000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Signup failed');
    }

    alert('Account created successfully! Please log in.');
    window.location.href = 'login.html';
  } catch (error) {
    alert(`Signup failed: ${error.message}`);
  }
}

// Logout & navbar
function handleLogout() {
  localStorage.clear();
  alert('Logged out');
  window.location.href = 'login.html';
}
function updateNavbar() {
  const btns = document.querySelector('.auth-buttons');
  if (!btns) return;
  const email = localStorage.getItem('email');
  btns.innerHTML = email
    ? `<span class="user-email">${email}</span> <button onclick="handleLogout()">Log Out</button>`
    : `<button onclick="handleLogin()">Log In</button> <button onclick="handleSignup()">Sign Up</button>`;
}

// Attach listeners on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  const loginForm  = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  if (loginForm)  loginForm.addEventListener('submit', handleLoginSubmit);
  if (signupForm) signupForm.addEventListener('submit', handleSignupSubmit);
});
