// Multilingual rule-based safety guidance engine for ECHO.
// Supports:
//   - 'en'       : English (en-IN speech recognition & response)
//   - 'te'       : తెలుగు (te-IN speech recognition & response where browser supports it)
//   - 'tenglish' : Tenglish visual text + natural Telugu speech response (te-IN where available)
// Transparently rule-based for this hackathon prototype (no offline AI / no paid API keys).

export const ECHO_LANGUAGES = [
  { id: 'en', label: 'English', recognitionLang: 'en-IN', ttsLang: 'en-IN', voiceFallback: 'en-US' },
  { id: 'te', label: 'తెలుగు', recognitionLang: 'te-IN', ttsLang: 'te-IN', voiceFallback: 'en-IN' },
  { id: 'tenglish', label: 'Tenglish', recognitionLang: 'te-IN', ttsLang: 'te-IN', voiceFallback: 'en-IN' },
];

export const ECHO_WELCOME_MESSAGE = {
  en: {
    text: 'Hello! I am ECHO. How can I help you stay safe today?',
    steps: [
      'Ask about electrical hazards, fire, gas leaks, working at height, heat stress, or PPE.',
      'Note: This prototype uses browser speech features and rule-based local safety guidance, not offline AI or a live server.',
    ],
  },
  te: {
    text: 'నమస్కారం! నేను ECHO. మీకు ఎలా సహాయం చేయగలను?',
    steps: [
      'విద్యుత్ ప్రమాదాలు, మంటలు, గ్యాస్ లీక్, ఎత్తులో పని, వేడి లేదా PPE గురించి అడగండి.',
      'గమనిక: ఇది బ్రౌజర్ వాయిస్ సదుపాయం మరియు రూల్-ఆధారిత భద్రతా సహాయం మాత్రమే.',
    ],
  },
  tenglish: {
    text: 'Namaskaram! Nenu ECHO. Meeku ela sahayam cheyagalanu?',
    steps: [
      'Electrical hazards, fire, gas leak, etthulo pani, enda leda PPE gurinchi adagandi.',
      'Note: Idi browser voice mariyu rule-based safety guidance matrame, offline AI kaadu.',
    ],
    speechText: 'నమస్కారం! నేను ECHO. మీకు ఎలా సహాయం చేయగలను?',
  },
};

export const ECHO_QUICK_PROMPTS = {
  en: [
    'There is an exposed electrical wire near my panel',
    'I spotted a crack on the excavation bench rim',
    'I smell gas near the storage room',
    'My scaffold feels shaky at height',
    'I feel dizzy from the heat',
    'What PPE should I check?',
  ],
  te: [
    'నా దగ్గర తెరిచిన విద్యుత్ వైర్ ఉంది',
    'స్పోయిల్ డంప్ అంచు దగ్గర పగులు కనిపించింది',
    'గ్యాస్ వాసన వస్తోంది',
    'ఎత్తులో పని చేస్తున్నప్పుడు స్కాఫోల్డ్ ఊగుతోంది',
    'నేను ఏ PPE తనిఖీ చేయాలి?',
  ],
  tenglish: [
    'Panel daggara exposed electrical wire undi',
    'Bench rim daggara pagulu kanipinchindi',
    'Storage room lo gas vasana vastundi',
    'Scaffold konchem shaky ga undi',
    'Nenu em PPE check cheyali?',
  ],
};

