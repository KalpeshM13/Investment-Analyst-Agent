# Investment Analyst AI

An institutional-grade, AI-powered financial research assistant that automates company analysis, valuation, macroeconomic research, portfolio evaluation, and investment reporting. 

The application provides a sleek, modern landing page interface to interact with the Investment Analyst AI agent, which is integrated directly via the **IBM Watsonx Orchestrate** chatbot.

---

## 🚀 Key Features

*   **Company Analysis:** Deep-dives into business models, competitive positioning, geographic exposure, and revenue drivers.
*   **Financial Statement Audit:** Detailed examination of Balance Sheets, Income Statements, and Cash Flow Statements.
*   **Valuation Modeling:** Guidance and structuring for DCF (Discounted Cash Flow), comparable company analysis, historical multiples, and margin of safety.
*   **Portfolio Review:** Comprehensive assessment of asset diversification, concentration risks, beta exposure, and style factors.
*   **Comprehensive Risk Assessment:** Evaluates business, financial, operational, regulatory, and macroeconomic risks.
*   **News & Sentiment Interpretation:** Separates speculative noise from actionable, evidence-based financial data.
*   **Quick-Start Prompts Library:** Filterable, one-click copyable research prompts with live ticker/company customization and `Copy & Launch` support.
*   **Smart Agent Launcher & Status Notice:** Wired `Launch Investment Analyst` button with live widget connection status, retry support, and a dismissible notice when tracking protection or ad blockers block the assistant script.

---

## 🏛️ Analytical Framework & Philosophy

The agent operates under a strict, structured research framework:
1.  **Business Overview** (Model, revenue, geo, Moat/Competitiveness)
2.  **Industry Analysis** (Growth drivers, landscape, regulatory context)
3.  **Financial Analysis** (Revenue growth, margins, cash flow, debt/leverage)
4.  **Valuation** (Multiples, DCF, Fair Value estimates)
5.  **Risk Management** (Systemic, idiosyncratic, currency, liquidity risks)
6.  **Investment Summary** (Bull, Bear, and Base cases, with defined confidence levels)

### Core Philosophy
*   **Evidence First:** Every claim or conclusion is backed by explicit financial calculations, assumptions, or verified source data.
*   **Balanced View:** Actively prevents confirmation bias by providing comprehensive bull and bear arguments.
*   **Transparency:** Clearly demarcates verified facts, reasonable assumptions, interpretations, and subjective opinions.
*   **Ethical Guardrails:** Strictly supports research and analytics. Never guarantees returns, makes promises, or provides personalized financial advice.

---

## 🛠️ Tech Stack & Design

*   **Structure:** Semantic HTML5 layout.
*   **Styling:** Modern Vanilla CSS3 featuring:
    *   **Glassmorphic Cards** and vibrant fluid background blobs.
    *   **Dark & Light Theme Toggle** with automated system preference detection (via `prefers-color-scheme` media query) and theme memory using `localStorage`.
    *   **Intersection Observer API** for smooth on-scroll fade-in transitions.
    *   **Fully Responsive Grid Layouts** optimized for both desktop and mobile viewing.
*   **Integration:** Dynamically loaded **IBM Watsonx Orchestrate Chat Widget** initialized asynchronously.

---

## 📂 Project Structure

```bash
Investment Analyst/
├── IBM_InvestmentAgent.pptx  # Project presentation deck detailing the agent, implementation, and framework.
├── index.html                # Main landing page structure with CSP and referrer meta policies.
├── styles.css                # External stylesheet extracted to avoid inline styles in markup.
├── theme-init.js             # Synchronous, safe localStorage theme initializer (avoids theme flash).
└── app.js                    # Strict-mode application logic and hardened Watsonx Orchestrate loader.
```

---

## 🔒 Security Hardening

Built-in client-side hardening:
*   **Content Security Policy (`<meta>`):** Eliminates `'unsafe-inline'` and `'unsafe-eval'` from `script-src`, blocks plugins (`object-src 'none'`), locks down `base-uri` and `form-action`, enables `upgrade-insecure-requests`, and allowlists only required Google Fonts and IBM watsonx Orchestrate domains.
*   **Zero Inline Scripts/Styles:** All styles and application logic live in external files (`styles.css`, `theme-init.js`, `app.js`) wrapped in strict-mode IIFEs so internal state (`agentState`, `loadTimer`, helpers) is not exposed on `window`.
*   **Origin-Validated Widget Loader:** `app.js` validates that the dynamically loaded `wxoLoader.js` URL uses `https:` and matches `https://au-syd.watson-orchestrate.cloud.ibm.com`, sets `referrerPolicy = 'no-referrer'`, and throttles retry clicks with an in-flight guard and cooldown.
*   **Safe Storage, Clipboard & DOM Handling:** Wraps `localStorage` access in `try/catch` with an explicit `'light' | 'dark'` allowlist, replaces `innerHTML` with `replaceChildren()` + `textContent`, sanitizes and caps the ticker input (`maxlength="50"`), and reports clipboard failures accurately.
*   **Referrer Policy:** Sets `strict-origin-when-cross-origin` globally and `no-referrer` on third-party font and widget script requests.

### Recommended Server / CDN Headers
Static hosting providers such as GitHub Pages do not let sites set custom HTTP response headers. If you deploy behind a reverse proxy, CDN, Netlify, Cloudflare Pages, or Vercel, also add:

```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
```

And include `frame-ancestors 'none';` inside your HTTP `Content-Security-Policy` header (browsers ignore `frame-ancestors` in `<meta>` tags).

### IBM watsonx Orchestrate Notes
*   The `orchestrationID`, `crn`, and `agentId` in `app.js` are public client-side embed identifiers—never place API keys or secrets in frontend code.
*   If the agent is connected to private tools or sensitive user data, enable **RS256 JWT authentication** in watsonx Orchestrate (`Settings → Security`) using a backend server to sign short-lived tokens, and restrict allowed embed origins in IBM Cloud.

---

## 🖥️ How to Run Locally

Since the project is a standalone web application, you can run it in a few simple ways:

### Direct File Access
Simply double-click the `index.html` file to open it directly in any modern web browser.

---

## ⚠️ Troubleshooting & Browser Settings

### Agent Pop-up Not Visible?
If you deploy this landing page using **GitHub Pages** (or run it locally) and the IBM Watsonx Orchestrate agent pop-up is not visible, check the following:

*   **Enhanced Tracking Protection (ETP) / Ad Blockers:**
    Browsers (such as Firefox, Brave, and Safari) or content-blocking extensions (like uBlock Origin) often block the third-party IBM Cloud script (`au-syd.watson-orchestrate.cloud.ibm.com`) because it is loaded from a different domain.
    *   **Solution:** Click the **Shield icon** in the browser's address bar and toggle **Enhanced Tracking Protection** to **OFF** for this website (or pause your ad blocker).
    
---