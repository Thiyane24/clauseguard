import type { ExplanationLanguage } from './types';

export type TranslationKey =
  | 'initializing'
  | 'auditWorkspace'
  | 'photoScan'
  | 'savedAudits'
  | 'exportReport'
  | 'demoMode'
  | 'guestSession'
  | 'signOut'
  | 'explanationLanguage'
  | 'workbench'
  | 'workbenchPrivacy'
  | 'agreementTitle'
  | 'governingJurisdiction'
  | 'wordsToMask'
  | 'wordsToMaskHint'
  | 'wordsToMaskPlaceholder'
  | 'loadSample'
  | 'uploadPdfTxt'
  | 'extractingPdf'
  | 'scanContractPhoto'
  | 'piiShield'
  | 'chars'
  | 'rawInput'
  | 'redactedPreview'
  | 'noTextEntered'
  | 'contractPlaceholder'
  | 'clearDocument'
  | 'runAudit'
  | 'auditing'
  | 'mykad'
  | 'passports'
  | 'emails'
  | 'phones'
  | 'bankAccts'
  | 'addresses'
  | 'regIds'
  | 'maskedNames'
  | 'auditQueued'
  | 'auditingClause'
  | 'auditComplete'
  | 'clause'
  | 'highRisk'
  | 'mediumRisk'
  | 'lowRisk'
  | 'onDevice'
  | 'inCloud'
  | 'piiMasked'
  | 'listen'
  | 'stop'
  | 'verifiedSources'
  | 'voiceUnavailable'
  | 'draftCounterClause'
  | 'regenCounterClause'
  | 'draftingRedline'
  | 'inspectRedactedSource'
  | 'hideRedactedSource'
  | 'redlineComparison'
  | 'copyClause'
  | 'copiedClause'
  | 'originalClause'
  | 'recommendedClause'
  | 'legalConcern'
  | 'serverPiiScrubbed'
  | 'saveRedactedAudit'
  | 'saving'
  | 'all'
  | 'demoBanner'
  | 'demoOfflineNotice'
  | 'reRunHint'
  | 'allTab'
  | 'highTab'
  | 'mediumTab'
  | 'lowTab'
  | 'footerTagline'
  | 'footerPrivacy'
  | 'languageNames';

type Dictionary = Record<TranslationKey, string>;

