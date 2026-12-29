// Sample demonstration data for the SONIQ hackathon prototype.
// Includes surface / open-pit mining sample records alongside general industrial zones.
// All records below are simulated demo data stored locally in the browser — NO live sensors, GPS, or machinery telemetry.

export const DEMO_WORKER = {
  id: 'W-1042',
  name: 'Ramesh Naik',
  role: 'Electrical Technician (Demo Profile)',
  shift: 'Shift B · 14:00 – 22:00',
  site: 'Unit 4 — Assembly & Open-Pit Quarry Yard (Demo Site)',
  assignedZone: 'Zone B — Substation Yard',
  preferredLanguage: 'en',
};

export const WORK_ZONES = [
  'Zone A — Main Fabrication Bay',
  'Zone B — Substation Yard',
  'Zone C — Chemical Storage Room',
  'Zone D — Rooftop HVAC Deck',
  'Zone E — Loading Dock & Crane Lane',
  'Zone F — Underground Pipe Trench',
  'Pit Sector A — North Excavation Bench',
  'Pit Sector B — Haul Road & Ramp',
  'Pit Sector C — Blasting Exclusion Zone',
  'Pit Sector D — Crushing & Conveyor Plant',
  'Pit Sector E — Spoil Dump & Slope Edge',
];

export const HIGH_RISK_ACTIVITIES = [
  'Electrical Panel Inspection',
  'Working at Height (Scaffold / Ladder)',
  'Confined Space Entry',
  'Hot Work (Welding / Cutting)',
  'Chemical Transfer / Handling',
  'Heavy Machinery Maintenance (LOTO)',
  'Crane Rigging & Lifting',
  'Surface Excavation / Bench Inspection',
  'Haul Road Traffic Spotter Duty',
];

export const SESSION_DURATIONS = [
  { minutes: 30, label: '30 min', checkInEveryMin: 10 },
  { minutes: 60, label: '60 min', checkInEveryMin: 15 },
  { minutes: 120, label: '2 hours', checkInEveryMin: 20 },
  { minutes: 240, label: '4 hours', checkInEveryMin: 30 },
];

export const SUPERVISORS = [
  { id: 'SUP-01', name: 'Meera Krishnan', role: 'Safety Officer' },
  { id: 'SUP-02', name: 'Prakash Rao', role: 'Site Safety Supervisor' },
  { id: 'SUP-03', name: 'Suresh Babu', role: 'Open-Pit Foreman' },
  { id: 'SUP-04', name: 'Kavitha Devi', role: 'Electrical Safety Lead' },
];

export const HAZARD_CATEGORIES = [
  { id: 'electrical', label: 'Electrical Hazard' },
  { id: 'fire', label: 'Fire / Smoke' },
  { id: 'machinery', label: 'Equipment Malfunction' },
  { id: 'falling_objects', label: 'Falling Objects' },
  { id: 'excavation', label: 'Excavation / Slope Hazard' },
  { id: 'unsafe_conditions', label: 'Unsafe Working Conditions' },
  { id: 'gas_chemical', label: 'Gas / Chemical Leak' },
  { id: 'height_fall', label: 'Fall / Height Risk' },
  { id: 'slip_trip', label: 'Slip, Trip or Spill' },
  { id: 'medical', label: 'Injury / Medical Need' },
  { id: 'other', label: 'Other Workplace Hazard' },
];

