export const GN_DIVISIONS = [
  { id: '792', code: '792', nameEn: '792 - Mathugama West', nameSi: '792 - මතුගම බටහිර', villageEn: 'Mathugama Town, Hospital Road', villageSi: 'මතුගම නගරය, රෝහල් පාර' },
  { id: '793', code: '793', nameEn: '793 - Mathugama East', nameSi: '793 - මතුගම නැගෙනහිර', villageEn: 'Kandegoda, Station Road', villageSi: 'කන්දෙගොඩ, ස්ටේෂන් පාර' },
  { id: '794', code: '794', nameEn: '794 - Pantitiya', nameSi: '794 - පැන්තිය', villageEn: 'Pantitiya Junction, Temple Road', villageSi: 'පැන්තිය හන්දිය, පන්සල පාර' },
  { id: '795', code: '795', nameEn: '795 - Agalawatta Road', nameSi: '795 - අගලවත්ත පාර', villageEn: 'Agalawatta Road, Jayasumana Mawatha', villageSi: 'අගලවත්ත පාර, ජයසුමන මාවත' },
  { id: '796', code: '796', nameEn: '796 - Neboda North', nameSi: '796 - නෑබඩ උතුර', villageEn: 'Neboda Bazaar, Millagaha Watta', villageSi: 'නෑබඩ නගරය, මිල්ලගහ වත්ත' },
  { id: '797', code: '797', nameEn: '797 - Neboda South', nameSi: '797 - නෑබඩ දකුණ', villageEn: 'Neboda South, Rubber Division', villageSi: 'නෑබඩ දකුණ, වතු යාය' },
  { id: '798', code: '798', nameEn: '798 - Ovitigala', nameSi: '798 - ඕවිටිගල', villageEn: 'Ovitigala Central, Ela Ihala', villageSi: 'ඕවිටිගල මැද, ඇල ඉහළ' },
  { id: '799', code: '799', nameEn: '799 - Ananda Vidyalaya Area', nameSi: '799 - ආනන්ද විද්‍යාලය පෙදෙස', villageEn: 'Ananda College Road, School Lane', villageSi: 'ආනන්ද විද්‍යාල පාර, පාසල් පටුමග' },
  { id: '800', code: '800', nameEn: '800 - Dodangoda Border', nameSi: '800 - දොඩංගොඩ මායිම', villageEn: 'Dodangoda Link Road, Diyakaduwa', villageSi: 'දොඩංගොඩ සම්බන්ධක පාර, දියකඩුව' },
  { id: '801', code: '801', nameEn: '801 - Welipanna Approach', nameSi: '801 - වැලිපැන්න පිවිසුම', villageEn: 'Aluthgama Road, Welipanna Junction', villageSi: 'අලුත්ගම පාර, වැලිපැන්න හන්දිය' },
  { id: '802', code: '802', nameEn: '802 - Yatadolawatta', nameSi: '802 - යටදොළවත්ත', villageEn: 'Yatadolawatta Tea & Rubber, Canal Road', villageSi: 'යටදොළවත්ත, ඇළ පාර' },
  { id: '803', code: '803', nameEn: '803 - Kalugala', nameSi: '803 - කළුගල', villageEn: 'Kalugala Hill View, Forest Edge', villageSi: 'කළුගල, වන මායිම' },
  { id: '804', code: '804', nameEn: '804 - Meegama', nameSi: '804 - මීගම', villageEn: 'Meegama Town, Paddy Fields Crossway', villageSi: 'මීගම නගරය, වෙල්යාය පාර' },
  { id: '805', code: '805', nameEn: '805 - Madawala', nameSi: '805 - මඩවල', villageEn: 'Madawala Junction, Valley Road', villageSi: 'මඩවල හන්දිය, නිම්න පාර' }
];

