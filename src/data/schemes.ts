import type { HealthScheme } from '../types/index.js';

export const HEALTH_SCHEMES: HealthScheme[] = [
  {
    id: 'pm-jay',
    category: 'Health Insurance',
    verifiedLabel: 'Verified 2026',
    title: 'Ayushman Bharat PM-JAY',
    titleTe: 'ఆయుష్మాన్ భారత్ (PM-JAY)',
    description:
      'Free cashless secondary and tertiary hospitalization up to ₹5,00,000 per eligible family each year at empanelled government and private hospitals.',
    eligibility:
      'Economically vulnerable families, SECC-listed households, and all senior citizens aged 70+ under the expanded scheme.',
    whereToGo:
      'Nearest PHC, Village/Ward Secretariat, or Arogyamithra desk at any government hospital.',
    helpfulDocuments: 'Aadhaar Card, Ration Card / Family ID, Mobile number for OTP',
    helpline: '14555',
    voicePrompt: 'Explain Ayushman Bharat PM-JAY eligibility and how to apply.',
  },
  {
    id: 'aarogyasri',
    category: 'Health Insurance',
    verifiedLabel: 'Verified 2026',
    title: 'Dr. NTR Vaidya Seva / Rajiv Aarogyasri',
    titleTe: 'ఎన్టీఆర్ వైద్య సేవ / రాజీవ్ ఆరోగ్యశ్రీ',
    description:
      'Cashless specialty treatment, surgeries, follow-up medicines, and post-operative allowance for white ration card families in Andhra Pradesh and Telangana.',
    eligibility:
      'Families holding valid White Ration Card / BPL Health Card in AP or Telangana.',
    whereToGo:
      'Aarogyamithra helpdesk inside any empanelled hospital or nearest PHC.',
    helpfulDocuments: 'Aarogyasri / Health Card, Ration Card, Aadhaar Card',
    helpline: '104',
    voicePrompt: 'How can I use Dr. NTR Vaidya Seva or Rajiv Aarogyasri?',
  },
  {
    id: 'indradhanush',
    category: 'Vaccination',
    verifiedLabel: 'Verified 2026',
    title: 'Mission Indradhanush Free Immunization',
    titleTe: 'మిషన్ ఇంద్రధనుష్ ఉచిత టీకాల కార్యక్రమం',
    description:
      '100% free routine vaccines for children (0–5 years) and pregnant women protecting against 12 preventable diseases including Polio, Measles, Diphtheria, Hepatitis B, and Tetanus.',
    eligibility:
      'All infants, children under 5, and pregnant women regardless of income.',
    whereToGo:
      'Every Wednesday & Saturday at Village Health Sub-Centres, Anganwadis, and PHCs.',
    helpfulDocuments:
      'Mother & Child Protection (MCP) Card (helpful, not mandatory for first dose)',
    helpline: '104',
    voicePrompt: 'What free vaccinations are available under Mission Indradhanush?',
  },
  {
    id: 'jsy',
    category: 'Maternal & Child',
    verifiedLabel: 'Verified 2026',
    title: 'Janani Suraksha Yojana (JSY) & Maternal Care',
    titleTe: 'జననీ సురక్ష యోజన (మాతృత్వ సహాయం)',
    description:
      'Free antenatal checkups, iron/calcium supplements, safe institutional delivery at government hospitals, free ambulance drop, and financial cash assistance for mothers.',
    eligibility:
      'Pregnant women delivering in government or accredited health facilities.',
    whereToGo: 'ASHA Worker, ANM at Village Sub-Centre, or nearest PHC.',
    helpfulDocuments:
      'MCP Card, Aadhaar Card, Bank Passbook copy for direct transfer',
    helpline: '104',
    voicePrompt: 'Tell me about Janani Suraksha Yojana maternal care benefits.',
  },
  {
    id: 'jan-aushadhi',
    category: 'Low-Cost Medicines',
    verifiedLabel: 'Verified 2026',
    title: 'Jan Aushadhi Kendras (Generic Medicines)',
    titleTe: 'జన ఔషధి కేంద్రాలు (తక్కువ ధర మందులు)',
    description:
      'Quality-tested generic medicines sold at 50% to 90% lower prices than branded equivalents for diabetes, blood pressure, infections, and daily care.',
    eligibility:
      'Open to every citizen — no ration card or income proof required.',
    whereToGo:
      'Nearest Pradhan Mantri Bhartiya Jan Aushadhi Kendra (PMBJK) or hospital counter.',
    helpfulDocuments:
      'Doctor prescription recommended for prescription medicines',
    helpline: '1800-180-8080',
    voicePrompt: 'How do Jan Aushadhi Kendras help reduce medicine costs?',
  },
  {
    id: 'ncd-screening',
    category: 'Free Screening',
    verifiedLabel: 'Verified 2026',
    title: 'Free PHC NCD Screening Camps (BP, Sugar & Oral)',
    titleTe: 'పీహెచ్సీ ఉచిత బీపీ, షుగర్ పరీక్ష శిబిరాలు',
    description:
      'Free blood pressure check, fasting/random blood glucose screening, basic oral/breast/cervical screening, and free monthly refill medicines at PHCs.',
    eligibility: 'Recommended for all adults aged 30 and above.',
    whereToGo:
      'Local PHC, Urban PHC, or Ayushman Arogya Mandir (Health & Wellness Centre).',
    helpfulDocuments:
      'Aadhaar Card or Phone Number for ABHA health ID (optional)',
    helpline: '104',
    voicePrompt: 'Where can I get free BP and blood sugar screening at a PHC?',
  },
  {
    id: 'tb-elimination',
    category: 'Free Screening',
    verifiedLabel: 'Verified 2026',
    title: 'National TB Elimination (Free Testing & Nutrition)',
    titleTe: 'క్షయ (TB) ఉచిత పరీక్షలు & పోషకాహార సహాయం',
    description:
      'Free sputum/X-ray TB testing, free complete medicine course, and ₹1,000 monthly Direct Benefit Transfer (Ni-kshay Poshan Yojana) for nutrition during treatment.',
    eligibility:
      'Anyone with persistent cough lasting more than 2 weeks, fever, or unexplained weight loss.',
    whereToGo: 'Nearest PHC / CHC Microscopy Centre or ask your ASHA worker.',
    helpfulDocuments: 'Aadhaar Card and Bank Account for nutrition allowance',
    helpline: '1800-11-6666',
    voicePrompt: 'How does free TB testing and nutrition support work?',
  },
];
