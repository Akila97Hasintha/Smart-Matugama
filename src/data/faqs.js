// Single source for FAQ content (previously duplicated in HomePage and FaqPage).
// Bilingual content records follow the same pattern as CATEGORIES (…En / …Si).
export const FAQS = [
  {
    id: 'photos',
    home: true,
    qEn: 'Do I need to upload photos or videos when submitting a complaint?',
    qSi: 'පැමිණිල්ලක් යොමු කිරීමේදී ඡායාරූප හෝ වීඩියෝ ලබාදීම අනිවාර්යද?',
    aEn: 'No. Photos, videos and GPS are optional. A complaint will never be rejected only because it has no photos or GPS data. A field officer visits the location to inspect and verify the issue.',
    aSi: 'නැත. ඡායාරූප, වීඩියෝ හෝ GPS ස්ථාන තොරතුරු අනිවාර්ය නොවේ. ඡායාරූප හෝ GPS දත්ත නොමැති වූ පමණින් කිසිදු පැමිණිල්ලක් බැහැර නොකෙරේ. ක්ෂේත්‍ර නිලධාරියෙකු අදාළ ස්ථානයට ගොස් පරීක්ෂා කර තහවුරු කරනු ඇත.'
  },
  {
    id: 'time',
    home: true,
    qEn: 'How long does it take for a complaint to be reviewed and resolved?',
    qSi: 'පැමිණිල්ලක් පරීක්ෂා කර විසඳීමට කොපමණ කාලයක් ගතවේද?',
    aEn: 'Initial review and assignment to a department happens within 24 working hours. Critical hazards, such as dangerous falling trees or major road cave-ins, receive emergency attention within 4–12 hours.',
    aSi: 'පැමිණිල්ලක් ලැබී පැය 24ක් ඇතුළත මූලික සමාලෝචනය සිදු කර අදාළ අංශයට පවරනු ලැබේ. ජීවිත හෝ මාර්ග අනතුරුදායක හදිසි ගැටලු පැය 4 සිට 12 දක්වා කාලයක් තුළ ක්ෂණිකව අවධානයට ලක් කෙරේ.'
  },
  {
    id: 'tracking',
    home: false,
    qEn: 'How does the tracking number (e.g. MPS-2026-000125) work?',
    qSi: 'ලුහුබැඳීමේ අංකය (උදා: MPS-2026-000125) ක්‍රියාත්මක වන්නේ කෙසේද?',
    aEn: 'When you submit a complaint, the system gives you a unique reference number. Enter it on the Track Complaint page at any time to see the current status, the assigned department and officer notes.',
    aSi: 'පැමිණිල්ලක් ඉදිරිපත් කළ වහාම පද්ධතිය මඟින් ඔබට සුවිශේෂී ලුහුබැඳීමේ අංකයක් නිකුත් කෙරේ. එම අංකය ඇතුළත් කර ඕනෑම වේලාවක පැමිණිල්ලේ වත්මන් තත්වය, පවරා ඇති අංශය හා නිලධාරී සටහන් බලාගත හැක.'
  },
  {
    id: 'no-account',
    home: true,
    qEn: 'Can I track my complaint without creating an account?',
    qSi: 'ගිණුමක් නොසාදා පැමිණිල්ලේ තත්වය බලාගත හැකිද?',
    aEn: 'Yes. Anyone with the reference number (e.g. MPS-2026-000125) can view status updates, the assigned officer and the resolution timeline on the Track Complaint page.',
    aSi: 'ඔව්. ලුහුබැඳීමේ අංකය (උදා: MPS-2026-000125) ඇති ඕනෑම අයෙකුට "පැමිණිලි තත්වය" පිටුව හරහා ප්‍රගතිය, පවරා ඇති නිලධාරියා සහ විසඳුම් කාලරේඛාව බලාගත හැක.'
  },
  {
    id: 'areas',
    home: true,
    qEn: 'Which areas are covered by Matugama Pradeshiya Sabha?',
    qSi: 'මතුගම ප්‍රාදේශීය සභා බලප්‍රදේශයට අයත් ප්‍රදේශ මොනවාද?',
    aEn: 'All 14 Grama Niladhari divisions are covered, including Mathugama Town, Hospital Road, Kandegoda, Pantitiya, Neboda, Agalawatta Road, Ovitigala, Yatadolawatta, Meegama and Madawala.',
    aSi: 'මතුගම නගරය, රෝහල් පාර, කන්දෙගොඩ, පැන්තිය, නෑබඩ, අගලවත්ත පාර, ඕවිටිගල, යටදොළවත්ත, මීගම සහ මඩවල ඇතුළු සියලුම ග්‍රාම නිලධාරී වසම් 14ම ආවරණය වේ.'
  },
  {
    id: 'reopen',
    home: false,
    qEn: 'What happens if a problem is not solved properly?',
    qSi: 'ගැටලුව නිසි පරිදි විසඳී නොමැති නම් කුමක් කළ යුතුද?',
    aEn: 'When a complaint is marked as resolved, you can rate the work or choose "Reopen Complaint" and explain why if the problem came back or was not fully fixed.',
    aSi: 'පැමිණිල්ලක් විසඳූ බවට සටහන් වූ පසු, ඔබට ප්‍රතිචාර ලබාදිය හැකි අතර ගැටලුව නැවත මතු වී ඇත්නම් "නැවත විවෘත කරන්න" තෝරා හේතුව සඳහන් කර නැවත යොමු කළ හැක.'
  },
  {
    id: 'privacy',
    home: false,
    qEn: 'Is my mobile phone number kept private?',
    qSi: 'මගේ දුරකථන අංකය හා තොරතුරු ආරක්ෂිතද?',
    aEn: 'Yes. Your contact details are used only by council officers to find the location or to tell you about progress on your complaint.',
    aSi: 'ඔව්. ඔබගේ දුරකථන අංකය හා තොරතුරු භාවිත කරනු ලබන්නේ නිලධාරීන්ට ස්ථානය සොයාගැනීම හා ගැටලුව විසඳීමේ ප්‍රගතිය දැනුම්දීම සඳහා පමණි.'
  }
];
