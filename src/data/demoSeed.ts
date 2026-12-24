import type {
  ActionPlan,
  Appointment,
  AuditLogEntry,
  Branch,
  ConfidentialMentorNote,
  ContactMessage,
  EducationalResource,
  EventItem,
  GuidanceSession,
  NotificationItem,
  ParentStudentLink,
  Programme,
  RegistrationRequest,
  UserProfile,
} from '@/types/domain';

/**
 * CLEARLY LABELLED SAMPLE DATA FOR LOCAL DEMO MODE ONLY.
 * Real organisation details, staff names, testimonials, and official contact info
 * MUST replace these entries once supplied by Sunni Dawate Islami Hyderabad.
 */

export const SAMPLE_BRANCHES: Branch[] = [
  {
    id: 'br-hyd-main',
    organisationId: 'org-sdi-hyd',
    code: 'HYD-MAIN',
    name: 'Hyderabad Central Branch ',
    city: 'Hyderabad',
    state: 'Telangana',
    address: 'Hyderabad, Telangana, India',
    zonesCount: 3,
    studentsCount: 0,
    isActive: true,
  },
  {
    id: 'br-hyd-west',
    organisationId: 'org-sdi-hyd',
    code: 'HYD-WEST',
    name: 'Tolichowki & Golconda Zone (Future Expansion)',
    city: 'Hyderabad',
    state: 'Telangana',
    address: 'Planned Zone Desk ',
    zonesCount: 2,
    studentsCount: 0,
    isActive: true,
  },
];

export const DEMO_USERS: Record<string, UserProfile> = {
  student: {
    id: 'u-student-1',
    fullName: 'Sample Student (Hyderabad)',
    email: 'student.demo@example.org',
    phone: '+91-00000-00001',
    role: 'student',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'Hyderabad Central Branch (Sample)',
    zoneName: 'Tolichowki & Golconda Zone',
    preferredLanguage: 'en',
    educationLevel: 'Intermediate (10+2)',
    stream: 'MPC (Mathematics, Physics, Chemistry)',
    institution: 'Sample Junior College, Hyderabad',
    isSampleData: true,
  },
  parent: {
    id: 'u-parent-1',
    fullName: 'Sample Parent / Guardian',
    email: 'parent.demo@example.org',
    phone: '+91-00000-00002',
    role: 'parent',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'Hyderabad Central Branch (Sample)',
    preferredLanguage: 'en',
    isSampleData: true,
  },
  mentor: {
    id: 'u-mentor-1',
    fullName: 'Sample Career Guider / Mentor',
    email: 'mentor.demo@example.org',
    phone: '+91-00000-00003',
    role: 'mentor',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'Hyderabad Central Branch (Sample)',
    preferredLanguage: 'en',
    isSampleData: true,
  },
  professor: {
    id: 'u-prof-1',
    fullName: 'Sample Academic Professor',
    email: 'professor.demo@example.org',
    phone: '+91-00000-00004',
    role: 'professor',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'Hyderabad Central Branch (Sample)',
    preferredLanguage: 'en',
    isSampleData: true,
  },
  admin: {
    id: 'u-admin-1',
    fullName: 'Sample Branch Admin (Hyderabad)',
    email: 'admin.demo@example.org',
    phone: '+91-00000-00005',
    role: 'admin',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'Hyderabad Central Branch (Sample)',
    preferredLanguage: 'en',
    isSampleData: true,
  },
  super_admin: {
    id: 'u-super-1',
    fullName: 'Sample Super Admin',
    email: 'superadmin.demo@example.org',
    phone: '+91-00000-00006',
    role: 'super_admin',
    status: 'active',
    branchId: 'br-hyd-main',
    branchName: 'All SDI Branches',
    preferredLanguage: 'en',
    isSampleData: true,
  },
};

export const SAMPLE_PROGRAMMES: Programme[] = [
  {
    id: 'prog-1',
    title: 'Discover Your Path — Career Foundation',
    slug: 'career-foundation',
    category: 'Career Guidance',
    description: 'Structured introduction to stream selection after Class 10, combining the Holland RIASEC interest assessment with one-on-one mentor discussion.',
    eligibility: 'Class 9–12 students',
    duration: '4 Weeks',
    status: 'open',
    isFeatured: true,
    participantsCount: 48,
    isSample: true,
  },
  {
    id: 'prog-2',
    title: 'Undergraduate Pathway & Scholarship Readiness',
    slug: 'ug-pathway-readiness',
    category: 'Higher Education',
    description: 'Guidance on competitive entrance pathways (JEE, NEET, CLAT, CUET, TS EAPCET), college shortlisting, and ethical scholarship planning.',
    eligibility: 'Intermediate (10+2) & Gap-Year Students',
    duration: '6 Weeks',
    status: 'open',
    isFeatured: true,
    participantsCount: 36,
    isSample: true,
  },
  {
    id: 'prog-3',
    title: 'Mentoring Circle for Future Educators & Leaders',
    slug: 'mentoring-circle-leaders',
    category: 'Mentorship',
    description: 'Small-group sessions covering communication, study habits, ethical leadership, and community service.',
    eligibility: 'Degree & Postgraduate Students',
    duration: '8 Weeks',
    status: 'ongoing',
    isFeatured: true,
    participantsCount: 24,
    isSample: true,
  },
  {
    id: 'prog-4',
    title: 'Parent Partnership Workshop Series',
    slug: 'parent-partnership-series',
    category: 'Parent Engagement',
    description: 'Equips parents and guardians to support healthy academic choices, emotional well-being, and career exploration without undue pressure.',
    eligibility: 'Parents & Guardians',
    duration: '2 Sessions',
    status: 'open',
    isFeatured: false,
    participantsCount: 52,
    isSample: true,
  },
];

