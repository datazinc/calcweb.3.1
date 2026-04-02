(function () {
  "use strict";

  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");

  let currentExpression = "";
  let lastResult = "";
  let hasEvaluated = false;

  // ── Rendering ────────────────────────────────────────────
  function render() {
    expressionEl.textContent = currentExpression || "";
    resultEl.textContent = lastResult || "0";
  }

  // ── Safe evaluator (no eval) ─────────────────────────────
  // Tokenises the expression and evaluates with correct precedence.
  function safeEvaluate(expr) {
    // Normalise display operators to JS-friendly chars
    const normalised = expr
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-");

    // Tokenise into numbers and operators
    const tokens = [];
    let num = "";
    for (let i = 0; i < normalised.length; i++) {
      const ch = normalised[i];
      if ("+-*/".includes(ch) && num !== "" ) {
        tokens.push(parseFloat(num));
        tokens.push(ch);
        num = "";
      } else if (ch === "-" && num === "") {
        // Leading negative or negative after operator
        num += ch;
      } else {
        num += ch;
      }
    }
    if (num !== "") tokens.push(parseFloat(num));

    if (tokens.length === 0) return NaN;

    // First pass: handle * and /
    let i = 0;
    const addTokens = [tokens[0]];
    while (i < tokens.length - 2) {
      const op = tokens[i + 1];
      const next = tokens[i + 2];
      if (op === "*") {
        addTokens[addTokens.length - 1] *= next;
      } else if (op === "/") {
        addTokens[addTokens.length - 1] /= next;
      } else {
        addTokens.push(op);
        addTokens.push(next);
      }
      i += 2;
    }

    // Second pass: handle + and -
    let result = addTokens[0];
    for (let j = 1; j < addTokens.length - 1; j += 2) {
      const op = addTokens[j];
      const val = addTokens[j + 1];
      if (op === "+") result += val;
      else if (op === "-") result -= val;
    }

    return result;
  }

  function formatResult(value) {
    if (!isFinite(value)) return "Error";
    // Avoid long floating point tails
    const str = parseFloat(value.toPrecision(12)).toString();
    return str;
  }

  // ── Input handling ───────────────────────────────────────
  function appendDigit(d) {
    if (hasEvaluated) {
      currentExpression = "";
      lastResult = "";
      hasEvaluated = false;
    }
    currentExpression += d;
    render();
  }

  function appendOperator(op) {
    if (hasEvaluated) {
      // Continue with the result
      currentExpression = lastResult;
      lastResult = "";
      hasEvaluated = false;
    }
    if (currentExpression === "") return;
    // Replace trailing operator
    const last = currentExpression.slice(-1);
    if (["+", "−", "×", "÷"].includes(last)) {
      currentExpression = currentExpression.slice(0, -1);
    }
    currentExpression += op;
    render();
  }

  function evaluate() {
    if (currentExpression === "") return;
    const value = safeEvaluate(currentExpression);
    lastResult = formatResult(value);
    hasEvaluated = true;
    render();
    // Dispatch custom event for share module
    document.dispatchEvent(
      new CustomEvent("calc:evaluated", {
        detail: { expression: currentExpression, result: lastResult },
      })
    );
  }

  function clear() {
    currentExpression = "";
    lastResult = "";
    hasEvaluated = false;
    render();
  }

  function backspace() {
    if (hasEvaluated) return;
    currentExpression = currentExpression.slice(0, -1);
    render();
  }

  // ── Public API for share module ──────────────────────────
  window.Calculator = {
    restore(expression, result) {
      currentExpression = expression;
      lastResult = result;
      hasEvaluated = true;
      render();
    },
    getState() {
      return { expression: currentExpression, result: lastResult };
    },
  };

  // ── Button click delegation ──────────────────────────────
  document.querySelector(".buttons").addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;
    const action = btn.dataset.action;
    switch (action) {
      case "digit":
        appendDigit(btn.dataset.value);
        break;
      case "operator":
        appendOperator(btn.dataset.value);
        break;
      case "equals":
        evaluate();
        break;
      case "clear":
        clear();
        break;
      case "backspace":
        backspace();
        break;
      // "share" handled by share.js
    }
  });

  // ── Keyboard support ─────────────────────────────────────
  document.addEventListener("keydown", (e) => {
    const key = e.key;
    if (/^[0-9.]$/.test(key)) {
      appendDigit(key);
    } else if (key === "+") {
      appendOperator("+");
    } else if (key === "-") {
      appendOperator("−");
    } else if (key === "*") {
      appendOperator("×");
    } else if (key === "/") {
      e.preventDefault();
      appendOperator("÷");
    } else if (key === "Enter" || key === "=") {
      evaluate();
    } else if (key === "Escape") {
      clear();
    } else if (key === "Backspace") {
      backspace();
    }
  });

  // Initial render
  render();
})();
