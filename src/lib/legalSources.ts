export interface LegalSource {
  id: string;
  jurisdiction: string;
  title: string;
  url: string;
  summary: string;
}

export const VERIFIED_LEGAL_SOURCES: LegalSource[] = [
  {
    id: 'MY_CA1950_S75',
    jurisdiction: 'Malaysia',
    title: 'Contracts Act 1950 (Act 136), Section 75 — Compensation for Breach Where Penalty Stipulated',
    url: 'https://lawplayer.com/my/article/act-136/s-75',
    summary: 'When a contract has been broken, if a sum is named in the contract as the amount to be paid in case of breach, the party complaining of the breach is entitled, whether or not actual damage or loss is proved to have been caused thereby, to receive from the party who has broken the contract reasonable compensation not exceeding the amount so named.',
  },
  {
    id: 'MY_CA1950_S29',
    jurisdiction: 'Malaysia',
    title: 'Contracts Act 1950 (Act 136), Section 29 — Agreements in Restraint of Legal Proceedings Void',
    url: 'https://lawplayer.com/my/article/act-136/s-29',
    summary: 'Every agreement by which any party is restricted absolutely from enforcing his rights under or in respect of any contract, by the usual legal proceedings in the ordinary tribunals, is to that extent void.',
  },
  {
    id: 'MY_CA1950_S24',
    jurisdiction: 'Malaysia',
    title: 'Contracts Act 1950 (Act 136), Section 24 — What Considerations and Objects Are Lawful',
    url: 'https://lawplayer.com/my/article/act-136/s-24',
    summary: 'The consideration or object of an agreement is lawful, unless it is forbidden by law, of such a nature that, if permitted, it would defeat any law, is fraudulent, involves or implies injury to the person or property of another, or the court regards it as immoral or opposed to public policy.',
  },
  {
    id: 'MY_SRA1950_S7_2',
    jurisdiction: 'Malaysia',
    title: 'Specific Relief Act 1950 (Act 137), Section 7(2) — Recovery of Specific Immovable Property',
    url: 'https://lawplayer.com/my/article/act-137/s-7',
    summary: 'A person entitled to the possession of specific immovable property may recover it in the manner prescribed by the law relating to civil procedure.',
  },
  {
    id: 'MY_DISTRESS1951_S5',
    jurisdiction: 'Malaysia',
    title: 'Distress Act 1951 (Act 255), Section 5 — Application for Warrant of Distress',
    url: 'https://lawplayer.com/my/article/act-255/s-5',
    summary: 'It shall be lawful for any person claiming to be landlord to apply to a Judge or Registrar for an order for the issuance of a writ or warrant of distress.',
  },
];
