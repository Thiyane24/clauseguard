import type { ClauseAuditItem, CounterClauseResult, ExplanationLanguage, RiskLevel } from './types';

export const DEMO_CONTRACT_TITLE = 'Demo: Residential Tenancy Agreement — Subang Jaya (Pre-Audited)';

/**
 * Offline pitch safety net: a fully pre-audited 6-clause Malaysian tenancy
 * contract. Loading Demo Mode performs ZERO network calls — every clause
 * ships with its risk verdict, explanation (in the active UI language),
 * and verified statutory links (see src/lib/legalSources.ts).
 */
export const DEMO_CONTRACT_TEXT = `RESIDENTIAL TENANCY AGREEMENT (MALAYSIA)
Between Landlord Ahmad Razak bin Osman (MyKad: 780415-14-5219, Tel: +6012-345-6789, Maybank Account No: 123456789012) and Tenant Siti Nurhaliza binti Hamid (MyKad: 950812-10-6482, Tel: 019-2233445, Email: siti.nurhaliza@gmail.com).

1. TERM AND RENT: The Landlord lets the Premises at No. 45, Jalan SS 15/4, 47500 Subang Jaya, Selangor for a fixed term of twelve (12) months at a monthly rental of RM 2,600 payable on or before the 3rd day of each calendar month into Maybank Account No: 123456789012.

2. SECURITY AND UTILITY DEPOSITS: Upon signing, the Tenant shall pay a Security Deposit of RM 5,200 and a Utility Deposit of RM 1,300, refundable within thirty (30) days after vacant possession subject to verified unpaid utilities or damage beyond fair wear and tear. If the Tenant terminates early for any reason, the Landlord forfeits 100% of both deposits plus three (3) months' rental as a liquidated penalty.

3. UNILATERAL EVICTION WITHOUT COURT ORDER: If rental is delayed by more than three (3) days, the Landlord may immediately terminate this Agreement, change all locks, disconnect water and electricity, and seize the Tenant's belongings as lien. The Tenant waives all rights to bring proceedings in any court or tribunal regarding possession of the Premises.

4. UNRESTRICTED LANDLORD ENTRY: The Landlord or agents may enter the Premises at any hour with or without notice, and the Tenant waives all claims to quiet enjoyment.

5. STRUCTURAL REPAIRS: The Tenant shall bear full responsibility for all repairs including major structural defects, roof leaks, and pre-existing electrical failures regardless of cause.

6. GOVERNING LAW: This Agreement is governed by the laws of Malaysia and disputes shall be referred to the appropriate courts having jurisdiction over the Premises.`;

interface DemoClauseTemplate {
  clauseId: string;
  clauseNumber: string;
  rawTitle: string;
  riskLevel: RiskLevel;
  sourceIds: string[];
  piiItemsRemoved: number;
  piiBreakdown: { bankAccount?: number; address?: number };
  localizations: Record<
    ExplanationLanguage,
    { title: string; summary: string; redFlags: string[] }
  >;
}

