// -----------------------------------------------------
// CREATE CONTEXT MENU OPTIONS
// -----------------------------------------------------
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "ai-toolkit",
    title: "AI Power Toolkit",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "rewrite",
    parentId: "ai-toolkit",
    title: "Rewrite with AI",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "summarize",
    parentId: "ai-toolkit",
    title: "Summarize with AI",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "explain",
    parentId: "ai-toolkit",
    title: "Explain Code",
    contexts: ["selection"]
  });
});

// -----------------------------------------------------
// HANDLE RIGHT-CLICK ACTIONS
// -----------------------------------------------------
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "ai-toolkit") return;

  const selectedText = info.selectionText || "";
  const action = info.menuItemId;

  // Load API Key
  chrome.storage.sync.get(["geminiApiKey"], async (result) => {
    const apiKey = result.geminiApiKey;

    if (!apiKey) {
      sendMessageToTab(tab.id, { error: "❌ No API Key set. Please configure it in the extension settings." });
      return;
    }

    // Show loading modal on page
    sendMessageToTab(tab.id, { loading: true });

    // Build prompt dynamically
    let prompt = "";
    if (action === "rewrite") {
      prompt = `Rewrite the following text in a professional tone:\n\n"${selectedText}"`;
    } 
    else if (action === "summarize") {
      prompt = `Summarize the following text into clear bullet points:\n\n"${selectedText}"`;
    } 
    else if (action === "explain") {
      prompt = `Explain this code step-by-step and provide optimizations:\n\n${selectedText}`;
    }

    try {
      const aiResponse = await callGeminiHybrid(apiKey, prompt);
      sendMessageToTab(tab.id, { result: aiResponse, action: action });
    } catch (err) {
      sendMessageToTab(tab.id, { error: "AI Request Failed: " + err.message });
    }
  });
});

// -----------------------------------------------------
// HYBRID GEMINI CALL (Same engine as popup.js)
// Auto model: gemini-2.0-flash → 2.0-pro → 1.5-flash → 1.5-pro
// -----------------------------------------------------
async function callGeminiHybrid(apiKey, prompt) {
  const models = await getAvailableModels(apiKey);
  if (models.length === 0)
    throw new Error("No available Gemini models for this API key.");

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error?.message);

      const output = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (output) return output;

    } catch (e) {
      console.warn(`Model failed: ${model}`, e);
      continue;
    }
  }

  throw new Error("All AI models failed.");
}

// -----------------------------------------------------
// FETCH MODEL LIST & PRIORITIZE BEST MODELS
// -----------------------------------------------------
async function getAvailableModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    const json = await res.json();
    
    const names = json.models?.map(m => m.name.replace("models/", "")) || [];

    const priority = [
      "gemini-2.0-flash",
      "gemini-2.0-pro",
      "gemini-1.5-flash",
      "gemini-1.5-pro"
    ];

    return priority.filter(m => names.includes(m));

  } catch (err) {
    return [];
  }
}

// -----------------------------------------------------
// SEND MESSAGE TO CONTENT SCRIPT
// -----------------------------------------------------
function sendMessageToTab(tabId, message) {
  chrome.tabs.sendMessage(tabId, message).catch(() => {
    // Inject content.js if not loaded
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["content.js"]
    }).then(() => {
      setTimeout(() => {
        chrome.tabs.sendMessage(tabId, message);
      }, 300);
    });
  });
}
