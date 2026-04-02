(function () {
  "use strict";

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message || "Link copied!";
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  // ── Encode: build a shareable URL ────────────────────────
  function buildShareURL(expression, result) {
    const url = new URL(window.location.href.split("?")[0]);
    url.searchParams.set("expr", expression);
    url.searchParams.set("result", result);
    return url.toString();
  }

  // ── Copy to clipboard ───────────────────────────────────
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Link copied!");
    } catch {
      // Fallback for older browsers / non-HTTPS
      const input = document.createElement("input");
      input.value = text;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      showToast("Link copied!");
    }
  }

  // ── Share button handler ─────────────────────────────────
  document.querySelector('[data-action="share"]').addEventListener("click", () => {
    const state = window.Calculator.getState();
    if (!state.result || state.result === "0") {
      showToast("Nothing to share yet");
      return;
    }
    const url = buildShareURL(state.expression, state.result);
    copyToClipboard(url);
  });

  // ── Decode: restore from URL on load ─────────────────────
  function restoreFromURL() {
    const params = new URLSearchParams(window.location.search);
    const expr = params.get("expr");
    const result = params.get("result");
    if (expr && result) {
      window.Calculator.restore(expr, result);
    }
  }

  restoreFromURL();
})();
