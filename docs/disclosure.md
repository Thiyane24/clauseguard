# Disclosure

## Prior work
- ClauseGuard was first built for #BuildHybridAI 2026 (repo: https://github.com/clauseguard/clauseguard, initial commit `494a120`, Nov 27, 2026).
- Pre-ATOX baseline commit: `63eac86`.
- Prior features: PII redaction, hybrid Nano/Cloud routing, clause audit, counter-clauses, photo scan, exports, evaluation harness.

## Built / completed during the ATOX x TAMAPUSC Malaysia AI Hackathon 2026
- T1: Multilingual explanations (en, ms, zh, ta) selectable in the top bar; the language is passed to both local Gemini Nano prompts and backend audit / counter-clause API calls, while `[REDACTED...]` and `[NAME_...]` tokens are preserved verbatim.
- T2: Listen / Stop read-aloud button on every audited clause card via `window.speechSynthesis`, with `ms-MY`, `zh-CN`, `ta-IN`, `en-MY`/`en-US` voice selection and a graceful fallback message when a voice pack is missing.
- T3: Verified Malaysian statutory grounding (`src/lib/legalSources.ts`): clickable LawPlayer source badges on audited clauses. Enforced allowlist: Contracts Act 1950 ss.75, 29, 24; Specific Relief Act 1950 s.7(2); Distress Act 1951 s.5. All Section 28 references removed.
- T4: Session-only custom "Words to mask" input (never persisted, React state only) fed into `redactPII(text, customTerms)` before any cloud request; whole-word, case-insensitive matching to `[NAME_1]`, `[NAME_2]`...
- T5: Cloud LLM routing chain: OmniRoute local gateway (`http://localhost:20128/v1`, model `auto`) → Groq Cloud (`openai/gpt-oss-120b`, temperature 0.2, OpenAI-compatible `/chat/completions`) → direct Gemini fallback, in both the FastAPI backend and `server.ts`.
- T6: Demo Mode toggle (offline pitch safety net): a pre-audited 6-clause Malaysian tenancy contract with verified statutory links loads with zero network calls.
- T7: MyKad redaction hardening: hyphenated and unhyphenated 12-digit numbers validated against real birth months (01-12) and days (01-31), so bank account numbers remain `[REDACTED_BANK_ACCT]`; address regex captures slashes and trailing city/state names (e.g. `No. 45, Jalan SS 15/4, 47500 Subang Jaya, Selangor`).
- T8: Evaluation harness (`eval/`) with measured results (`eval/results.md`): 20/20 (100%) PII recall, 0/10 lookalike false positives with `--skip-ai`.

## AI tools used for development
- Claude Code (Anthropic official coding agent).

## Models and APIs in the product
- Gemini Nano (Chrome Built-in AI `window.LanguageModel`, local `LOCAL_NANO` path fully preserved), Firebase AI Logic, OmniRoute local gateway, Groq Cloud (GPT-OSS-120B), Gemini Flash (cloud fallback), browser speech synthesis.

## Data
- Sample contracts are synthetic or anonymised. No real personal data in demos or the eval set.
- Legal sources: see src/lib/legalSources.ts (verified LawPlayer URLs).

## Libraries and licences
- React 19, Vite, Tailwind CSS v4, Express, FastAPI, Firebase, Lucide Icons, pdfjs-dist (MIT License).

## Known limitations
- Names require manual masking via Words to mask; AI output can be wrong; translations are machine generated; Gemini Nano needs supported desktop Chrome; Tamil/Chinese voices require OS voice packs; not legal advice.
