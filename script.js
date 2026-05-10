// ── Auth check ────────────────────────────────────────
const currentUser = sessionStorage.getItem("ai_chat_user") || "User";

// ── Elements ──────────────────────────────────────────
const promptInput    = document.querySelector("#prompt");
const chatContainer  = document.querySelector("#chatContainer");
const submitBtn      = document.querySelector("#submit");
const imageBtn       = document.querySelector("#imageBtn");
const fileInput      = document.querySelector("#fileInput");
const voiceBtn       = document.querySelector("#voiceBtn");
const menuBtn        = document.querySelector("#menuBtn");
const sidebar        = document.querySelector("#sidebar");
const historyList    = document.querySelector("#historyList");
const newChatBtn     = document.querySelector("#newChatBtn");
const statusPill     = document.querySelector("#statusPill");
const logoutBtn      = document.querySelector("#logoutBtn");
const sidebarUsername = document.querySelector("#sidebarUsername");
const imagePreviewBar = document.querySelector("#imagePreviewBar");
const imagePreviewThumb = document.querySelector("#imagePreviewThumb");
const imagePreviewName  = document.querySelector("#imagePreviewName");
const removeImageBtn    = document.querySelector("#removeImageBtn");

// Set username in sidebar
sidebarUsername.textContent = currentUser;

// ── Pending image state ───────────────────────────────
let pendingImage = null;  // { base64: string, mime: string, name: string }

// ── Chat History State ─────────────────────────────────
const STORAGE_KEY = "chat_history_v2";
let sessions = [];
let currentSessionId = null;

