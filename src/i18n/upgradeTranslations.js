// Trilingual dictionary additions for SONIQ complete upgrade:
// - Separate AI & Microphone states, network/permission feedback
// - ECHO assistance disclaimer
// - Supervisors, custom session duration
// - Falling objects & Unsafe conditions hazard categories
// - Workplace Rights & FAQs
// - 'Verification Required' missed check-in status
// - Officer Incident Management (category filter, officer assign, action taken, details)
// - Backend sync status labels

export const UPGRADE_TRANSLATIONS = {
  en: {
    common: {
      missedCheckIn: 'Verification Required',
      verificationRequired: 'Verification Required',
    },
    hazardCategories: {
      falling_objects: 'Falling Objects',
      unsafe_conditions: 'Unsafe Working Conditions',
      machinery: 'Equipment Malfunction',
    },
    hazardGuidance: {
      falling_objects: {
        title: 'Immediate Falling Objects Safety Guidance',
        steps: [
          'Step out of the overhead work zone or crane swing path immediately.',
          'Keep your hard hat strapped and warn coworkers below to stay clear.',
          'Do not walk under suspended loads or unsecured scaffold edges.',
          'Notify the site supervisor to barricade and secure loose materials.',
        ],
      },
      unsafe_conditions: {
        title: 'Immediate Unsafe Conditions Guidance',
        steps: [
          'Pause work if lighting, ventilation, access, or housekeeping feels unsafe.',
          'Maintain distance from the hazard and inform nearby coworkers.',
          'Log the location and condition so an authorized officer can inspect and clear it.',
        ],
      },
    },
    echoStatus: {
      micStatusLabel: 'Microphone',
      aiStatusLabel: 'AI Engine',
      micGranted: 'Mic Ready',
      micPrompt: 'Permission Needed',
      micDenied: 'Permission Denied',
      micNetworkIssue: 'Speech Service Unavailable',
      micUnavailable: 'Browser Unavailable',
      micListening: 'Listening',
      micProcessing: 'Processing...',
      micSpeaking: 'Speaking',
      micOffline: 'Cloud STT Offline',
      aiLive: 'Gemini Backend Ready',
      aiNoKey: 'API Key Missing (Fallback)',
      aiUnreachable: 'Backend Offline (Fallback)',
      aiOffline: 'Offline (Rule-Based Only)',
      aiDisclaimer:
        'ECHO is an assistance system, not a replacement for trained safety officers or approved emergency procedures.',
      networkCompactNote:
        'Browser SpeechRecognition could not reach its cloud speech service (common in embedded webviews or non-Chrome browsers, even with active internet). Gemini AI and text input below work normally — try Google Chrome for voice input.',
      stopListeningBtn: 'Stop Listening',
      processingState: 'Processing your question...',
    },
    sessionExtra: {
      supervisorLabel: 'Assigned Supervisor',
      customDurationLabel: 'Custom Duration (minutes)',
      customDurationHint: 'Enter 10 to 480 minutes (optional override).',
    },
    hazardVoice: {
      dictateBtn: 'Dictate Hazard',
      stopDictateBtn: 'Stop Dictating',
      dictatingNote: 'Listening for hazard description...',
      dictateError: 'Voice dictation unavailable here. Please type the hazard description.',
    },
    supportExtra: {
      rightsTitle: 'Workplace Rights',
      rightsSub: 'General workplace safety and worker dignity reminders',
      rightsItems: [
        {
          title: 'Right to Safe Conditions',
          body: 'Workers are entitled to raise safety concerns and request appropriate PPE before high-risk tasks.',
        },
        {
          title: 'Right to Pause Unsafe Work',
          body: 'If an immediate danger is spotted, pause work and alert your supervisor without trying to fix it yourself.',
        },
        {
          title: 'Right to Incident Documentation',
          body: 'Request a written record and reference ID for any workplace injury or hazard report filed on shift.',
        },
      ],
      faqTitle: 'Frequently Asked Questions',
      faqSub: 'Quick answers about SONIQ and ECHO',
      faqs: [
        {
          q: 'Does ECHO replace a safety officer?',
          a: 'No. ECHO provides calm guidance and helps organize reports. Always follow your trained safety officer and approved emergency procedures.',
        },
        {
          q: 'What happens if I report a hazard offline?',
          a: 'Your report is stored safely in this browser with status Pending Local Sync. It is never marked as delivered until synced.',
        },
        {
          q: 'Are real emergency calls or SMS sent?',
          a: 'No. This hackathon prototype simulates local alerts only. Always use official site alarms and phones in real emergencies.',
        },
      ],
    },
    officerExtra: {
      kpiTotalWorkers: 'Registered Workers',
      kpiNewIncidents: 'New Reports',
      kpiPendingIncidents: 'Pending Incidents',
      categoryFilterLabel: 'Category',
      statusFilterLabel: 'Status',
      allCategories: 'All Categories',
      assignOfficerLabel: 'Assigned Officer',
      unassigned: 'Unassigned',
      actionTakenLabel: 'Action Taken',
      actionTakenPh: 'Record action taken or dispatch notes...',
      viewDetailsBtn: 'View Details',
      hideDetailsBtn: 'Hide Details',
      reportedAtLabel: 'Reported At',
      syncedServerBadge: 'Synced to Local Backend',
      deliveryLocalOnly: 'Delivery: Local prototype only (no external SMS/call sent)',
      deliveryPending: 'Delivery: Pending sync — not yet uploaded',
      deliverySynced: 'Delivery: Stored in local backend archive',
    },
  },

  te: {
    common: {
      missedCheckIn: 'ధృవీకరణ అవసరం',
      verificationRequired: 'ధృవీకరణ అవసరం',
    },
    hazardCategories: {
      falling_objects: 'పై నుండి పడే వస్తువులు',
      unsafe_conditions: 'అసురక్షిత పని పరిస్థితులు',
      machinery: 'యంత్ర లోపం / పనిచేయకపోవడం',
    },
    hazardGuidance: {
      falling_objects: {
        title: 'పై నుండి పడే వస్తువుల భద్రతా సూచనలు',
        steps: [
          'వెంటనే పై పని ప్రాంతం లేదా క్రేన్ కింది నుండి బయటకు వెళ్లండి.',
          'హెల్మెట్ స్ట్రాప్ బిగించుకొని, కింద ఉన్న సహోద్యోగులను హెచ్చరించండి.',
          'ఎత్తిన బరువుల కింద లేదా రక్షణ లేని స్కాఫోల్డ్ అంచుల కింద నడవకండి.',
          'వదులైన సామాగ్రిని భద్రపరచమని సూపర్‌వైజర్‌కు తెలియజేయండి.',
        ],
      },
      unsafe_conditions: {
        title: 'అసురక్షిత పరిస్థితుల భద్రతా సూచనలు',
        steps: [
          'వెలుతురు, గాలి లేదా దారి సురక్షితంగా లేకపోతే పని ఆపండి.',
          'ప్రమాద ప్రాంతానికి దూరంగా ఉండి, సహోద్యోగులను అప్రమత్తం చేయండి.',
          'అధికారిక ఆఫీసర్ తనిఖీ చేసేందుకు స్థలం మరియు సమస్యను నమోదు చేయండి.',
        ],
      },
    },
    echoStatus: {
      micStatusLabel: 'మైక్రోఫోన్',
      aiStatusLabel: 'AI ఇంజిన్',
      micGranted: 'మైక్ సిద్ధం',
      micPrompt: 'అనుమతి అవసరం',
      micDenied: 'అనుమతి నిరాకరించారు',
      micNetworkIssue: 'వాయిస్ సర్వీస్ అందుబాటులో లేదు',
      micUnavailable: 'బ్రౌజర్ సపోర్ట్ లేదు',
      micListening: 'వింటున్నాను',
      micProcessing: 'పరిశీలిస్తున్నాను...',
      micSpeaking: 'మాట్లాడుతున్నాను',
      micOffline: 'క్లౌడ్ వాయిస్ ఆఫ్‌లైన్',
      aiLive: 'Gemini బ్యాకెండ్ సిద్ధం',
      aiNoKey: 'API కీ లేదు (రూల్-ఆధారితం)',
      aiUnreachable: 'బ్యాకెండ్ ఆఫ్‌లైన్ (రూల్-ఆధారితం)',
      aiOffline: 'ఆఫ్‌లైన్ (రూల్-ఆధారితం మాత్రమే)',
      aiDisclaimer:
        'ECHO ఒక సహాయ వ్యవస్థ మాత్రమే. ఇది శిక్షణ పొందిన సేఫ్టీ ఆఫీసర్లు లేదా అధికారిక అత్యవసర విధానాలకు ప్రత్యామ్నాయం కాదు.',
      networkCompactNote:
        'బ్రౌజర్ వాయిస్ గుర్తింపు సేవకు కనెక్ట్ కాలేదు (ఇంటర్నెట్ ఉన్నప్పటికీ ఎంబెడెడ్ వెబ్‌వ్యూ లేదా ఇతర బ్రౌజర్లలో ఇది సాధారణం). Gemini AI మరియు టెక్స్ట్ ఇన్‌పుట్ సాధారణంగానే పనిచేస్తాయి — వాయిస్ కోసం Google Chrome వాడండి.',
      stopListeningBtn: 'వినడం ఆపండి',
      processingState: 'మీ ప్రశ్నకు సమాధానం సిద్ధం చేస్తున్నాను...',
    },
    sessionExtra: {
      supervisorLabel: 'కేటాయించిన సూపర్‌వైజర్',
      customDurationLabel: 'కస్టమ్ సమయం (నిమిషాలు)',
      customDurationHint: '10 నుండి 480 నిమిషాల మధ్య నమోదు చేయండి (ఐచ్ఛికం).',
    },
    hazardVoice: {
      dictateBtn: 'మాట్లాడి రాయండి',
      stopDictateBtn: 'ఆపండి',
      dictatingNote: 'ప్రమాద వివరాల కోసం వింటున్నాను...',
      dictateError: 'వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి టైప్ చేయండి.',
    },
    supportExtra: {
      rightsTitle: 'కార్మికుల హక్కులు',
      rightsSub: 'పని ప్రదేశ భద్రత మరియు గౌరవానికి సంబంధించిన సాధారణ సమాచారం',
      rightsItems: [
        {
          title: 'సురక్షిత పని పరిస్థితుల హక్కు',
          body: 'హై-రిస్క్ పనులకు ముందు భద్రతా సమస్యలను చెప్పే మరియు తగిన PPE కోరే హక్కు కార్మికులకు ఉంది.',
        },
        {
          title: 'అసురక్షిత పనిని ఆపే హక్కు',
          body: 'తక్షణ ప్రమాదం కనిపిస్తే మీరే రిపేర్ చేయకుండా పని ఆపి సూపర్‌వైజర్‌కు తెలియజేయవచ్చు.',
        },
        {
          title: 'నివేదిక నమోదు హక్కు',
          body: 'గాయం లేదా ప్రమాదం జరిగినప్పుడు రాతపూర్వక నమోదు మరియు రిఫరెన్స్ ID అడగండి.',
        },
      ],
      faqTitle: 'తరచుగా అడిగే ప్రశ్నలు (FAQ)',
      faqSub: 'SONIQ మరియు ECHO గురించి త్వరిత సమాధానాలు',
      faqs: [
        {
          q: 'ECHO సేఫ్టీ ఆఫీసర్ స్థానంలో పనిచేస్తుందా?',
          a: 'కాదు. ECHO భద్రతా సూచనలు ఇచ్చి నివేదికలను నమోదు చేయడంలో సహాయపడుతుంది. ఎప్పుడూ సేఫ్టీ ఆఫీసర్ సూచనలనే పాటించండి.',
        },
        {
          q: 'ఆఫ్‌లైన్‌లో నివేదిక పంపితే ఏమవుతుంది?',
          a: 'మీ నివేదిక ఈ బ్రౌజర్‌లో "లోకల్ సింక్ పెండింగ్"గా భద్రపరచబడుతుంది. సింక్ అయ్యే వరకు పంపినట్లు చూపదు.',
        },
        {
          q: 'నిజమైన అత్యవసర కాల్స్ లేదా SMS వెళతాయా?',
          a: 'లేవు. ఈ ప్రోటోటైప్ లోకల్ హెచ్చరికలను మాత్రమే సిమ్యులేట్ చేస్తుంది. నిజమైన అత్యవసరంలో అధికారిక ఫోన్లను వాడండి.',
        },
      ],
    },
    officerExtra: {
      kpiTotalWorkers: 'నమోదైన కార్మికులు',
      kpiNewIncidents: 'కొత్త నివేదికలు',
      kpiPendingIncidents: 'పెండింగ్ నివేదికలు',
      categoryFilterLabel: 'విభాగం',
      statusFilterLabel: 'స్థితి',
      allCategories: 'అన్ని విభాగాలు',
      assignOfficerLabel: 'కేటాయించిన ఆఫీసర్',
      unassigned: 'కేటాయించలేదు',
      actionTakenLabel: 'తీసుకున్న చర్య',
      actionTakenPh: 'తీసుకున్న చర్య లేదా గమనిక రాయండి...',
      viewDetailsBtn: 'వివరాలు చూడండి',
      hideDetailsBtn: 'వివరాలు మూసివేయండి',
      reportedAtLabel: 'నివేదించిన సమయం',
      syncedServerBadge: 'లోకల్ బ్యాకెండ్‌కు సింక్ అయింది',
      deliveryLocalOnly: 'డెలివరీ: లోకల్ ప్రోటోటైప్ మాత్రమే (బయటకు SMS/కాల్ వెళ్లదు)',
      deliveryPending: 'డెలివరీ: సింక్ పెండింగ్ — ఇంకా అప్‌లోడ్ కాలేదు',
      deliverySynced: 'డెలివరీ: లోకల్ బ్యాకెండ్ ఆర్కైవ్‌లో భద్రపరచబడింది',
    },
  },

  tenglish: {
    common: {
      missedCheckIn: 'Verification Kaavali',
      verificationRequired: 'Verification Kaavali',
    },
    hazardCategories: {
      falling_objects: 'Pai Nundi Pade Vasthuvulu',
      unsafe_conditions: 'Unsafe Work Paristhithulu',
      machinery: 'Equipment Malfunction',
    },
    hazardGuidance: {
      falling_objects: {
        title: 'Pai Nundi Pade Vasthuvula Jagratha',
        steps: [
          'Ventane overhead work zone leda crane kinda nundi bayatiki vellandi.',
          'Helmet strap tight ga unchi kinda unna coworkers ni alert cheyandi.',
          'Suspended loads kinda leda loose scaffold anchula kinda nadavakandi.',
          'Loose materials secure cheyadaniki supervisor ki cheppandi.',
        ],
      },
      unsafe_conditions: {
        title: 'Unsafe Conditions Bhadrata Soochanalu',
        steps: [
          'Lighting, gaali leda daari safe ga lekapothe pani aapandi.',
          'Pramadam nundi dooranga undi coworkers ki cheppandi.',
          'Officer inspection kosam location mariyu samasya report cheyandi.',
        ],
      },
    },
    echoStatus: {
      micStatusLabel: 'Microphone',
      aiStatusLabel: 'AI Engine',
      micGranted: 'Mic Ready',
      micPrompt: 'Permission Kaavali',
      micDenied: 'Permission Ledu',
      micNetworkIssue: 'Voice Service Unavailable',
      micUnavailable: 'Browser Support Ledu',
      micListening: 'Vintunnanu',
      micProcessing: 'Process Chestunnanu...',
      micSpeaking: 'Maatlaaduthunnanu',
      micOffline: 'Cloud STT Offline',
      aiLive: 'Gemini Backend Ready',
      aiNoKey: 'API Key Ledu (Fallback)',
      aiUnreachable: 'Backend Offline (Fallback)',
      aiOffline: 'Offline (Rule-Based Matrame)',
      aiDisclaimer:
        'ECHO oka sahaya vyavastha matrame. Idi training teesukunna safety officers leda emergency procedures ki badulu kaadu.',
      networkCompactNote:
        'Browser SpeechRecognition cloud service ki connect kaaledu (internet unna embedded webview leda non-Chrome browsers lo idi common). Gemini AI mariyu kinda text input normal ga pani chestayi — voice kosam Google Chrome try cheyandi.',
      stopListeningBtn: 'Vinadam Aapandi',
      processingState: 'Mee prashnaku samadhanam tayaru chestunnanu...',
    },
    sessionExtra: {
      supervisorLabel: 'Assigned Supervisor',
      customDurationLabel: 'Custom Time (nimishalu)',
      customDurationHint: '10 nundi 480 nimishalu enter cheyandi (optional).',
    },
    hazardVoice: {
      dictateBtn: 'Maatlaadi Rayandi',
      stopDictateBtn: 'Aapandi',
      dictatingNote: 'Hazard vivarala kosam vintunnanu...',
      dictateError: 'Voice dictation ikkada available ledu. Dayachesi type cheyandi.',
    },
    supportExtra: {
      rightsTitle: 'Karmikula Hakkulu',
      rightsSub: 'Pani sthalam lo bhadrata mariyu maryada gurinchi samacharam',
      rightsItems: [
        {
          title: 'Safe Conditions Hakku',
          body: 'High-risk panulaku mundu safety doubts cheppadam mariyu PPE adagadam mee hakku.',
        },
        {
          title: 'Unsafe Pani Aape Hakku',
          body: 'Ventane pramadam kanipiste meere repair cheyakunda pani aapi supervisor ki cheppavachu.',
        },
        {
          title: 'Report Record Hakku',
          body: 'Gayam leda hazard jariginappudu written entry mariyu reference ID adagandi.',
        },
      ],
      faqTitle: 'Tarachuga Adige Prashnalu (FAQ)',
      faqSub: 'SONIQ mariyu ECHO gurinchi quick answers',
      faqs: [
        {
          q: 'ECHO safety officer badulu pani chestunda?',
          a: 'Kaadu. ECHO advice ichi reports save cheyadam lo help chestundi. Eppudu trained safety officer maatalane follow avvandi.',
        },
        {
          q: 'Offline lo hazard report cheste em avuthundi?',
          a: 'Mee report ee browser lo Pending Local Sync ga save avuthundi. Sync ayye varaku delivered ani chupadu.',
        },
        {
          q: 'Nijamaina emergency calls leda SMS velthaya?',
          a: 'Levvu. Ee prototype local alerts matrame simulate chestundi. Nijamaina emergency lo official phones vadandi.',
        },
      ],
    },
    officerExtra: {
      kpiTotalWorkers: 'Registered Workers',
      kpiNewIncidents: 'Kotha Reports',
      kpiPendingIncidents: 'Pending Incidents',
      categoryFilterLabel: 'Category',
      statusFilterLabel: 'Status',
      allCategories: 'Anni Categories',
      assignOfficerLabel: 'Assigned Officer',
      unassigned: 'Assign Kaaledu',
      actionTakenLabel: 'Teesukunna Action',
      actionTakenPh: 'Teesukunna action leda note rayandi...',
      viewDetailsBtn: 'Details Choodandi',
      hideDetailsBtn: 'Details Daachandi',
      reportedAtLabel: 'Report Time',
      syncedServerBadge: 'Local Backend Ki Sync Ayindi',
      deliveryLocalOnly: 'Delivery: Local prototype matrame (SMS/call vellaledu)',
      deliveryPending: 'Delivery: Pending sync — inka upload kaaledu',
      deliverySynced: 'Delivery: Local backend archive lo save ayindi',
    },
  },
};
