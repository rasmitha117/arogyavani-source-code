import { HEALTH_SCHEMES } from '../src/data/schemes.js';
import { REFERENCE_MEDICINES } from '../src/data/medicines.js';
import { HELPLINES } from '../src/data/helplines.js';
import { VERIFIED_FACILITIES } from '../src/data/facilities.js';
import type {
  ApiVoiceChatResponse,
  LanguageMode,
  MedicineApiResponse,
  ResolvedLanguage,
} from '../src/types/index.js';

const TELUGU_REGEX = /[\u0C00-\u0C7F]/;

const TENGLISH_HINTS = [
  'naaku',
  'naku',
  'nenu',
  'undi',
  'unnadi',
  'ekkada',
  'cheyali',
  'jwaram',
  'noppi',
  'daggu',
  'jalubu',
  'chati',
  'swasa',
  'safe aa',
  'teesukovaccha',
  'ga undi',
  'daggara',
  'mandulu',
];

const EMERGENCY_TERMS = [
  'chest pain',
  'heart attack',
  'breathing trouble',
  'shortness of breath',
  'cannot breathe',
  "can't breathe",
  'difficulty breathing',
  'unconscious',
  'fainted',
  'stroke',
  'paralysis',
  'heavy bleeding',
  'severe bleeding',
  'seizure',
  'fits',
  'snake bite',
  'poison',
  'chati noppi',
  'swasa ibbandi',
  'oopiri',
  'ఛాతీ నొప్పి',
  'శ్వాస ఇబ్బంది',
  'ఊపిరి',
  'స్పృహ',
  'రక్తస్రావం',
  'పక్షవాతం',
  'పాము కాటు',
];

export function detectLanguageServer(text: string, mode: LanguageMode): ResolvedLanguage {
  if (mode !== 'auto') return mode;
  if (TELUGU_REGEX.test(text)) return 'te';
  const lower = text.toLowerCase();
  if (TENGLISH_HINTS.some((kw) => lower.includes(kw))) return 'tenglish';
  return 'en';
}

export function checkEmergency(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_TERMS.some((term) => lower.includes(term));
}

export function buildKnowledgeContext(): string {
  const schemesText = HEALTH_SCHEMES.map(
    (s) => `- ${s.title} (${s.titleTe}): ${s.description} Eligibility: ${s.eligibility} Helpline: ${s.helpline}`
  ).join('\n');

  const medsText = REFERENCE_MEDICINES.map(
    (m) => `- ${m.name} (${m.nameTe}): Uses: ${m.uses} Precautions: ${m.precautions}`
  ).join('\n');

  const helplinesText = HELPLINES.map(
    (h) => `- ${h.number} (${h.name}): ${h.description}`
  ).join('\n');

  return `Verified Government Schemes:\n${schemesText}\n\nVerified Essential Medicines:\n${medsText}\n\nVerified Helplines:\n${helplinesText}`;
}