export const SAMPLE_EVENTS: EventItem[] = [
  {
    id: 'evt-1',
    title: 'Sample Career Orientation Seminar (Replace with Official Schedule)',
    description: 'Overview of emerging academic pathways across STEM, Healthcare, Law, Commerce, and Humanities for Hyderabad students and parents.',
    eventType: 'Seminar',
    startAt: '2027-01-17T10:00:00+05:30',
    venue: 'Sample Community Hall, Hyderabad (Update official venue)',
    capacity: 150,
    registeredCount: 84,
    status: 'upcoming',
    isSample: true,
  },
  {
    id: 'evt-2',
    title: 'Sample RIASEC Assessment Walkthrough Workshop',
    description: 'Interactive online session showing students how to complete the 12-section career assessment and discuss results with mentors.',
    eventType: 'Workshop',
    startAt: '2027-01-24T17:30:00+05:30',
    venue: 'Online Live Session',
    onlineLink: 'https://example.org/sample-session-link',
    capacity: 100,
    registeredCount: 41,
    status: 'upcoming',
    isSample: true,
  },
  {
    id: 'evt-3',
    title: 'Sample Engineering vs. Applied Sciences Q&A',
    description: 'Panel conversation comparing degree options, skill building, and project portfolios.',
    eventType: 'Q&A Panel',
    startAt: '2027-02-07T11:00:00+05:30',
    venue: 'Sample Study Center, Hyderabad (Update official venue)',
    capacity: 80,
    registeredCount: 29,
    status: 'upcoming',
    isSample: true,
  },
];

export const SAMPLE_RESOURCES: EducationalResource[] = [
  {
    id: 'res-1',
    title: 'After Class 10 Stream Selection Guide (Draft)',
    description: 'Objective comparison of MPC, BiPC, CEC, MEC, HEC, ITI, and Polytechnic pathways with study skill checklists.',
    category: 'Career Guides',
    resourceType: 'pdf',
    language: 'en',
    visibility: 'public',
    url: '#resource-preview-stream-guide',
    updatedAt: '2026-12-10',
  },
  {
    id: 'res-2',
    title: 'Student Study Timetable & Goal Tracker Template',
    description: 'Printable weekly planning sheet designed to balance academic preparation, personal development, and rest.',
    category: 'Study Skills',
    resourceType: 'document',
    language: 'en',
    visibility: 'public',
    url: '#resource-preview-timetable',
    updatedAt: '2026-12-12',
  },
  {
    id: 'res-3',
    title: 'کیرئیر رہنمائی کا تعارف (Urdu Guidance Primer — Review Pending)',
    description: 'طلبہ اور والدین کے لیے کیرئیر کے انتخاب سے متعلق بنیادی رہنما اصول۔',
    category: 'Multilingual Guides',
    resourceType: 'guide',
    language: 'ur',
    visibility: 'public',
    url: '#resource-preview-urdu-primer',
    updatedAt: '2026-12-15',
  },
  {
    id: 'res-4',
    title: 'Mentor Safeguarding & Session Protocol (Internal)',
    description: 'Guidelines for confidentiality, parent consent, and handling sensitive student welfare concerns.',
    category: 'Mentoring Handbook',
    resourceType: 'pdf',
    language: 'en',
    visibility: 'mentors_only',
    url: '#resource-preview-safeguarding',
    updatedAt: '2026-12-18',
  },
];

export const SAMPLE_REG_REQUESTS: RegistrationRequest[] = [];

export const SAMPLE_APPOINTMENTS: Appointment[] = [];

export const SAMPLE_SESSIONS: GuidanceSession[] = [];

export const SAMPLE_CONFIDENTIAL_NOTES: ConfidentialMentorNote[] = [];

export const SAMPLE_ACTION_PLANS: ActionPlan[] = [];

export const SAMPLE_PARENT_LINKS: ParentStudentLink[] = [];

export const SAMPLE_NOTIFICATIONS: NotificationItem[] = [];

export const SAMPLE_AUDIT_LOGS: AuditLogEntry[] = [];

export const SAMPLE_CONTACT_MESSAGES: ContactMessage[] = [];