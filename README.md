# YTJobs Intelligence System — Applied NLP & Information Retrieval

A high-performance, browser-native intelligence system designed to scrape, extract, analyze, and manage YouTube job listings. Built with a focus on Applied Natural Language Processing (NLP) and Information Retrieval (IR), it converts unstructured channel listing data into structured recruitment pipelines and generates highly tailored client proposals.

---

## 🚀 Architectural Overview

The YTJobs Intelligence System is built as an ultra-lightweight, zero-dependency, browser-native application. It requires no database servers, compilers, or heavy build setups, running completely inside the browser using modern web standards.

```
┌────────────────────────────────────────────────────────────────────────┐
│                                BROWSER                                 │
│                                                                        │
│   ┌──────────────────┐    ┌─────────────────┐    ┌─────────────────┐   │
│   │    Index.html    │◄───┤  CSS App Shell  │◄───┤ Hash-based Router│   │
│   └────────┬─────────┘    └─────────────────┘    └─────────────────┘   │
│            │                                                           │
│            ▼                                                           │
│   ┌──────────────────┐    ┌─────────────────┐    ┌─────────────────┐   │
│   │ JS Pages Engine  │◄───┤ NLP Extractor   │◄───┤ Proposal Engine │   │
│   └────────┬─────────┘    └────────┬────────┘    └─────────────────┘   │
│            │                       │                                   │
│            ▼                       ▼                                   │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                 Reactive Local Database (LocalStorage)         │   │
│   └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

- **Core Engine**: HTML5, Vanilla JavaScript (ES Modules).
- **Styling System**: CSS Custom Properties (Design Tokens), Glassmorphism aesthetic, custom grid layout, and subtle CSS transition keyframes.
- **Routing**: Zero-dependency Hash-based router (`js/router.js`) rendering components dynamically to `#main-content`.
- **Persistence**: Locally sandboxed JSON database (`js/db.js`) mounted over HTML5 `localStorage` with full backup, restore, and analytics calculation capabilities.

---

## 🧠 Applied NLP & Information Retrieval

The core value proposition of the system lies in **Information Extraction (IE)** from unstructured text. When a user pastes a raw copy-paste job description from YTJobs.co or other platforms, the `extractor.js` engine applies deterministic NLP heuristics and rule-based tokenizers to parse key attributes:

1. **Named Entity Recognition (NER)**: Identifies channel names, contact details, email addresses, and names of individuals.
2. **Keyphrase Extraction**: Scans listing text for required technical skills (e.g., *Premiere Pro*, *CapCut*, *Motion Graphics*, *Sound Design*, *Retention Hooks*).
3. **Financial Parsing**: Extracts budgets, hourly rates, and flat rates using numeric regex mapping, normalizing currency values.
4. **Information Routing**: Automatically identifies the application channel (e.g., Google Form links, email, platform apply instructions).
5. **Semantic Opportunity Scoring**: Evaluates the listing quality, budget, alignment with team strengths, and completeness, assigning a dynamic `0–100` score to prioritize high-value leads.

---

## 🛠️ Feature Modules

1. **Dashboard (`pages/dashboard.js`)**: Real-time analytics charts tracking application win rates, response rates, interview conversions, and total volume.
2. **Listings Inbox (`pages/inbox.js`)**: Management table for all active leads, filtering capabilities, and detailed modal views.
3. **Data Extractor (`pages/extractor.js`)**: Interactive sandbox for pasting raw listings and reviewing the NLP parser's structured output before inserting it into the database.
4. **Proposal Generator (`pages/proposals.js` & `js/proposals.js`)**: Dynamic template compiler that blends job metadata (channel name, content type, software requirements) with pre-designed portfolio text.
5. **Approval Queue (`pages/approval.js`)**: Human-in-the-loop review board where drafts are polished and verified before final delivery.
6. **Applications Pipeline (`pages/pipeline.js`)**: A complete Kanban workflow mapping listings from `New` ➔ `Extracted` ➔ `Proposal Ready` ➔ `Approved` ➔ `Applied` ➔ `Interview` ➔ `Won`.
7. **CRM Modules (`pages/clients.js` & `pages/editors.js`)**: Lightweight databases of existing clients and active editors for resource matching.

---

## 💻 Quick Start & Local Execution

Because the project utilizes native **JavaScript ES Modules (`import`/`export`)**, modern browsers restrict execution directly from the local file system (`file://` protocol) due to Cross-Origin Resource Sharing (CORS) security policies.

To run the system locally, serve the directory using any simple HTTP server:

### Option 1: Python Server (Built-in)
Run this command in your terminal inside the project directory:
```bash
python3 -m http.server 8000
```
Then open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 2: Node.js (npx)
If you have Node/npm installed:
```bash
npx serve .
```

### Option 3: VS Code Live Server
Right-click `index.html` and click **"Open with Live Server"**.

---

## ✉️ Contact & Support

Created by **Devansh Sahu**. For any inquiries, suggestions, or contributions, feel free to contact me:
* Email: [sahudevansh21@gmail.com](mailto:sahudevansh21@gmail.com)
* GitHub: [@sahudevansh21](https://github.com/sahudevansh21)

