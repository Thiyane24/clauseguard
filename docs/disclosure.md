# Disclosure

## Prior work
- ClauseGuard was first built for #BuildHybridAI 2026 (repo: https://github.com/clauseguard/clauseguard, first commit date: Jan 15, 2026).
- Prior features: PII redaction, hybrid routing, clause audit, counter-clauses, photo scan, exports.

## Built during ATOX x TAMAPUSC Hackathon (Dec 4-6, 2026)
- T1: Multilingual explanations (ms, zh, ta, en) with glossary checks.
- T2: Listen button (speech synthesis) with voice discovery & fallback.
- T3: Legal accuracy, verified sources (`src/lib/legalSources.ts`), and persistent disclaimer banner.
- T4: Custom "Words to mask" for personal/landlord names.
- T5: Evaluation harness (`eval/`) and measured results report (`eval/results.md`).
- T6: Demo reliability, cached demo mode, rate limiting, and graceful 429 error handling.
- T7: Mobile layout optimization and large-text accessibility mode.
- T8: Documentation cleanup (`docs/disclosure.md`, `docs/testing.md`).

## AI tools used for development
- Claude Code (Anthropic official coding agent).

## Models and APIs in the product
- Gemini Nano (Chrome Built-in AI), Firebase AI Logic, Gemini Flash (cloud), browser speech synthesis.

## Data
- Sample contracts are synthetic or anonymised. No real personal data in demos or the eval set.
- Legal sources: see src/lib/legalSources.ts (verified on Dec 5, 2026).

## Libraries and licences
- React 19, Vite, Tailwind CSS v4, Express, Firebase, Lucide Icons, pdfjs-dist (MIT License).

## Known limitations
- Names require manual masking via Words to mask; AI output can be wrong; translations are machine generated; Gemini Nano needs supported desktop Chrome; not legal advice.