export function buildFallbackChatResponse(
  query: string,
  languageMode: LanguageMode
): ApiVoiceChatResponse {
  const detected = detectLanguageServer(query, languageMode);
  const lower = query.toLowerCase();
  const isEmergency = checkEmergency(query);

  if (isEmergency) {
    if (detected === 'te') {
      return {
        heardText: query,
        answer:
          'ఇది తక్షణ వైద్య అత్యవసర పరిస్థితి కావచ్చు. దయచేసి వెంటనే 108 అంబులెన్స్‌కు కాల్ చేయండి. అన్ని పనులు ఆపి ప్రశాంతంగా కూర్చోండి, బిగుతుగా ఉన్న బట్టలను వదులు చేయండి మరియు కుటుంబ సభ్యులకు తెలియజేయండి. మీరే వాహనం నడిపి ఆసుపత్రికి వెళ్లకండి.',
        spokenText:
          'ఇది అత్యవసర పరిస్థితి కావచ్చు. వెంటనే 108 అంబులెన్స్‌కు కాల్ చేయండి. ప్రశాంతంగా కూర్చోండి.',
        detectedLanguage: 'te',
        intent: 'Emergency triage',
        sourcesUsed: ['108 Emergency Medical Services Protocol'],
        isEmergency: true,
        confidence: 'high',
        suggestedAction: 'Call 108 immediately and sit upright calmly.',
        suggestedTab: 'helplines',
        followUpQuestions: ['దగ్గరి ప్రభుత్వ ఆసుపత్రి ఎక్కడ?', '108 నంబర్‌కు ఎలా కాల్ చేయాలి?'],
        disclaimer: 'అత్యవసర పరిస్థితులలో వెంటనే 108 కు కాల్ చేయండి.',
        emergencyReason:
          'ఛాతీ నొప్పి లేదా శ్వాస ఇబ్బందికి తక్షణ ఆసుపత్రి వైద్యం అవసరం కావచ్చు.',
        lastUpdated: 'Verified 2026',
        mode: 'fallback',
      };
    }

    if (detected === 'tenglish') {
      return {
        heardText: query,
        answer:
          'Idi medical emergency kaavachu. Dayachesi ventane 108 ambulance ki call cheyandi. Chesina pani aapi prashantanga koorchondi, tight clothes loose cheyandi, mariyu family member ki cheppandi. Meeru swayanga drive chesi hospital ki vellakandi.',
        spokenText:
          'Idi emergency kaavachu. Ventane 108 ambulance ki call cheyandi.',
        detectedLanguage: 'tenglish',
        intent: 'Emergency triage',
        sourcesUsed: ['108 Emergency Medical Services Protocol'],
        isEmergency: true,
        confidence: 'high',
        suggestedAction: 'Call 108 immediately and sit upright calmly.',
        suggestedTab: 'helplines',
        followUpQuestions: [
          'Nearest government hospital ekkada undi?',
          '104 helpline ela help chesthundi?',
        ],
        disclaimer: 'Medical emergency lo late cheyakunda 108 ki call cheyandi.',
        emergencyReason:
          'Chest pain leda breathing trouble ki urgent emergency hospital care avasaram.',
        lastUpdated: 'Verified 2026',
        mode: 'fallback',
      };
    }

    return {
      heardText: query,
      answer:
        'These symptoms may indicate a medical emergency. Please call 108 immediately for a free ambulance. Stop physical activity, sit upright calmly, loosen tight clothing, and alert a family member or neighbour. Do not attempt to drive yourself to the hospital.',
      spokenText:
        'Please call 108 immediately for an ambulance. Sit upright calmly and do not drive yourself.',
      detectedLanguage: 'en',
      intent: 'Emergency triage',
      sourcesUsed: ['108 Emergency Medical Services Protocol'],
      isEmergency: true,
      confidence: 'high',
      suggestedAction: 'Call 108 immediately and sit upright calmly.',
      suggestedTab: 'helplines',
      followUpQuestions: [
        'Where is the nearest government hospital?',
        'What free emergency helplines are available?',
      ],
      disclaimer: 'For emergencies, always call 108 immediately.',
      emergencyReason:
        'Chest pain or breathing trouble may require immediate emergency care. Do not wait.',
      lastUpdated: 'Verified 2026',
      mode: 'fallback',
    };
  }

  // Medicine query check
  const matchedMed = REFERENCE_MEDICINES.find(
    (m) =>
      lower.includes(m.id) ||
      lower.includes(m.name.split(' ')[0].toLowerCase()) ||
      lower.includes(m.nameTe.toLowerCase())
  );

  if (matchedMed) {
    if (detected === 'tenglish') {
      return {
        heardText: query,
        answer: `${matchedMed.name} (${matchedMed.nameTe}): ${matchedMed.uses} Jagratta: ${matchedMed.precautions} Doctor ni eppudu kalavali: ${matchedMed.whenToSeeDoctor} Personal advice kosam mee local PHC doctor ni leda 104 helpline ni adagandi.`,
        spokenText: `${matchedMed.name}. ${matchedMed.uses} ${matchedMed.precautions}`,
        detectedLanguage: 'tenglish',
        intent: 'Medicine safety',
        sourcesUsed: [matchedMed.name, '104 Health Advice'],
        isEmergency: false,
        confidence: 'high',
        suggestedAction: 'Open Medicine Safety',
        suggestedTab: 'medicines',
        followUpQuestions: [
          'How many days have the symptoms lasted?',
          'Are you taking any other medicines?',
        ],
        disclaimer:
          'General guidance only. Consult a doctor or call 104 for personal medical advice.',
        lastUpdated: 'Verified 2026',
        mode: 'fallback',
      };
    }

    if (detected === 'te') {
      return {
        heardText: query,
        answer: `${matchedMed.name} (${matchedMed.nameTe}): ${matchedMed.uses} జాగ్రత్తలు: ${matchedMed.precautions} ఎప్పుడు డాక్టర్‌ను సంప్రదించాలి: ${matchedMed.whenToSeeDoctor} వ్యక్తిగత సలహా కోసం మీ దగ్గరి PHC డాక్టర్‌ను లేదా 104 హెల్ప్‌లైన్‌ను సంప్రదించండి.`,
        spokenText: `${matchedMed.nameTe}. ${matchedMed.uses}`,
        detectedLanguage: 'te',
        intent: 'Medicine safety',
        sourcesUsed: [matchedMed.name, '104 Health Advice'],
        isEmergency: false,
        confidence: 'high',
        suggestedAction: 'Open Medicine Safety',
        suggestedTab: 'medicines',
        followUpQuestions: ['జ్వరం ఎన్ని రోజులుగా ఉంది?', 'ఇతర మందులు ఏవైనా వాడుతున్నారా?'],
        disclaimer: 'సాధారణ అవగాహన కోసం మాత్రమే. డాక్టర్‌ను లేదా 104 ను సంప్రదించండి.',
        lastUpdated: 'Verified 2026',
        mode: 'fallback',
      };
    }

    return {
      heardText: query,
      answer: `${matchedMed.name} (${matchedMed.category}): ${matchedMed.uses} Precautions: ${matchedMed.precautions} See a doctor if: ${matchedMed.whenToSeeDoctor} For personal dosage advice, consult your nearest PHC doctor or call the free 104 health helpline.`,
      spokenText: `${matchedMed.name}. ${matchedMed.uses} ${matchedMed.precautions}`,
      detectedLanguage: 'en',
      intent: 'Medicine safety',
      sourcesUsed: [matchedMed.name, '104 Health Information Helpline'],
      isEmergency: false,
      confidence: 'high',
      suggestedAction: 'Open Medicine Safety',
      suggestedTab: 'medicines',
      followUpQuestions: [
        'How long have the symptoms lasted?',
        'Are you taking any other medicines?',
      ],
      disclaimer:
        'General guidance only. Consult a doctor or call 104 for personal medical advice.',
      lastUpdated: 'Verified 2026',
      mode: 'fallback',
    };
  }

  // Scheme / vaccination query
  if (
    lower.includes('scheme') ||
    lower.includes('vaccin') ||
    lower.includes('ayushman') ||
    lower.includes('aarogyasri') ||
    lower.includes('free') ||
    lower.includes('పథక') ||
    lower.includes('టీకా')
  ) {
    return {
      heardText: query,
      answer:
        'You can access several free government healthcare schemes: Ayushman Bharat PM-JAY (up to ₹5 lakh cashless hospitalization, helpline 14555), Dr. NTR Vaidya Seva / Rajiv Aarogyasri (AP/TS cashless specialty care, helpline 104), Mission Indradhanush (free routine vaccines for children 0–5 and pregnant women every Wednesday & Saturday at PHCs/Anganwadis), and free BP/Sugar NCD screening camps at PHCs.',
      spokenText:
        'Free government schemes include Ayushman Bharat PM-JAY, Aarogyasri, Mission Indradhanush free vaccines, and free BP and sugar screening at your local PHC.',
      detectedLanguage: detected,
      intent: 'Government schemes & vaccination',
      sourcesUsed: ['PM-JAY (14555)', 'Aarogyasri (104)', 'Mission Indradhanush'],
      isEmergency: false,
      confidence: 'high',
      suggestedAction: 'Browse Free Schemes',
      suggestedTab: 'schemes',
      followUpQuestions: [
        'What documents are needed for Ayushman Bharat?',
        'Where is the nearest PHC for free vaccines?',
      ],
      disclaimer:
        'Verify eligibility at your nearest Village/Ward Secretariat or Arogyamithra desk.',
      lastUpdated: 'Verified 2026',
      mode: 'fallback',
    };
  }

  // Fever / PHC query
  if (
    lower.includes('fever') ||
    lower.includes('jwaram') ||
    lower.includes('జ్వరం') ||
    lower.includes('phc') ||
    lower.includes('hospital')
  ) {
    const nearest = VERIFIED_FACILITIES[0];
    if (detected === 'te') {
      return {
        heardText: query,
        answer: `జ్వరం ఉంటే విశ్రాంతి తీసుకోండి, తగినంత మంచినీరు, కొబ్బరి నీళ్లు లేదా ORS త్రాగండి మరియు నుదుటిపై గోరువెచ్చని తడి బట్ట వేయండి. జ్వరం 48–72 గంటలకు పైగా ఉంటే ఉచిత పరీక్ష కోసం దగ్గరి PHC (${nearest.name}) కు వెళ్లండి లేదా 104 కు కాల్ చేయండి. శ్వాస ఇబ్బంది, గందరగోళం లేదా తీవ్రమైన తలనొప్పి ఉంటే వెంటనే 108 కు కాల్ చేయండి.`,
        spokenText:
          'జ్వరం ఉంటే విశ్రాంతి తీసుకోండి మరియు తగినంత నీరు లేదా ఓఆర్ఎస్ త్రాగండి. రెండు రోజులకు పైగా ఉంటే దగ్గరి పీహెచ్సీకి వెళ్లండి.',
        detectedLanguage: 'te',
        intent: 'Symptom guidance & PHC lookup',
        sourcesUsed: ['MoHFW Standard Treatment Guidelines', nearest.name],
        isEmergency: false,
        confidence: 'high',
        suggestedAction: 'Find Nearby Hospitals',
        suggestedTab: 'hospitals',
        followUpQuestions: ['దగ్గరి PHC టైమింగ్స్ ఏమిటి?', 'పారాసిటమాల్ సురక్షితమేనా?'],
        disclaimer: 'సాధారణ అవగాహన కోసం మాత్రమే — ఇది వైద్య నిర్ధారణ కాదు.',
        lastUpdated: 'Verified 2026',
        mode: 'fallback',
      };
    }

    return {
      heardText: query,
      answer: `For fever, rest in a well-ventilated room, drink clean water, coconut water, or ORS, and use a lukewarm damp cloth if feeling hot. If fever lasts longer than 48–72 hours, visit your nearest PHC (${nearest.name}, Mon–Sat 9 AM–4 PM) for a free checkup, or call 104. Seek urgent care (call 108) for breathing trouble, confusion, seizures, rash, or fever in a baby under 3 months.`,
      spokenText:
        'Rest and drink plenty of water or ORS. Visit your nearest PHC if fever lasts beyond 48 to 72 hours, and call 108 for any warning signs.',
      detectedLanguage: detected,
      intent: 'Symptom guidance & PHC lookup',
      sourcesUsed: ['MoHFW Standard Treatment Guidelines', nearest.name],
      isEmergency: false,
      confidence: 'high',
      suggestedAction: 'Find Nearby Hospitals',
      suggestedTab: 'hospitals',
      followUpQuestions: [
        'What are the warning signs for fever?',
        'Is Paracetamol safe for mild fever?',
      ],
      disclaimer:
        'General guidance only. Consult a qualified doctor or call 104 for personal medical advice.',
      lastUpdated: 'Verified 2026',
      mode: 'fallback',
    };
  }

  // Default helpful grounded response
  return {
    heardText: query,
    answer:
      'Thank you for asking Arogyavani. For safe next steps on symptoms, check the Quick Symptom Guidance section, locate a government PHC in the Hospitals tab, or explore Free Schemes and Medicine Safety under Health Info. You can also call the free 24/7 health helpline 104 for a doctor consultation, or 108 in any emergency.',
    spokenText:
      'You can check nearby government hospitals, free health schemes, or medicine safety here. Call 104 for free doctor advice or 108 for emergencies.',
    detectedLanguage: detected,
    intent: 'General health guidance',
    sourcesUsed: ['104 Health Advice Helpline', 'Verified Public Health Directory'],
    isEmergency: false,
    confidence: 'medium',
    suggestedAction: 'Open Hospitals & PHCs',
    suggestedTab: 'hospitals',
    followUpQuestions: [
      'What free vaccination drives and schemes are available?',
      'What is Paracetamol used for?',
    ],
    disclaimer:
      'General guidance only. Consult a doctor or call 104 for personal medical advice. (Tip: Add GEMINI_API_KEY in .env to enable live AI responses.)',
    lastUpdated: 'Verified 2026',
    mode: 'fallback',
  };
}

