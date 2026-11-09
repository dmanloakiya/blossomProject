(() => {
  "use strict";
  const defaultEntries = [
    { word: "cat", partOfSpeech: "noun", definition: "A small soft animal that says meow.", example: "The cat is sleeping." },
    { word: "dog", partOfSpeech: "noun", definition: "A friendly animal that says woof.", example: "The dog runs fast." },
    { word: "bird", partOfSpeech: "noun", definition: "An animal with wings that can fly.", example: "The bird is in the tree." },
    { word: "fish", partOfSpeech: "noun", definition: "An animal that lives in water.", example: "The fish swims." },
    { word: "happy", partOfSpeech: "adjective", definition: "Feeling good and smiling.", example: "I am happy today." },
    { word: "big", partOfSpeech: "adjective", definition: "Large in size.", example: "The elephant is big." },
    { word: "small", partOfSpeech: "adjective", definition: "Little in size.", example: "The ant is small." },
    { word: "run", partOfSpeech: "verb", definition: "To move very fast with your legs.", example: "I can run fast." },
    { word: "jump", partOfSpeech: "verb", definition: "To push yourself up into the air.", example: "The frog can jump." },
    { word: "eat", partOfSpeech: "verb", definition: "To put food in your mouth and swallow it.", example: "I eat an apple." },
    { word: "water", partOfSpeech: "noun", definition: "The clear liquid we drink.", example: "I drink water." },
    { word: "sun", partOfSpeech: "noun", definition: "The bright star that gives us light and heat.", example: "The sun is hot." },
    { word: "tree", partOfSpeech: "noun", definition: "A tall plant with a trunk and leaves.", example: "Birds live in the tree." },
    { word: "flower", partOfSpeech: "noun", definition: "The pretty part of a plant.", example: "The flower is red." },
    { word: "house", partOfSpeech: "noun", definition: "A building where people live.", example: "My house is big." }
  ];
  const entries = Array.isArray(window.BLOSSOM_DICTIONARY) ? window.BLOSSOM_DICTIONARY : defaultEntries;
  window.BLOSSOM_DICTIONARY = entries;
  const dictionary = new Map(entries.map((entry) => [entry.word.toLowerCase(), entry]));
  let activeReadButton = null;
  let popup = null;

  const styles = document.createElement("style");
  styles.textContent = `
    .top-bar { display: none !important; }
    body { display: flex !important; flex-direction: column !important; align-items: center !important; padding: 84px 16px 16px !important; justify-content: flex-start !important; }
    body > .panel, body > .container {
      width: min(100%, 1440px) !important; max-width: 1440px !important;
      min-height: calc(100dvh - 104px); margin: 0 auto !important;
    }
    .blossom-read-button {
      display: flex; align-items: center; justify-content: center; gap: 7px;
      width: max-content; max-width: 100%; margin: 0 0 12px auto;
      padding: 8px 13px; border: 1px solid rgba(145,74,167,.22);
      border-radius: 999px; background: #fff; color: #914aa7;
      box-shadow: 0 4px 12px rgba(60,20,50,.10);
      font: 700 13px/1.2 system-ui, sans-serif; cursor: pointer;
    }
    .blossom-read-button:hover { background: #fff3f8; }
    .blossom-read-button:focus-visible, .blossom-dictionary-word:focus-visible { outline: 3px solid rgba(189,0,94,.35); outline-offset: 2px; }
    .blossom-dictionary-word { text-decoration: underline dotted rgba(169,0,90,.65); text-decoration-thickness: 1.5px; text-underline-offset: 3px; cursor: pointer; border-radius: 2px; }
    .blossom-dictionary-word:hover { color: #a9005a; background: rgba(255,230,241,.7); }
    .blossom-dictionary-popup {
      position: fixed; z-index: 2147483000; width: min(320px, calc(100vw - 24px));
      padding: 15px; border: 1px solid rgba(145,74,167,.2); border-radius: 16px;
      background: rgba(255,250,253,.98); color: #493443;
      box-shadow: 0 14px 42px rgba(40,12,35,.24); font: 14px/1.5 system-ui, sans-serif;
    }
    .blossom-dictionary-popup h3 { margin: 0; color: #a9005a; font-size: 20px; font-weight: 800; }
    .blossom-dictionary-popup .blossom-pos { margin: 2px 0 8px; color: #8a6b7b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; }
    .blossom-dictionary-popup p { margin: 7px 0; }
    .blossom-dictionary-popup .blossom-example { color: #785b6a; font-style: italic; }
    .blossom-dictionary-popup .blossom-popup-actions { display: flex; justify-content: space-between; gap: 8px; margin-top: 12px; }
    .blossom-dictionary-popup button { border: 0; border-radius: 999px; padding: 7px 11px; cursor: pointer; background: #f5e5ee; color: #8c1556; font: 700 12px system-ui, sans-serif; }
    .blossom-dictionary-popup button.primary { background: #bd005e; color: #fff; }
  `;
  document.head.appendChild(styles);

  function resetReadButton(button) {
    button.textContent = "🔊 Read aloud";
    button.setAttribute("aria-pressed", "false");
  }
  function speak(text, button) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      window.alert("Read aloud is not supported by this browser.");
      return;
    }
    if (activeReadButton === button && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      if (button) resetReadButton(button);
      activeReadButton = null;
      return;
    }
    if (activeReadButton) resetReadButton(activeReadButton);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB"; utterance.rate = 0.88; utterance.pitch = 1;
    activeReadButton = button || null;
    if (button) { button.textContent = "■ Stop reading"; button.setAttribute("aria-pressed", "true"); }
    utterance.onend = utterance.onerror = () => {
      if (activeReadButton === button) {
        if (button) resetReadButton(button);
        activeReadButton = null;
      }
    };
    window.speechSynthesis.speak(utterance);
  }
  function readableText(root) {
    const copy = root.cloneNode(true);
    copy.querySelectorAll(".blossom-read-button, .top-bar, .info-panel, #info, #infoPanel, #info-panel, button:not(.choice):not(.level-btn), a, input, textarea, select, .back-btn, .word-item, .reward-burst, .spark, .hidden, [hidden], [style*='display:none'], [style*='display: none']").forEach((node) => node.remove());
    return (copy.innerText || copy.textContent || "").replace(/\s+/g, " ").trim();
  }
  function addReadButtons() {
    let roots = Array.from(document.querySelectorAll(".panel, .container"));
    roots = roots.filter((root) => !root.parentElement?.closest(".panel, .container"));
    if (!roots.length) roots = [document.querySelector("#activityScreen, main") || document.body];
    roots.forEach((root) => {
      if (root.dataset.blossomReader === "true") return;
      root.dataset.blossomReader = "true";
      if (window.getComputedStyle(root).position === "static") root.style.position = "relative";
      const button = document.createElement("button");
      button.type = "button"; button.className = "blossom-read-button";
      button.textContent = "🔊 Read aloud";
      button.setAttribute("aria-label", "Read this activity card aloud");
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => { const text = readableText(root); if (text) speak(text, button); });
      root.insertBefore(button, root.firstChild);
    });
  }
  function dictionaryKey(word) {
    const lower = word.toLowerCase().replace(/[’']/g, "");
    const candidates = [lower];
    if (lower.endsWith("ies")) candidates.push(lower.slice(0, -3) + "y");
    if (lower.endsWith("es")) candidates.push(lower.slice(0, -2));
    if (lower.endsWith("s")) candidates.push(lower.slice(0, -1));
    if (lower.endsWith("ing")) {
      const stem = lower.slice(0, -3);
      candidates.push(stem);
      if (/(.)\1$/.test(stem)) candidates.push(stem.slice(0, -1));
    }
    if (lower.endsWith("ed")) {
      const stem = lower.slice(0, -2);
      candidates.push(stem);
      if (/(.)\1$/.test(stem)) candidates.push(stem.slice(0, -1));
    }
    if (lower.endsWith("er")) {
      const stem = lower.slice(0, -2);
      candidates.push(stem);
      if (/(.)\1$/.test(stem)) candidates.push(stem.slice(0, -1));
    }
    if (lower.endsWith("est")) {
      const stem = lower.slice(0, -3);
      candidates.push(stem);
      if (/(.)\1$/.test(stem)) candidates.push(stem.slice(0, -1));
    }
    if (lower.endsWith("ly")) candidates.push(lower.slice(0, -2));
    return candidates.find((candidate) => dictionary.has(candidate)) || null;
  }
  function wrapDictionaryWords() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || !node.nodeValue?.trim()) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script, style, textarea, input, select, button, a, svg, .word-item, .top-bar, .blossom-read-button, .blossom-dictionary-popup, [contenteditable='true'], [data-blossom-dictionary-word]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue || "";
      const matches = Array.from(text.matchAll(/[\p{L}]+(?:['’\-][\p{L}]+)*/gu));
      if (!matches.length) return;
      const fragment = document.createDocumentFragment();
      let cursor = 0;
      let wrappedAny = false;
      matches.forEach((match) => {
        const start = match.index; const word = match[0];
        if (start > cursor) fragment.appendChild(document.createTextNode(text.slice(cursor, start)));
        const key = dictionaryKey(word);
        if (key) {
          wrappedAny = true;
          const span = document.createElement("span");
          span.className = "blossom-dictionary-word"; span.dataset.blossomDictionaryWord = word;
          span.textContent = word; span.tabIndex = 0; span.setAttribute("role", "button");
          span.setAttribute("aria-label", "Look up " + word); fragment.appendChild(span);
        } else fragment.appendChild(document.createTextNode(word));
        cursor = start + word.length;
      });
      if (!wrappedAny) return;
      if (cursor < text.length) fragment.appendChild(document.createTextNode(text.slice(cursor)));
      node.parentNode.replaceChild(fragment, node);
    });
  }
  function closePopup() { if (popup) popup.remove(); popup = null; }
  function showDefinition(word, anchor) {
    closePopup();
    const key = dictionaryKey(word); const entry = key ? dictionary.get(key) : null;
    const card = document.createElement("aside");
    card.className = "blossom-dictionary-popup"; card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", "Dictionary definition");
    const heading = document.createElement("h3"); heading.textContent = word; card.appendChild(heading);
    if (entry) {
      const pos = document.createElement("div"); pos.className = "blossom-pos";
      pos.textContent = entry.partOfSpeech || "Word"; card.appendChild(pos);
      const definition = document.createElement("p"); definition.textContent = entry.definition; card.appendChild(definition);
      if (entry.example) { const example = document.createElement("p"); example.className = "blossom-example"; example.textContent = "Example: " + entry.example; card.appendChild(example); }
    } else {
      const missing = document.createElement("p"); missing.textContent = "This word is not in the starter dictionary yet."; card.appendChild(missing);
    }
    const actions = document.createElement("div"); actions.className = "blossom-popup-actions";
    const listen = document.createElement("button"); listen.className = "primary"; listen.textContent = "🔊 Listen";
    listen.addEventListener("click", () => speak(entry ? word + ". " + entry.definition + (entry.example ? ". Example: " + entry.example : "") : word, null));
    const close = document.createElement("button"); close.textContent = "Close"; close.addEventListener("click", closePopup);
    actions.append(listen, close); card.appendChild(actions); document.body.appendChild(card); popup = card;
    const rect = anchor.getBoundingClientRect(); const width = Math.min(320, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    let top = rect.bottom + 8; if (top + 210 > window.innerHeight) top = Math.max(12, rect.top - 210);
    card.style.left = left + "px"; card.style.top = top + "px";
  }
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-blossom-dictionary-word]") : null;
    if (target) {
      showDefinition(target.dataset.blossomDictionaryWord || target.textContent, target);
      return;
    }
    if (popup && event.target instanceof Node && !popup.contains(event.target)) closePopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopup();
    if ((event.key === "Enter" || event.key === " ") && event.target instanceof Element) {
      const target = event.target.closest("[data-blossom-dictionary-word]");
      if (target) { event.preventDefault(); showDefinition(target.dataset.blossomDictionaryWord || target.textContent, target); }
    }
  });
  function init() {
    addReadButtons(); wrapDictionaryWords();
    const observer = new MutationObserver(() => { addReadButtons(); wrapDictionaryWords(); });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("pagehide", () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();