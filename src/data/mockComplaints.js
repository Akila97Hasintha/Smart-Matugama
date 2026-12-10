export const INITIAL_COMPLAINTS = [
  {
    id: 'MPS-2026-000125',
    titleEn: 'Street light broken near Matugama Base Hospital junction',
    titleSi: 'මතුගම මූලික රෝහල හන්දියේ වීදි ලාම්පුව අක්‍රියයි',
    category: 'street-light',
    description: 'The street light right at the main hospital entrance junction on Aluthgama Road has been flickering and completely off for the last 4 days. Night-time ambulance movement and pedestrian crossing is severely hazardous.',
    gnDivision: '792',
    village: 'Mathugama Town',
    road: 'Hospital Road / Aluthgama Road Junction',
    landmark: 'Opposite Base Hospital Main Gate, near Pharmacy',
    locationCoords: { lat: 6.5218, lng: 80.1147 },
    urgency: 'high',
    submittedAt: '2026-11-17T08:30:00.000Z',
    status: 'in_progress',
    assignedDept: 'dept-electricity',
    assignedOfficer: 'Eng. K. Samarasinghe',
    citizenName: 'Kasun Perera',
    citizenPhone: '077 123 4567',
    isAnonymous: false,
    photos: [
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80'
    ],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: true,
      verifiedBy: 'Field Officer N. Jayawardena',
      verifiedAt: '2026-11-17T09:45:00.000Z',
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Site inspected. Lamp fixture 24W LED ballast blown out. Replacement pole bracket required.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ඉදිරිපත් කරන ලදී',
        timestamp: '2026-11-17T08:30:00.000Z',
        actor: 'Citizen (Kasun Perera)',
        note: 'Submitted via Smart Mathugama portal with verified mobile OTP.'
      },
      {
        status: 'under_review',
        titleEn: 'Under Review by Helpdesk',
        titleSi: 'මූලික සමාලෝචනය සිදුවෙමින් පවතී',
        timestamp: '2026-11-17T09:00:00.000Z',
        actor: 'Central Helpdesk Officer',
        note: 'Complaint classified under Electrical & Street Lighting division.'
      },
      {
        status: 'verified',
        titleEn: 'Field Verified',
        titleSi: 'ක්ෂේත්‍ර පරීක්ෂාවෙන් තහවුරු විය',
        timestamp: '2026-11-17T09:45:00.000Z',
        actor: 'Field Officer N. Jayawardena',
        note: 'Physical inspection completed at Hospital Gate pole #E-14.'
      },
      {
        status: 'assigned',
        titleEn: 'Assigned to Electrical Unit',
        titleSi: 'විදුලි ඒකක කාර්මික අංශයට පැවරිණි',
        timestamp: '2026-11-17T10:15:00.000Z',
        actor: 'Matugama PS Secretary',
        note: 'Work order #EL-894 generated for maintenance crew.'
      },
      {
        status: 'in_progress',
        titleEn: 'Repair Crew Dispatched',
        titleSi: 'කාර්මික කණ්ඩායම අලුත්වැඩියාව ආරම්භ කළා',
        timestamp: '2026-11-17T11:30:00.000Z',
        actor: 'Maintenance Supervisor K. Samarasinghe',
        note: 'New 60W LED luminaire brought from council store. Technicians on site.'
      }
    ],
    feedback: null
  },
  {
    id: 'MPS-2026-000118',
    titleEn: 'Commercial garbage dumped along Kandegoda Temple road',
    titleSi: 'කන්දෙගොඩ පන්සල පාර අයිනේ කසළ ගොඩගැසීම',
    category: 'garbage',
    description: 'Plastic bags, cardboard cartons, and organic waste from the weekly fair were dumped near the culvert entrance and not collected on Monday morning.',
    gnDivision: '793',
    village: 'Kandegoda',
    road: 'Station Road / Temple Access',
    landmark: '50m past Sri Subhadrarama Temple arch',
    locationCoords: { lat: 6.5265, lng: 80.1210 },
    urgency: 'high',
    submittedAt: '2026-11-15T09:15:00.000Z',
    status: 'resolved',
    assignedDept: 'dept-health',
    assignedOfficer: 'Dr. N. Jayawardena (PHI)',
    citizenName: 'Kasun Perera',
    citizenPhone: '077 123 4567',
    isAnonymous: false,
    photos: [
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80'
    ],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: true,
      verifiedBy: 'PHI Area Inspector',
      verifiedAt: '2026-11-15T11:00:00.000Z',
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'PHI inspected. Commercial waste from nearby stalls. Immediate clearance requested.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ඉදිරිපත් කරන ලදී',
        timestamp: '2026-11-15T09:15:00.000Z',
        actor: 'Citizen',
        note: 'Reported with photos of waste buildup.'
      },
      {
        status: 'verified',
        titleEn: 'Verified by PHI',
        titleSi: 'මහජන සෞඛ්‍ය පරීක්ෂක මඟින් තහවුරු විය',
        timestamp: '2026-11-15T11:00:00.000Z',
        actor: 'Dr. N. Jayawardena (PHI)',
        note: 'Health risk identified due to stray dogs and flies.'
      },
      {
        status: 'in_progress',
        titleEn: 'Sanitation Compactor Dispatched',
        titleSi: 'කසළ එකතු කිරීමේ රථය යොමු කළා',
        timestamp: '2026-11-15T14:00:00.000Z',
        actor: 'Sanitation Driver & Crew',
        note: 'Compactor vehicle #WP-LH-3342 sent to clear site.'
      },
      {
        status: 'resolved',
        titleEn: 'Waste Cleared & Disinfected',
        titleSi: 'කසළ සම්පූර්ණයෙන් ඉවත් කර විෂබීජහරණය කළා',
        timestamp: '2026-11-16T10:00:00.000Z',
        actor: 'Sanitation Supervisor',
        note: 'Site fully cleared and lime powder applied. Signboard placed prohibiting dumping.'
      }
    ],
    feedback: {
      rating: 5,
      comment: 'Very fast action by the sanitation team! Site is clean now. Thank you Matugama PS.',
      createdAt: '2026-11-16T15:20:00.000Z'
    }
  },
  {
    id: 'MPS-2026-000109',
    titleEn: 'Deep dangerous pothole on Neboda main road near bridge',
    titleSi: 'නෑබඩ ප්‍රධාන පාරේ පාලම අසල දැඩි මාර්ග වළක්',
    category: 'road-damage',
    description: 'A large crater roughly 4 feet wide has formed after heavy rains near the Neboda bridge. Motorcyclists are swerving dangerously into oncoming bus traffic.',
    gnDivision: '796',
    village: 'Neboda',
    road: 'Neboda Main Road',
    landmark: 'Bridge #3 approach, near Millagahawatta bus halt',
    locationCoords: { lat: 6.5390, lng: 80.1380 },
    urgency: 'critical',
    submittedAt: '2026-11-14T14:20:00.000Z',
    status: 'in_progress',
    assignedDept: 'dept-works',
    assignedOfficer: 'Eng. Saman Silva',
    citizenName: 'Sunil Weerakkody',
    citizenPhone: '071 889 2314',
    isAnonymous: false,
    photos: [
      'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80'
    ],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: true,
      verifiedBy: 'Civil Technical Officer Bandara',
      verifiedAt: '2026-11-14T16:00:00.000Z',
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Asphalt base sub-grade eroded. Road safety cones placed immediately.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ඉදිරිපත් කළා',
        timestamp: '2026-11-14T14:20:00.000Z',
        actor: 'Citizen',
        note: 'Marked as urgent traffic hazard.'
      },
      {
        status: 'in_progress',
        titleEn: 'Cold-mix Bitumen Patching Underway',
        titleSi: 'තාර යොදා වළ වැසීම සිදු වෙමින් පවතී',
        timestamp: '2026-11-15T09:30:00.000Z',
        actor: 'Works Division Road Gang',
        note: 'Sub-base filled with ABC gravel. Bitumen compaction in progress.'
      }
    ],
    feedback: null
  },
  {
    id: 'MPS-2026-000104',
    titleEn: 'Heavy monsoon storm water overflowing into residential premises',
    titleSi: 'වැසි ජලය කාණු අවහිර වීමෙන් නිවාස වලට ගලා ඒම',
    category: 'drainage',
    description: 'The concrete side drain along Pantitiya Temple Road is clogged with silt and plastic bottles. During sudden downpours water floods 3 neighboring homes.',
    gnDivision: '794',
    village: 'Pantitiya',
    road: 'Temple Road',
    landmark: 'Behind Bodhirukkarama Temple community hall',
    locationCoords: { lat: 6.5180, lng: 80.1250 },
    urgency: 'high',
    submittedAt: '2026-11-13T11:10:00.000Z',
    status: 'under_review',
    assignedDept: 'dept-health',
    assignedOfficer: 'Field Officer N. Jayawardena',
    citizenName: 'Malkanthi Fernando',
    citizenPhone: '075 442 1980',
    isAnonymous: false,
    photos: [],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: false,
      verifiedBy: null,
      verifiedAt: null,
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Scheduled for drain silt inspection on Wednesday morning.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ඉදිරිපත් කරන ලදී',
        timestamp: '2026-11-13T11:10:00.000Z',
        actor: 'Citizen',
        note: 'Submitted without photo attachment (valid complaint).'
      },
      {
        status: 'under_review',
        titleEn: 'Scheduled for Drainage Team Visit',
        titleSi: 'කාණු පිරිසිදු කිරීමේ කණ්ඩායම යොමු කිරීමට නියමිතයි',
        timestamp: '2026-11-13T14:00:00.000Z',
        actor: 'Sanitation Officer',
        note: 'Checking drainage network elevation and obstruction point.'
      }
    ],
    feedback: null
  },
  {
    id: 'MPS-2026-000098',
    titleEn: 'Large dried Albizia branch hanging precariously above electricity wires',
    titleSi: 'වියළි විශාල ඇල්බීසියා අත්තක් විදුලි රැහැන් මතට කඩා වැටීමේ අවදානම',
    category: 'tree-safety',
    description: 'A dried branch over 15 feet long is cracked and resting on the 33kV distribution line along Agalawatta Road. Strong winds could break it and disrupt power to the whole area.',
    gnDivision: '795',
    village: 'Agalawatta Road',
    road: 'Jayasumana Mawatha',
    landmark: 'Near Jayasumana Bodhi Tree and transformer pole #T-12',
    locationCoords: { lat: 6.5290, lng: 80.1320 },
    urgency: 'critical',
    submittedAt: '2026-11-11T16:45:00.000Z',
    status: 'resolved',
    assignedDept: 'dept-environment',
    assignedOfficer: 'Mr. P. Liyanage',
    citizenName: 'Gamini Rathnayake',
    citizenPhone: '077 992 4110',
    isAnonymous: false,
    photos: [
      'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=600&q=80'
    ],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: true,
      verifiedBy: 'Disaster Officer Liyanage',
      verifiedAt: '2026-11-11T17:30:00.000Z',
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Coordinated with CEB Matugama breakdown unit for power shutdown during tree cutting.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ලැබුණි',
        timestamp: '2026-11-11T16:45:00.000Z',
        actor: 'Citizen',
        note: 'Identified as urgent tree safety risk.'
      },
      {
        status: 'in_progress',
        titleEn: 'Tree Trimming Gang with CEB Dispatched',
        titleSi: 'ගස් කැපීමේ කණ්ඩායම හා විදුලිබල මණ්ඩලය පිටත් විය',
        timestamp: '2026-11-12T08:30:00.000Z',
        actor: 'Disaster Management Unit',
        note: 'Crane truck and chainsaws deployed with localized electrical isolations.'
      },
      {
        status: 'resolved',
        titleEn: 'Branch Safely Removed',
        titleSi: 'අනතුරුදායක අත්ත ආරක්ෂිතව ඉවත් කරන ලදී',
        timestamp: '2026-11-12T11:45:00.000Z',
        actor: 'Disaster Management Unit',
        note: 'Hazard neutralized. Road clear for traffic, power restored.'
      }
    ],
    feedback: {
      rating: 5,
      comment: 'Excellent prompt coordination with CEB. Prevented a big disaster.',
      createdAt: '2026-11-12T14:10:00.000Z'
    }
  },
  {
    id: 'MPS-2026-000089',
    titleEn: 'Noise and waste disposal concern from unlicensed timber sawmill',
    titleSi: 'අවසර නොලත් ලී මෝලකින් අධික ශබ්දය හා අපද්‍රව්‍ය බැහැර කිරීම',
    category: 'other',
    description: 'Operating heavy wood planing machines late into midnight and burning sawdust in open air, creating breathing difficulties for elderly residents.',
    gnDivision: '798',
    village: 'Ovitigala',
    road: 'Ela Ihala Road',
    landmark: 'Behind Ovitigala cooperative society',
    locationCoords: { lat: 6.5420, lng: 80.1190 },
    urgency: 'medium',
    submittedAt: '2026-11-09T10:00:00.000Z',
    status: 'assigned',
    assignedDept: 'dept-general',
    assignedOfficer: 'Secretary - Matugama PS',
    citizenName: 'Chandrika Jayasinghe',
    citizenPhone: '070 334 5511',
    isAnonymous: false,
    photos: [],
    videos: [],
    otpVerified: true,
    verification: {
      isVerified: true,
      verifiedBy: 'Revenue & Environmental Officer',
      verifiedAt: '2026-11-10T14:00:00.000Z',
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Trade license #TL-2025-089 has expired. Notice issued to operator.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ලැබුණි',
        timestamp: '2026-11-09T10:00:00.000Z',
        actor: 'Citizen',
        note: 'Submitted via portal.'
      },
      {
        status: 'assigned',
        titleEn: 'Assigned to Revenue & Legal Division',
        titleSi: 'නීති හා ආදායම් අංශයට යොමු කළා',
        timestamp: '2026-11-10T15:00:00.000Z',
        actor: 'General Secretariat',
        note: 'Formal notice served under Pradeshiya Sabha Act.'
      }
    ],
    feedback: null
  }
];