export function buildFallbackMedicine(query: string): MedicineApiResponse {
  const lower = query.trim().toLowerCase();
  const match = REFERENCE_MEDICINES.find(
    (m) =>
      m.name.toLowerCase().includes(lower) ||
      lower.includes(m.name.split(' ')[0].toLowerCase()) ||
      m.id === lower
  );

  if (match) {
    return {
      name: match.name.split(' (')[0],
      category: match.category,
      commonUses: match.uses,
      precautions: match.precautions,
      sideEffects:
        'Mild stomach upset, nausea, or allergic skin reactions may occur depending on the medicine and individual health.',
      whenToSeeDoctor: match.whenToSeeDoctor,
      storage:
        'Keep this medicine in a cool and dry place away from children and direct sunlight.',
      prescriptionRequired: match.availability === 'Prescription only',
      spokenSummary: `${match.name}. ${match.uses} ${match.precautions} ${match.whenToSeeDoctor}`,
      source: 'Arogyavani General Medicine Safety · Verify with Pharmacist/Doctor',
      lastUpdated: 'Verified 2026',
      mode: 'reference',
    };
  }

  return {
    name: query.trim() || 'Requested Medicine',
    category: 'General Medicine Lookup',
    commonUses:
      'Verified offline details for this specific medicine are not bundled yet. Configure GEMINI_API_KEY in .env for live medicine lookups, or ask a pharmacist/104 helpline doctor.',
    precautions:
      'Never start, stop, or adjust prescription medicines without checking with a qualified doctor or pharmacist.',
    sideEffects: 'Check the printed package leaflet for known side effects and warnings.',
    whenToSeeDoctor:
      'See a doctor right away if you notice a skin rash, swelling of face or lips, dizziness, or breathing trouble.',
    storage: 'Store in a cool, dry place away from children and direct sunlight.',
    prescriptionRequired: true,
    spokenSummary: `Verified offline details for ${query} are not bundled. Please consult your pharmacist or call 104 for safe medicine advice.`,
    source: 'Arogyavani General Medicine Safety · Verify with Pharmacist/Doctor',
    lastUpdated: 'Verified 2026',
    mode: 'fallback',
  };
}