const RULES = [
  {
    id: 'excavation',
    category: 'excavation',
    severity: 'critical',
    canReportHazard: true,
    keywords: [
      'bench',
      'crack',
      'slope',
      'blast',
      'blasting',
      'excavat',
      'rock',
      'boulder',
      'spoil',
      'dump',
      'pit',
      'haul road',
      'landslide',
      'పగులు',
      'కొండ',
      'బ్లాస్ట్',
      'పేలుడు',
      'గుంత',
      'మట్టి',
      'pagulu',
      'blasting',
      'guntha',
      'rallu',
      'benchu',
    ],
    responses: {
      en: {
        text: 'Step back immediately from the excavation rim, bench crack, or blasting exclusion zone. Loose ground and rockfalls can give way without warning.',
        steps: [
          'Move away from steep slope edges and stay outside marked restricted pit sectors.',
          'Keep haul trucks and heavy loads away from soft or cracked bench edges.',
          'Alert nearby workers and report the exact pit sector to the mining safety supervisor.',
          'Log this hazard in Emergency Assistance — note that offline reports remain pending local sync until back online.',
        ],
      },
      te: {
        text: 'వెంటనే తవ్వకం అంచు, బెంచ్ పగులు లేదా బ్లాస్టింగ్ నిషేధిత ప్రాంతానికి దూరంగా వెళ్లండి. వదులైన మట్టి లేదా రాళ్లు హెచ్చరిక లేకుండా జారిపడవచ్చు.',
        steps: [
          'వాలు అంచులు మరియు నిషేధిత పిట్ సెక్టార్‌ల బయటే ఉండండి.',
          'బరువైన హాల్ ట్రక్కులను పగులు ఉన్న అంచులకు రాకుండా ఆపండి.',
          'సమీప కార్మికులను హెచ్చరించి, ఖచ్చితమైన సెక్టార్‌ను సేఫ్టీ ఆఫీసర్‌కు తెలియజేయండి.',
          'అత్యవసర సహాయం విభాగంలో ప్రమాదాన్ని నమోదు చేయండి.',
        ],
      },
      tenglish: {
        text: 'Ventane excavation anchu, bench pagulu leda blasting restricted zone nundi dooranga vellandi. Loose matti mariyu rallu warning lekunda jaripadavachu.',
        steps: [
          'Slope anchulu mariyu restricted pit sectors bayate undandi.',
          'Haul trucks ni cracked bench edges daggara raakunda aapandi.',
          'Pakkana workers ni alert chesi supervisor ki exact pit sector cheppandi.',
          'Athyavasara Sahayam lo ee hazard ni report cheyandi.',
        ],
      },
    },
  },
  {
    id: 'electrical',
    category: 'electrical',
    severity: 'critical',
    canReportHazard: true,
    keywords: [
      'wire',
      'exposed',
      'electric',
      'shock',
      'spark',
      'short circuit',
      'cable',
      'current',
      'panel',
      'live',
      'వైర్',
      'విద్యుత్',
      'షాక్',
      'కరెంట్',
      'తీగ',
      'karent',
      'currentu',
      'shocku',
      'short',
    ],
    responses: {
      en: {
        text: 'Stop and stay away from the exposed electrical wire immediately. Do not touch it, test it, or try to repair it yourself — even if it looks dead or insulated.',
        steps: [
          'Keep a safe distance and move clear of any wet floor or metal surface nearby.',
          'Warn other workers not to enter the area.',
          'Alert authorized electrical or site safety personnel right away.',
          'Log this hazard in SONIQ Emergency Assistance so the Safety Officer sees it locally.',
        ],
      },
      te: {
        text: 'దయచేసి ప్రమాద ప్రాంతానికి దూరంగా ఉండండి. ఆ తెరిచిన విద్యుత్ వైర్‌ను తాకకండి లేదా మీరే మరమ్మతు చేయడానికి ప్రయత్నించకండి.',
        steps: [
          'వైర్ దగ్గర ఉన్న తడి నేల లేదా లోహ వస్తువులకు దూరంగా జరగండి.',
          'సమీపంలోని ఇతర కార్మికులను అటు రాకుండా హెచ్చరించండి.',
          'వెంటనే అధికారిక ఎలక్ట్రీషియన్ లేదా సేఫ్టీ ఆఫీసర్‌కు తెలియజేయండి.',
          'SONIQ అత్యవసర సహాయం ద్వారా ఈ ప్రమాదాన్ని నమోదు చేయండి.',
        ],
      },
      tenglish: {
        text: 'Dayachesi pramada prantaaniki dooranga undandi. Aa terichina electrical wire ni muttukokandi, meere repair cheyadaniki try cheyakandi.',
        steps: [
          'Safe distance lo undandi, pakkana tade floor unte akkadi nundi vellipondi.',
          'Pakkana unna coworkers ni aa area loki raakunda alert cheyandi.',
          'Authorized electrician leda safety officer ki ventane cheppandi.',
          'Athyavasara Sahayam lo ee hazard ni report cheyandi (local demo alert).',
        ],
      },
    },
  },
  {
    id: 'fire',
    category: 'fire',
    severity: 'critical',
    canReportHazard: true,
    keywords: [
      'fire',
      'smoke',
      'burning',
      'flame',
      'explosion',
      'మంట',
      'పొగ',
      'అగ్ని',
      'manta',
      'poga',
      'agni',
    ],
    responses: {
      en: {
        text: 'Move away from the fire or smoke immediately using the nearest clear exit. Your safety comes before equipment.',
        steps: [
          'Alert coworkers nearby and trigger the nearest manual site alarm if safe.',
          'Stay low if there is thick smoke and never use elevators.',
          'Do not re-enter the zone or fight a spreading fire without proper training.',
          'Notify the site safety officer immediately.',
        ],
      },
      te: {
        text: 'మంటలు లేదా పొగ ఉన్న ప్రదేశం నుండి వెంటనే సమీపంలోని ఖాళీ దారి ద్వారా బయటకు వెళ్లండి. మీ భద్రత ముఖ్యం.',
        steps: [
          'పక్కన ఉన్న కార్మికులను హెచ్చరించి, సమీప అలారం ఉంటే మోగించండి.',
          'పొగ ఎక్కువగా ఉంటే వంగి నడవండి; లిఫ్ట్ ఉపయోగించకండి.',
          'తిరిగి లోపలికి వెళ్లకండి. శిక్షణ ఉన్నవారే మంటలను ఆర్పడానికి ప్రయత్నించాలి.',
          'వెంటనే సేఫ్టీ ఆఫీసర్‌కు సమాచారం ఇవ్వండి.',
        ],
      },
      tenglish: {
        text: 'Manta leda poga unna chotu nundi ventane daggara unna khali exit dwaara bayatiki vellandi. Mee bhadrata mukhyam.',
        steps: [
          'Pakkana coworkers ni alert cheyandi, safe aithe manual alarm press cheyandi.',
          'Poga ekkuva unte kindaki vongi nadavandi; lift vaadakandi.',
          'Malli aa zone loki vellakandi.',
          'Safety officer ki ventane inform cheyandi.',
        ],
      },
    },
  },
  {
    id: 'gas_chemical',
    category: 'gas_chemical',
    severity: 'critical',
    canReportHazard: true,
    keywords: [
      'gas',
      'leak',
      'fume',
      'smell',
      'chemical',
      'acid',
      'spill',
      'toxic',
      'గ్యాస్',
      'వాసన',
      'రసాయనం',
      'కెమికల్',
      'vasana',
      'leaku',
      'gasu',
    ],
    responses: {
      en: {
        text: 'Move upwind to fresh open air immediately. Do not flip electrical switches, light anything, or create sparks near a suspected gas leak.',
        steps: [
          'Leave the room or storage area calmly and warn coworkers nearby.',
          'Avoid breathing fumes directly.',
          'If a chemical touches skin or eyes, rinse continuously with clean water at the nearest eyewash or shower.',
          'Report the location to authorized safety staff for proper isolation.',
        ],
      },
      te: {
        text: 'వెంటనే గాలి వీచే దిశకు వ్యతిరేకంగా బయట స్వచ్ఛమైన గాలిలోకి వెళ్లండి. ఎటువంటి విద్యుత్ స్విచ్‌లను ఆన్ లేదా ఆఫ్ చేయకండి.',
        steps: [
          'ఆ ప్రాంతాన్ని వెంటనే ఖాళీ చేసి, ఇతర కార్మికులను హెచ్చరించండి.',
          'పొగ లేదా గ్యాస్ వాసన పీల్చకుండా దూరంగా ఉండండి.',
          'రసాయనం కళ్లలో లేదా చర్మంపై పడితే వెంటనే శుభ్రమైన నీటితో కడగండి.',
          'అధికారిక సేఫ్టీ సిబ్బందికి వెంటనే తెలియజేయండి.',
        ],
      },
      tenglish: {
        text: 'Ventane gaali veeche dishaku vyathirekanga fresh air loki vellandi. Switches on/off cheyakandi, sparks raakunda jagratha.',
        steps: [
          'Storage gadi nundi bayatiki vachi coworkers ni warn cheyandi.',
          'Vasana leda fumes direct ga peelchakandi.',
          'Chemical skin meeda leda eyes lo padithe ventane clean water tho kadagandi.',
          'Safety staff ki exact location report cheyandi.',
        ],
      },
    },
  },
  {
    id: 'height_fall',
    category: 'height_fall',
    severity: 'warning',
    canReportHazard: true,
    keywords: [
      'height',
      'scaffold',
      'ladder',
      'fall',
      'shaky',
      'harness',
      'rooftop',
      'edge',
      'ఎత్తు',
      'స్కాఫోల్డ్',
      'నిచ్చెన',
      'పడు',
      'ఊగు',
      'ettu',
      'nichena',
      'oogutundi',
    ],
    responses: {
      en: {
        text: 'Pause work immediately if your scaffold, ladder, or anchor point feels unstable. Do not climb further or lean over unguarded edges.',
        steps: [
          'Move slowly to a stable platform or descend safely using three points of contact.',
          'Keep tools secured so nothing drops onto workers below.',
          'Inform your supervisor so a competent inspector can verify the structure.',
          'Only resume once the scaffold or harness point is cleared.',
        ],
      },
      te: {
        text: 'స్కాఫోల్డ్ లేదా నిచ్చెన ఊగుతున్నట్లు అనిపిస్తే వెంటనే పని ఆపండి. సురక్షితంగా కిందికి దిగండి.',
        steps: [
          'అంచులకు దూరంగా ఉండి, మూడు పాయింట్ల పట్టుతో జాగ్రత్తగా దిగండి.',
          'పనిముట్లు కింద పడకుండా భద్రపరచండి.',
          'సూపర్‌వైజర్‌కు తెలియజేసి తనిఖీ పూర్తయ్యే వరకు మళ్లీ ఎక్కకండి.',
        ],
      },
      tenglish: {
        text: 'Scaffold leda nicchena ooguthunnatlu anipiste ventane pani aapandi. Safe ga kindaki digandi.',
        steps: [
          'Unguarded anchulaku dooranga undi, three-point contact tho slow ga digandi.',
          'Tools kinda padakunda secure cheyandi.',
          'Supervisor check chesi clear chese varaku malli ekkakandi.',
        ],
      },
    },
  },
  {
    id: 'heat_medical',
    category: 'medical',
    severity: 'warning',
    canReportHazard: true,
    keywords: [
      'dizzy',
      'heat',
      'faint',
      'hurt',
      'injury',
      'bleed',
      'pain',
      'nausea',
      'burn',
      'headache',
      'sick',
      'తల తిరుగ',
      'ఎండ',
      'గాయం',
      'రక్తం',
      'నొప్పి',
      'enda',
      'tala',
      'thirugutondi',
      'gayamu',
      'noppi',
      'dizziness',
    ],
    responses: {
      en: {
        text: 'Stop working right away and move to a cool, shaded area away from machinery. Sit or lie down so you do not fall.',
        steps: [
          'Sip cool drinking water slowly if you feel alert.',
          'Ask a nearby coworker to alert the on-site first-aid responder or supervisor.',
          'Do not return to heavy work until you are assessed and feel steady.',
          'Reminder: SONIQ cannot place a real medical call — use official phone lines for urgent care.',
        ],
      },
      te: {
        text: 'వెంటనే పని ఆపి, యంత్రాలకు దూరంగా నీడలో కూర్చోండి లేదా పడుకోండి.',
        steps: [
          'మెలకువగా ఉన్నట్లయితే కొంచెం కొంచెం చల్లని నీరు త్రాగండి.',
          'సమీపంలోని సహోద్యోగి ద్వారా ఫస్ట్-ఎయిడ్ సిబ్బంది లేదా సూపర్‌వైజర్‌ను పిలిపించండి.',
          'ఆరోగ్యం కుదుటపడే వరకు మళ్లీ బరువైన పని చేయకండి.',
        ],
      },
      tenglish: {
        text: 'Ventane pani aapi, yantralaku dooranga needalo kurchondi leda padukondi.',
        steps: [
          'Alert ga unte konchem konchem challani neellu taagandi.',
          'Pakkana unna coworker tho first-aid staff leda supervisor ni pilipinchandi.',
          'Poorthiga baagayye varaku malli baruvaina pani cheyakandi.',
        ],
      },
    },
  },
  {
    id: 'ppe',
    category: 'other',
    severity: 'info',
    canReportHazard: false,
    keywords: [
      'ppe',
      'helmet',
      'glove',
      'boot',
      'shoe',
      'goggle',
      'vest',
      'mask',
      'gear',
      'హెల్మెట్',
      'గ్లౌజు',
      'బూట్లు',
      'మాస్క్',
      'helmetu',
    ],
    responses: {
      en: {
        text: 'Always match your Personal Protective Equipment (PPE) to the specific task and zone before starting work.',
        steps: [
          'Check your helmet shell and chin strap for cracks or loose fittings.',
          'Inspect gloves for task rating (insulated for electrical, cut-resistant for metal, chemical-resistant for spills).',
          'Wear safety footwear, eye protection, and high-visibility vest in active zones.',
          'Replace damaged PPE with your supervisor before beginning the task.',
        ],
      },
      te: {
        text: 'పని ప్రారంభించే ముందు మీ పని రకానికి తగిన భద్రతా పరికరాలు (PPE) ఉన్నాయో లేదో తనిఖీ చేయండి.',
        steps: [
          'హెల్మెట్‌లో పగుళ్లు ఉన్నాయో లేదో, స్ట్రాప్ సరిగ్గా ఉందో లేదో చూడండి.',
          'పనికి తగిన గ్లౌజులు, సేఫ్టీ బూట్లు, కళ్లద్దాలు మరియు రిఫ్లెక్టివ్ జాకెట్ ధరించండి.',
          'దెబ్బతిన్న PPE ఉంటే సూపర్‌వైజర్ నుండి కొత్తది తీసుకోండి.',
        ],
      },
      tenglish: {
        text: 'Pani start chese mundu mee task ki tagina safety equipment (PPE) undho ledo check cheyandi.',
        steps: [
          'Helmet lo cracks levani, strap tight ga undhani check cheyandi.',
          'Task-rated gloves, safety boots, goggles mariyu reflective jacket vesukondi.',
          'Damaged PPE unte supervisor daggara kottadi teesukondi.',
        ],
      },
    },
  },
  {
    id: 'machinery',
    category: 'machinery',
    severity: 'warning',
    canReportHazard: true,
    keywords: [
      'machine',
      'loto',
      'lockout',
      'crane',
      'forklift',
      'conveyor',
      'jam',
      'guard',
      'యంత్రం',
      'క్రేన్',
      'మెషిన్',
    ],
    responses: {
      en: {
        text: 'Never reach into moving machinery or try to clear a jam while power is connected. Stop the equipment and follow Lockout/Tagout (LOTO).',
        steps: [
          'Stand outside marked exclusion lanes near cranes and forklifts.',
          'Confirm power isolation and zero-energy status with an authorized operator.',
          'Report loose guards or damaged emergency-stop buttons immediately.',
        ],
      },
      te: {
        text: 'నడుస్తున్న యంత్రాలలో చేతులు పెట్టకండి లేదా పవర్ ఉన్నప్పుడు జామ్ తీయకండి.',
        steps: [
          'క్రేన్, ఫోర్క్‌లిఫ్ట్ మార్గాలకు దూరంగా నిలబడండి.',
          'లాకౌట్/టాగౌట్ (LOTO) పూర్తయిందని నిర్ధారించాకే తనిఖీ చేయండి.',
          'సేఫ్టీ గార్డు లేదా ఎమర్జెన్సీ స్టాప్ బటన్ పాడైతే వెంటనే రిపోర్ట్ చేయండి.',
        ],
      },
      tenglish: {
        text: 'Nadustunna yantralalo cheyyi pettakandi. Power on lo unnappudu jam clear cheyadaniki try cheyakandi.',
        steps: [
          'Crane mariyu forklift exclusion lanes ki dooranga undandi.',
          'Authorized operator tho Lockout/Tagout (LOTO) confirm chesukondi.',
          'Loose guard leda broken stop button unte ventane report cheyandi.',
        ],
      },
    },
  },
  {
    id: 'greeting',
    category: 'other',
    severity: 'info',
    canReportHazard: false,
    keywords: [
      'hello',
      'hi',
      'hey',
      'namaste',
      'help',
      'echo',
      'నమస్కారం',
      'హలో',
      'సహాయం',
      'namaskaram',
      'sahayam',
    ],
    responses: {
      en: {
        text: 'Hello! I am ECHO. How can I help you stay safe today?',
        steps: [
          'Try asking: "There is an exposed electrical wire near my panel".',
          'Or start a Safety Session to track periodic local check-ins.',
        ],
      },
      te: {
        text: 'నమస్కారం! నేను ECHO. మీకు ఎలా సహాయం చేయగలను?',
        steps: [
          'ఉదాహరణ: "నా దగ్గర తెరిచిన విద్యుత్ వైర్ ఉంది".',
          'ప్రమాదాన్ని వెంటనే సేఫ్టీ ఆఫీసర్ డ్యాష్‌బోర్డ్‌లో నమోదు చేయవచ్చు.',
        ],
      },
      tenglish: {
        text: 'Namaskaram! Nenu ECHO. Meeku ela sahayam cheyagalanu?',
        steps: [
          'Example: "Panel daggara exposed electrical wire undi".',
          'High-risk pani start chese mundu Safety Session open cheyandi.',
        ],
      },
    },
  },
];