const en: Dictionary = {
  initializing: 'Initializing ClauseGuard workspace...',
  auditWorkspace: 'Audit Workspace',
  photoScan: 'Photo Scan',
  savedAudits: 'Saved Audits',
  exportReport: 'Export Report',
  demoMode: 'Demo Mode',
  guestSession: 'Guest Session',
  signOut: 'Sign Out',
  explanationLanguage: 'Explanation language',
  workbench: 'Document Workbench',
  workbenchPrivacy:
    'Personal identifiers are masked deterministically in your browser before any cloud transmission.',
  agreementTitle: 'Agreement Title',
  governingJurisdiction: 'Governing Jurisdiction',
  wordsToMask: 'Words to mask (session-only, applied before any cloud request)',
  wordsToMaskHint:
    'Comma-separated names or entities. Whole-word, case-insensitive matches become [NAME_1], [NAME_2]... Stored only in this browser tab\u2019s memory.',
  wordsToMaskPlaceholder: 'Words to mask (e.g. John Tan, ABC Sdn Bhd)',
  loadSample: 'Load Sample Tenancy',
  uploadPdfTxt: 'Upload PDF / TXT',
  extractingPdf: 'Extracting PDF...',
  scanContractPhoto: 'Scan Contract Photo',
  piiShield: 'PII Shield',
  chars: 'chars',
  rawInput: 'Raw Input',
  redactedPreview: 'Redacted Preview (Safe Payload)',
  noTextEntered: 'No contract text entered yet.',
  contractPlaceholder:
    'Paste tenancy, employment, or commercial agreement clauses here, upload a PDF locally, or scan a contract photo...',
  clearDocument: 'Clear Document',
  runAudit: 'Run Hybrid Audit',
  auditing: 'Auditing Clauses...',
  mykad: 'MyKad',
  passports: 'Passports',
  emails: 'Emails',
  phones: 'Phones',
  bankAccts: 'Bank Accts',
  addresses: 'Addresses',
  regIds: 'Reg IDs',
  maskedNames: 'Masked Names',
  auditQueued: 'Queued',
  auditingClause: 'Auditing clause...',
  auditComplete: 'Audit complete',
  clause: 'Clause',
  highRisk: 'HIGH RISK',
  mediumRisk: 'MEDIUM RISK',
  lowRisk: 'LOW RISK',
  onDevice: 'ON_DEVICE',
  inCloud: 'IN_CLOUD',
  piiMasked: 'PII masked',
  listen: 'Listen',
  stop: 'Stop',
  verifiedSources: 'Verified sources:',
  voiceUnavailable:
    'No {lang} voice is installed on this device, so audio would fall back to English and sound unintelligible. Install the {lang} voice pack (Windows: Settings > Time & Language > Speech; macOS: System Settings > Accessibility > Spoken Content) and reload the page, or read the text instead.',
  draftCounterClause: 'Draft Counter-Clause (Cloud)',
  regenCounterClause: 'Regenerate Counter-Clause',
  draftingRedline: 'Drafting Redline...',
  inspectRedactedSource: 'Inspect Redacted Clause Source',
  hideRedactedSource: 'Hide Redacted Clause Source',
  redlineComparison: 'Redline Comparison',
  copyClause: 'Copy Clause',
  copiedClause: 'Copied Clause',
  originalClause: 'Original Clause (Redacted)',
  recommendedClause: 'Recommended Fair Clause',
  legalConcern: 'Legal Concern: ',
  serverPiiScrubbed: 'server PII scrubbed',
  saveRedactedAudit: 'Save Redacted Audit',
  saving: 'Saving...',
  all: 'All',
  demoBanner:
    'Demo Mode active: loaded a pre-audited 6-clause Malaysian tenancy contract with verified statutory links \u2014 no network calls were made.',
  demoOfflineNotice:
    'Demo Mode is offline: turn off Demo Mode to draft live cloud counter-clauses.',
  reRunHint:
    'Language changed. Re-run the audit so explanations and read-aloud come back in this language.',
  allTab: 'All',
  highTab: 'High Risk',
  mediumTab: 'Medium Risk',
  lowTab: 'Low Risk',
  footerTagline: 'ClauseGuard \u00b7 Zero-Leakage Hybrid Contract Intelligence',
  footerPrivacy:
    'Unredacted MyKad, passport, phone, email, bank, and address records never leave your browser.',
  languageNames: 'English',
};

