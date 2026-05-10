// ── Default credentials (change these!) ──────────────
// To change: update USERNAME and PASSWORD below
const VALID_USERS = {
    "admin": "1234",
    "user":  "password"
};

const AUTH_KEY = "ai_chat_auth";

// ── Elements ──────────────────────────────────────────
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginBtn      = document.getElementById("loginBtn");
const errorMsg      = document.getElementById("errorMsg");
const eyeBtn        = document.getElementById("eyeBtn");
const rememberMe    = document.getElementById("rememberMe");
const hintLink      = document.getElementById("hintLink");

// ── Auto-fill if remembered ───────────────────────────
const remembered = localStorage.getItem("ai_chat_remember");
if (remembered) {
    try {
        const saved = JSON.parse(remembered);
        usernameInput.value = saved.username || "";
        rememberMe.checked = true;
    } catch {}
}

// ── If already logged in, go straight to chat ─────────
if (sessionStorage.getItem(AUTH_KEY) === "true") {
    window.location.href = "index.html";
}

// ── Show/hide password ────────────────────────────────
let showPw = false;
eyeBtn.addEventListener("click", () => {
    showPw = !showPw;
    passwordInput.type = showPw ? "text" : "password";
    eyeBtn.title = showPw ? "Hide password" : "Show password";
    document.getElementById("eyeIcon").innerHTML = showPw
        ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`
        : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
});

// ── Toggle hint ───────────────────────────────────────
hintLink.addEventListener("click", () => {
    usernameInput.value = "admin";
    passwordInput.value = "1234";
});

// ── Show error ────────────────────────────────────────
function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add("show");
    document.querySelector(".login-card").classList.remove("shake");
    // trigger reflow for re-animation
    void document.querySelector(".login-card").offsetWidth;
    document.querySelector(".login-card").classList.add("shake");
}

// ── Login logic ───────────────────────────────────────
function attemptLogin() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username) { showError("Please enter your username."); return; }
    if (!password) { showError("Please enter your password."); return; }

    const validPw = VALID_USERS[username];
    if (!validPw || validPw !== password) {
        showError("Incorrect username or password.");
        passwordInput.value = "";
        passwordInput.focus();
        return;
    }

    // ✅ Correct credentials
    errorMsg.classList.remove("show");
    loginBtn.textContent = "Signing in…";
    loginBtn.disabled = true;

    // Remember username if checked
    if (rememberMe.checked) {
        localStorage.setItem("ai_chat_remember", JSON.stringify({ username }));
    } else {
        localStorage.removeItem("ai_chat_remember");
    }

    // Store auth state for this session
    sessionStorage.setItem(AUTH_KEY, "true");
    sessionStorage.setItem("ai_chat_user", username);

    // Navigate to main chat
    setTimeout(() => { window.location.href = "index.html"; }, 400);
}

loginBtn.addEventListener("click", attemptLogin);

// Press Enter to login
[usernameInput, passwordInput].forEach(el => {
    el.addEventListener("keydown", e => {
        if (e.key === "Enter") attemptLogin();
    });
});
