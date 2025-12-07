document.addEventListener('DOMContentLoaded', async () => {
  // --- UI Elements ---
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  const settingsBtn = document.getElementById('btn-settings-toggle');
  const loader = document.getElementById('loader');

  // Inputs
  const rewriteInput = document.getElementById('rewrite-input');
  const rewriteTone = document.getElementById('rewrite-tone');
  const sumInput = document.getElementById('sum-input');
  const codeInput = document.getElementById('code-input');
  const apiKeyInput = document.getElementById('api-key-input');

  // Buttons
  const btnRewrite = document.getElementById('btn-rewrite');
  const btnSummarize = document.getElementById('btn-summarize');
  const btnExplain = document.getElementById('btn-explain');
  const btnSaveKey = document.getElementById('btn-save-key');
  const btnClearHistory = document.getElementById('btn-clear-history');

  // Outputs
  const rewriteOutput = document.getElementById('rewrite-output');
  const sumOutput = document.getElementById('sum-output');
  const codeOutput = document.getElementById('code-output');

  let apiKey = "";

  // Load API Key
  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (result.geminiApiKey) {
      apiKey = result.geminiApiKey;
      apiKeyInput.value = apiKey;
    } else {
      switchTab("settings");
    }
  });

  // ------------------------------
  // TAB SWITCHING
  // ------------------------------
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.dataset.tab) switchTab(tab.dataset.tab);
    });
  });

  settingsBtn.addEventListener("click", () => switchTab("settings"));

  function switchTab(tabId) {
    tabs.forEach((t) => t.classList.remove("active"));
    contents.forEach((c) => c.classList.remove("active"));

    const activeTabBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    if (activeTabBtn) activeTabBtn.classList.add("active");

    document.getElementById(tabId).classList.add("active");
  }

  // ====================================================
  // 1️⃣ AUTO MODEL FETCHER (Dynamic)
  // ====================================================
  async function getAvailableModels() {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
      );
      const data = await res.json();
      const names = data.models.map((m) => m.name.replace("models/", ""));

      const priority = [
        "gemini-2.0-flash",
        "gemini-2.0-pro",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
      ];

      return priority.filter((m) => names.includes(m));
    } catch (err) {
      return [];
    }
  }

  // ====================================================
  // 2️⃣ MASTER GEMINI REQUEST FUNCTION
  // ====================================================
  async function callGeminiAPI(prompt, useSearch = false) {
    loader.classList.remove("hidden");

    const models = await getAvailableModels();
    if (models.length === 0) {
      loader.classList.add("hidden");
      return "❌ No AI models available. Check API key.";
    }

    const tryModel = async (model, enableSearch) => {
      const payload = { contents: [{ parts: [{ text: prompt }] }] };

      if (enableSearch) payload.tools = [{ google_search: {} }];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message);

      return json.candidates?.[0]?.content?.parts?.[0]?.text;
    };

    let firstError = null;

    for (const model of models) {
      try {
        try {
          const out = await tryModel(model, useSearch);
          loader.classList.add("hidden");
          return out;
        } catch (err) {
          if (useSearch) {
            const fallback = await tryModel(model, false);
            loader.classList.add("hidden");
            return fallback + "\n\n(Note: Search disabled.)";
          }
          throw err;
        }
      } catch (error) {
        if (!firstError) firstError = error;
      }
    }

    loader.classList.add("hidden");
    return `⚠ All models failed: ${firstError?.message}`;
  }

  // ====================================================
  // 3️⃣ HYBRID YOUTUBE TRANSCRIPT FETCHER
  // ====================================================
  async function fetchYouTubeTranscript(videoUrl) {
    const videoId = new URL(videoUrl).searchParams.get("v");
    if (!videoId) return null;

    // 1. LEMNOSLIFE API
    try {
      const res = await fetch(
        `https://yt.lemnoslife.com/videos?part=transcript&id=${videoId}`
      );
      const json = await res.json();
      if (json.items?.length && json.items[0].transcript) {
        return json.items[0].transcript.map((t) => t.text).join(" ");
      }
    } catch (e) {}

    // 2. TIMEDTEXT FALLBACK
    async function tryTimedText(lang) {
      try {
        const res = await fetch(
          `https://www.youtube.com/api/timedtext?lang=${lang}&v=${videoId}`
        );
        const t = await res.text();
        if (t.includes("<text")) {
          return t
            .replace(/<text[^>]*>/g, "\n")
            .replace(/<\/text>/g, "")
            .replace(/&amp;/g, "&")
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
            .trim();
        }
      } catch (e) {
        return null;
      }
      return null;
    }

    const langs = ["en", "en-US", "hi", "auto"];
    for (const lang of langs) {
      const result = await tryTimedText(lang);
      if (result) return result;
    }

    // 3. SCRAPE CAPTIONTRACKS
    try {
      const page = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
      const html = await page.text();

      const match = html.match(/"captionTracks":(\[.*?\])/);
      if (match) {
        const tracks = JSON.parse(match[1]);
        const url = tracks[0].baseUrl;

        const xmlRes = await fetch(url);
        const xml = await xmlRes.text();

        return xml
          .replace(/<text[^>]*>/g, "\n")
          .replace(/<\/text>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .trim();
      }
    } catch (e) {}

    return null;
  }

  // ====================================================
  // 4️⃣ LONG VIDEO CHUNK SPLITTER
  // ====================================================
  function chunkText(text, maxLength = 8000) {
    let chunks = [];
    for (let i = 0; i < text.length; i += maxLength) {
      chunks.push(text.slice(i, i + maxLength));
    }
    return chunks;
  }

  // ====================================================
  // 5️⃣ URL SCRAPER (for article summaries)
  // ====================================================
  async function fetchURLContent(url) {
    try {
      const res = await fetch(`https://r.jina.ai/${url}`);
      return (await res.text()).slice(0, 15000);
    } catch (e) {
      return null;
    }
  }

  // ====================================================
  // 6️⃣ BUTTON HANDLERS
  // ====================================================

  // --- Rewrite ---
  btnRewrite.addEventListener("click", async () => {
    const text = rewriteInput.value.trim();
    const tone = rewriteTone.value;
    const prompt = `Rewrite the following text in a ${tone} tone:\n\n${text}`;
    rewriteOutput.innerText = await callGeminiAPI(prompt);
  });

  // --- Summarize ---
  btnSummarize.addEventListener("click", async () => {
    const input = sumInput.value.trim();
    if (!input) return;

    const isUrl = isValidUrl(input);

    // YouTube Video Case
    if (input.includes("youtube.com/watch")) {
      sumOutput.innerText = "⏳ Fetching YouTube transcript…";
      const transcript = await fetchYouTubeTranscript(input);

      if (!transcript) {
        sumOutput.innerText = "❌ Could not fetch transcript.";
        return;
      }

      const chunks = chunkText(transcript);
      let partialSummaries = [];

      for (let i = 0; i < chunks.length; i++) {
        sumOutput.innerText = `⏳ Summarizing part ${i + 1} of ${chunks.length}…`;
        const prompt = `Summarize this transcript section:\n\n${chunks[i]}`;
        partialSummaries.push(await callGeminiAPI(prompt));
      }

      const finalPrompt = `Combine these partial summaries into one complete YouTube summary:\n\n${partialSummaries.join("\n\n")}`;
      sumOutput.innerText = await callGeminiAPI(finalPrompt);
      return;
    }

    // Article URL Summary
    if (isUrl) {
      sumOutput.innerText = "⏳ Extracting webpage text…";
      const content = await fetchURLContent(input);
      if (!content) {
        sumOutput.innerText = "❌ Could not load webpage.";
        return;
      }
      const prompt = `Summarize the following webpage content:\n\n${content}`;
      sumOutput.innerText = await callGeminiAPI(prompt);
      return;
    }

    // Plain Text Summary
    const prompt = `Summarize this text:\n\n${input}`;
    sumOutput.innerText = await callGeminiAPI(prompt);
  });

  // --- Explain Code ---
  btnExplain.addEventListener("click", async () => {
    const code = codeInput.value.trim();
    const prompt = `Explain this code step-by-step and optimize it:\n\n${code}`;
    codeOutput.innerText = await callGeminiAPI(prompt);
  });

  // --- Save API Key ---
  btnSaveKey.addEventListener("click", () => {
    chrome.storage.sync.set({ geminiApiKey: apiKeyInput.value.trim() });
    apiKey = apiKeyInput.value.trim();
    document.getElementById("status-msg").innerText = "API Key Saved!";
  });

  // --- Clear History ---
  btnClearHistory.addEventListener("click", () => {
    rewriteInput.value = "";
    sumInput.value = "";
    codeInput.value = "";
    rewriteOutput.innerText = "";
    sumOutput.innerText = "";
    codeOutput.innerText = "";
  });

  // Utilities
  function isValidUrl(str) {
    try {
      new URL(str);
      return true;
    } catch (_) {
      return false;
    }
  }
});
