export type AppRole =
  | 'super_admin'
  | 'admin'
  | 'professor'
  | 'mentor'
  | 'student'
  | 'parent';

export type AccountStatus =
  | 'pending_approval'
  | 'active'
  | 'suspended'
  | 'rejected'
  | 'archived';

export type LocaleCode = 'en' | 'ur' | 'hi' | 'te';

export type RiasecDimension = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type AppointmentStatus =
  | 'requested'
  | 'confirmed'
  | 'rescheduled'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'overdue';

export type ResourceVisibility =
  | 'public'
  | 'authenticated'
  | 'students_only'
  | 'mentors_only'
  | 'staff_only';

export interface Branch {
  id: string;
  organisationId: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  zonesCount: number;
  studentsCount: number;
  isActive: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: AppRole;
  status: AccountStatus;
  branchId: string;
  branchName: string;
  zoneName?: string;
  preferredLanguage: LocaleCode;
  educationLevel?: string;
  stream?: string;
  institution?: string;
  isSampleData?: boolean;
}

export interface RegistrationRequest {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  requestedRole: 'student' | 'parent';
  branchId: string;
  branchName: string;
  institutionName: string;
  gradeOrYear: string;
  guardianName?: string;
  guardianPhone?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewNotes?: string;
}

export interface CareerProfile {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  requiredEducation: string;
  requiredSkills: string[];
  careerPathway: string;
  workAreas: string[];
  riasecCode: string;
  weights: Record<RiasecDimension, number>;
  learningResources: string[];
}

export interface AssessmentQuestion {
  id: string;
  sectionNumber: number;
  sectionTitle: string;
  prompt: string;
  dimension: RiasecDimension;
  weight: number;
}

export interface RiasecResult {
  id: string;
  studentId: string;
  scores: Record<RiasecDimension, number>;
  percentages: Record<RiasecDimension, number>;
  topThree: RiasecDimension[];
  topThreeCode: string;
  explanation: string;
  disclaimer: string;
  calculatedAt: string;
  matches: CareerMatch[];
}

export interface CareerMatch {
  career: CareerProfile;
  matchPercentage: number;
  reason: string;
  rank: number;
}

export interface Appointment {
  id: string;
  branchId: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  scheduledStart: string; // ISO
  scheduledEnd: string;   // ISO
  mode: 'in_person' | 'online' | 'phone';
  locationOrLink?: string;
  topic: string;
  status: AppointmentStatus;
  mentorEmail?: string;
  studentNote?: string;
  mentorResponseNote?: string;
  studentRating?: number;
  studentFeedback?: string;
  feedbackAt?: string;
}

export interface GuidanceSession {
  id: string;
  appointmentId?: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  sessionDate: string;
  durationMinutes: number;
  summarySharedWithStudent: string;
  nextFollowUpDate?: string;
}

export interface ConfidentialMentorNote {
  id: string;
  sessionId?: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  noteContent: string;
  riskOrSafeguardingFlag: boolean;
  createdAt: string;
}

export interface ActionPlanTask {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'skill' | 'exploration' | 'mentoring' | 'personal';
  dueDate: string;
  status: TaskStatus;
}

export interface ActionPlan {
  id: string;
  studentId: string;
  studentName: string;
  mentorName: string;
  title: string;
  targetCareer: string;
  goalStatement: string;
  status: 'active' | 'completed' | 'paused';
  tasks: ActionPlanTask[];
}

export interface Programme {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  eligibility: string;
  duration: string;
  status: 'open' | 'ongoing' | 'closed';
  isFeatured: boolean;
  participantsCount: number;
  isSample?: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  eventType: string;
  startAt: string;
  venue: string;
  onlineLink?: string;
  capacity: number;
  registeredCount: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  isSample?: boolean;
}

export interface EducationalResource {
  id: string;
  title: string;
  description: string;
  category: string;
  resourceType: 'pdf' | 'document' | 'video' | 'link' | 'guide';
  language: LocaleCode;
  visibility: ResourceVisibility;
  url: string;
  updatedAt: string;
}

export interface ParentStudentLink {
  id: string;
  parentId: string;
  parentName: string;
  studentId: string;
  studentName: string;
  relationship: string;
  isVerified: boolean;
  consentViewAssessments: boolean;
  consentViewRecommendations: boolean;
  consentViewAppointments: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  roleTarget?: AppRole | 'all';
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: AppRole;
  action: string;
  entityType: string;
  branchName: string;
  details: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  createdAt: string;
}