export const CATEGORIES = [
  {
    id: 'street-light',
    nameEn: 'Street Light Problems',
    nameSi: 'වීදි ලාම්පු ගැටලු',
    shortEn: 'Street Light',
    shortSi: 'වීදි ලාම්පු',
    icon: 'Lightbulb',
    color: '#EAB308',
    iconColor: '#A16207',
    bgColor: '#FEF9C3',
    department: 'dept-electricity',
    descEn: 'Burnt out bulbs, broken poles, dangling wires, daytime burning',
    descSi: 'දැවී ගිය බල්බ, කැඩුණු කණු, එල්ලෙන වයර්, දහවල් කාලයේ දැල්වීම'
  },
  {
    id: 'garbage',
    nameEn: 'Garbage Collection',
    nameSi: 'කසළ එකතු කිරීම',
    shortEn: 'Garbage Collection',
    shortSi: 'කසළ එකතු',
    icon: 'Trash2',
    color: '#10B981',
    bgColor: '#D1FAE5',
    department: 'dept-health',
    descEn: 'Missed scheduled collections, illegal roadside dumping, waste accumulation',
    descSi: 'නියමිත දිනවල කසළ නොගැනීම, අනවසර කසළ බැහැර කිරීම්, කසළ ගොඩගැසීම'
  },
  {
    id: 'road-damage',
    nameEn: 'Road Damage & Potholes',
    nameSi: 'මාර්ග ගැටලු හා වළවල්',
    shortEn: 'Road Issues',
    shortSi: 'මාර්ග ගැටලු',
    icon: 'Construction',
    color: '#475569',
    bgColor: '#F1F5F9',
    department: 'dept-works',
    descEn: 'Severe potholes, culvert cave-ins, collapsed retaining walls, tar wear',
    descSi: 'දැඩි මාර්ග වළවල්, බෝක්කු කැඩීයාම්, ආධාරක බැමි කඩා වැටීම්'
  },
  {
    id: 'drainage',
    nameEn: 'Drainage & Water Issues',
    nameSi: 'කාණු / ජල ගැටලු',
    shortEn: 'Drainage / Water',
    shortSi: 'කාණු / ජල',
    icon: 'Droplets',
    color: '#0284C7',
    bgColor: '#E0F2FE',
    department: 'dept-health',
    descEn: 'Blocked monsoon drains, stagnant dirty water, overflowing culverts',
    descSi: 'අවහිර වූ කාණු, රැඳී පවතින අපිරිසිදු ජලය, වැසි ජලය උතුරා යාම'
  },
  {
    id: 'tree-safety',
    nameEn: 'Dangerous Trees & Safety',
    nameSi: 'ගස් / මහජන ආරක්ෂාව',
    shortEn: 'Tree & Safety',
    shortSi: 'ගස් / ආරක්ෂාව',
    icon: 'Trees',
    color: '#059669',
    bgColor: '#D1FAE5',
    department: 'dept-environment',
    descEn: 'Falling branches onto main roads, high-voltage powerline hazards',
    descSi: 'ප්‍රධාන පාරවලට කඩා වැටීමේ අවදානම් ඇති අතු, අධිබල විදුලි රැහැන් වල ගැටෙන ගස්'
  },
  {
    id: 'other',
    nameEn: 'Other Public Services',
    nameSi: 'වෙනත් පොදු සේවා ගැටලු',
    shortEn: 'Other Services',
    shortSi: 'වෙනත්',
    icon: 'MoreHorizontal',
    color: '#0D9488',
    bgColor: '#CCFBF1',
    department: 'dept-general',
    descEn: 'Public market issues, stray animals, noise pollution, building violations',
    descSi: 'පොදු පොළ ගැටලු, අයාලේ යන සතුන්, අධික ශබ්දය, අනවසර ඉදිකිරීම්'
  }
];