const DEMO_TEMPLATES: DemoClauseTemplate[] = [
  {
    clauseId: 'demo-1',
    clauseNumber: '1',
    rawTitle: 'Term and Rent',
    riskLevel: 'LOW',
    sourceIds: [],
    piiItemsRemoved: 2,
    piiBreakdown: { bankAccount: 1, address: 1 },
    localizations: {
      en: {
        title: 'Term & Rent',
        summary:
          'Standard fixed 12-month term at RM 2,600 per month with a clear payment date. No unusual obligations detected in this clause.',
        redFlags: [],
      },
      ms: {
        title: 'Tempoh & Sewa',
        summary:
          'Tempoh tetap 12 bulan pada RM 2,600 sebulan dengan tarikh bayaran yang jelas. Tiada obligasi luar biasa dikesan.',
        redFlags: [],
      },
      zh: {
        title: '期限与租金',
        summary: '标准 12 个月固定期限，月租 RM 2,600，付款日期明确。本条款未发现异常义务。',
        redFlags: [],
      },
      ta: {
        title: 'காலம் & வாடகை',
        summary:
          'நிலையான 12 மாத காலம், மாதம் RM 2,600, தெளிவான பணம் செலுத்தும் தேதி. வழக்கத்திற்கு மாறான கடமைகள் எதுவும் இல்லை.',
        redFlags: [],
      },
    },
  },
  {
    clauseId: 'demo-2',
    clauseNumber: '2',
    rawTitle: 'Deposits and Early Termination Penalty',
    riskLevel: 'HIGH',
    sourceIds: ['MY_CA1950_S75'],
    piiItemsRemoved: 0,
    piiBreakdown: {},
    localizations: {
      en: {
        title: 'Deposit Forfeiture Penalty',
        summary:
          'Forfeiting 100% of both deposits plus three months\u2019 rent as a fixed penalty is a stipulated penalty. Under Contracts Act 1950 s.75, only reasonable compensation not exceeding the named sum is recoverable, and the tenant must only be liable for proven loss.',
        redFlags: [
          'Penalty exceeds provable loss (Contracts Act 1950 s.75)',
          'Forfeiture applies even to medical emergencies or job relocation',
        ],
      },
      ms: {
        title: 'Penalti Forfeit Deposit',
        summary:
          'Forfeit 100% kedua-dua deposit tambah sewa tiga bulan sebagai penalti tetap adalah penalti yang ditetapkan. Di bawah Akta Kontrak 1950 s.75, hanya pampasan wajar tidak melebihi jumlah yang dinamakan boleh dituntut, dan penyewa hanya bertanggungjawab atas kerugian yang dibuktikan.',
        redFlags: [
          'Penalti melebihi kerugian yang boleh dibuktikan (Akta Kontrak 1950 s.75)',
          'Forfeit terpakai walaupun kecemasan perubatan atau pemindahan kerja',
        ],
      },
      zh: {
        title: '押金没收罚金',
        summary:
          '没收两笔押金的 100% 再加三个月租金作为固定罚金属于约定罚金。根据《1950年合同法》第75条，只能追讨不超过约定数额的合理赔偿，租户仅对已证实的损失负责。',
        redFlags: [
          '罚金超过可证实的损失（1950年合同法 第75条）',
          '即使因医疗紧急情况或工作调动也没收押金',
        ],
      },
      ta: {
        title: 'வைப்புத் தொகை அபராதம்',
        summary:
          'இரு வைப்புத்தொகைகளின் 100% மற்றும் மூன்று மாத வாடகையை நிலையான அபராதமாக பறிமுதல் செய்வது ஒப்பந்த அபராதம் ஆகும். 1950 ஒப்பந்தச் சட்டம் பிரிவு 75-ன் படி, குறிப்பிட்ட தொகைக்கு மிகாத நியாயமான இழப்பீடு மட்டுமே கோரப்படலாம்.',
        redFlags: [
          'அபராதம் நிரூபிக்கக்கூடிய இழப்பை மிஞ்சுகிறது (1950 ஒப்பந்தச் சட்டம் பிரிவு 75)',
          'மருத்துவ அவசரநிலை அல்லது வேலை மாற்றம் இருந்தாலும் பறிமுதல்',
        ],
      },
    },
  },
  {
    clauseId: 'demo-3',
    clauseNumber: '3',
    rawTitle: 'Unilateral Eviction Without Court Order',
    riskLevel: 'HIGH',
    sourceIds: ['MY_CA1950_S29', 'MY_SRA1950_S7_2', 'MY_DISTRESS1951_S5'],
    piiItemsRemoved: 0,
    piiBreakdown: {},
    localizations: {
      en: {
        title: 'Self-Help Lockout Eviction',
        summary:
          'Self-help eviction (lock change, utility cut-off, seizing belongings) bypasses the courts. Recovery of the premises must proceed under the Specific Relief Act 1950 s.7(2), a landlord may only distrain via a warrant under the Distress Act 1951 s.5, and any clause absolutely barring the tenant from court proceedings is void under Contracts Act 1950 s.29.',
        redFlags: [
          'Waiver of court access is void (Contracts Act 1950 s.29)',
          'Lockout without court order contradicts Specific Relief Act 1950 s.7(2)',
          'Seizure of belongings without a Distress Act 1951 s.5 warrant',
          '3-day trigger with no cure period',
        ],
      },
      ms: {
        title: 'Usir Sendiri Tanpa Perintah Mahkamah',
        summary:
          'Pengusiran sendiri (tukar kunci, potong utiliti, rampas harta) memintas mahkamah. Pemulihan premis mesti mengikut Akta Pelepasan Khusus 1950 s.7(2), tuan tanah hanya boleh menyita melalui waran di bawah Akta Sita 1951 s.5, dan sebarang klausa yang menghalang penyewa daripada prosiding mahkamah adalah terbatal di bawah Akta Kontrak 1950 s.29.',
        redFlags: [
          'Pelepasan akses mahkamah adalah terbatal (Akta Kontrak 1950 s.29)',
          'Tukar kunci tanpa perintah mahkamah bercanggah dengan Akta Pelepasan Khusus 1950 s.7(2)',
          'Rampasan harta tanpa waran Akta Sita 1951 s.5',
          'Tempoh pencetus 3 hari tanpa tempoh pemulihan',
        ],
      },
      zh: {
        title: '私自换锁驱逐',
        summary:
          '自行驱逐（换锁、断水断电、扣押财物）绕过了法院。收回房产必须依据《1950年特定救济法》第7(2)条，房东只能凭《1951年扣押法》第5条的令状扣押财物，而任何绝对剥夺租户诉诸法院权利的条款均因违反《1950年合同法》第29条而无效。',
        redFlags: [
          '放弃诉权条款无效（1950年合同法 第29条）',
          '无法院命令换锁违反 1950年特定救济法 第7(2)条',
          '无 1951年扣押法 第5条令状即扣押财物',
          '3 天触发且无补救期',
        ],
      },
      ta: {
        title: 'நீதிமன்ற உத்தரவு இன்றி சுய-வெளியேற்றம்',
        summary:
          'சுய வெளியேற்றம் (பூட்டு மாற்றம், மின்சாரம்/நீர் துண்டிப்பு, சொத்து பறிமுதல்) நீதிமன்றத்தை மறிக்கிறது. 1950 குறிப்பிட்ட நிவாரணச் சட்டம் பிரிவு 7(2)-ன் கீழ் சொத்தை மீட்க வேண்டும், 1951 பறிமுதல் சட்டம் பிரிவு 5 வாரண்ட் இன்றி சொத்து பறிமுதல் செய்யக்கூடாது, நீதிமன்ற அணுகலை முழுமையாக தடைக்கும் பிரிவு 1950 ஒப்பந்தச் சட்டம் பிரிவு 29-ன் படி செல்லாது.',
        redFlags: [
          'நீதிமன்ற அணுகல் விலக்கு செல்லாது (1950 ஒப்பந்தச் சட்டம் பிரிவு 29)',
          'உத்தரவு இன்றி பூட்டு மாற்றம் 1950 குறிப்பிட்ட நிவாரணச் சட்டம் 7(2)-க்கு முரண்',
          '1951 பறிமுதல் சட்டம் பிரிவு 5 வாரண்ட் இன்றி சொத்து பறிமுதல்',
          '3 நாள் தூண்டல், திருத்த காலம் இல்லை',
        ],
      },
    },
  },
  {
    clauseId: 'demo-4',
    clauseNumber: '4',
    rawTitle: 'Unrestricted Landlord Entry',
    riskLevel: 'MEDIUM',
    sourceIds: ['MY_CA1950_S24'],
    piiItemsRemoved: 0,
    piiBreakdown: {},
    localizations: {
      en: {
        title: 'Unrestricted Entry Clause',
        summary:
          'Entry at any hour without notice destroys quiet enjoyment and the object of this bargain is doubtful under Contracts Act 1950 s.24, which requires lawful considerations and objects. Inspections should be limited to reasonable hours with 24-48 hours\u2019 written notice, except genuine emergencies.',
        redFlags: [
          'No notice requirement for entry',
          'Waiver of quiet enjoyment claims',
          'Objectionable object under Contracts Act 1950 s.24',
        ],
      },
      ms: {
        title: 'Klausa Kemasukan Tanpa Had',
        summary:
          'Kemasikan pada bila-bila masa tanpa notis memusnahkan nikmat aman, dan objek tawaran ini diragukan di bawah Akta Kontrak 1950 s.24 yang memerlukan pertimbangan dan objek yang sah. Pemeriksaan harus terhad kepada waktu yang wajar dengan notis bertulis 24-48 jam, kecuali kecemasan sebenar.',
        redFlags: [
          'Tiada keperluan notis untuk kemasukan',
          'Pelepasan tuntutan nikmat aman',
          'Objek yang bertentangan di bawah Akta Kontrak 1950 s.24',
        ],
      },
      zh: {
        title: '无限制进入条款',
        summary:
          '随时无通知进入破坏了安宁享用权，该合同目的依据要求合法对价与目的的《1950年合同法》第24条存疑。查验应限于合理时段并提前 24-48 小时书面通知，真正的紧急情况除外。',
        redFlags: [
          '进入无需通知',
          '放弃安宁享用权主张',
          '合同目的违反 1950年合同法 第24条',
        ],
      },
      ta: {
        title: 'வரம்பு மீறிய நுழைவு',
        summary:
          'அறிவிப்பு இன்றி எந்த நேரத்திலும் நுழைவது அமைதியான அனுபவத்தை அழிக்கிறது; சட்டபூர்வ கருத்தை கோரும் 1950 ஒப்பந்தச் சட்டம் பிரிவு 24-ன் கீழ் இந்த ஒப்பந்த நோக்கம் சந்தேகத்திற்குரியது. உண்மையான அவசரநிலை தவிர, 24-48 மணி நேர எழுத்துப்பூர்வ அறிவிப்புடன் நியாயமான நேரத்தில் மட்டுமே ஆய்வு இருக்க வேண்டும்.',
        redFlags: [
          'நுழைவுக்கு அறிவிப்பு தேவையில்லை',
          'அமைதியான அனுபவ உரிமை விலக்கு',
          '1950 ஒப்பந்தச் சட்டம் பிரிவு 24-க்கு முரணான நோக்கம்',
        ],
      },
    },
  },
  {
    clauseId: 'demo-5',
    clauseNumber: '5',
    rawTitle: 'Hidden Structural Repair Liability',
    riskLevel: 'MEDIUM',
    sourceIds: ['MY_CA1950_S24'],
    piiItemsRemoved: 0,
    piiBreakdown: {},
    localizations: {
      en: {
        title: 'Structural Repair Shift',
        summary:
          'Shifting structural, roof, and pre-existing electrical repair costs onto the tenant regardless of cause is an unbalanced allocation of the landlord\u2019s ownership obligations. Tenants should only cover repairs arising from their own negligence or misuse.',
        redFlags: [
          'Tenant pays for structural defects and pre-existing faults',
          'No cap on repair liability',
        ],
      },
      ms: {
        title: 'Peralihan Tanggungan Baik Pulih Struktur',
        summary:
          'Memindahkan kos baik pulih struktur, bumbung, dan elektrik sedia ada kepada penyewa tanpa mengira punca adalah agihan tidak seimbang bagi obligasi pemilikan tuan tanah. Penyewa hanya patut menanggung baik pulih akibat kelalaian atau penyalahgunaan sendiri.',
        redFlags: [
          'Penyewa membayar cacat struktur dan kerosakan sedia ada',
          'Tiada had atas liabiliti baik pulih',
        ],
      },
      zh: {
        title: '结构维修转嫁',
        summary:
          '无论成因如何，将结构、屋顶及既有电气维修费用转嫁给租户，是对房东所有权义务的不平衡分配。租户只应承担因自身过失或不当使用造成的维修。',
        redFlags: ['租户承担结构缺陷和既有故障费用', '维修责任无上限'],
      },
      ta: {
        title: 'கட்டமைப்பு பழுதிய சுமை மாற்றம்',
        summary:
          'காரணம் எதுவாயினும் கட்டமைப்பு, கூரை மற்றும் ஏற்கனவே உள்ள மின் பழுது செலவுகளை குடியிருப்போர் மீது மாற்றுவது உரிமையாளர் கடமைகளின் சமநிலையற்ற பங்கீடு. தங்கள் அலட்சியம் அல்லது தவறான பயன்பாட்டால் ஏற்படும் பழுதுகளை மட்டுமே குடியிருப்போர் ஏற்க வேண்டும்.',
        redFlags: [
          'கட்டமைப்பு குறைபாடுகள் மற்றும் ஏற்கனவே உள்ள பழுதுகளை குடியிருப்போர் செலுத்துகிறார்கள்',
          'பழுதி பொறுப்புக்கு வரம்பு இல்லை',
        ],
      },
    },
  },
  {
    clauseId: 'demo-6',
    clauseNumber: '6',
    rawTitle: 'Governing Law',
    riskLevel: 'LOW',
    sourceIds: ['MY_CA1950_S29'],
    piiItemsRemoved: 0,
    piiBreakdown: {},
    localizations: {
      en: {
        title: 'Governing Law',
        summary:
          'Balanced governing-law clause preserving access to the ordinary courts and tribunals, consistent with Contracts Act 1950 s.29.',
        redFlags: [],
      },
      ms: {
        title: 'Undang-undang Tertakluk',
        summary:
          'Klausa undang-undang tertakluk yang seimbang, mengekalkan akses kepada mahkamah dan tribunal biasa, selaras dengan Akta Kontrak 1950 s.29.',
        redFlags: [],
      },
      zh: {
        title: '管辖法律',
        summary: '平衡的管辖法律条款，保留向普通法院和法庭寻求救济的权利，符合《1950年合同法》第29条。',
        redFlags: [],
      },
      ta: {
        title: 'பொருந்தும் சட்டம்',
        summary:
          'சாதாரண நீதிமன்றங்கள் மற்றும் தீர்ப்பாயங்களுக்கான அணுகலை பேணும் சமநிலையான பொருந்தும் சட்டப் பிரிவு, 1950 ஒப்பந்தச் சட்டம் பிரிவு 29-க்கு இணங்கத்தக்கது.',
        redFlags: [],
      },
    },
  },
];