const ms: Dictionary = {
  initializing: 'Memulakan ruang kerja ClauseGuard...',
  auditWorkspace: 'Ruang Kerja Audit',
  photoScan: 'Imbasan Foto',
  savedAudits: 'Audit Disimpan',
  exportReport: 'Eksport Laporan',
  demoMode: 'Mod Demo',
  guestSession: 'Sesi Tetamu',
  signOut: 'Log Keluar',
  explanationLanguage: 'Bahasa penjelasan',
  workbench: 'Meja Kerja Dokumen',
  workbenchPrivacy:
    'Pengenal peribadi disaring secara deterministik dalam pelayar anda sebelum sebarang penghantaran ke awan.',
  agreementTitle: 'Tajuk Perjanjian',
  governingJurisdiction: 'Bidang Kuasa',
  wordsToMask: 'Perkataan untuk disaring (sesi sahaja, sebelum sebarang permintaan awan)',
  wordsToMaskHint:
    'Nama atau entiti dipisahkan koma. Padanan perkataan penuh tanpa sensitif huruf menjadi [NAME_1], [NAME_2]... Disimpan hanya dalam memori tab pelayar ini.',
  wordsToMaskPlaceholder: 'Perkataan untuk disaring (cth. John Tan, ABC Sdn Bhd)',
  loadSample: 'Muat Sampel Sewa',
  uploadPdfTxt: 'Muat Naik PDF / TXT',
  extractingPdf: 'Mengekstrak PDF...',
  scanContractPhoto: 'Imbas Foto Kontrak',
  piiShield: 'Perisai PII',
  chars: 'aksara',
  rawInput: 'Input Mentah',
  redactedPreview: 'Pratonton Disaring (Muatan Selamat)',
  noTextEntered: 'Tiada teks kontrak dimasukkan lagi.',
  contractPlaceholder:
    'Tampal klausa sewa, pekerjaan, atau perjanjian komersial di sini, muat naik PDF secara setempat, atau imbas foto kontrak...',
  clearDocument: 'Kosongkan Dokumen',
  runAudit: 'Jalankan Audit Klausa',
  auditing: 'Mengaudit Klausa...',
  mykad: 'MyKad',
  passports: 'Pasport',
  emails: 'E-mel',
  phones: 'Telefon',
  bankAccts: 'Akaun Bank',
  addresses: 'Alamat',
  regIds: 'ID Pendaftaran',
  maskedNames: 'Nama Disaring',
  auditQueued: 'Dalam Barisan',
  auditingClause: 'Mengaudit klausa...',
  auditComplete: 'Audit selesai',
  clause: 'Klausa',
  highRisk: 'RISIKO TINGGI',
  mediumRisk: 'RISIKO SEDERHANA',
  lowRisk: 'RISIKO RENDAH',
  onDevice: 'PERANTI',
  inCloud: 'DI AWAN',
  piiMasked: 'PII disaring',
  listen: 'Dengar',
  stop: 'Henti',
  verifiedSources: 'Sumber disahkan:',
  voiceUnavailable:
    'Tiada suara {lang} dipasang pada peranti ini, jadi audio akan kembali kepada Bahasa Inggeris dan tidak dapat difahami. Pasang pakej suara {lang} (Windows: Tetapan > Masa & Bahasa > Pertuturan) dan muat semula halaman, atau baca teks tersebut.',
  draftCounterClause: 'Draf Klausa Balas (Awan)',
  regenCounterClause: 'Jana Semula Klausa Balas',
  draftingRedline: 'Mendraf semakan...',
  inspectRedactedSource: 'Siasat Sumber Klausa Disaring',
  hideRedactedSource: 'Sembunyikan Sumber Klausa Disaring',
  redlineComparison: 'Perbandingan Semakan',
  copyClause: 'Salin Klausa',
  copiedClause: 'Klausa Disalin',
  originalClause: 'Klausa Asal (Disaring)',
  recommendedClause: 'Klausa Adil yang Disyorkan',
  legalConcern: 'Kebimbangan Undang-undang: ',
  serverPiiScrubbed: 'PII pelayan disaring',
  saveRedactedAudit: 'Simpan Audit Disaring',
  saving: 'Menyimpan...',
  all: 'Semua',
  demoBanner:
    'Mod Demo aktif: kontrak sewa Malaysia 6 klausa yang telah diaudit dimuat dengan pautan statutori disahkan \u2014 tiada panggilan rangkaian dibuat.',
  demoOfflineNotice:
    'Mod Demo adalah luar talian: matikan Mod Demo untuk mendraf klausa balas awan langsung.',
  reRunHint:
    'Bahasa berubah. Jalankan semula audit supaya penjelasan dan bacaan kuat kembali dalam bahasa ini.',
  allTab: 'Semua',
  highTab: 'Risiko Tinggi',
  mediumTab: 'Risiko Sederhana',
  lowTab: 'Risiko Rendah',
  footerTagline: 'ClauseGuard \u00b7 Kecerdasan Kontrak Hibrid Tanpa Kebocoran',
  footerPrivacy:
    'Rekod MyKad, pasport, telefon, e-mel, bank, dan alamat yang tidak disaring tidak akan meninggalkan pelayar anda.',
  languageNames: 'Bahasa Melayu',
};