function loadSessions() {
    try { sessions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { sessions = []; }
}

function saveSessions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function getCurrentSession() {
    return sessions.find(s => s.id === currentSessionId);
}

function startNewSession() {
    const id = Date.now().toString();
    sessions.unshift({ id, title: "New Chat", messages: [] });
    currentSessionId = id;
    saveSessions();
    renderHistory();
    clearChatUI();
    showWelcome();
}

function loadSession(id) {
    currentSessionId = id;
    const session = getCurrentSession();
    if (!session) return;
    clearChatUI();
    session.messages.forEach(msg => {
        if (msg.role === "user") {
            if (msg.imageUrl) {
                appendUserImageBubble(msg.imageUrl, msg.content, false);
            } else {
                appendUserBubble(msg.content, false);
            }
        } else {
            appendAIBubble(msg.content, false);
        }
    });
    scrollDown();
    renderHistory();
}

function deleteSession(id, e) {
    e.stopPropagation();   // don't trigger loadSession click
    sessions = sessions.filter(s => s.id !== id);
    if (currentSessionId === id) {
        if (sessions.length > 0) {
            loadSession(sessions[0].id);
        } else {
            currentSessionId = null;
            clearChatUI();
            showWelcome();
        }
    }
    saveSessions();
    renderHistory();
}

function pushMessage(role, content, imageUrl = null) {
    const session = getCurrentSession();
    if (!session) return;
    const msg = { role, content };
    if (imageUrl) msg.imageUrl = imageUrl;
    session.messages.push(msg);
    if (session.title === "New Chat" && role === "user" && content) {
        session.title = content.slice(0, 36) + (content.length > 36 ? "…" : "");
    } else if (session.title === "New Chat" && role === "user" && imageUrl) {
        session.title = "📷 Image conversation";
    }
    saveSessions();
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";
    if (sessions.length === 0) {
        historyList.innerHTML = `<p class="history-empty">No chats yet.<br>Start a new conversation!</p>`;
        return;
    }
    sessions.forEach(session => {
        const item = document.createElement("div");
        item.className = "history-item" + (session.id === currentSessionId ? " active" : "");

        const titleSpan = document.createElement("span");
        titleSpan.className = "history-title";
        titleSpan.textContent = session.title;

        const delBtn = document.createElement("button");
        delBtn.className = "history-delete-btn";
        delBtn.title = "Delete this chat";
        delBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
        </svg>`;
        delBtn.addEventListener("click", (e) => deleteSession(session.id, e));

        item.appendChild(titleSpan);
        item.appendChild(delBtn);
        item.addEventListener("click", () => loadSession(session.id));
        historyList.appendChild(item);
    });
}

// ── UI helpers ─────────────────────────────────────────
function clearChatUI() { chatContainer.innerHTML = ""; }

function showWelcome() {
    chatContainer.innerHTML = `
        <div class="welcome-msg">
            <div class="welcome-icon">⬡</div>
            <p>Hello! Ask me anything</p>
        </div>`;
}

function removeWelcome() {
    const w = chatContainer.querySelector(".welcome-msg");
    if (w) w.remove();
}

function scrollDown() {
    chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
}

function escapeHtml(text) {
    if (!text) return "";
    return text
        .replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatAIText(text) {
    return escapeHtml(text)
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/`(.*?)`/g, `<code style='background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:13px'>$1</code>`)
        .replace(/\n/g, "<br>");
}

function appendUserBubble(message, animate = true) {
    removeWelcome();
    const box = document.createElement("div");
    box.className = "user-chat-box";
    box.innerHTML = `<div class="user-chat-area">${escapeHtml(message)}</div>`;
    if (!animate) box.style.animation = "none";
    chatContainer.appendChild(box);
}

function appendUserImageBubble(imageUrl, caption, animate = true) {
    removeWelcome();
    const box = document.createElement("div");
    box.className = "user-chat-box";
    box.innerHTML = `
        <div class="user-chat-area user-img-area">
            <img src="${imageUrl}" class="chat-img" alt="attached image"/>
            ${caption ? `<div class="img-caption">${escapeHtml(caption)}</div>` : ""}
        </div>`;
    if (!animate) box.style.animation = "none";
    chatContainer.appendChild(box);
}

function appendAIBubble(message, animate = true) {
    const box = document.createElement("div");
    box.className = "ai-chat-box";
    box.innerHTML = `
        <div class="ai-avatar">🤖</div>
        <div class="ai-chat-area">${formatAIText(message)}</div>`;
    if (!animate) box.style.animation = "none";
    chatContainer.appendChild(box);
}

function appendTyping() {
    const box = document.createElement("div");
    box.className = "ai-chat-box typing-box";
    box.innerHTML = `
        <div class="ai-avatar">🤖</div>
        <div class="ai-chat-area">
            <div class="typing-dots"><span></span><span></span><span></span></div>
        </div>`;
    chatContainer.appendChild(box);
    return box;
}

// ── Image selection ───────────────────────────────────
imageBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function () {
        const dataUrl = reader.result;
        // Strip the data URL prefix to get pure base64
        const base64 = dataUrl.split(",")[1];
        pendingImage = { base64, mime: file.type, name: file.name, dataUrl };

        // Show preview bar
        imagePreviewThumb.src = dataUrl;
        imagePreviewName.textContent = file.name;
        imagePreviewBar.style.display = "flex";
        imageBtn.style.color = "var(--accent2)";
    };
    reader.readAsDataURL(file);
    fileInput.value = "";
});

removeImageBtn.addEventListener("click", () => {
    pendingImage = null;
    imagePreviewBar.style.display = "none";
    imagePreviewThumb.src = "";
    imageBtn.style.color = "";
});

// ── Send Message ───────────────────────────────────────
async function sendMessage() {
    const message = promptInput.value.trim();
    const hasImage = !!pendingImage;

    if (!message && !hasImage) return;

    if (!currentSessionId) startNewSession();

    promptInput.value = "";
    promptInput.disabled = true;
    submitBtn.disabled = true;
    delete promptInput.dataset.voiceBase; // ✅ clear voice state on send

    // Show user bubble(s)
    if (hasImage) {
        appendUserImageBubble(pendingImage.dataUrl, message);
        pushMessage("user", message || "", pendingImage.dataUrl);
    } else {
        appendUserBubble(message);
        pushMessage("user", message);
    }
    scrollDown();

    // Clear pending image
    const imageToBeSent = pendingImage;
    pendingImage = null;
    imagePreviewBar.style.display = "none";
    imagePreviewThumb.src = "";
    imageBtn.style.color = "";

    const typingBox = appendTyping();
    scrollDown();

    try {
        const body = { message: message || "Describe this image." };
        if (imageToBeSent) {
            body.imageData = imageToBeSent.base64;
            body.imageMime = imageToBeSent.mime;
        }

        const res = await fetch("http://localhost:3000/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const data = await res.json();
        typingBox.remove();

        const reply = data.reply || "No response received.";
        appendAIBubble(reply);
        pushMessage("ai", reply);
        scrollDown();

    } catch (err) {
        typingBox.remove();
        appendAIBubble("⚠️ Could not reach the server. Make sure it's running on port 3000.");
        scrollDown();
    }

    promptInput.disabled = false;
    submitBtn.disabled = false;
    promptInput.focus();
}

// ── Event Listeners ────────────────────────────────────
submitBtn.addEventListener("click", sendMessage);

promptInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

// ── Sidebar ────────────────────────────────────────────
menuBtn.addEventListener("click", () => sidebar.classList.toggle("collapsed"));
if (window.innerWidth < 640) sidebar.classList.add("collapsed");

newChatBtn.addEventListener("click", startNewSession);

// ── Logout ─────────────────────────────────────────────
logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("ai_chat_auth");
    sessionStorage.removeItem("ai_chat_user");
    window.location.href = "login.html";
});

// ── Voice Input ────────────────────────────────────────
let recognition = null;
let isListening  = false;

// Request microphone permission explicitly (needed in Electron)
async function requestMicPermission() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(t => t.stop()); // release immediately, just needed for permission
        return true;
    } catch (err) {
        console.error("Mic permission denied:", err);
        return false;
    }
}

function setListeningUI(on) {
    isListening = on;
    if (on) {
        voiceBtn.classList.add("listening");
        voiceBtn.title = "Listening… click to stop";
        statusPill.textContent = "Listening…";
        statusPill.style.cssText = "color:var(--red);background:rgba(248,113,113,0.1);border-color:rgba(248,113,113,0.3)";
    } else {
        voiceBtn.classList.remove("listening");
        voiceBtn.title = "Voice input";
        statusPill.textContent = "Online";
        statusPill.style.cssText = "";
    }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous      = true;   // keep listening until user stops
    recognition.interimResults  = true;
    recognition.lang            = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListeningUI(true);

    recognition.onresult = (e) => {
        let finalText   = "";
        let interimText = "";

        // Collect ALL results from the beginning each time (not just new ones)
        // This prevents duplicate/stacking text from previous voice sessions
        for (let i = 0; i < e.results.length; i++) {
            const t = e.results[i][0].transcript;
            if (e.results[i].isFinal) finalText   += t + " ";
            else                      interimText  = t; // only last interim matters
        }

        // Show final confirmed text + live interim preview
        promptInput.value = finalText + interimText;

        // Keep voiceBase in sync with confirmed finals
        promptInput.dataset.voiceBase = finalText;
    };

    recognition.onend = () => {
        // If the user didn't manually stop (e.g. silence timeout), auto-restart
        if (isListening) {
            try { recognition.start(); } catch (_) { setListeningUI(false); }
        } else {
            setListeningUI(false);
            delete promptInput.dataset.voiceBase;
        }
    };

    recognition.onerror = (e) => {
        console.error("Speech recognition error:", e.error);
        // "no-speech" just means silence — don't treat it as a real error
        if (e.error === "no-speech") return;
        setListeningUI(false);
        delete promptInput.dataset.voiceBase;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
            alert("Microphone access was denied. Please allow mic permission and try again.");
        }
    };

    voiceBtn.addEventListener("click", async () => {
        if (isListening) {
            // User clicks to stop
            isListening = false;        // signal onend NOT to restart
            recognition.stop();
            delete promptInput.dataset.voiceBase;
            setListeningUI(false);
        } else {
            // Ask for mic permission first (essential in Electron)
            const allowed = await requestMicPermission();
            if (!allowed) {
                alert("Microphone permission is required for voice input.");
                return;
            }
            // ✅ FIX: Always clear the input and reset voiceBase on each new session
            promptInput.value = "";
            promptInput.dataset.voiceBase = "";
            try {
                recognition.start();
            } catch (err) {
                // Already started — abort and restart
                recognition.abort();
                setTimeout(() => recognition.start(), 200);
            }
        }
    });

} else {
    voiceBtn.style.opacity = "0.3";
    voiceBtn.style.cursor  = "not-allowed";
    voiceBtn.title = "Voice input not supported in this browser";
    voiceBtn.addEventListener("click", () =>
        alert("Voice input requires Chrome, Edge, or the desktop app.")
    );
}

// ── Init ───────────────────────────────────────────────
loadSessions();
renderHistory();

if (sessions.length > 0) {
    currentSessionId = sessions[0].id;
    if (sessions[0].messages.length > 0) {
        loadSession(currentSessionId);
    } else {
        showWelcome();
        renderHistory();
    }
} else {
    showWelcome();
}