function redactedSourceFor(template: DemoClauseTemplate): string {
  const map: Record<string, string> = {
    'demo-1':
      'TERM AND RENT: The Landlord lets the Premises at [REDACTED_ADDRESS] for a fixed term of twelve (12) months at a monthly rental of RM 2,600 payable on or before the 3rd day of each calendar month into [REDACTED_BANK_ACCT].',
    'demo-2':
      "SECURITY AND UTILITY DEPOSITS: ... If the Tenant terminates early for any reason, the Landlord forfeits 100% of both deposits plus three (3) months' rental as a liquidated penalty.",
    'demo-3':
      'UNILATERAL EVICTION WITHOUT COURT ORDER: ... the Landlord may immediately terminate, change all locks, disconnect water and electricity, and seize belongings as lien. The Tenant waives all rights to bring proceedings in any court.',
    'demo-4':
      'UNRESTRICTED LANDLORD ENTRY: ... may enter the Premises at any hour with or without notice, and the Tenant waives all claims to quiet enjoyment.',
    'demo-5':
      'STRUCTURAL REPAIRS: The Tenant shall bear full responsibility for all repairs including major structural defects, roof leaks, and pre-existing electrical failures regardless of cause.',
    'demo-6':
      'GOVERNING LAW: This Agreement is governed by the laws of Malaysia and disputes shall be referred to the appropriate courts having jurisdiction over the Premises.',
  };
  return map[template.clauseId] ?? '';
}

