<p align="center">
  <img src="./assets/Banner.png" alt="AI Power Toolkit Banner" width="100%" />
</p>

# 🚀 **AI Power Toolkit – Chrome Extension**

A modern, production-ready Chrome Extension that brings **AI directly into your browser** using Google **Gemini 2.0 / 1.5**.

Rewrite text, summarize articles & YouTube videos, explain code, and use AI anywhere with a single right-click.
Designed with **beautiful UI**, **glassmorphism modals**, and **smart model selection** to deliver fast, reliable responses.

---

## ✨ **Features**

### 🔹 **AI Text Rewriter**

Rewrite content in multiple tones (Professional, Simple, Creative, Human-like).
Perfect for emails, assignments, messaging, and content improvement.

### 🔹 **AI Summarizer (Text + URL + YouTube)**

* Summarizes long articles
* Fetches YouTube transcripts (multi-layer fallback)
* Handles long videos with chunking
* Creates clean, bullet-point summaries

### 🔹 **AI Code Explainer**

Provides:

* Step-by-step explanation
* Time complexity
* Cleaner + optimized version
* Best practices
  Supports JavaScript, Python, C++, and more.

### 🔹 **Context Menu Integration**

Right-click ANY text on any website → Rewrite, Summarize, or Explain Code instantly.

### 🔹 **Premium Glassmorphism Modal**

Beautiful floating modal:

* Markdown rendering
* Syntax highlighting
* Copy button
* Smooth animations
* Auto formatting (bold, lists, headers, code blocks)

### 🔹 **Smart Model Auto-Selection**

Automatically chooses the best model available:

1. Gemini 2.0 Flash
2. Gemini 2.0 Pro
3. Gemini 1.5 Flash
4. Gemini 1.5 Pro

Ensures optimal performance on every request.

### 🔹 **Modern UI/UX**

* Clean dashboard
* Smooth tab transitions
* Loading states
* Error handling
* Cloud-like SaaS design

---

## 🛠 **Installation Guide**

### **1️⃣ Get Your Gemini API Key**

1. Go to **Google AI Studio** → [https://aistudio.google.com](https://aistudio.google.com)
2. Click **Create API Key**
3. Copy the key (starts with `AIza...`)

### **2️⃣ Load Extension in Chrome**

1. Download or clone this repository
2. Go to `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load Unpacked**
5. Select the `ai-power-toolkit` folder

### **3️⃣ Setup API Key**

* Open the extension
* Go to **Settings**
* Paste your Gemini API key
* Click **Save**
  You're ready to go! 🚀

---

## 🧪 **How to Test**

### **🔹 Popup Panel**

**Rewrite Test:**

* Enter “wassup bro”
* Choose “Professional”
* Click **Rewrite**
* You should get: “Greetings, friend.” or similar

**Code Explanation Test:**

* Paste:

  ```js
  function add(a,b){ return a+b }
  ```
* Click **Explain**
* Should explain function + time complexity (O(1))

### **🔹 Right-Click Test**

1. Highlight text on any webpage
2. Right-click → **AI Power Toolkit**
3. Choose **Summarize / Rewrite / Explain**
4. Modal appears with formatted output

---

## 📂 **Folder Structure**

```
ai-power-toolkit/
│
├── manifest.json        # Chrome MV3 configuration
├── popup.html           # Main UI
├── popup.css            # Popup styling
├── popup.js             # Popup logic + AI engine
├── background.js        # Context menu + event handler
├── content.js           # Modal renderer (markdown + highlight.js)
│
├── assets/
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   ├── highlight.min.js
│   └── github.min.css
│
└── README.md            # Documentation
```

---

## 🎥 **YouTube Transcript Engine (4-Layer Fallback)**

Handles almost all videos:

1. LemnosLife API
2. YouTube timedtext API
3. Auto-language fallback
4. HTML caption scrapping

If transcript exists, this extension will get it.

---

## 📦 **Publishing to Chrome Web Store**

1. Zip the folder
2. Visit Chrome Web Store Developer Dashboard
3. Upload ZIP
4. Add screenshots (Popup + Modal + Right-Click Menu)
5. Add privacy policy (we **do not store** user data)
6. Pay $5 one-time fee
7. Submit for review

Approval usually takes **2–5 days**.

---



## 🤝 **Contributing**

Pull requests and feature suggestions are always welcome!
Planned features:

* Dark mode
* Cloud history
* Translator tab
* SEO Rewrite tool
* AI Chat inside popup

---

## ⭐ **Support**

If you like this project:
🌟 Star the repo
💬 Give feedback
🔄 Share with others

---

If you'd like, I can also create:
✔ A professional **GitHub banner**
✔ Chrome Web Store **description copy**
✔ Extension **screenshots layout**
✔ A **promo video script**

Just tell me!
