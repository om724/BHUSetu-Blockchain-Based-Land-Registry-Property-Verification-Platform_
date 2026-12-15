export const TRANSLATIONS = {
  en: {
    heroTitle: "India's Land Records, Reimagined.",
    heroSub: "Secure ownership. Transparent transactions. Verifiable records.",
    heroDesc: "Eliminating land fraud across India with cryptographic proof anchoring, AI document verification, interactive GIS cadastral boundaries, and multi-role institutional workflow.",
    verifyProperty: "Verify Property",
    searchPlaceholder: "Enter Property ID (e.g. BH-IND-MH-00001284) or Survey # (142/3)...",
    navHome: "Portal Home",
    navPassport: "Land Passport",
    navGIS: "GIS Cadastral Map",
    navOCR: "Document OCR",
    navDisputes: "Dispute Center",
    navCommand: "Government Command",
    navAudit: "Public Audit Ledger",
    navSuccession: "Succession Manager",
    passportTitle: "BHUSetu Digital Property Passport",
    riskScoreLabel: "AI Fraud Risk Score",
    cleanTitle: "Clean Title (No Active Liens)",
    verifiedOfficer: "Verified by Sub-Registrar & Survey Officer",
    disputeActive: "Active Dispute Case Under Review"
  },
  hi: {
    heroTitle: "भारत के भूमि रिकॉर्ड, नए युग में।",
    heroSub: "सुरक्षित स्वामित्व। पारदर्शी लेनदेन। सत्यापन योग्य रिकॉर्ड।",
    heroDesc: "क्रिप्टोग्राफिक ब्लॉकचेन एंकरिंग, एआई दस्तावेज़ सत्यापन और जीआईएस भू-मानचित्र के साथ भारत में भूमि धोखाधड़ी को समाप्त करना।",
    verifyProperty: "संपत्ति सत्यापित करें",
    searchPlaceholder: "संपत्ति आईडी (उदा. BH-IND-MH-00001284) या सर्वेक्षण संख्या दर्ज करें...",
    navHome: "पोर्टल होम",
    navPassport: "डिजिटल लैंड पासपोर्ट",
    navGIS: "जीआईएस मानचित्र",
    navOCR: "दस्तावेज़ ओसीआर",
    navDisputes: "विवाद केंद्र",
    navCommand: "सरकारी कमान केंद्र",
    navAudit: "सार्वजनिक ऑडिट लेज़र",
    navSuccession: "उत्तराधिकार प्रबंधक",
    passportTitle: "भू-सेतु डिजिटल संपत्ति पासपोर्ट",
    riskScoreLabel: "एआई धोखाधड़ी जोखिम स्कोर",
    cleanTitle: "स्वच्छ शीर्षक (कोई सक्रिय ग्रहणाधिकार नहीं)",
    verifiedOfficer: "उप-पंजीयक और सर्वेक्षण अधिकारी द्वारा सत्यापित",
    disputeActive: "सक्रिय विवाद मामला समीक्षाधीन"
  },
  mr: {
    heroTitle: "भारताचे जमीन दस्तऐवज, नव्या युगात।",
    heroSub: "सुरक्षित मालकी. पारदर्शक व्यवहार. पडताळणीयोग्य नोंदी.",
    heroDesc: "क्रिप्टोग्राफिक ब्लॉकचेन, एआय दस्तऐवज पडताळणी आणि जीआयएस भू-नकाशाद्वारे जमिनीतील फसवणूक पूर्णपणे रोखणे.",
    verifyProperty: "मालमत्ता पडताळा",
    searchPlaceholder: "मालमत्ता आयडी (उदा. BH-IND-MH-00001284) किंवा सर्व्हे नंबर टाका...",
    navHome: "मुख्य पोर्टल",
    navPassport: "डिजिटल लँड पासपोर्ट",
    navGIS: "जीआयएस नकाशा",
    navOCR: "दस्तऐवज ओसीआर",
    navDisputes: "तक्रार निवारण केंद्र",
    navCommand: "शासकीय आदेश केंद्र",
    navAudit: "सार्वजनिक ऑडिट वही",
    navSuccession: "वारस हक्क व्यवस्थापक",
    passportTitle: "भू-सेतू डिजिटल मालमत्ता पासपोर्ट",
    riskScoreLabel: "एआय फसवणूक धोका गुण",
    cleanTitle: "निर्दोष हक्कपत्र (कोणताही बोजा नाही)",
    verifiedOfficer: "दुय्यम निबंधक व भूमी अभिलेख अधिकाऱ्याकडून प्रमाणित",
    disputeActive: "सक्रिय तक्रार प्रकरण पुनरावलोकनाधीन"
  }
};

export function getTranslation(lang, key) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['en'];
  return dict[key] || TRANSLATIONS['en'][key] || key;
}