/**
 * Returns the pre-audited demo clauses localized in the active UI language.
 */
export function getDemoAuditClauses(language: ExplanationLanguage): ClauseAuditItem[] {
  return DEMO_TEMPLATES.map((template) => {
    const loc =
      template.localizations[language] ?? template.localizations.en;
    return {
      clauseId: template.clauseId,
      clauseNumber: template.clauseNumber,
      rawTitle: template.rawTitle,
      rawText: '',
      redactedText: redactedSourceFor(template),
      piiItemsRemoved: template.piiItemsRemoved,
      redactionBreakdown: {
        mykad: 0,
        passport: 0,
        phone: 0,
        email: 0,
        bankAccount: template.piiBreakdown.bankAccount ?? 0,
        card: 0,
        regId: 0,
        address: template.piiBreakdown.address ?? 0,
        names: 0,
      },
      status: 'completed' as const,
      clauseTitle: loc.title,
      riskLevel: template.riskLevel,
      plainEnglishSummary: loc.summary,
      redFlags: loc.redFlags,
      inferenceSource: 'ON_DEVICE' as const,
      latencyMs: 0,
      sourceIds: template.sourceIds,
    };
  });
}

/** Backwards-compatible English export. */
export const DEMO_AUDIT_CLAUSES: ClauseAuditItem[] = getDemoAuditClauses('en');