export const DEPARTMENTS = [
  { id: 'dept-electricity', nameEn: 'Electrical & Street Lighting Unit', nameSi: 'විදුලි හා වීදි ලාම්පු ඒකකය', headEn: 'Eng. K. Samarasinghe', phone: '034-2247221' },
  { id: 'dept-health', nameEn: 'Public Health & Sanitation Dept', nameSi: 'මහජන සෞඛ්‍ය හා කසළ කළමනාකරණ අංශය', headEn: 'Dr. N. Jayawardena (PHI)', phone: '034-2247222' },
  { id: 'dept-works', nameEn: 'Civil Works & Engineering Division', nameSi: 'වැඩ හා ඉංජිනේරු අංශය', headEn: 'Eng. Saman Silva', phone: '034-2247223' },
  { id: 'dept-environment', nameEn: 'Environment & Disaster Response Unit', nameSi: 'පරිසර හා ආපදා ප්‍රතිචාර ඒකකය', headEn: 'Mr. P. Liyanage', phone: '034-2247224' },
  { id: 'dept-general', nameEn: 'General Administration & Secretariat', nameSi: 'ප්‍රධාන ලේකම් හා පරිපාලන අංශය', headEn: 'Secretary - Matugama PS', phone: '034-2247220' }
];

export const STATUS_CONFIG = {
  submitted: {
    key: 'submitted',
    labelEn: 'Submitted / Received',
    labelSi: 'ලැබුණි',
    stepIndex: 1,
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    dotColor: 'bg-blue-500'
  },
  under_review: {
    key: 'under_review',
    labelEn: 'Under Review',
    labelSi: 'පරීක්ෂාව යටතේ',
    stepIndex: 2,
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    dotColor: 'bg-indigo-500'
  },
  verified: {
    key: 'verified',
    labelEn: 'Verified',
    labelSi: 'තහවුරු කරන ලදී',
    stepIndex: 3,
    color: 'bg-teal-100 text-teal-800 border-teal-200',
    dotColor: 'bg-teal-500'
  },
  assigned: {
    key: 'assigned',
    labelEn: 'Assigned to Dept',
    labelSi: 'අංශයට පවරන ලදී',
    stepIndex: 4,
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    dotColor: 'bg-cyan-500'
  },
  in_progress: {
    key: 'in_progress',
    labelEn: 'In Progress',
    labelSi: 'කාර්යය සිදුවෙමින්',
    stepIndex: 5,
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    dotColor: 'bg-amber-500'
  },
  resolved: {
    key: 'resolved',
    labelEn: 'Resolved',
    labelSi: 'විසඳුණි',
    stepIndex: 6,
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dotColor: 'bg-emerald-600'
  },
  closed: {
    key: 'closed',
    labelEn: 'Closed',
    labelSi: 'සම්පූර්ණව අවසන්',
    stepIndex: 7,
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-500'
  },
  info_required: {
    key: 'info_required',
    labelEn: 'More Info Required',
    labelSi: 'වැඩිදුර තොරතුරු අවශ්‍යයි',
    stepIndex: 2,
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    dotColor: 'bg-purple-500'
  },
  rejected: {
    key: 'rejected',
    labelEn: 'Rejected with Reason',
    labelSi: 'ප්‍රතික්ෂේප විය (හේතුව සහිතව)',
    stepIndex: 0,
    color: 'bg-red-100 text-red-800 border-red-200',
    dotColor: 'bg-red-500'
  },
  duplicate: {
    key: 'duplicate',
    labelEn: 'Linked as Duplicate',
    labelSi: 'ද්විත්ව පැමිණිල්ලක් ලෙස සම්බන්ධ කළා',
    stepIndex: 7,
    color: 'bg-slate-100 text-slate-700 border-slate-300',
    dotColor: 'bg-slate-500'
  },
  reopened: {
    key: 'reopened',
    labelEn: 'Reopened by Citizen',
    labelSi: 'නැවත විමර්ශනයට යොමු කළා',
    stepIndex: 2,
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    dotColor: 'bg-orange-500'
  }
};
