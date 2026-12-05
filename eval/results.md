# ClauseGuard Evaluation Results (Measured)

- **Run Date:** 2026-12-05T16:48:24.829Z
- **Total Test Cases:** 30 PII/lookalike cases + 15 contract clauses
- **Overall Status:** PASSED

## 1. Client-Side PII Redaction Benchmark (`eval/pii_cases.json`)

| Metric | Measured Result |
| :--- | :--- |
| **PII Exact-Match Recall** | 20/20 (100.0%) |
| **Lookalike False Positives (Dates / RM / Periods)** | 0/10 |
| **Median Redaction Latency** | 0.067 ms |

## 2. AI Audit, Statutory Grounding & Multilingual Checks

- **Status:** Skipped (`--skip-ai` flag active)
- **Benchmark Clauses Validated:** 15 clauses parsed cleanly from `eval/clauses.json`
- **Verified Statutory Allowlist Size:** 5 Malaysian provisions loaded from `src/lib/legalSources.ts`
