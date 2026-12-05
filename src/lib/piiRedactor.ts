import type { RedactionResult, RedactionSummary } from './types';

const MYKAD_HYPHEN_PATTERN = /\b\d{6}-\d{2}-\d{4}\b/g;
const MYKAD_UNHYPHEN_PATTERN = /\b\d{12}\b/g;

/**
 * A 12-digit number is a MyKad only when parsed as YYMMDD-PB-#### with a real
 * birth month (01-12) and day (01-31). Bank account numbers and other
 * 12-digit sequences fail this check and are left for other patterns.
 */
function isValidMyKad(digits: string): boolean {
  if (!/^\d{12}$/.test(digits)) return false;
  const month = Number(digits.slice(2, 4));
  const day = Number(digits.slice(4, 6));
  return month >= 1 && month <= 12 && day >= 1 && day <= 31;
}
const PASSPORT_PATTERN = /\b(?:Passport(?:\s*(?:No\.?|Number|#))?\s*:?\s*)([A-Z]{1,2}\d{7,8})\b/gi;
const GENERIC_MY_PASSPORT_PATTERN = /\b[AHK]\d{7,8}\b/g;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_PATTERN = /(?:\+?6?01[0-9][-\s]?\d{3,4}[-\s]?\d{4}|\+\d{1,3}[-\s]?\d{1,4}[-\s]?\d{3,4}[-\s]?\d{3,4}|(?:\b0[3-9])[-\s]?\d{7,8}\b)/g;
const BANK_CONTEXT_PATTERN = /\b((?:(?:Maybank|CIMB|Public Bank|RHB|Hong Leong|AmBank|UOB|OCBC|HSBC|Bank)\s+)?(?:Account|Acct|A\/C|Maybank|CIMB|Public Bank|RHB|Hong Leong|AmBank|UOB|OCBC|HSBC|Bank)\s*(?:No\.?|Number|#)?\s*:?\s*)(\d[\d\s-]{8,18}\d)\b/gi;
const CARD_PATTERN = /\b(?:\d{4}[-\s]?){3}\d{4}\b/g;
const SSM_REG_PATTERN = /\b(?:\d{6}-[A-Z]|20\d{10})\b/g;
const ADDRESS_PATTERN = /\b(?:Unit|No\.?|Lot|Suite|Apt|Apartment|Block|Blk)\s+[A-Za-z0-9\-\/]+(?:\s*,\s*[A-Za-z0-9\s\-\/]+)*(?:,\s*(?:Kuala Lumpur|Selangor|Penang|Johor Bahru|Putrajaya|Cyberjaya|Petaling Jaya|Subang Jaya|Shah Alam|Singapore|Malaysia|\d{5}))?\b/gi;

export function redactPII(input: string, customTerms?: string[] | { customTerms?: string[] }): RedactionResult {
  const termsList = Array.isArray(customTerms)
    ? customTerms
    : customTerms && 'customTerms' in customTerms && Array.isArray(customTerms.customTerms)
    ? customTerms.customTerms
    : [];

  const breakdown: RedactionSummary = {
    mykad: 0,
    passport: 0,
    phone: 0,
    email: 0,
    bankAccount: 0,
    card: 0,
    regId: 0,
    address: 0,
    names: 0,
  };

  let text = input;

  if (termsList.length > 0) {
    const sortedTerms = [...termsList]
      .map((t) => t.trim())
      .filter((t) => t.length > 1)
      .sort((a, b) => b.length - a.length);

    sortedTerms.forEach((term, idx) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const termRegex = new RegExp(`\\b${escaped}\\b`, 'gi');
      text = text.replace(termRegex, () => {
        breakdown.names += 1;
        return `[NAME_${idx + 1}]`;
      });
    });
  }

  text = text.replace(MYKAD_HYPHEN_PATTERN, (match) => {
    if (!isValidMyKad(match.replace(/-/g, ''))) {
      return match;
    }
    breakdown.mykad += 1;
    return '[REDACTED_MYKAD_IC]';
  });

  text = text.replace(MYKAD_UNHYPHEN_PATTERN, (match) => {
    if (!isValidMyKad(match)) {
      return match;
    }
    breakdown.mykad += 1;
    return '[REDACTED_MYKAD_IC]';
  });

  text = text.replace(EMAIL_PATTERN, () => {
    breakdown.email += 1;
    return '[REDACTED_EMAIL]';
  });

  text = text.replace(CARD_PATTERN, () => {
    breakdown.card += 1;
    return '[REDACTED_CARD]';
  });

  text = text.replace(BANK_CONTEXT_PATTERN, (_match, prefix: string) => {
    breakdown.bankAccount += 1;
    return `${prefix}[REDACTED_BANK_ACCT]`;
  });

  text = text.replace(PASSPORT_PATTERN, (full) => {
    breakdown.passport += 1;
    return full.replace(/[A-Z]{1,2}\d{7,8}/i, '[REDACTED_PASSPORT]');
  });

  text = text.replace(GENERIC_MY_PASSPORT_PATTERN, () => {
    breakdown.passport += 1;
    return '[REDACTED_PASSPORT]';
  });

  text = text.replace(SSM_REG_PATTERN, () => {
    breakdown.regId += 1;
    return '[REDACTED_REG_ID]';
  });

  text = text.replace(ADDRESS_PATTERN, () => {
    breakdown.address += 1;
    return '[REDACTED_ADDRESS]';
  });

  text = text.replace(PHONE_PATTERN, () => {
    breakdown.phone += 1;
    return '[REDACTED_PHONE]';
  });

  const piiItemsRemoved =
    breakdown.names +
    breakdown.mykad +
    breakdown.passport +
    breakdown.phone +
    breakdown.email +
    breakdown.bankAccount +
    breakdown.card +
    breakdown.regId +
    breakdown.address;

  return {
    redactedText: text,
    piiItemsRemoved,
    breakdown,
  };
}
