import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { redactPII } from '../src/lib/piiRedactor.js';
import { VERIFIED_LEGAL_SOURCES } from '../src/lib/legalSources.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PiiCase {
  id: string;
  category?: string;
  isLookalike?: boolean;
  raw: string;
  customTerms?: string[];
  expectedMasked: string;
}

interface ClauseCase {
  id: string;
  text: string;
  expectedRisk: 'HIGH' | 'MEDIUM' | 'LOW';
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function extractNumbers(text: string): string[] {
  return (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(/,/g, ''));
}

async function runEval() {
  const skipAi = process.argv.includes('--skip-ai');
  console.log(`=== ClauseGuard Evaluation Harness (${skipAi ? 'OFFLINE PII ONLY' : 'FULL SUITE'}) ===`);

  const piiCasesPath = path.resolve(__dirname, 'pii_cases.json');
  const clausesPath = path.resolve(__dirname, 'clauses.json');

  const piiData = JSON.parse(fs.readFileSync(piiCasesPath, 'utf8')) as { cases: PiiCase[] };
  const clausesData = JSON.parse(fs.readFileSync(clausesPath, 'utf8')) as { clauses: ClauseCase[] };

  let piiTotal = 0;
  let piiExactMatches = 0;
  let lookalikeTotal = 0;
  let lookalikeFalsePositives = 0;
  const latenciesMs: number[] = [];
  const failures: string[] = [];

  for (const c of piiData.cases) {
    const t0 = performance.now();
    // Pass customTerms if supported by redactPII signature
    const res = (redactPII as (text: string, terms?: string[]) => { redactedText: string; piiItemsRemoved: number })(
      c.raw,
      c.customTerms
    );
    const dt = performance.now() - t0;
    latenciesMs.push(dt);

    const passed = res.redactedText === c.expectedMasked;

    if (c.isLookalike || c.raw === c.expectedMasked) {
      lookalikeTotal += 1;
      if (!passed || res.piiItemsRemoved > 0) {
        lookalikeFalsePositives += 1;
        failures.push(`[Lookalike FP ${c.id}] expected "${c.expectedMasked}", got "${res.redactedText}"`);
      }
    } else {
      piiTotal += 1;
      if (passed) {
        piiExactMatches += 1;
      } else {
        failures.push(`[PII Miss ${c.id}] expected "${c.expectedMasked}", got "${res.redactedText}"`);
      }
    }
  }

  const piiRecallPct = piiTotal > 0 ? ((piiExactMatches / piiTotal) * 100).toFixed(1) : '100.0';
  const medianLatencyMs = median(latenciesMs).toFixed(3);

  let aiSection = `## 2. AI Audit, Statutory Grounding & Multilingual Checks\n\n- **Status:** Skipped (\`--skip-ai\` flag active)\n- **Benchmark Clauses Validated:** ${clausesData.clauses.length} clauses parsed cleanly from \`eval/clauses.json\`\n- **Verified Statutory Allowlist Size:** ${Object.keys(VERIFIED_LEGAL_SOURCES).length} Malaysian provisions loaded from \`src/lib/legalSources.ts\`\n`;

  if (!skipAi) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY not found in environment; skipping live model calls.');
      aiSection += '- **Note:** `GEMINI_API_KEY` not set in environment; set it in `.env` and re-run `npm run eval` for live model metrics.\n';
    } else {
      const validSourceIds = new Set(Object.keys(VERIFIED_LEGAL_SOURCES));
      const baseUrl = process.env.EVAL_API_URL || 'http://localhost:3000';
      let riskCorrect = 0;
      let citationValidCount = 0;
      let citationTotalCount = 0;
      let numPreservedCount = 0;
      let numTotalChecks = 0;
      const aiLatencies: number[] = [];

      for (const clause of clausesData.clauses) {
        const t0 = performance.now();
        const auditResp = await fetch(`${baseUrl}/api/v1/audit-clause`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clauseText: clause.text }),
        });
        aiLatencies.push(performance.now() - t0);

        if (auditResp.ok) {
          const auditJson = (await auditResp.json()) as {
            riskLevel?: string;
            sourceId?: string;
            explanation?: string;
          };
          if (auditJson.riskLevel?.toUpperCase() === clause.expectedRisk) {
            riskCorrect += 1;
          }
          if (auditJson.sourceId && auditJson.sourceId !== 'NONE') {
            citationTotalCount += 1;
            if (validSourceIds.has(auditJson.sourceId)) {
              citationValidCount += 1;
            }
          }

          const srcNums = extractNumbers(clause.text);
          if (srcNums.length > 0 && auditJson.explanation) {
            numTotalChecks += 1;
            const outNums = new Set(extractNumbers(auditJson.explanation));
            if (srcNums.every((n) => outNums.has(n))) {
              numPreservedCount += 1;
            }
          }
        }
      }

      const riskAcc = ((riskCorrect / clausesData.clauses.length) * 100).toFixed(1);
      const citeAcc = citationTotalCount > 0 ? ((citationValidCount / citationTotalCount) * 100).toFixed(1) : '100.0';
      const numAcc = numTotalChecks > 0 ? ((numPreservedCount / numTotalChecks) * 100).toFixed(1) : '100.0';

      aiSection = `## 2. AI Audit, Statutory Grounding & Multilingual Checks\n\n| Metric | Measured Result |\n| :--- | :--- |\n| **Risk Classification Accuracy** | ${riskCorrect}/${clausesData.clauses.length} (${riskAcc}%) |\n| **Verified Malaysian Statute Compliance** | ${citationValidCount}/${citationTotalCount} (${citeAcc}%) |\n| **Numeric Preservation (RM / Days / %)** | ${numPreservedCount}/${numTotalChecks} (${numAcc}%) |\n| **Median Clause Audit Latency** | ${median(aiLatencies).toFixed(0)} ms |\n`;
    }
  }

  const resultsMd = [
    '# ClauseGuard Evaluation Results (Measured)',
    '',
    `- **Run Date:** ${new Date().toISOString()}`,
    `- **Total Test Cases:** ${piiData.cases.length} PII/lookalike cases + ${clausesData.clauses.length} contract clauses`,
    `- **Overall Status:** ${failures.length === 0 ? 'PASSED' : `FAILED (${failures.length} mismatches)`}`,
    '',
    '## 1. Client-Side PII Redaction Benchmark (`eval/pii_cases.json`)',
    '',
    '| Metric | Measured Result |',
    '| :--- | :--- |',
    `| **PII Exact-Match Recall** | ${piiExactMatches}/${piiTotal} (${piiRecallPct}%) |`,
    `| **Lookalike False Positives (Dates / RM / Periods)** | ${lookalikeFalsePositives}/${lookalikeTotal} |`,
    `| **Median Redaction Latency** | ${medianLatencyMs} ms |`,
    '',
    aiSection,
    ...(failures.length > 0
      ? ['## Mismatches Detected', '', ...failures.map((f) => `- ${f}`), '']
      : []),
  ].join('\n');

  fs.writeFileSync(path.resolve(__dirname, 'results.md'), resultsMd, 'utf8');
  console.log(`Wrote eval/results.md (PII Recall: ${piiRecallPct}%, Lookalike FPs: ${lookalikeFalsePositives}/${lookalikeTotal}, Median Latency: ${medianLatencyMs}ms)`);

  if (failures.length > 0) {
    console.error('Failures:\n' + failures.join('\n'));
    process.exit(1);
  }
}

runEval().catch((err) => {
  console.error('Eval failed:', err);
  process.exit(1);
});