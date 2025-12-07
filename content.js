// Load Highlight.js and GitHub CSS
function loadHighlightAssets() {
  // Load highlight.js
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("assets/highlight.min.js");
  document.head.appendChild(script);

  // Load GitHub style
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = chrome.runtime.getURL("assets/github.min.css");
  document.head.appendChild(css);
}
loadHighlightAssets();


// Listen for messages from background
chrome.runtime.onMessage.addListener((request) => {
  removeExistingModal();

  if (request.error) {
    showModal("⚠️ AI Error", request.error);
  } else if (request.loading) {
    showModal("🤖 AI is thinking...", "Please wait while Gemini processes your text.");
  } else if (request.result) {
    let title = "✨ AI Result";

    if (request.action === "rewrite") title = "✨ Rewritten Text";
    if (request.action === "summarize") title = "📝 Summary";
    if (request.action === "explain") title = "💻 Code Explanation";

    showModal(title, request.result);
  }
});


// Remove previous modal
function removeExistingModal() {
  const existing = document.getElementById("ai-toolkit-modal");
  if (existing) existing.remove();
}


/* -----------------------------------------------------
   ADVANCED MARKDOWN RENDERER (GitHub-style)
------------------------------------------------------*/
function renderMarkdown(md) {
  if (!md) return "";

  let html = md;

  // Handle bullet points (*, -, •)
  html = html.replace(/^\s*[\*\-•]\s+(.*)$/gm, "<li>$1</li>");

  // Wrap <li> blocks inside <ul>
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, "<ul>$1</ul>");

  // Headings
  html = html.replace(/^### (.*)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*)$/gm, "<h1>$1</h1>");

  // Bold, italic, underline
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");

  // Blockquote
  html = html.replace(/^> (.*)$/gm, "<blockquote>$1</blockquote>");

  // Line breaks
  html = html.replace(/\n/g, "<br>");

  return html;
}


/* -----------------------------------------------------
   MODAL UI
------------------------------------------------------*/
function showModal(title, content) {
  const modal = document.createElement("div");
  modal.id = "ai-toolkit-modal";

  Object.assign(modal.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    width: "360px",
    maxHeight: "80vh",
    background: "rgba(255, 255, 255, 0.75)",
    backdropFilter: "blur(15px)",
    WebkitBackdropFilter: "blur(15px)",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.5)",
    boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
    zIndex: "9999999",
    fontFamily: "Inter, Segoe UI, sans-serif",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    animation: "slideIn 0.35s ease-out"
  });

  // HEADER
  const header = document.createElement("div");
  Object.assign(header.style, {
    padding: "14px 16px",
    background: "linear-gradient(135deg, #6366f1, #818cf8)",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "15px",
    fontWeight: "600"
  });

  const titleSpan = document.createElement("span");
  titleSpan.innerText = title;

  const closeBtn = document.createElement("button");
  closeBtn.innerHTML = "×";
  Object.assign(closeBtn.style, {
    background: "rgba(255,255,255,0.25)",
    border: "none",
    color: "white",
    fontSize: "20px",
    cursor: "pointer",
    padding: "4px 10px",
    borderRadius: "8px"
  });
  closeBtn.onclick = removeExistingModal;

  header.appendChild(titleSpan);
  header.appendChild(closeBtn);

  // CONTENT BODY
  const body = document.createElement("div");
  Object.assign(body.style, {
    padding: "16px",
    overflowY: "auto",
    fontSize: "14px",
    lineHeight: "1.6",
    color: "#111827",
    maxHeight: "60vh"
  });

  // Render Markdown
  body.innerHTML = renderMarkdown(content);

  // Syntax Highlighting
  setTimeout(() => {
    document.querySelectorAll("pre code").forEach((block) => {
      try { hljs.highlightElement(block); } catch (e) {}
    });
  }, 50);

  // FOOTER
  const footer = document.createElement("div");
  Object.assign(footer.style, {
    padding: "12px 16px",
    borderTop: "1px solid rgba(255,255,255,0.45)",
    background: "rgba(255,255,255,0.5)",
    display: "flex",
    justifyContent: "flex-end"
  });

  const copyBtn = document.createElement("button");
  copyBtn.innerText = "Copy";
  Object.assign(copyBtn.style, {
    background: "#6366f1",
    color: "white",
    border: "none",
    padding: "8px 14px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    boxShadow: "0 3px 10px rgba(99,102,241,0.3)"
  });

  copyBtn.onclick = () => {
    navigator.clipboard.writeText(content);
    copyBtn.innerText = "Copied!";
    setTimeout(() => (copyBtn.innerText = "Copy"), 2000);
  };

  footer.appendChild(copyBtn);

  // Assemble
  modal.appendChild(header);
  modal.appendChild(body);
  modal.appendChild(footer);
  document.body.appendChild(modal);

  // Animations
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(120%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}
