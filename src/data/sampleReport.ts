import type { ReportAnalysis, ResolvedLanguage } from '../types/index.js';

export const SAMPLE_BLOOD_REPORT: Record<ResolvedLanguage, ReportAnalysis> = {
  en: {
    documentType: 'Blood Test Report',
    summary:
      'Your test report shows that your blood sugar and blood pressure are a bit higher than normal. Your hemoglobin is lower than normal, which means you may have low blood. Please take this report to your doctor to talk about it.',
    spokenSummary:
      'Hello! Your report shows that your blood sugar and blood pressure need a little attention from your doctor. Let us review the details together.',
    findings: [
      {
        testName: 'Hemoglobin',
        observedValue: '10.4 g/dL',
        referenceRange: '12.0 - 15.5 g/dL',
        status: 'low',
        plainExplanation:
          'This shows the amount of red blood in your body. Your value is low, which means you might feel tired easily.',
      },
      {
        testName: 'Fasting Blood Glucose',
        observedValue: '142 mg/dL',
        referenceRange: '70 - 99 mg/dL',
        status: 'high',
        plainExplanation:
          'This checks the sugar in your blood in the morning before eating. Your value is high.',
      },
      {
        testName: 'HbA1c',
        observedValue: '6.7%',
        referenceRange: '< 5.7%',
        status: 'high',
        plainExplanation:
          'This shows your average blood sugar over the last three months. Your value is higher than normal.',
      },
      {
        testName: 'Total Cholesterol',
        observedValue: '188 mg/dL',
        referenceRange: '< 200 mg/dL',
        status: 'normal',
        plainExplanation:
          'This checks the fat in your blood. Your value is within the normal range.',
      },
      {
        testName: 'Blood Pressure',
        observedValue: '138/86 mmHg',
        referenceRange: '< 120/80 mmHg',
        status: 'high',
        plainExplanation:
          'This measures the pressure of blood pushing against your blood vessels. Your value is higher than normal.',
      },
      {
        testName: 'Serum Creatinine',
        observedValue: '0.9 mg/dL',
        referenceRange: '0.6 - 1.2 mg/dL',
        status: 'normal',
        plainExplanation:
          'This checks how well your kidneys are working. Your value is in the normal range.',
      },
    ],
    questionsForDoctor: [
      'Why is my blood sugar higher than normal?',
      'What can I do to bring my blood pressure down?',
      'Do I need to eat different foods or take medicine for my low hemoglobin?',
    ],
    urgentWarning: '',
    disclaimer:
      'This report explanation is for your information only and is not a medical diagnosis.',
    language: 'en',
    mode: 'sample',
  },
  te: {
    documentType: 'రక్త పరీక్ష నివేదిక (Blood Test Report)',
    summary:
      'మీ పరీక్ష నివేదిక ప్రకారం రక్తంలో చక్కెర (షుగర్) మరియు రక్తపోటు (బీపీ) సాధారణం కంటే కొద్దిగా ఎక్కువగా ఉన్నాయి. హిమోగ్లోబిన్ తక్కువగా ఉంది. దయచేసి ఈ నివేదికను మీ డాక్టర్‌కు చూపించి సలహా తీసుకోండి.',
    spokenSummary:
      'నమస్కారం! మీ నివేదికలో షుగర్ మరియు బీపీ సాధారణం కంటే కొంచెం ఎక్కువగా ఉన్నాయి, హిమోగ్లోబిన్ తక్కువగా ఉంది. వివరాలను డాక్టర్‌తో చర్చించండి.',
    findings: [
      {
        testName: 'Hemoglobin (హిమోగ్లోబిన్)',
        observedValue: '10.4 g/dL',
        referenceRange: '12.0 - 15.5 g/dL',
        status: 'low',
        plainExplanation:
          'ఇది మీ రక్తంలో ఉన్న ఆక్సిజన్ మోసుకెళ్లే ప్రోటీన్‌ను చూపుతుంది. ఇది తక్కువగా ఉన్నందున మీరు త్వరగా అలసిపోయే అవకాశం ఉంది.',
      },
      {
        testName: 'Fasting Blood Glucose (ఉదయం షుగర్)',
        observedValue: '142 mg/dL',
        referenceRange: '70 - 99 mg/dL',
        status: 'high',
        plainExplanation:
          'ఉదయం ఏమీ తినకముందు మీ రక్తంలో చక్కెర స్థాయిని చూపుతుంది. ఇది సాధారణం కంటే ఎక్కువగా ఉంది.',
      },
      {
        testName: 'HbA1c (3 నెలల సగటు షుగర్)',
        observedValue: '6.7%',
        referenceRange: '< 5.7%',
        status: 'high',
        plainExplanation:
          'గత మూడు నెలల మీ సగటు రక్త చక్కెర స్థాయిని చూపుతుంది. ఇది సాధారణం కంటే ఎక్కువగా ఉంది.',
      },
      {
        testName: 'Total Cholesterol (కొలెస్ట్రాల్)',
        observedValue: '188 mg/dL',
        referenceRange: '< 200 mg/dL',
        status: 'normal',
        plainExplanation:
          'ఇది మీ రక్తంలోని కొవ్వు స్థాయిని చూపుతుంది. మీ విలువ సాధారణ పరిధిలో ఉంది.',
      },
      {
        testName: 'Blood Pressure (రక్తపోటు / బీపీ)',
        observedValue: '138/86 mmHg',
        referenceRange: '< 120/80 mmHg',
        status: 'high',
        plainExplanation:
          'ఇది మీ రక్తనాళాలపై రక్తం కలుగజేసే ఒత్తిడిని కొలుస్తుంది. మీ బీపీ కొద్దిగా ఎక్కువగా ఉంది.',
      },
      {
        testName: 'Serum Creatinine (కిడ్నీ పనితీరు)',
        observedValue: '0.9 mg/dL',
        referenceRange: '0.6 - 1.2 mg/dL',
        status: 'normal',
        plainExplanation:
          'ఇది మీ కిడ్నీలు ఎంత బాగా పనిచేస్తున్నాయో చూపుతుంది. మీ విలువ సాధారణ పరిధిలో ఉంది.',
      },
    ],
    questionsForDoctor: [
      'నా రక్తంలో షుగర్ ఎందుకు ఎక్కువగా ఉంది?',
      'బీపీని తగ్గించుకోవడానికి నేను ఎలాంటి జాగ్రత్తలు తీసుకోవాలి?',
      'తక్కువ హిమోగ్లోబిన్ కోసం ఎలాంటి ఆహారం లేదా మాత్రలు అవసరం?',
    ],
    urgentWarning: '',
    disclaimer:
      'ఈ వివరణ కేవలం అవగాహన కోసం మాత్రమే — ఇది వైద్య నిర్ధారణ (డయాగ్నసిస్) కాదు.',
    language: 'te',
    mode: 'sample',
  },
  tenglish: {
    documentType: 'Blood Test Report',
    summary:
      'Mee test report lo blood sugar mariyu BP normal kanna konchem ekkuva ga unnayi. Hemoglobin normal kanna takkuva ga undi. Dayachesi ee report ni mee doctor ki choopinchi salahaa teesukondi.',
    spokenSummary:
      'Hello! Mee report lo sugar mariyu BP konchem ekkuva ga unnayi, hemoglobin takkuva ga undi. Doctor ni kalisi matladandi.',
    findings: [
      {
        testName: 'Hemoglobin',
        observedValue: '10.4 g/dL',
        referenceRange: '12.0 - 15.5 g/dL',
        status: 'low',
        plainExplanation:
          'Idi mee blood lo iron/red blood level choopisthundi. Takkuva ga undi kabatti tondaraga alasipoye chance undi.',
      },
      {
        testName: 'Fasting Blood Glucose',
        observedValue: '142 mg/dL',
        referenceRange: '70 - 99 mg/dL',
        status: 'high',
        plainExplanation:
          'Morning emi tinakunda blood sugar test idi. Normal kanna ekkuva ga undi.',
      },
      {
        testName: 'HbA1c',
        observedValue: '6.7%',
        referenceRange: '< 5.7%',
        status: 'high',
        plainExplanation:
          'Last 3 months average blood sugar idi. Normal kanna ekkuva ga undi.',
      },
      {
        testName: 'Total Cholesterol',
        observedValue: '188 mg/dL',
        referenceRange: '< 200 mg/dL',
        status: 'normal',
        plainExplanation:
          'Idi blood lo fat/cholesterol check chesthundi. Mee value normal range lo undi.',
      },
      {
        testName: 'Blood Pressure',
        observedValue: '138/86 mmHg',
        referenceRange: '< 120/80 mmHg',
        status: 'high',
        plainExplanation:
          'Blood vessels meeda pressure entha undo idi choopisthundi. Mee BP konchem high ga undi.',
      },
      {
        testName: 'Serum Creatinine',
        observedValue: '0.9 mg/dL',
        referenceRange: '0.6 - 1.2 mg/dL',
        status: 'normal',
        plainExplanation:
          'Kidney entha baga pani chesthundo idi choopisthundi. Mee value normal ga undi.',
      },
    ],
    questionsForDoctor: [
      'Naa blood sugar enduku ekkuva ga undi?',
      'BP thagginchukovadaniki nenu em cheyali?',
      'Takkuva hemoglobin kosam em food tinali leda tablets teesukovala?',
    ],
    urgentWarning: '',
    disclaimer:
      'Ee report explanation mee awareness kosam matrame — idi medical diagnosis kaadu.',
    language: 'tenglish',
    mode: 'sample',
  },
};