const FALLBACK = {
  en: {
    text: 'I heard you. I am running rule-based safety guidance in this prototype (not an offline AI model), so I could not match that exact wording. If something looks unsafe, pause work and alert your site supervisor.',
    steps: [
      'Try mentioning keywords like "exposed wire", "gas leak", "fire", "scaffold", "heat", "machine", or "PPE".',
      'For urgent hazards, open Emergency Assistance to log a local alert for the Safety Officer.',
    ],
  },
  te: {
    text: 'మీ మాట విన్నాను. ఈ ప్రోటోటైప్‌లో రూల్-ఆధారిత భద్రతా మార్గదర్శకం మాత్రమే ఉంది. ఏదైనా సురక్షితం కాదనిపిస్తే వెంటనే పని ఆపి సూపర్‌వైజర్‌కు తెలియజేయండి.',
    steps: [
      '"వైర్", "గ్యాస్", "మంట", "స్కాఫోల్డ్", "ఎండ", లేదా "PPE" వంటి పదాలను వాడి అడగండి.',
      'తక్షణ ప్రమాదం ఉంటే అత్యవసర సహాయం పేజీలో రిపోర్ట్ చేయండి.',
    ],
  },
  tenglish: {
    text: 'Mee maata vinnanu. Ee prototype rule-based safety guidance matrame vaduthundi (offline AI kaadu). Edaina unsafe ga anipiste ventane pani aapi supervisor ki cheppandi.',
    steps: [
      '"exposed wire", "gas", "fire", "scaffold", "enda", leda "PPE" lantivi try cheyandi.',
      'Urgent pramadam unte Athyavasara Sahayam lo report submit cheyandi.',
    ],
  },
};

export function generateEchoReply(input, language = 'en') {
  const normalized = input.toLowerCase().trim();
  const lang = ECHO_LANGUAGES.some((l) => l.id === language) ? language : 'en';

  const matched = RULES.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
  );

  const chosen = matched ? matched.responses : FALLBACK;
  const displayPayload = chosen[lang];
  // For Tenglish, speak the natural Telugu text via te-IN TTS where supported
  const speechPayload = lang === 'tenglish' ? chosen.te : displayPayload;

  return {
    text: displayPayload.text,
    steps: displayPayload.steps,
    speechText: `${speechPayload.text} ${speechPayload.steps?.[0] || ''}`.trim(),
    severity: matched ? matched.severity : 'info',
    category: matched ? matched.category : 'other',
    canReportHazard: matched ? matched.canReportHazard : false,
    ruleId: matched ? matched.id : 'fallback',
  };
}
