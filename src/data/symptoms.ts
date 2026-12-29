import type { QuickSymptom } from '../types/index.js';

export const QUICK_SYMPTOMS: QuickSymptom[] = [
  {
    id: 'fever',
    tabLabel: 'Fever',
    titleTe: 'జ్వరం',
    safeNextStepsHeading: 'Safe Next Steps · జ్వరం',
    safeNextSteps: [
      'Rest in a well-ventilated room and drink plenty of clean water, coconut water, or ORS.',
      'Use a lukewarm damp cloth on the forehead if feeling hot (avoid ice-cold water).',
      'Wear light cotton clothing and track temperature every 6 hours.',
      'Visit your nearest PHC if fever continues beyond 48–72 hours for a free malaria/dengue/blood check.',
    ],
    warningSignsHeading: 'Warning Signs (Seek Urgent Care / Call 108)',
    warningSigns: [
      'Breathing difficulty or fast breathing',
      'Confusion, seizures, or extreme drowsiness',
      'Bleeding gums/nose or pinpoint red spots',
      'Fever in a baby under 3 months',
      'Stiff neck or severe headache',
    ],
    urgentFooter:
      'Nearest PHC (9 AM–4 PM) for persistent fever. Call 108 immediately for any red flag.',
    source: 'Source: MoHFW Standard Treatment Guidelines',
    voiceButtonLabel: 'Ask Arogyavani by voice about Fever',
    voicePrompt: 'I have a fever. What are the safe next steps and when should I visit a PHC?',
  },
  {
    id: 'loose-motions',
    tabLabel: 'Loose Motions & Vomiting',
    titleTe: 'విరేచనాలు & వాంతులు',
    safeNextStepsHeading: 'Safe Next Steps · విరేచనాలు & వాంతులు',
    safeNextSteps: [
      'Start ORS (1 packet in 1 litre clean water) immediately in small, frequent sips.',
      'Continue light home food like rice gruel (ganji), dal water, curd rice, or banana.',
      'For breastfed infants, continue breastfeeding frequently alongside ORS if advised by ANM/ASHA.',
      'Wash hands thoroughly with soap after using the toilet and before preparing food.',
    ],
    warningSignsHeading: 'Warning Signs (Seek Urgent Care / Call 108)',
    warningSigns: [
      'No urination for 6+ hours',
      'Blood in stool',
      'Unable to drink any liquids due to vomiting',
      'Sunken eyes, dry mouth, or extreme limpness',
    ],
    urgentFooter:
      'Visit PHC or call 104 for advice. Call 108 for severe dehydration.',
    source: 'Source: WHO / NHM Diarrhoea Management',
    voiceButtonLabel: 'Ask Arogyavani by voice about Loose Motions & Vomiting',
    voicePrompt:
      'What should I do for loose motions and vomiting at home, and when is it urgent?',
  },
  {
    id: 'cough-cold',
    tabLabel: 'Cough & Cold',
    titleTe: 'దగ్గు & జలుబు',
    safeNextStepsHeading: 'Safe Next Steps · దగ్గు & జలుబు',
    safeNextSteps: [
      'Sip warm water, ginger-tulsi warm drink, or clear soup to soothe the throat.',
      'Try gentle steam inhalation with plain hot water (keep safe distance for children).',
      'Rest and avoid smoke, dust, or cold drafts.',
      'Do NOT self-medicate with leftover antibiotics.',
    ],
    warningSignsHeading: 'Warning Signs (Seek Urgent Care / Call 108)',
    warningSigns: [
      'Shortness of breath or chest tightness',
      'Coughing up blood',
      'Cough lasting more than 2 weeks (get free TB test at PHC)',
      'Blue lips or fast chest wall pulling in children',
    ],
    urgentFooter:
      'PHC OPD if cough lasts over 7–14 days. Call 108 immediately for breathing trouble.',
    source: 'Source: MoHFW / NTEP Cough Guidelines',
    voiceButtonLabel: 'Ask Arogyavani by voice about Cough & Cold',
    voicePrompt:
      'I have a cough and cold. What safe home care should I follow and when should I visit a PHC?',
  },
  {
    id: 'chest-pain',
    tabLabel: 'Chest Pain or Breathing Trouble',
    titleTe: 'ఛాతీ నొప్పి లేదా శ్వాస ఇబ్బంది',
    safeNextStepsHeading: 'Safe Next Steps · ఛాతీ నొప్పి లేదా శ్వాస ఇబ్బంది',
    safeNextSteps: [
      'Stop all physical activity immediately and sit upright calmly.',
      'Loosen tight clothing around the neck and chest.',
      'Do NOT try to drive yourself to the hospital.',
      'Call 108 ambulance immediately and inform a family member or neighbour.',
    ],
    warningSignsHeading: 'Warning Signs (Seek Urgent Care / Call 108)',
    warningSigns: [
      'Pressure/tightness in chest spreading to arm, jaw, or back',
      'Heavy sweating, nausea, or dizziness with chest pain',
      'Gasping for air or unable to speak full sentences',
    ],
    urgentFooter: 'Medical Emergency — Call 108 right away.',
    source: 'Source: Emergency Medical Services Protocol (108)',
    voiceButtonLabel:
      'Ask Arogyavani by voice about Chest Pain or Breathing Trouble',
    voicePrompt: 'నాకు ఛాతీ నొప్పి మరియు శ్వాస ఇబ్బంది ఉంది',
    isEmergencyDefault: true,
  },
];
