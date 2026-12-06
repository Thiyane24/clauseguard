# ClauseGuard 🛡️

**Privacy-First, Multilingual Contract Protection & Voice Legal Assistant for Malaysia**

> Built for the **ATOX × TAMAPUSC Malaysia AI Hackathon 2026** (Asia Pacific University, Kuala Lumpur) — *Inclusive Services & Language Accessibility Track*

* **Live Prototype:** [https://clauseguard-l5dq.onrender.com](https://clauseguard-l5dq.onrender.com)
* **Live Demo Video:** [https://youtu.be/wtsb92pcicE](https://youtu.be/wtsb92pcicE)

---

## The Story Behind ClauseGuard

Moving to a new country, starting a new job, or signing your first lease shouldn't require a law degree or force you to surrender your personal privacy.

Every day in Malaysia, **international students, international workers, people who cannot read, and visually impaired individuals** are handed dense, multi-page tenancy agreements, employment contracts, and service terms they must sign before securing housing, work, or essential services.

Too often, they face an impossible choice:

1. **Sign blind** — risking unfair deposit forfeitures, unlawful lockouts, or exploitative clauses buried in dense English legalese they cannot read or verify under Malaysian law.
2. **Ask for help or paste into public AI tools** — exposing their most sensitive personal records (`MyKad`/passport numbers, `+60` phone numbers, bank accounts, and home addresses) onto external cloud servers where data can be logged, stored, or leaked.

**ClauseGuard closes that gap.** It acts as a private, multilingual legal companion that reads contracts aloud, explains risky clauses in plain language, and grounds every warning in verified Malaysian statutes—while keeping 100% of personal data locked strictly inside the user's browser session.

---

## The Problem

* **Legal & Language Barriers:** Critical agreements in Malaysia rely on dense legal terminology. Non-native speakers and people with low literacy struggle to recognize unenforceable or exploitative clauses under Malaysian law.
* **Exclusion of Visually Impaired & Non-Reading Signers:** Standard PDFs and scanned contracts offer no accessible, plain-language audio walkthroughs in local languages.
* **Cloud Privacy Exposure:** Everyday signers fear—rightly—that uploading identity documents, tenancy agreements, or offer letters to third-party servers risks permanent personal data leaks.
* **AI Legal Hallucinations:** Generic LLMs frequently invent non-existent statutory sections or misapply foreign laws to Malaysian contracts.

---

## The Solution

ClauseGuard combines **zero-server PII redaction**, **verified Malaysian statutory grounding**, and **4-language neural voice read-aloud** into a single browser-first workflow:

### 1. 100% Client-Side Privacy Shield (Zero Server PII Storage)
* **Multi-Format Local Ingestion:** Supports **Text**, **PDF**, **DOCX**, and **Contract Image (OCR)** parsing directly inside the browser.
* **Deterministic Scrubbing (`src/lib/piiRedactor.ts`):** Automatically detects and masks Malaysian MyKad/NRIC numbers (both hyphenated `YYMMDD-PB-####` and unhyphenated `YYMMDDPB####` with date validation), passport numbers, `+60` phone numbers, email addresses, bank account numbers, Malaysian street addresses, and registration IDs into placeholders (`[REDACTED_MYKAD_IC]`, `[REDACTED_PHONE]`, `[REDACTED_BANK_ACCT]`, `[REDACTED_ADDRESS]`) **before** any cloud request is made.
* **Session-Only Custom Name Masking:** Users can specify custom names or employer/landlord entities (`Words to mask`, e.g., `John Tan, ABC Sdn Bhd`) stored exclusively in ephemeral browser session memory—never in `localStorage` or backend databases—replacing whole-word matches with `[NAME_1]`, `[NAME_2]`.
* **Raw vs. Redacted Inspector:** Users can toggle between `Raw Input` and `Redacted Preview` at any time to verify exact scrubbing before cloud escalation.

### 2. Hybrid Edge-First AI & Verified Malaysian Statutory Grounding
* **On-Device Routine Audits (`LOCAL_NANO`):** Leverages Chrome's Built-in AI (`window.LanguageModel` / Gemini Nano) to audit standard clauses locally on the user's device with zero cloud latency and complete privacy.
* **Privacy-Preserving Cloud Fallback (`CLOUD_FALLBACK`):** Complex high-risk clauses and balanced counter-clause redlines are routed using **anonymized text only** through a resilient multi-provider pipeline (OmniRoute local gateway / Groq `openai/gpt-oss-120b` / Gemini fallback), preserving every `[REDACTED_*]` and `[NAME_*]` token verbatim.
* **Strict Malaysian Statutory Allowlist (`src/lib/legalSources.ts`):** Prevents legal hallucinations by linking flagged clauses exclusively to verified Malaysian legislation:
  * **Contracts Act 1950 (Act 136):**
    * **Section 75** — Compensation for breach of contract where penalty is stipulated (protects against excessive deposit forfeiture)
    * **Section 29** — Agreements in restraint of legal proceedings void (protects access to courts)
    * **Section 24** — What considerations and objects are lawful, and what not (flags unlawful entry & unilateral repair shifting)
  * **Specific Relief Act 1950 (Act 137):**
    * **Section 7(2)** — Recovery of specific immovable property (requires a court order for eviction; prohibits landlord self-help lockouts)
  * **Distress Act 1951 (Act 255):**
    * **Section 5** — Application for writ of distress (requires a court warrant before seizing tenant property for rent arrears)

### 3. Full 4-Language Accessibility & Neural Voice Read-Aloud (`en`, `ms`, `zh`, `ta`)
* **Complete Interface Localization:** Every label, risk badge, PII counter, plain-language explanation, and counter-clause draft dynamically switches between **English**, **Bahasa Melayu**, **Mandarin (中文)**, and **Tamil (தமிழ்)**.
* **Accessible Audio Read-Aloud:** Neural TTS via `/api/v1/tts` (`edge-tts` with `en-US-AriaNeural`, `ms-MY-YasminNeural`, `zh-CN-XiaoxiaoNeural`, and `ta-IN-PallaviNeural`) with in-memory LRU caching and an instant, silent browser `window.speechSynthesis` fallback so visually impaired and non-reading users can listen to every clause hands-free.
* **Guided Auto-Play Demo & Exportable Reports:** Includes an offline-ready **Demo Mode**, sequential single-language **Auto-Play Tour**, session-only saved redacted reports, and one-click report export.

---

## Target Audience — Who ClauseGuard Helps

* **International Students:** Checking Malaysian off-campus student tenancy agreements before paying deposits or signing binding leases.
* **International & Migrant Workers:** Understanding employment offer letters, notice periods, and housing terms without relying solely on an employer's verbal summary.
* **Visually Impaired Individuals:** Navigating contract risks independently through structured audio read-aloud rather than inaccessible visual PDFs.
* **People Who Cannot Read / Low-Literacy Signers:** Hearing clear, jargon-free explanations in **Bahasa Melayu, Mandarin, Tamil, or English** before committing to an agreement.
* **Privacy-Conscious Everyday Signers:** Anyone who wants AI contract assistance without exposing their MyKad, passport, or bank account details to external servers.

---

## Tech Stack

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Chrome Built-in AI (`window.LanguageModel`)
* **Client-Side Document & OCR Parsing (On-Demand):** `pdfjs-dist`, `mammoth`, `tesseract.js`
* **Backend:** Python FastAPI (`uvicorn`), OpenAI-compatible routing (`OmniRoute` / `Groq` / `Gemini`), `edge-tts`
* **Evaluation & Pitch Assets:** Automated PII & statutory benchmark harness (`eval/`), motion graphics walkthrough (`demo-video/`)

---

## Quick Start (Local Setup)

### Prerequisites
* **Node.js** 20+
* **Python** 3.11+
* *(Optional)* Chrome 131+ with Built-in AI (`Prompt API for Gemini Nano`) enabled for local on-device inference

### 1. Clone & Install Frontend Dependencies
```bash
git clone <your-repo-url>
cd clauseguard
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```env
# Local OmniRoute Gateway (optional)
OMNIROUTE_BASE_URL=http://localhost:20128/v1
OMNIROUTE_API_KEY=omniroute-local
OMNIROUTE_MODEL=auto

# Cloud Inference (Groq)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b

# Optional Gemini Cloud Fallback
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_CLOUD_MODEL=gemini-3.5-flash

CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. Start the Backend (FastAPI — TTS & Cloud Fallback)
```bash
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

### 4. Start the Frontend
In a second terminal:
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser. *(Tip: Toggle **Demo Mode** or **Auto-Play Demo** in the top header at any time for an instant offline walkthrough with pre-audited Malaysian tenancy clauses.)*

---

## Running Verification & Benchmarks

ClauseGuard includes an automated evaluation suite (`eval/`) testing Malaysian PII detection recall, lookalike false-positive resistance, and statutory allowlist accuracy:

```bash
# Run deterministic PII redaction & statutory allowlist benchmark (no API keys required)
npm run eval -- --skip-ai

# Build production bundle and verify TypeScript types
npm run build
```

---

## Project Structure

```text
clauseguard/
├── src/
│   ├── App.tsx                 # Main multilingual workbench, Demo Mode, Auto-Play & audio player
│   └── lib/
│       ├── piiRedactor.ts      # Client-side Malaysian PII scrubber & session custom name masker
│       └── legalSources.ts     # Verified Malaysian statutory allowlist & official source links
├── backend/
│   └── app/
│       ├── main.py             # FastAPI routes (/api/v1/audit-clause, /api/v1/draft-counter, /api/v1/tts)
│       ├── config.py           # Pydantic settings for OmniRoute, Groq, and Gemini
│       └── services/           # LLM routing, statutory validation & edge-tts streaming
├── eval/
│   ├── pii_cases.json          # Malaysian MyKad, phone, bank, address & lookalike test cases
│   └── clauses.json            # Malaysian tenancy & employment statutory test clauses
└── docs/
    ├── disclosure.md           # Prior work & hackathon development disclosure
    └── testing.md              # Benchmark metrics & APU user testing observations
```

---

## Hackathon Disclosure: What Was Built vs. Prior Work

In accordance with the **ATOX × TAMAPUSC Malaysia AI Hackathon 2026** responsible collaboration and transparency guidelines, below is a clear breakdown of what existed prior to the event versus what was built during the hackathon (5–6 December 2026):

### Built Specifically for This Hackathon (5–6 December 2026)
* **ClauseGuard Application & Privacy-First Contract Engine:** Designed and built the end-to-end ClauseGuard web application, including the client-side Malaysian PII redaction engine (`MyKad`, `+60` phones, Malaysian bank accounts, passport numbers, addresses, and custom session-only entity masking).
* **Malaysian Statutory Grounding & Counter-Clause Redlining:** Implemented the Malaysian statutory allowlist validator (*Contracts Act 1950* ss. 24, 29, 75; *Specific Relief Act 1950* s. 7(2); *Distress Act 1951* s. 5), hybrid Chrome Built-in AI (`Gemini Nano`) + cloud fallback routing, and balanced counter-clause generation.
* **Full 4-Language UI Localization (`EN`, `BM`, `中文`, `தமிழ்`):** Built complete frontend i18n dictionaries, localized demo tenancy datasets, and single-language sequential **Auto-Play Guided Demo Mode**.
* **Multi-Format Client-Side Ingestion & Export:** Integrated on-demand local PDF/DOCX/Image OCR extraction, session-only saved redacted reports, and report export.
* **Pitch Materials & Demo Video:** Created the submission pitch deck, `README.md`, and 100-second narrated product walkthrough video (`https://youtu.be/wtsb92pcicE`).

### Pre-Existing Work, Open-Source Libraries & External Tools Used
* **Pre-Existing Prototype Baseline & Voice Reference:** Initial ClauseGuard repository scaffolding (`494a120`, Nov 27, 2026; pre-event baseline `63eac86`) existed prior to the event, and we referenced our own prior prototype (`MY-FloodGuard`) for the 4-language `edge-tts` neural voice mapping pattern (`en`, `ms`, `zh`, `ta`), adapted and extended here with LRU caching and silent browser `speechSynthesis` fallback for contract clause read-aloud.
* **Open-Source Frameworks & Libraries:** React, Vite, Tailwind CSS, FastAPI, `edge-tts`, `pdfjs-dist`, `mammoth`, `tesseract.js`, and Lucide icons.
* **AI Models & Developer Tools:** Chrome Built-in AI (`Gemini Nano`), cloud LLM inference via OmniRoute/Groq for anonymized counter-clause drafting, and AI coding assistants (Kiro / Claude Code) used during development and debugging.
* **Statutory References:** Publicly available Malaysian legislation sourced from official Malaysian legal portals (*Contracts Act 1950*, *Specific Relief Act 1950*, *Distress Act 1951*).

---

## Disclaimer

*ClauseGuard provides educational statutory information and draft counter-clauses grounded in Malaysian legislation to help users understand everyday agreements. It does not constitute formal legal representation or replace advice from a licensed Advocate and Solicitor in Malaysia.*