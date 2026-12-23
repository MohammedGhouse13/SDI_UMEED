/**
 * OFFICIAL SOURCE OF TRUTH: SDI Ummeed Hyderabad Official Team & Gen Z Design Brief (PDF)
 *
 * CRITICAL IDENTITY & ACCURACY RULES:
 * 1. Mohammed Ghouse Mohiuddin and Mohammed Ghouse are TWO DIFFERENT PEOPLE.
 *    Never merge their profiles, qualifications, or professional information.
 * 2. Use exact supplied spellings: "Atik Bin Saad Quraishi", "Mohammed Khaja Moinuddin",
 *    and "Mohammed Faiyaz".
 * 3. Do not invent employers, years of experience, additional degrees, certificates,
 *    awards, photographs, or personal details.
 */

export interface OfficialTeamMember {
  id: string;
  order: number;
  fullName: string;
  initials: string;
  qualification: string;
  professionalDesignation?: string;
  certification?: string;
  experience?: string;
  currentProfessionalInfo: string;
  profileSummary?: string;
  accentTone: 'emerald' | 'violet' | 'sky' | 'gold' | 'coral' | 'navy';
}

export const ABOUT_TEAM_SDI_UMMEED = {
  summary:
    'Team SDI Ummeed is Sunni Dawate Islami’s career guidance team, involved in educational and social activities. Ummeed aims to support students with study-related and career-related questions—from selecting a suitable career and understanding entrance examinations to exploring colleges and learning about government schemes that may help meet educational financial needs.',
  approach:
    'The team combines human expertise with technological intervention to support students throughout their career exploration and decision-making journey.',
  programmesAndActivities: [
    'Career counselling',
    'Education support for children in need',
    'Medical camps',
    'Scholarship camps',
    'Computer education',
    'Professional training',
    'Other education and social initiatives',
  ],
} as const;

export const SPIRITUAL_LEADERSHIP = {
  name: 'Daa’i-e-Kabeer Maulana Hafiz Mohammed Shakir Noori',
  title: 'Ameer, Sunni Dawate Islami',
  credentials: 'MA, M.Ed.; Rukn-e-Shura, Sunni Dawate Islami',
} as const;

export const OFFICIAL_TEAM_MEMBERS: OfficialTeamMember[] = [
  {
    id: 'team-01',
    order: 1,
    fullName: 'Atik Bin Saad Quraishi',
    initials: 'AQ',
    qualification: 'M.Tech',
    professionalDesignation: 'IT Project Manager',
    certification: 'Certified Career Counselor',
    experience: '20+ years of industrial experience',
    currentProfessionalInfo: 'Currently working as an IT Project Manager at Genpact.',
    accentTone: 'emerald',
  },
  {
    id: 'team-02',
    order: 2,
    fullName: 'Mohammed Khaja Moinuddin',
    initials: 'KM',
    qualification: 'Master’s in Aeronautical Engineering (Australia)',
    currentProfessionalInfo:
      'Currently working as a Machine Programmer for a Computerised Numerical Control (CNC) organisation and as a teacher.',
    accentTone: 'sky',
  },
  {
    id: 'team-03',
    order: 3,
    fullName: 'Mohammed Saif (Omer)',
    initials: 'MS',
    qualification: 'B.Tech, MSc Mathematics',
    currentProfessionalInfo:
      'Currently working as a Mathematics Lecturer at Hayatt Junior College.',
    accentTone: 'gold',
  },
  {
    id: 'team-04',
    order: 4,
    fullName: 'Mohammed Ghouse Mohiuddin',
    initials: 'GM',
    qualification: 'MBA Finance',
    currentProfessionalInfo:
      'Currently working as Finance Manager at HSBC International Bank.',
    accentTone: 'navy',
  },
  {
    id: 'team-05',
    order: 5,
    fullName: 'Mohammed Faiyaz',
    initials: 'MF',
    qualification: 'MBA Finance',
    currentProfessionalInfo:
      'Currently working as Finance Manager in a multinational company.',
    accentTone: 'coral',
  },
  {
    id: 'team-06',
    order: 6,
    fullName: 'Mohammed Ghouse',
    initials: 'MG',
    qualification: 'B.Tech in Artificial Intelligence and Machine Learning',
    professionalDesignation: 'AI Engineer',
    certification: 'Certified Career Counsellor',
    currentProfessionalInfo:
      'AI Engineer contributing to technology-driven student development and digital initiatives.',
    profileSummary:
      'Mohammed Ghouse has an academic background in Artificial Intelligence and Machine Learning. He contributes to technology-driven student development, career exploration and digital initiatives, helping students understand emerging technologies and future career opportunities.',
    accentTone: 'violet',
  },
];