const zh: Dictionary = {
  initializing: '正在初始化 ClauseGuard 工作区...',
  auditWorkspace: '审计工作区',
  photoScan: '照片扫描',
  savedAudits: '已保存审计',
  exportReport: '导出报告',
  demoMode: '演示模式',
  guestSession: '访客会话',
  signOut: '退出登录',
  explanationLanguage: '解释语言',
  workbench: '文档工作台',
  workbenchPrivacy: '个人身份信息在上传云端之前已在您的浏览器中被确定性遮蔽。',
  agreementTitle: '协议标题',
  governingJurisdiction: '管辖法律',
  wordsToMask: '要遮蔽的词（仅限本次会话，在任何云端请求之前应用）',
  wordsToMaskHint:
    '以逗号分隔的姓名或实体。整词、不区分大小写的匹配将变为 [NAME_1]、[NAME_2]... 仅存储在此浏览器标签页的内存中。',
  wordsToMaskPlaceholder: '要遮蔽的词（例如：John Tan、ABC Sdn Bhd）',
  loadSample: '加载示例租约',
  uploadPdfTxt: '上传 PDF / TXT',
  extractingPdf: '正在提取 PDF...',
  scanContractPhoto: '扫描合同照片',
  piiShield: 'PII 防护',
  chars: '字符',
  rawInput: '原始输入',
  redactedPreview: '遮蔽预览（安全载荷）',
  noTextEntered: '尚未输入合同文本。',
  contractPlaceholder: '在此粘贴租赁、雇佣或商业协议条款，本地上传 PDF，或扫描合同照片...',
  clearDocument: '清除文档',
  runAudit: '审查条款',
  auditing: '正在审查条款...',
  mykad: '身份证',
  passports: '护照',
  emails: '邮箱',
  phones: '电话',
  bankAccts: '银行账户',
  addresses: '地址',
  regIds: '注册号',
  maskedNames: '已遮蔽姓名',
  auditQueued: '排队中',
  auditingClause: '正在审查条款...',
  auditComplete: '审计完成',
  clause: '条款',
  highRisk: '高风险',
  mediumRisk: '中风险',
  lowRisk: '低风险',
  onDevice: '本机',
  inCloud: '云端',
  piiMasked: 'PII 已遮蔽',
  listen: '朗读',
  stop: '停止',
  verifiedSources: '已验证来源：',
  voiceUnavailable:
    '此设备未安装{lang}语音包，音频将回退为英语而无法听懂。请安装{lang}语音包（Windows：设置 > 时间和语言 > 语音）并刷新页面，或直接阅读文字。',
  draftCounterClause: '起草反条款（云端）',
  regenCounterClause: '重新生成反条款',
  draftingRedline: '正在起草修订...',
  inspectRedactedSource: '查看遮蔽后的条款原文',
  hideRedactedSource: '隐藏遮蔽后的条款原文',
  redlineComparison: '修订对比',
  copyClause: '复制条款',
  copiedClause: '已复制条款',
  originalClause: '原条款（已遮蔽）',
  recommendedClause: '建议的公平条款',
  legalConcern: '法律问题：',
  serverPiiScrubbed: '服务器端 PII 已清除',
  saveRedactedAudit: '保存遮蔽审计',
  saving: '保存中...',
  all: '全部',
  demoBanner: '演示模式已启用：已加载含已验证法定链接的 6 条款马来西亚租赁合同预审计结果——未进行任何网络调用。',
  demoOfflineNotice: '演示模式为离线状态：请关闭演示模式以起草实时云端反条款。',
  reRunHint: '语言已切换。请重新运行审计，以便解释和朗读以该语言返回。',
  allTab: '全部',
  highTab: '高风险',
  mediumTab: '中风险',
  lowTab: '低风险',
  footerTagline: 'ClauseGuard · 零泄漏混合合同智能',
  footerPrivacy: '未经遮蔽的身份证、护照、电话、邮箱、银行和地址信息绝不会离开您的浏览器。',
  languageNames: '中文',
};

