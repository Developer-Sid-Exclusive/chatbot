# AI Chat Bot — Desktop App

A desktop AI chatbot powered by **Google Gemini**, built with Electron + Express.

## ✅ What was fixed

| Issue | Fix |
|-------|-----|
| Image attachment not sent to AI | Server now uses Gemini Vision API with base64 image |
| No delete history button | Trash icon on each history item (hover to see) |
| Must manually run server | Server auto-starts inside the Electron app |
| No login page | Full login page with auth guard on main chat |

---

## 🚀 How to run (Development)

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the app
npm start
```

The app opens automatically. No need to run `node server.js` separately — it starts inside Electron!

---

## 🔑 Login credentials

Default credentials (edit `login.js` to change):

| Username | Password |
|----------|----------|
| `admin`  | `1234`   |
| `user`   | `password` |

To add more users, edit the `VALID_USERS` object at the top of `login.js`:
```js
const VALID_USERS = {
    "admin": "1234",
    "yourname": "yourpassword"
};
```

---

## 📦 Build a standalone installer

```bash
# Windows (.exe installer)
npm run build-win

# macOS (.dmg)
npm run build-mac

# Linux (.AppImage)
npm run build-linux
```

The installer will be in the `dist/` folder.

---

## 🔧 Change the Gemini API key

Open `server.js` and update:
```js
const API_KEY = "YOUR_API_KEY_HERE";
```

Get a free key at: https://aistudio.google.com/app/apikey

---

## 📁 Project structure

```
ai-chatbot-app/
├── main.js        ← Electron entry point (auto-starts server)
├── preload.js     ← Electron security preload
├── server.js      ← Express + Gemini API (text + image)
├── login.html     ← Login page
├── login.css      ← Login styles
├── login.js       ← Login logic
├── index.html     ← Main chat UI (auth-protected)
├── script.js      ← Chat logic (image, history, voice)
├── style.css      ← Chat styles
├── package.json   ← Electron + dependencies
├── ai.png         ← App icon
└── user.png       ← User avatar
```
