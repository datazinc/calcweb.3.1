# CalcWeb

A clean, mobile-friendly calculator web app with share support.

## Usage

Open `index.html` in any modern browser. No build step or server required.

### Calculator

- Click buttons or use the keyboard to enter expressions.
- Supported operators: **+**, **−**, **×**, **÷**.
- Press **=** (or Enter) to evaluate. Press **C** to clear, **⌫** (or Backspace) to delete the last character.

### Share

After computing a result, click the **Share** button to copy a link to your clipboard. Opening that link restores the expression and result so anyone can see your calculation.

The link encodes the expression and result as URL query parameters (e.g., `?expr=2%2B3&result=5`), so no server or account is needed.

## Technology

| Layer | Choice |
|-------|--------|
| Markup | HTML5 |
| Styling | CSS3 (responsive grid, media queries) |
| Logic | Vanilla JavaScript (ES2020+) |
| Share | URL query-string encoding + Clipboard API |

## License

MIT

---

© 2026 Datazinc. All rights reserved.