export const HAZARD_GUIDANCE = {
  electrical: {
    title: 'Immediate Electrical Safety Guidance',
    steps: [
      'Stay at a safe distance immediately. Do not touch the exposed wire, panel, or anything damp nearby.',
      'Do not attempt to inspect, tape, or repair live electrical equipment yourself.',
      'Warn nearby workers to keep clear of the area and place a barricade if safe to do so.',
      'Alert an authorized electrician or site safety officer right away.',
    ],
  },
  excavation: {
    title: 'Immediate Excavation & Slope Safety Guidance',
    steps: [
      'Step back immediately from the pit rim, tension crack, or loose rock overhang.',
      'Do not stand below unstable bench faces or inside blasting exclusion markers.',
      'Keep haul trucks and heavy loads away from soft or cracked bench edges.',
      'Notify the mining supervisor to inspect slope stability before work resumes.',
    ],
  },
  fire: {
    title: 'Immediate Fire & Smoke Guidance',
    steps: [
      'Move away from smoke and flames immediately using the nearest clear exit.',
      'Alert coworkers in your zone and activate the nearest manual site alarm if present.',
      'Do not use lifts/elevators and do not re-enter the affected area.',
      'Only trained personnel should attempt to use an extinguisher for a small, contained fire.',
    ],
  },
  gas_chemical: {
    title: 'Immediate Gas / Chemical Guidance',
    steps: [
      'Move upwind and to open fresh air immediately. Avoid inhaling fumes.',
      'Do not create sparks, operate switches, or use electrical devices near a suspected gas leak.',
      'If skin or eyes were splashed, rinse continuously with clean water at the nearest eyewash station.',
      'Notify the site safety officer so authorized hazardous-material responders can check the area.',
    ],
  },
  height_fall: {
    title: 'Immediate Height & Fall Guidance',
    steps: [
      'Pause work immediately if guardrails, harness points, or scaffolding feel unstable.',
      'Stay inside protected platforms and step away from unguarded edges.',
      'Keep tools secured so nothing drops onto workers below.',
      'Wait for a competent supervisor to inspect and clear the structure before resuming.',
    ],
  },
  machinery: {
    title: 'Immediate Machinery Safety Guidance',
    steps: [
      'Do not reach into moving parts, guards, or jammed conveyors.',
      'Stop work and notify the operator to follow Lockout/Tagout (LOTO) isolation procedures.',
      'Maintain a clear exclusion distance from haul trucks, excavators, and cranes until verified stopped.',
      'Report damaged guards, unusual vibrations, or missing interlocks immediately.',
    ],
  },
  slip_trip: {
    title: 'Immediate Slip / Trip Guidance',
    steps: [
      'Keep clear of the slick or obstructed path and warn coworkers approaching the spot.',
      'Mark the hazard visually with a cone or barrier if one is safely within reach.',
      'Do not step over unknown chemical liquids — confirm with housekeeping or safety staff first.',
    ],
  },
  medical: {
    title: 'Immediate Medical Assistance Guidance',
    steps: [
      'Pause work and sit or lie down safely away from traffic and machinery.',
      'Ask a nearby coworker to alert the on-site first-aid responder or safety officer.',
      'Do not move a worker with a suspected head, neck, or back injury unless there is immediate danger.',
      'Note: This prototype logs a local alert only — contact real emergency services through official phones when needed.',
    ],
  },
  other: {
    title: 'General Precautionary Guidance',
    steps: [
      'Pause the task if conditions feel unsafe or unclear.',
      'Keep coworkers informed and maintain clear sightlines around the hazard.',
      'Wait for guidance from your authorized site supervisor or safety officer.',
    ],
  },
};

export function createSeedMiningData(now = Date.now()) {
  const min = 60 * 1000;
  return {
    miningZones: [
      {
        id: 'MZ-01',
        name: 'Pit Sector A — North Excavation Bench',
        type: 'excavation',
        risk: 'medium',
        restricted: false,
        workersAssigned: 4,
        lastInspectedAt: now - 45 * min,
        advisoryKey: 'MZ-01',
      },
      {
        id: 'MZ-02',
        name: 'Pit Sector B — Haul Road & Ramp',
        type: 'haulage',
        risk: 'high',
        restricted: false,
        workersAssigned: 3,
        lastInspectedAt: now - 25 * min,
        advisoryKey: 'MZ-02',
      },
      {
        id: 'MZ-03',
        name: 'Pit Sector C — Blasting Exclusion Zone',
        type: 'blasting',
        risk: 'critical',
        restricted: true,
        workersAssigned: 0,
        lastInspectedAt: now - 12 * min,
        advisoryKey: 'MZ-03',
      },
      {
        id: 'MZ-04',
        name: 'Pit Sector D — Crushing & Conveyor Plant',
        type: 'processing',
        risk: 'high',
        restricted: false,
        workersAssigned: 5,
        lastInspectedAt: now - 62 * min,
        advisoryKey: 'MZ-04',
      },
      {
        id: 'MZ-05',
        name: 'Pit Sector E — Spoil Dump & Slope Edge',
        type: 'dump',
        risk: 'high',
        restricted: true,
        workersAssigned: 0,
        lastInspectedAt: now - 18 * min,
        advisoryKey: 'MZ-05',
      },
    ],
    machineryReports: [
      {
        id: 'MCH-301',
        unit: 'Haul Truck HT-12 (Demo)',
        zone: 'Pit Sector B — Haul Road & Ramp',
        issueKey: 'MCH-301',
        severity: 'high',
        status: 'open',
        reportedAt: now - 34 * min,
        reportedBy: 'Kiran Babu',
      },
      {
        id: 'MCH-302',
        unit: 'Hydraulic Excavator EX-04 (Demo)',
        zone: 'Pit Sector A — North Excavation Bench',
        issueKey: 'MCH-302',
        severity: 'medium',
        status: 'acknowledged',
        reportedAt: now - 110 * min,
        reportedBy: 'Lakshmi Devi',
      },
      {
        id: 'MCH-303',
        unit: 'Primary Crusher Conveyor CV-2 (Demo)',
        zone: 'Pit Sector D — Crushing & Conveyor Plant',
        issueKey: 'MCH-303',
        severity: 'low',
        status: 'resolved',
        reportedAt: now - 420 * min,
        reportedBy: 'Anitha Kumari',
      },
    ],
    excavationHazards: [
      {
        id: 'EXC-101',
        zone: 'Pit Sector E — Spoil Dump & Slope Edge',
        hazardKey: 'EXC-101',
        severity: 'critical',
        status: 'open',
        reportedAt: now - 28 * min,
      },
      {
        id: 'EXC-102',
        zone: 'Pit Sector A — North Excavation Bench',
        hazardKey: 'EXC-102',
        severity: 'high',
        status: 'acknowledged',
        reportedAt: now - 82 * min,
      },
      {
        id: 'EXC-103',
        zone: 'Pit Sector B — Haul Road & Ramp',
        hazardKey: 'EXC-103',
        severity: 'medium',
        status: 'open',
        reportedAt: now - 51 * min,
      },
    ],
  };
}