const ta: Dictionary = {
  initializing: 'ClauseGuard பணியிடத்தை தொடங்குகிறது...',
  auditWorkspace: 'ஆய்வு பணியிடம்',
  photoScan: 'புகைப்பட ஸ்கேன்',
  savedAudits: 'சேமித்த ஆய்வுகள்',
  exportReport: 'அறிக்கையை ஏற்றுமதி',
  demoMode: 'டெமோ பயன்முறை',
  guestSession: 'விருந்தினர் அமர்வு',
  signOut: 'வெளியேறு',
  explanationLanguage: 'விளக்க மொழி',
  workbench: 'ஆவண பணிமேடை',
  workbenchPrivacy:
    'மேகக்கணினிக்கு அனுப்புவதற்கு முன்பே தனிப்பட்ட அடையாளங்கள் உங்கள் உலாவியில் தீர்மானகரமாக மறைக்கப்படுகின்றன.',
  agreementTitle: 'ஒப்பந்தத் தலைப்பு',
  governingJurisdiction: 'நீதித்துறை எல்லை',
  wordsToMask: 'மறைக்க வேண்டிய சொற்கள் (அமர்வு மட்டும், மேக கோரிக்கைக்கு முன்)',
  wordsToMaskHint:
    'கமாவால் பிரிக்கப்பட்ட பெயர்கள். முழு சொல், எழுத்து வேறுபாடு இல்லாத பொருத்தங்கள் [NAME_1], [NAME_2] ஆக மாறும்... இந்த உலாவி தாவலின் நினைவகத்தில் மட்டுமே சேமிக்கப்படும்.',
  wordsToMaskPlaceholder: 'மறைக்க வேண்டிய சொற்கள் (எ.கா. John Tan, ABC Sdn Bhd)',
  loadSample: 'மாதிரி வாடகை ஏற்று',
  uploadPdfTxt: 'PDF / TXT பதிவேற்று',
  extractingPdf: 'PDF பிரித்தெடுக்கிறது...',
  scanContractPhoto: 'ஒப்பந்த புகைப்படத்தை ஸ்கேன்',
  piiShield: 'PII கவசம்',
  chars: 'எழுத்துகள்',
  rawInput: 'மூல உள்ளீடு',
  redactedPreview: 'மறைக்கப்பட்ட முன்னோட்டம் (பாதுகாப்பான சுமை)',
  noTextEntered: 'இன்னும் ஒப்பந்த உரை உள்ளிடப்படவில்லை.',
  contractPlaceholder:
    'வாடகை, வேலை அல்லது வணிக ஒப்பந்த பிரிவுகளை இங்கே ஒட்டவும், PDF ஐ உள்ளூரில் பதிவேற்றவும், அல்லது ஒப்பந்த புகைப்படத்தை ஸ்கேன் செய்யவும்...',
  clearDocument: 'ஆவணத்தை அழி',
  runAudit: 'பிரிவுகளை ஆய்வு செய்',
  auditing: 'பிரிவுகளை ஆய்வு செய்கிறது...',
  mykad: 'MyKad',
  passports: 'கடவுச்சீட்டுகள்',
  emails: 'மின்னஞ்சல்கள்',
  phones: 'தொலைபேசிகள்',
  bankAccts: 'வங்கி கணக்குகள்',
  addresses: 'முகவரிகள்',
  regIds: 'பதிவு எண்கள்',
  maskedNames: 'மறைக்கப்பட்ட பெயர்கள்',
  auditQueued: 'வரிசையில்',
  auditingClause: 'பிரிவு ஆய்வு செய்யப்படுகிறது...',
  auditComplete: 'ஆய்வு முடிந்தது',
  clause: 'பிரிவு',
  highRisk: 'அதிக ஆபத்து',
  mediumRisk: 'நடுத்தர ஆபத்து',
  lowRisk: 'குறைந்த ஆபத்து',
  onDevice: 'சாதனத்தில்',
  inCloud: 'மேகத்தில்',
  piiMasked: 'PII மறைக்கப்பட்டது',
  listen: 'கேள்',
  stop: 'நிறுத்து',
  verifiedSources: 'சரிபார்க்கப்பட்ட ஆதாரங்கள்:',
  voiceUnavailable:
    'இந்த சாதனத்தில் {lang} குரல் நிறுவப்படவில்லை; ஆடியோ ஆங்கிலத்திற்கு திரும்பி புரியாததாக இருக்கும். {lang} குரல் தொகுப்பை நிறுவவும் (Windows: அமைப்புகள் > நேரம் & மொழி > பேச்சு) மற்றும் பக்கத்தை மீண்டும் ஏற்றவும், அல்லது உரையைப் படிக்கவும்.',
  draftCounterClause: 'எதிர் பிரிவை வரைவு செய் (மேகம்)',
  regenCounterClause: 'எதிர் பிரிவை மீண்டும் உருவாக்கு',
  draftingRedline: 'திருத்தம் வரையப்படுகிறது...',
  inspectRedactedSource: 'மறைக்கப்பட்ட பிரிவு மூலத்தை ஆய்வு செய்',
  hideRedactedSource: 'மறைக்கப்பட்ட பிரிவு மூலத்தை மறை',
  redlineComparison: 'திருத்த ஒப்பீடு',
  copyClause: 'பிரிவை நகலெடு',
  copiedClause: 'பிரிவு நகலெடுக்கப்பட்டது',
  originalClause: 'அசல் பிரிவு (மறைக்கப்பட்டது)',
  recommendedClause: 'பரிந்துரைக்கப்பட்ட நியாயமான பிரிவு',
  legalConcern: 'சட்ட அக்கறை: ',
  serverPiiScrubbed: 'சேவையக PII அகற்றப்பட்டது',
  saveRedactedAudit: 'மறைக்கப்பட்ட ஆய்வை சேமி',
  saving: 'சேமிக்கிறது...',
  all: 'அனைத்தும்',
  demoBanner:
    'டெமோ பயன்முறை செயலில்: சரிபார்க்கப்பட்ட சட்ட இணைப்புகளுடன் 6 பிரிவு மலேசிய வாடகை ஒப்பந்தம் ஏற்றப்பட்டது \u2014 எந்த நெட்வொர்க் அழைப்பும் செய்யப்படவில்லை.',
  demoOfflineNotice: 'டெமோ பயன்முறை ஆஃப்லைன்: நேரடி மேக எதிர் பிரிவுகளை வரைய டெமோ பயன்முறையை முடக்கவும்.',
  reRunHint: 'மொழி மாறியது. விளக்கங்கள் மற்றும் ஒலி இந்த மொழியில் வர ஆய்வை மீண்டும் இயக்கவும்.',
  allTab: 'அனைத்தும்',
  highTab: 'அதிக ஆபத்து',
  mediumTab: 'நடுத்தர ஆபத்து',
  lowTab: 'குறைந்த ஆபத்து',
  footerTagline: 'ClauseGuard · கசிவில்லாத கலப்பு ஒப்பந்த நுண்ணறிவு',
  footerPrivacy:
    'மறைக்கப்படாத MyKad, கடவுச்சீட்டு, தொலைபேசி, மின்னஞ்சல், வங்கி மற்றும் முகவரி பதிவுகள் உங்கள் உலாவியை விட்டு வெளியேறாது.',
  languageNames: 'தமிழ்',
};

const DICTIONARIES: Record<ExplanationLanguage, Dictionary> = { en, ms, zh, ta };

export function t(lang: ExplanationLanguage, key: TranslationKey): string {
  return DICTIONARIES[lang][key] ?? DICTIONARIES.en[key];
}

export function tFill(
  lang: ExplanationLanguage,
  key: TranslationKey,
  values: Record<string, string>,
): string {
  let text = t(lang, key);
  for (const [name, value] of Object.entries(values)) {
    text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), value);
  }
  return text;
}

export const SPEECH_LANGUAGE_NAMES: Record<ExplanationLanguage, string> = {
  en: 'English',
  ms: 'Bahasa Melayu',
  zh: '中文',
  ta: 'தமிழ்',
};