/**
 * Offline pre-drafted counter-clauses for Demo Mode, localized per language,
 * so the Draft Counter-Clause button works with zero network calls.
 */
const DEMO_COUNTERS: Record<
  string,
  Record<ExplanationLanguage, { concern: string; counter: string }>
> = {
  'demo-1': {
    en: {
      concern: 'Clause is balanced; no counter-clause needed.',
      counter:
        'No redline required. The term, rent, and payment date are standard and enforceable.',
    },
    ms: {
      concern: 'Klausa seimbang; tiada klausa balas diperlukan.',
      counter: 'Tiada semakan diperlukan. Tempoh, sewa dan tarikh bayaran adalah standard.',
    },
    zh: { concern: '条款平衡，无需反条款。', counter: '无需修订。期限、租金和付款日期均为标准且可执行。' },
    ta: {
      concern: 'பிரிவு சமநிலையில் உள்ளது; எதிர் பிரிவு தேவையில்லை.',
      counter: 'திருத்தம் தேவையில்லை. காலம், வாடகை மற்றும் பணம் செலுத்தும் தேதி நிலையானவை.',
    },
  },
  'demo-2': {
    en: {
      concern:
        'Forfeiting 100% of deposits plus three months\u2019 rent is a penalty, not a genuine pre-estimate of loss (Contracts Act 1950 s.75).',
      counter:
        '4. EARLY TERMINATION: If the Tenant terminates early, the Landlord may retain only such portion of the deposits as represents reasonable compensation for actual loss proved, and in any event not more than one (1) month\u2019s rent, per Contracts Act 1950 s.75.',
    },
    ms: {
      concern:
        'Forfeit 100% deposit tambah sewa tiga bulan adalah penalti, bukan anggaran awal kerugian sebenar (Akta Kontrak 1950 s.75).',
      counter:
        '4. PENAMATAN AWAL: Jika Penyewa menamatkan awal, Tuan Tanah hanya boleh menahan sebahagian deposit sebagai pampasan wajar atas kerugian sebenar yang dibuktikan, dan tidak melebihi sewa satu (1) bulan, selaras Akta Kontrak 1950 s.75.',
    },
    zh: {
      concern: '没收全部押金再加三个月租金属于罚金而非损失的真实预估（1950年合同法 第75条）。',
      counter:
        '4. 提前终止：若租户提前终止，房东仅可保留相当于已证实实际损失之合理赔偿的押金部分，且无论如何不超过一（1）个月租金，符合1950年合同法 第75条。',
    },
    ta: {
      concern:
        'அனைத்து வைப்புத்தொகைகளின் 100% மற்றும் மூன்று மாத வாடகை அபராதமே, இழப்பின் உண்மையான முன்னதிாரிப்பு அல்ல (1950 ஒப்பந்தச் சட்டம் பிரிவு 75).',
      counter:
        '4. முன்கூடிய முடிவு: குடியிருப்போர் முன்கூடிய முடிவின்போது, நிரூபிக்கப்பட்ட உண்மையான இழப்புக்கான நியாயமான இழப்பீடாக ஒரு (1) மாத வாடகையை மிகாமல் மட்டுமே உரிமையாளர் வைப்புத்தொகையில் தக்க வைக்கலாம் (1950 ஒப்பந்தச் சட்டம் பிரிவு 75).',
    },
  },
  'demo-3': {
    en: {
      concern:
        'Self-help lockout eviction and the waiver of court access are void: possession must be recovered via Specific Relief Act 1950 s.7(2), distress only under Distress Act 1951 s.5, and court-access waivers fail under Contracts Act 1950 s.29.',
      counter:
        '3. TERMINATION: The Landlord may recover possession only by court order under the Specific Relief Act 1950 s.7(2), and may distrain only with a warrant under the Distress Act 1951 s.5. Any waiver of the Tenant\u2019s right to court proceedings is void under Contracts Act 1950 s.29. A 14-day cure period applies to late rent before any termination notice may issue.',
    },
    ms: {
      concern:
        'Pengusiran sendiri dan pelepasan akses mahkamah adalah terbatal: pemilikan mesti dipulihkan melalui Akta Pelepasan Khusus 1950 s.7(2), sita hanya dengan waran Akta Sita 1951 s.5, dan pelepasan akses mahkamah gagal di bawah Akta Kontrak 1950 s.29.',
      counter:
        '3. PENAMATAN: Tuan Tanah hanya boleh memulihkan pemilikan melalui perintah mahkamah di bawah Akta Pelepasan Khusus 1950 s.7(2), dan hanya boleh menyita dengan waran di bawah Akta Sita 1951 s.5. Sebarang pelepasan hak prosiding mahkamah Penyewa adalah terbatal di bawah Akta Kontrak 1950 s.29. Tempoh pemulihan 14 hari untuk sewa lewat sebelum mana-mana notis penamatan dikeluarkan.',
    },
    zh: {
      concern:
        '私自换锁驱逐及放弃诉权均无效：收回占有须依1950年特定救济法 第7(2)条，扣押须凭1951年扣押法 第5条令状，放弃诉权依1950年合同法 第29条无效。',
      counter:
        '3. 终止：房东仅可凭法院命令依1950年特定救济法 第7(2)条收回占有，且仅可凭1951年扣押法 第5条令状扣押。任何放弃租户诉权的条款依1950年合同法 第29条无效。迟延租金适用14天补救期后方可发出终止通知。',
    },
    ta: {
      concern:
        'சுய-வெளியேற்றம் மற்றும் நீதிமன்ற அணுகல் விலக்கு செல்லாது: 1950 குறிப்பிட்ட நிவாரணச் சட்டம் 7(2) மூலம் உரிமை மீட்கப்பட வேண்டும், 1951 பறிமுதல் சட்டம் பிரிவு 5 வாரண்ட் இன்றி பறிமுதல் கூடாது, 1950 ஒப்பந்தச் சட்டம் பிரிவு 29-ன் படி விலக்கு செல்லாது.',
      counter:
        '3. முடிவு: 1950 குறிப்பிட்ட நிவாரணச் சட்டம் 7(2)-ன் கீழ் நீதிமன்ற உத்தரவு மூலம் மட்டுமே உரிமை மீட்கப்பட வேண்டும்; 1951 பறிமுதல் சட்டம் பிரிவு 5 வாரண்ட் மூலம் மட்டுமே பறிமுதல். நீதிமன்ற அணுகல் விலக்கு எதுவும் செல்லாது (1950 ஒப்பந்தச் சட்டம் பிரிவு 29). தாமதித்த வாடகைக்கு 14 நாள் திருத்த காலம் பின்னரே முடிவு அறிவிப்பு.',
    },
  },
  'demo-4': {
    en: {
      concern:
        'Entry at any hour without notice defeats quiet enjoyment and is objectionable under Contracts Act 1950 s.24.',
      counter:
        '4. ENTRY: The Landlord may inspect the Premises on not less than 24 hours\u2019 written notice, between 9am and 6pm, except for genuine emergencies. The Tenant\u2019s quiet enjoyment is preserved.',
    },
    ms: {
      concern:
        'Kemasikan pada bila-bila masa tanpa notis memusnahkan nikmat aman dan bertentangan dengan Akta Kontrak 1950 s.24.',
      counter:
        '4. KEMASUKAN: Tuan Tanah boleh memeriksa Premis dengan notis bertulis tidak kurang 24 jam, antara 9pagi hingga 6petang, kecuali kecemasan sebenar. Nikmat aman Penyewa dikekalkan.',
    },
    zh: {
      concern: '随时无通知进入侵害安宁享用权，违反1950年合同法 第24条。',
      counter: '4. 进入：房东查验须提前至少24小时书面通知，限于上午9时至下午6时，真实紧急情况除外。租户的安宁享用权予以保留。',
    },
    ta: {
      concern:
        'அறிவிப்பு இன்றி எந்த நேரத்திலும் நுழைவது அமைதி அனுபவத்தை அழிக்கிறது, 1950 ஒப்பந்தச் சட்டம் பிரிவு 24-க்கு முரண்.',
      counter:
        '4. நுழைவு: உண்மையான அவசரநிலை தவிர, குறைந்தது 24 மணி நேர எழுத்துப்பூர்வ அறிவிப்புடன், காலை 9 முதல் மாலை 6 வரை மட்டுமே ஆய்வு. குடியிருப்போரின் அமைதி அனுபவம் பாதுகாக்கப்படும்.',
    },
  },
  'demo-5': {
    en: {
      concern:
        'Shifting structural and pre-existing repair costs to the Tenant regardless of cause is an unbalanced allocation of the landlord\u2019s obligations (Contracts Act 1950 s.24).',
      counter:
        '5. REPAIRS: The Tenant is responsible only for repairs caused by the Tenant\u2019s own negligence or misuse. Structural defects, roof leaks, wiring, and pre-existing faults remain the Landlord\u2019s responsibility.',
    },
    ms: {
      concern:
        'Memindahkan kos baik pulih struktur dan sedia ada kepada Penyewa tanpa mengira punca adalah agihan obligasi tidak seimbang (Akta Kontrak 1950 s.24).',
      counter:
        '5. BAIK PULIH: Penyewa bertanggungjawab hanya atas baik pulih akibat kelalaian atau penyalahgunaan sendiri. Cacat struktur, bocor bumbung, pendawaian dan kerosakan sedia ada kekal tanggungan Tuan Tanah.',
    },
    zh: {
      concern: '将结构与既有维修费无条件转嫁租户是对房东义务的不平衡分配（1950年合同法 第24条）。',
      counter: '5. 维修：租户仅对自身过失或不当使用造成的维修负责。结构缺陷、屋顶漏水、线路及既有故障仍由房东承担。',
    },
    ta: {
      concern:
        'காரணம் பாராமல் கட்டமைப்பு மற்றும் ஏற்கனவே உள்ள பழுது செலவுகளை குடியிருப்போர் மீது மாற்றுவது சமநிலையற்றது (1950 ஒப்பந்தச் சட்டம் பிரிவு 24).',
      counter:
        '5. பழுதி: தங்கள் அலட்சியம் அல்லது தவறான பயன்பாட்டால் ஏற்படும் பழுதுகள் மட்டுமே குடியிருப்போர் பொறுப்பு. கட்டமைப்பு குறைபாடுகள், கூரை ஒழுக்கு, கம்பி வேலை மற்றும் ஏற்கனவே உள்ள பழுதுகள் உரிமையாளர் பொறுப்பே.',
    },
  },
  'demo-6': {
    en: {
      concern: 'Balanced governing-law clause preserving court access (Contracts Act 1950 s.29).',
      counter: 'No redline required. Keep the clause as drafted.',
    },
    ms: {
      concern: 'Klausa undang-undang tertakluk seimbang, mengekalkan akses mahkamah (Akta Kontrak 1950 s.29).',
      counter: 'Tiada semakan diperlukan. Kekalkan klausa seperti asal.',
    },
    zh: { concern: '管辖法律条款平衡，保留诉权（1950年合同法 第29条）。', counter: '无需修订，保持原文。' },
    ta: {
      concern: 'பொருந்தும் சட்டப் பிரிவு சமநிலையானது, நீதிமன்ற அணுகல் பேணப்படுகிறது (1950 ஒப்பந்தச் சட்டம் பிரிவு 29).',
      counter: 'திருத்தம் தேவையில்லை. பிரிவை அப்படியே வைக்கவும்.',
    },
  },
};

export function getDemoCounterClause(
  clauseId: string,
  language: ExplanationLanguage,
): CounterClauseResult | null {
  const entry = DEMO_COUNTERS[clauseId];
  if (!entry) return null;
  const loc = entry[language] ?? entry.en;
  return {
    clause_id: clauseId,
    redacted_text: '',
    pii_items_removed: 0,
    risk_level: 'MEDIUM',
    legal_concern: loc.concern,
    suggested_counter_clause: loc.counter,
    inference_source: 'CLOUD_GEMINI',
  };
}