export function createSeedState() {
  const now = Date.now();
  const min = 60 * 1000;
  const mining = createSeedMiningData(now);

  return {
    currentWorker: { ...DEMO_WORKER },
    workerSession: null,
    workers: [
      {
        id: 'W-1042',
        name: 'Ramesh Naik',
        trade: 'Electrical Technician',
        zone: 'Zone B — Substation Yard',
        shift: 'Shift B',
        status: 'ready',
        lastCheckIn: now - 14 * min,
        language: 'English / Telugu',
      },
      {
        id: 'W-1018',
        name: 'Lakshmi Devi',
        trade: 'Welding Specialist',
        zone: 'Zone A — Main Fabrication Bay',
        shift: 'Shift B',
        status: 'in_session',
        lastCheckIn: now - 6 * min,
        language: 'Telugu',
      },
      {
        id: 'W-1027',
        name: 'Suresh Reddy',
        trade: 'HVAC Installer',
        zone: 'Zone D — Rooftop HVAC Deck',
        shift: 'Shift B',
        status: 'overdue',
        lastCheckIn: now - 42 * min,
        language: 'Tenglish',
      },
      {
        id: 'W-1035',
        name: 'Anitha Kumari',
        trade: 'Process Operator',
        zone: 'Pit Sector D — Crushing & Conveyor Plant',
        shift: 'Shift B',
        status: 'in_session',
        lastCheckIn: now - 9 * min,
        language: 'English',
      },
      {
        id: 'W-1051',
        name: 'Kiran Babu',
        trade: 'Rigger & Spotter',
        zone: 'Pit Sector B — Haul Road & Ramp',
        shift: 'Shift B',
        status: 'ready',
        lastCheckIn: now - 22 * min,
        language: 'Telugu',
      },
    ],
    sessions: [
      {
        id: 'SES-4091',
        workerId: 'W-1018',
        workerName: 'Lakshmi Devi',
        zone: 'Zone A — Main Fabrication Bay',
        activity: 'Hot Work (Welding / Cutting)',
        durationMin: 120,
        checkInEveryMin: 20,
        startedAt: now - 48 * min,
        lastCheckInAt: now - 6 * min,
        nextCheckInAt: now + 14 * min,
        status: 'active',
        missedAlert: false,
      },
      {
        id: 'SES-4088',
        workerId: 'W-1027',
        workerName: 'Suresh Reddy',
        zone: 'Zone D — Rooftop HVAC Deck',
        activity: 'Working at Height (Scaffold / Ladder)',
        durationMin: 60,
        checkInEveryMin: 15,
        startedAt: now - 54 * min,
        lastCheckInAt: now - 42 * min,
        nextCheckInAt: now - 11 * min,
        status: 'missed_checkin',
        missedAlert: true,
      },
      {
        id: 'SES-4093',
        workerId: 'W-1035',
        workerName: 'Anitha Kumari',
        zone: 'Pit Sector D — Crushing & Conveyor Plant',
        activity: 'Heavy Machinery Maintenance (LOTO)',
        durationMin: 60,
        checkInEveryMin: 15,
        startedAt: now - 24 * min,
        lastCheckInAt: now - 9 * min,
        nextCheckInAt: now + 6 * min,
        status: 'active',
        missedAlert: false,
      },
    ],
    checkInLogs: [
      {
        id: 'CHK-701',
        sessionId: 'SES-4091',
        workerId: 'W-1018',
        workerName: 'Lakshmi Devi',
        zone: 'Zone A — Main Fabrication Bay',
        source: 'worker',
        timestamp: now - 6 * min,
      },
      {
        id: 'CHK-702',
        sessionId: 'SES-4093',
        workerId: 'W-1035',
        workerName: 'Anitha Kumari',
        zone: 'Pit Sector D — Crushing & Conveyor Plant',
        source: 'worker',
        timestamp: now - 9 * min,
      },
      {
        id: 'CHK-703',
        sessionId: 'SES-4088',
        workerId: 'W-1027',
        workerName: 'Suresh Reddy',
        zone: 'Zone D — Rooftop HVAC Deck',
        source: 'worker',
        timestamp: now - 42 * min,
      },
    ],
    incidents: [
      {
        id: 'INC-2041',
        type: 'hazard',
        category: 'electrical',
        categoryLabel: 'Electrical Hazard',
        severity: 'high',
        workerId: 'W-1051',
        workerName: 'Kiran Babu',
        location: 'Zone E — Loading Dock, Pillar E-4',
        description:
          'Conduit cover loose near outdoor lighting socket; rain moisture visible on junction box casing. Area marked with cone.',
        status: 'open',
        syncStatus: 'synced_local',
        deliveryConfirmed: false,
        createdAt: now - 38 * min,
        updatedAt: now - 38 * min,
        officerNote: '',
        simulated: true,
      },
      {
        id: 'INC-2042',
        type: 'hazard',
        category: 'excavation',
        categoryLabel: 'Excavation / Slope Hazard',
        severity: 'high',
        workerId: 'W-1051',
        workerName: 'Kiran Babu',
        location: 'Pit Sector E — Spoil Dump & Slope Edge',
        description:
          'Hairline tension crack spotted roughly 2 meters from the dump rim after light rain. Berm barrier placed.',
        status: 'open',
        syncStatus: 'synced_local',
        deliveryConfirmed: false,
        createdAt: now - 28 * min,
        updatedAt: now - 28 * min,
        officerNote: '',
        simulated: true,
      },
      {
        id: 'INC-2039',
        type: 'hazard',
        category: 'slip_trip',
        categoryLabel: 'Slip, Trip or Spill',
        severity: 'medium',
        workerId: 'W-1018',
        workerName: 'Lakshmi Devi',
        location: 'Zone A — Fabrication Bay Walkway 2',
        description:
          'Small coolant leak pooling beside lathe #3 along the pedestrian aisle. Needs absorbent pad cleanup.',
        status: 'acknowledged',
        syncStatus: 'synced_local',
        deliveryConfirmed: false,
        createdAt: now - 95 * min,
        updatedAt: now - 74 * min,
        officerNote: 'Maintenance notified to isolate drip and lay absorbent mats.',
        simulated: true,
      },
      {
        id: 'INC-2034',
        type: 'hazard',
        category: 'height_fall',
        categoryLabel: 'Fall / Height Risk',
        severity: 'medium',
        workerId: 'W-1027',
        workerName: 'Suresh Reddy',
        location: 'Zone D — North Access Ladder',
        description:
          'Top toe-board clip on temporary scaffold appeared bent during morning visual check.',
        status: 'resolved',
        syncStatus: 'synced_local',
        deliveryConfirmed: false,
        createdAt: now - 16 * 60 * min,
        updatedAt: now - 14 * 60 * min,
        officerNote: 'Scaffold tagged out, bracket replaced, and re-cleared for use.',
        simulated: true,
      },
      {
        id: 'INC-2028',
        type: 'hazard',
        category: 'machinery',
        categoryLabel: 'Machinery / Moving Parts',
        severity: 'low',
        workerId: 'W-1035',
        workerName: 'Anitha Kumari',
        location: 'Zone C — Drum Pump Station 1',
        description:
          'Protective label on emergency stop switch is faded and hard to read under dim lighting.',
        status: 'resolved',
        syncStatus: 'synced_local',
        deliveryConfirmed: false,
        createdAt: now - 28 * 60 * min,
        updatedAt: now - 25 * 60 * min,
        officerNote: 'High-contrast laminated label applied.',
        simulated: true,
      },
    ],
    emergencyContacts: [
      {
        id: 'C-1',
        name: 'Prakash Rao (Demo)',
        relationship: 'Site Safety Supervisor',
        phone: '+91 00000 10401',
        availability: 'Shift B On-Site Desk · Radio Ch. 2',
      },
      {
        id: 'C-2',
        name: 'Padma Naik (Demo)',
        relationship: 'Family Emergency Contact',
        phone: '+91 00000 20814',
        availability: 'Primary personal contact (demo placeholder)',
      },
    ],
    checklist: [
      { id: 'DOC-1', label: 'Carry valid worker ID badge / gate pass during shift', checked: true },
      { id: 'DOC-2', label: 'Keep emergency contact details updated with supervisor', checked: true },
      { id: 'DOC-3', label: 'Verify permit-to-work copy before high-risk activities', checked: false },
      { id: 'DOC-4', label: 'Store copy of health / accident insurance card number', checked: false },
      { id: 'DOC-5', label: 'Complete pre-task PPE inspection (helmet, gloves, boots)', checked: true },
      { id: 'DOC-6', label: 'Keep bank & identity documents ready for welfare registrations', checked: false },
    ],
    echoHistory: [
      {
        id: 'MSG-INIT',
        sender: 'echo',
        isWelcome: true,
        language: 'en',
        severity: 'info',
        timestamp: now - 5 * min,
        text: 'Hello! I am ECHO. How can I help you stay safe today?',
        steps: [
          'Ask about electrical hazards, excavation cracks, haul trucks, blasting zones, fire, gas leaks, or PPE.',
          'Note: This prototype uses browser speech features and rule-based local safety guidance, not offline AI or a live server.',
        ],
      },
    ],
    echoActivityLogs: [
      {
        id: 'ELG-101',
        workerId: 'W-1051',
        workerName: 'Kiran Babu',
        language: 'te',
        inputMode: 'voice',
        query: 'స్పోయిల్ డంప్ అంచు దగ్గర పగులు కనిపించింది',
        ruleId: 'excavation',
        severity: 'critical',
        timestamp: now - 31 * min,
        simulatedAI: true,
      },
      {
        id: 'ELG-102',
        workerId: 'W-1035',
        workerName: 'Anitha Kumari',
        language: 'en',
        inputMode: 'text',
        query: 'What PPE should I check before crusher inspection?',
        ruleId: 'ppe',
        severity: 'info',
        timestamp: now - 19 * min,
        simulatedAI: true,
      },
    ],
    acknowledgedAlerts: [],
    ...mining,
  };
}

