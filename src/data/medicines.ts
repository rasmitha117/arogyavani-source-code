import type { ReferenceMedicine } from '../types/index.js';

export const REFERENCE_MEDICINES: ReferenceMedicine[] = [
  {
    id: 'paracetamol',
    category: 'Fever & Mild Pain',
    availability: 'Common OTC',
    name: 'Paracetamol (Acetaminophen)',
    nameTe: 'పారాసిటమాల్',
    uses: 'Used to temporarily reduce mild-to-moderate fever and relieve headaches, body aches, or toothache.',
    precautions:
      'Avoid taking two different cold/fever medicines that both contain paracetamol. People with liver disease or heavy alcohol use must check with a doctor first.',
    whenToSeeDoctor:
      'Fever lasting over 3 days, above 103°F (39.4°C), severe rash, yellowing of eyes, or fever in an infant.',
    source: 'National Formulary of India / WHO Essential Medicines · Verified 2026',
  },
  {
    id: 'ors',
    category: 'Dehydration & Diarrhoea',
    availability: 'Common OTC',
    name: 'ORS (Oral Rehydration Salts)',
    nameTe: 'ఓఆర్ఎస్ (ORS) ఉప్పు-చక్కెర ద్రావణం',
    uses: 'Replaces water and essential salts lost during loose motions, vomiting, heat exhaustion, or heavy sweating.',
    precautions:
      'Mix one full packet in 1 litre of clean boiled-and-cooled drinking water (do not boil after mixing). Use within 24 hours.',
    whenToSeeDoctor:
      'Blood in stools, inability to keep fluids down, sunken eyes, extreme weakness, or no urination for 6+ hours.',
    source: 'WHO / NHM Essential Medicines List · Verified 2026',
  },
  {
    id: 'cetirizine',
    category: 'Allergy & Runny Nose',
    availability: 'Common OTC',
    name: 'Cetirizine',
    nameTe: 'సెటిరిజిన్',
    uses: 'Relieves sneezing, runny nose, itchy eyes, and mild skin allergy hives.',
    precautions:
      'May cause drowsiness — avoid driving or operating farm/heavy machinery after taking it. Check with a doctor in pregnancy or kidney issues.',
    whenToSeeDoctor:
      'Swelling of lips/face/tongue, throat tightness, or breathing trouble — call 108 immediately.',
    source: 'National Formulary of India · Verified 2026',
  },
  {
    id: 'pantoprazole',
    category: 'Acidity & Gastric Care',
    availability: 'Prescription only',
    name: 'Pantoprazole',
    nameTe: 'పాంటోప్రజోల్',
    uses: 'Reduces excess stomach acid in persistent acidity, heartburn, or doctor-prescribed stomach protection.',
    precautions:
      'Usually advised before breakfast, not meant for long-term self-medication without medical review.',
    whenToSeeDoctor:
      'Chest pain spreading to arm/jaw (call 108!), black tarry stools, blood vomiting, or difficulty swallowing.',
    source: 'National Formulary of India · Verified 2026',
  },
  {
    id: 'metformin',
    category: 'Blood Sugar Management',
    availability: 'Prescription only',
    name: 'Metformin (Diabetes — Doctor Guided)',
    nameTe: 'మెట్ఫార్మిన్ (మధుమేహం)',
    uses: 'Doctor-prescribed first-line medicine helping control blood sugar in Type 2 diabetes.',
    precautions:
      'Never start, stop, or change dosage on your own. Commonly taken with meals to protect the stomach. Monitor kidney health periodically.',
    whenToSeeDoctor:
      'Unusual weakness, fast breathing, persistent vomiting, or very low/high sugar readings.',
    source: 'ICMR Diabetes Guidelines / NLEM · Verified 2026',
  },
  {
    id: 'ifa',
    category: 'Anaemia & Maternal Health',
    availability: 'Common OTC',
    name: 'Iron & Folic Acid (IFA) Tablets',
    nameTe: 'ఐరన్ & ఫోలిక్ యాసిడ్ మాత్రలు',
    uses: 'Provided free at PHCs and Anganwadis to prevent and treat low haemoglobin (anaemia) in women, adolescents, and pregnant mothers.',
    precautions:
      'Avoid taking with tea, coffee, or milk (they reduce absorption). Vitamin C foods like lemon or guava help iron absorb better.',
    whenToSeeDoctor:
      'Severe dizziness, breathlessness on slight walking, or persistent severe stomach pain.',
    source: 'Anaemia Mukt Bharat · NHM · Verified 2026',
  },
  {
    id: 'amoxicillin',
    category: 'Bacterial Infections Only',
    availability: 'Prescription only',
    name: 'Amoxicillin (Antibiotic — Caution)',
    nameTe: 'అమోక్సిసిలిన్ (యాంటీబయాటిక్ - జాగ్రత్త)',
    uses: 'Prescription antibiotic for specific bacterial infections ONLY. Does NOT work for viral cold, flu, or most seasonal fevers.',
    precautions:
      'NEVER buy or take antibiotics without a doctor’s prescription. If prescribed, complete the full course to prevent antibiotic resistance.',
    whenToSeeDoctor:
      'Skin rash, itching, face/throat swelling, or severe diarrhoea — stop and seek medical help immediately.',
    source: 'ICMR Antimicrobial Stewardship Guidelines · Verified 2026',
  },
];