export const SAFETY_INFO_ARTICLES = [
  {
    id: 'S-1',
    title: 'Electrical Work Basics',
    body: 'Treat exposed wires and open panels as live until verified isolated by an authorized electrician. Keep hands dry and never improvise repairs.',
  },
  {
    id: 'S-2',
    title: 'Stop-Work Authority',
    body: 'Every worker may pause a task if a hazard appears unsafe or unaddressed. Inform your supervisor immediately and do not resume until cleared.',
  },
  {
    id: 'S-3',
    title: 'PPE Quick Check',
    body: 'Before entering active zones, inspect your helmet shell, safety footwear soles, task-rated gloves, high-visibility vest, and eye protection.',
  },
  {
    id: 'S-4',
    title: 'Heat & Hydration Reminders',
    body: 'During warm or outdoor shifts, take scheduled shade breaks, drink clean water regularly, and report dizziness, headache, or nausea immediately.',
  },
];

export const WELFARE_INFO_ITEMS = [
  {
    id: 'WF-1',
    title: 'Unorganised Worker Registration (General Info)',
    body: 'Eligible workers in India can review national portals such as e-Shram for welfare scheme access and basic registration. Verify eligibility on official government portals.',
  },
  {
    id: 'WF-2',
    title: 'Construction & Labour Welfare Boards (General Info)',
    body: 'State Building and Other Construction Workers (BOCW) boards may provide registered workers with support covering maternity, education, or medical needs depending on state rules.',
  },
  {
    id: 'WF-3',
    title: 'Workplace Health & Wage Records',
    body: 'Keeping attendance slips, wage receipts, and site assignment dates makes it easier to apply for eligible worker benefits or resolve claims.',
  },
];

export const INSURANCE_GUIDANCE_ITEMS = [
  {
    id: 'INS-1',
    title: 'Verify Your Coverage Type',
    body: 'Ask your employer or contractor whether you are covered under statutory workplace insurance (such as ESI where applicable), group accident cover, or another policy.',
  },
  {
    id: 'INS-2',
    title: 'Report Injuries Promptly',
    body: 'Always notify your site supervisor and request a written incident entry on the same shift. Timely documentation helps protect future claim eligibility.',
  },
  {
    id: 'INS-3',
    title: 'Save Medical & Receipt Copies',
    body: 'Photograph prescriptions, hospital discharge summaries, bills, and the incident reference number in a secure place you can access later.',
  },
];
