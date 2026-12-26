import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SAMPLE_ACTION_PLANS,
  SAMPLE_APPOINTMENTS,
  SAMPLE_AUDIT_LOGS,
  SAMPLE_BRANCHES,
  SAMPLE_CONFIDENTIAL_NOTES,
  SAMPLE_CONTACT_MESSAGES,
  SAMPLE_EVENTS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_PARENT_LINKS,
  SAMPLE_PROGRAMMES,
  SAMPLE_REG_REQUESTS,
  SAMPLE_RESOURCES,
  SAMPLE_SESSIONS,
} from '@/data/demoSeed';
import { ASSESSMENT_QUESTIONS } from '@/data/assessmentQuestions';
import { CAREER_CATALOGUE } from '@/data/careerCatalogue';
import {
  DEFAULT_SITE_CONTENT,
  OFFICIAL_TEAM_MEMBERS,
  type OfficialTeamMember,
  type SiteContentConfig,
} from '@/data/officialTeam';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { hasAppointmentConflict } from '@/lib/utils';
import type {
  ActionPlan,
  Appointment,
  AppointmentStatus,
  AssessmentQuestion,
  AuditLogEntry,
  Branch,
  CareerProfile,
  ConfidentialMentorNote,
  ContactMessage,
  EducationalResource,
  EventItem,
  GuidanceSession,
  NotificationItem,
  ParentStudentLink,
  Programme,
  RegistrationRequest,
  RiasecResult,
  TaskStatus,
} from '@/types/domain';

interface DataState {
  siteContent: SiteContentConfig;
  teamMembers: OfficialTeamMember[];
  assessmentQuestions: AssessmentQuestion[];
  careers: CareerProfile[];
  branches: Branch[];
  registrationRequests: RegistrationRequest[];
  appointments: Appointment[];
  sessions: GuidanceSession[];
  confidentialNotes: ConfidentialMentorNote[];
  actionPlans: ActionPlan[];
  programmes: Programme[];
  events: EventItem[];
  registeredEventIds: string[];
  resources: EducationalResource[];
  parentLinks: ParentStudentLink[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  contactMessages: ContactMessage[];
  assessmentDraftResponses: Record<string, number>;
  assessmentHistory: RiasecResult[];
}

interface DataContextValue extends DataState {
  // Super Admin Full Website CMS Actions
  updateSiteContent: (patch: Partial<SiteContentConfig>) => void;
  updateTeamMember: (id: string, patch: Partial<OfficialTeamMember>) => void;
  addTeamMember: (member: Omit<OfficialTeamMember, 'id' | 'order'>) => void;
  deleteTeamMember: (id: string) => void;
  updateAssessmentQuestion: (id: string, patch: Partial<AssessmentQuestion>) => void;
  updateCareer: (id: string, patch: Partial<CareerProfile>) => void;
  updateProgramme: (id: string, patch: Partial<Programme>) => void;
  deleteProgramme: (id: string) => void;
  updateEvent: (id: string, patch: Partial<EventItem>) => void;
  deleteEvent: (id: string) => void;
  addResource: (res: Omit<EducationalResource, 'id' | 'updatedAt'>) => void;
  updateResource: (id: string, patch: Partial<EducationalResource>) => void;
  deleteResource: (id: string) => void;
  updateBranch: (id: string, patch: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;

  // Existing Workflows
  saveAssessmentDraft: (responses: Record<string, number>) => void;
  saveAssessmentResult: (result: RiasecResult) => void;
  submitRegistrationRequest: (req: Omit<RegistrationRequest, 'id' | 'status' | 'submittedAt'>) => void;
  reviewRegistrationRequest: (id: string, approve: boolean, actorName: string, note?: string) => void;
  bookAppointment: (apt: Omit<Appointment, 'id' | 'status'>) => { ok: boolean; error?: string };
  updateAppointmentStatus: (id: string, status: AppointmentStatus, note?: string) => void;
  assignAppointmentMentor: (id: string, mentorId: string, mentorName: string, mentorEmail?: string) => void;
  submitBookingFeedback: (bookingId: string, rating: number, feedback: string) => Promise<{ ok: boolean; error?: string }>;
  addConfidentialNote: (note: Omit<ConfidentialMentorNote, 'id' | 'createdAt'>, mentorEmail?: string, mentorName?: string, bookingId?: string) => void;
  updateTaskStatus: (planId: string, taskId: string, status: TaskStatus) => void;
  addActionPlanTask: (planId: string, title: string, category: ActionPlan['tasks'][number]['category'], dueDate: string) => void;
  toggleEventRegistration: (eventId: string) => void;
  addEvent: (evt: Omit<EventItem, 'id' | 'registeredCount'>) => void;
  addProgramme: (prog: Omit<Programme, 'id' | 'participantsCount'>) => void;
  addBranch: (branch: Omit<Branch, 'id' | 'studentsCount'>) => void;
  markNotificationRead: (id: string) => void;
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => void;
  toggleParentConsent: (linkId: string, field: 'consentViewAssessments' | 'consentViewRecommendations' | 'consentViewAppointments') => void;
}

const STORAGE_KEY = 'sdi_ummeed_hyd_state_v3';

type CmsKey =
  | 'site_content'
  | 'team_members'
  | 'assessment_questions'
  | 'careers'
  | 'programmes'
  | 'events'
  | 'resources'
  | 'branches';

async function syncCmsToSupabase(key: CmsKey, payload: unknown): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase.from('site_cms_state').upsert(
      {
        id: key,
        payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-admins or offline sessions will keep local state cleanly without crashing UI.
  }
}

function applyCmsRow(prev: DataState, key: CmsKey, payload: unknown): DataState {
  if (payload == null) return prev;
  switch (key) {
    case 'site_content':
      return { ...prev, siteContent: { ...DEFAULT_SITE_CONTENT, ...(payload as Partial<SiteContentConfig>) } };
    case 'team_members':
      return Array.isArray(payload) && payload.length ? { ...prev, teamMembers: payload as OfficialTeamMember[] } : prev;
    case 'assessment_questions':
      return Array.isArray(payload) && payload.length ? { ...prev, assessmentQuestions: payload as AssessmentQuestion[] } : prev;
    case 'careers':
      return Array.isArray(payload) && payload.length ? { ...prev, careers: payload as CareerProfile[] } : prev;
    case 'programmes':
      return Array.isArray(payload) ? { ...prev, programmes: payload as Programme[] } : prev;
    case 'events':
      return Array.isArray(payload) ? { ...prev, events: payload as EventItem[] } : prev;
    case 'resources':
      return Array.isArray(payload) ? { ...prev, resources: payload as EducationalResource[] } : prev;
    case 'branches':
      return Array.isArray(payload) ? { ...prev, branches: payload as Branch[] } : prev;
    default:
      return prev;
  }
}

const INITIAL_STATE: DataState = {
  siteContent: DEFAULT_SITE_CONTENT,
  teamMembers: OFFICIAL_TEAM_MEMBERS,
  assessmentQuestions: ASSESSMENT_QUESTIONS,
  careers: CAREER_CATALOGUE,
  branches: SAMPLE_BRANCHES,
  registrationRequests: SAMPLE_REG_REQUESTS,
  appointments: SAMPLE_APPOINTMENTS,
  sessions: SAMPLE_SESSIONS,
  confidentialNotes: SAMPLE_CONFIDENTIAL_NOTES,
  actionPlans: SAMPLE_ACTION_PLANS,
  programmes: SAMPLE_PROGRAMMES,
  events: SAMPLE_EVENTS,
  registeredEventIds: ['evt-1'],
  resources: SAMPLE_RESOURCES,
  parentLinks: SAMPLE_PARENT_LINKS,
  notifications: SAMPLE_NOTIFICATIONS,
  auditLogs: SAMPLE_AUDIT_LOGS,
  contactMessages: SAMPLE_CONTACT_MESSAGES,
  assessmentDraftResponses: {},
  assessmentHistory: [],
};

const DataContext = createContext<DataContextValue | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DataState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DataState>;
        return {
          ...INITIAL_STATE,
          ...parsed,
          siteContent: { ...DEFAULT_SITE_CONTENT, ...(parsed.siteContent ?? {}) },
          teamMembers: parsed.teamMembers?.length ? parsed.teamMembers : OFFICIAL_TEAM_MEMBERS,
          assessmentQuestions: parsed.assessmentQuestions?.length
            ? parsed.assessmentQuestions
            : ASSESSMENT_QUESTIONS,
          careers: parsed.careers?.length ? parsed.careers : CAREER_CATALOGUE,
        };
      }
    } catch {
      // Fallback to initial seed state
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Load published CMS changes from Supabase for EVERY live visitor (phones & laptops)
  // and subscribe to Realtime updates so edits appear immediately.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadGlobalCms = async () => {
      try {
        const { data, error } = await supabase!.from('site_cms_state').select('id, payload');
        if (error || !data || !active) return;
        setState((prev) =>
          data.reduce((acc, row) => applyCmsRow(acc, row.id as CmsKey, row.payload), prev)
        );
      } catch {
        // Table not yet migrated or network unavailable — keep local state safely.
      }
    };

    const loadLiveRegistrations = async () => {
      try {
        const { data: sessionData } = await supabase!.auth.getSession();
        if (!sessionData?.session) return;
        const { data, error } = await supabase!
          .from('registration_requests')
          .select('id, user_id, requested_role, branch_id, institution_name, grade_or_year, guardian_name, guardian_phone, status, review_notes, created_at, profiles!registration_requests_user_id_fkey(full_name, email, phone), branches(name)')
          .order('created_at', { ascending: false });
        if (error || !data || !active) return;
        const mapped: RegistrationRequest[] = data.map((row: Record<string, unknown>) => {
          const prof = (row.profiles as { full_name?: string; email?: string; phone?: string } | null) ?? null;
          const br = (row.branches as { name?: string } | null) ?? null;
          return {
            id: String(row.id),
            userId: String(row.user_id),
            fullName: prof?.full_name ?? 'Applicant',
            email: prof?.email ?? '',
            phone: prof?.phone ?? '',
            requestedRole: (row.requested_role as 'student' | 'parent') ?? 'student',
            branchId: String(row.branch_id ?? ''),
            branchName: br?.name ?? 'Hyderabad Central Branch',
            institutionName: (row.institution_name as string | null) ?? '',
            gradeOrYear: (row.grade_or_year as string | null) ?? '',
            guardianName: (row.guardian_name as string | null) ?? undefined,
            guardianPhone: (row.guardian_phone as string | null) ?? undefined,
            status: (row.status as 'pending' | 'approved' | 'rejected') ?? 'pending',
            reviewNotes: (row.review_notes as string | null) ?? undefined,
            submittedAt: String(row.created_at ?? new Date().toISOString()),
          };
        });
        setState((prev) => ({ ...prev, registrationRequests: mapped }));
      } catch {
        // Ignore if table policy isn't applied yet
      }
    };

    void loadGlobalCms();
    const loadLiveBookings = async () => {
      try {
        const { data: sessionData } = await supabase!.auth.getSession();
        if (!sessionData?.session) return;
        const { data, error } = await supabase!
          .from('mentor_bookings')
          .select('*')
          .order('created_at', { ascending: false });
        if (error || !data || !active) return;
        const mapped: Appointment[] = data.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          branchId: String(row.branch_id ?? 'br-hyd-main'),
          studentId: String(row.student_user_id ?? ''),
          studentName: String(row.student_name ?? 'Student'),
          mentorId: String(row.mentor_id ?? ''),
          mentorName: String(row.mentor_name ?? 'Unassigned'),
          scheduledStart: String(row.scheduled_start ?? new Date().toISOString()),
          scheduledEnd: String(row.scheduled_end ?? new Date().toISOString()),
          mode: (row.mode as Appointment['mode']) ?? 'in_person',
          topic: String(row.topic ?? 'Career Guidance'),
          status: (row.status as AppointmentStatus) ?? 'requested',
          mentorEmail: (row.mentor_email as string | null) ?? undefined,
          studentNote: (row.student_note as string | null) ?? undefined,
          mentorResponseNote: (row.admin_note as string | null) ?? undefined,
          studentRating: (row.student_rating as number | null) ?? undefined,
          studentFeedback: (row.student_feedback as string | null) ?? undefined,
          feedbackAt: (row.feedback_at as string | null) ?? undefined,
        }));
        setState((prev) => ({ ...prev, appointments: mapped }));
      } catch {
        // Table not yet created
      }
    };

    const loadLivePrivateNotes = async () => {
      try {
        const { data: sessionData } = await supabase!.auth.getSession();
        if (!sessionData?.session) return;
        const { data, error } = await supabase!
          .from('mentor_private_notes')
          .select('*')
          .order('created_at', { ascending: false });
        if (error || !data || !active) return;
        const mapped: ConfidentialMentorNote[] = data.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          studentId: String(row.booking_id ?? row.student_name ?? ''),
          studentName: String(row.student_name ?? 'Student'),
          mentorId: String(row.mentor_user_id ?? ''),
          noteContent: String(row.note_content ?? ''),
          riskOrSafeguardingFlag: Boolean(row.safeguarding_flag),
          createdAt: String(row.created_at ?? new Date().toISOString()),
        }));
        setState((prev) => ({ ...prev, confidentialNotes: mapped }));
      } catch {
        // Table not migrated yet or user does not have mentor/super_admin role
      }
    };

    void loadLiveRegistrations();
    void loadLiveBookings();
    void loadLivePrivateNotes();

    const channel = supabase
      .channel('site_cms_state_live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_cms_state' },
        (change) => {
          const row = change.new as { id?: string; payload?: unknown } | undefined;
          if (!active || !row?.id) return;
          setState((prev) => applyCmsRow(prev, row.id as CmsKey, row.payload));
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase!.removeChannel(channel);
    };
  }, []);

  const value: DataContextValue = {
    ...state,

    updateSiteContent(patch) {
      setState((prev) => {
        const next = { ...prev.siteContent, ...patch };
        void syncCmsToSupabase('site_content', next);
        return { ...prev, siteContent: next };
      });
    },

    updateTeamMember(id, patch) {
      setState((prev) => {
        const next = prev.teamMembers.map((m) => (m.id === id ? { ...m, ...patch } : m));
        void syncCmsToSupabase('team_members', next);
        return { ...prev, teamMembers: next };
      });
    },

    addTeamMember(member) {
      setState((prev) => {
        const next = [
          ...prev.teamMembers,
          { ...member, id: `team-${Date.now()}`, order: prev.teamMembers.length + 1 },
        ];
        void syncCmsToSupabase('team_members', next);
        return { ...prev, teamMembers: next };
      });
    },

    deleteTeamMember(id) {
      setState((prev) => {
        const next = prev.teamMembers.filter((m) => m.id !== id);
        void syncCmsToSupabase('team_members', next);
        return { ...prev, teamMembers: next };
      });
    },

    updateAssessmentQuestion(id, patch) {
      setState((prev) => {
        const next = prev.assessmentQuestions.map((q) =>
          q.id === id ? { ...q, ...patch } : q
        );
        void syncCmsToSupabase('assessment_questions', next);
        return { ...prev, assessmentQuestions: next };
      });
    },

    updateCareer(id, patch) {
      setState((prev) => {
        const next = prev.careers.map((c) => (c.id === id ? { ...c, ...patch } : c));
        void syncCmsToSupabase('careers', next);
        return { ...prev, careers: next };
      });
    },

    updateProgramme(id, patch) {
      setState((prev) => {
        const next = prev.programmes.map((p) => (p.id === id ? { ...p, ...patch } : p));
        void syncCmsToSupabase('programmes', next);
        return { ...prev, programmes: next };
      });
    },

    deleteProgramme(id) {
      setState((prev) => {
        const next = prev.programmes.filter((p) => p.id !== id);
        void syncCmsToSupabase('programmes', next);
        return { ...prev, programmes: next };
      });
    },

    updateEvent(id, patch) {
      setState((prev) => {
        const next = prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e));
        void syncCmsToSupabase('events', next);
        return { ...prev, events: next };
      });
    },

    deleteEvent(id) {
      setState((prev) => {
        const next = prev.events.filter((e) => e.id !== id);
        void syncCmsToSupabase('events', next);
        return { ...prev, events: next };
      });
    },

    addResource(res) {
      setState((prev) => {
        const next = [
          { ...res, id: `res-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) },
          ...prev.resources,
        ];
        void syncCmsToSupabase('resources', next);
        return { ...prev, resources: next };
      });
    },

    updateResource(id, patch) {
      setState((prev) => {
        const next = prev.resources.map((r) =>
          r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : r
        );
        void syncCmsToSupabase('resources', next);
        return { ...prev, resources: next };
      });
    },

    deleteResource(id) {
      setState((prev) => {
        const next = prev.resources.filter((r) => r.id !== id);
        void syncCmsToSupabase('resources', next);
        return { ...prev, resources: next };
      });
    },

    updateBranch(id, patch) {
      setState((prev) => {
        const next = prev.branches.map((b) => (b.id === id ? { ...b, ...patch } : b));
        void syncCmsToSupabase('branches', next);
        return { ...prev, branches: next };
      });
    },

    deleteBranch(id) {
      setState((prev) => {
        const next = prev.branches.filter((b) => b.id !== id);
        void syncCmsToSupabase('branches', next);
        return { ...prev, branches: next };
      });
    },

    saveAssessmentDraft(responses) {
      setState((prev) => ({ ...prev, assessmentDraftResponses: responses }));
    },

    saveAssessmentResult(result) {
      setState((prev) => ({
        ...prev,
        assessmentHistory: [result, ...prev.assessmentHistory],
        assessmentDraftResponses: {},
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: result.studentId,
            roleTarget: 'student',
            title: 'Career Assessment Completed',
            body: `Your RIASEC top code is ${result.topThreeCode}. Review your recommended careers and download your report.`,
            type: 'assessment_completed',
            isRead: false,
            actionUrl: '/portal/student/assessment',
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
    },

    submitRegistrationRequest(req) {
      const created: RegistrationRequest = {
        ...req,
        id: `req-${Date.now()}`,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        registrationRequests: [created, ...prev.registrationRequests],
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: 'all',
            roleTarget: 'admin',
            title: 'New Registration Request',
            body: `${req.fullName} requested ${req.requestedRole} access.`,
            type: 'registration_pending',
            isRead: false,
            actionUrl: '/portal/admin/approvals',
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
    },

    reviewRegistrationRequest(id, approve, actorName, note) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isSupabaseConfigured && supabase && isUuid) {
        supabase
          .rpc('approve_registration_request', {
            _request_id: id,
            _approve: approve,
            _review_notes: note ?? null,
          })
          .then(({ error }) => {
            if (error) {
              console.error('approve_registration_request error:', error);
              alert(`Could not save approval in Supabase: ${error.message}`);
            }
          });
      }
      setState((prev) => {
        const target = prev.registrationRequests.find((r) => r.id === id);
        return {
          ...prev,
          registrationRequests: prev.registrationRequests.map((r) =>
            r.id === id
              ? { ...r, status: approve ? 'approved' : 'rejected', reviewNotes: note }
              : r
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorName,
              actorRole: 'admin',
              action: approve ? 'registration.approved' : 'registration.rejected',
              entityType: 'registration_requests',
              branchName: target?.branchName ?? 'Hyderabad Central Branch',
              details: `${approve ? 'Approved' : 'Rejected'} ${target?.fullName ?? id}`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },

    bookAppointment(apt) {
      if (hasAppointmentConflict(state.appointments, apt.mentorId, apt.scheduledStart, apt.scheduledEnd)) {
        return {
          ok: false,
          error:
            'This time slot conflicts with an existing active appointment for the selected mentor. Please choose another time.',
        };
      }
      const created: Appointment = {
        ...apt,
        id: `apt-${Date.now()}`,
        status: 'requested',
      };
      if (isSupabaseConfigured && supabase) {
        supabase.auth.getUser().then(({ data: userData }) => {
          supabase!
            .from('mentor_bookings')
            .insert({
              id: created.id,
              student_user_id: userData.user?.id ?? null,
              student_name: created.studentName,
              mentor_id: created.mentorId,
              mentor_name: created.mentorName,
              branch_id: created.branchId || 'br-hyd-main',
              scheduled_start: created.scheduledStart,
              scheduled_end: created.scheduledEnd,
              mode: created.mode,
              topic: created.topic,
              status: created.status,
              student_note: created.studentNote ?? null,
            })
            .then(({ error }) => {
              if (error) {
                console.error('mentor_bookings insert error:', error);
              }
            });
        });
      }
      setState((prev) => ({
        ...prev,
        appointments: [created, ...prev.appointments],
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: 'all',
            roleTarget: 'mentor',
            title: 'New Appointment Request',
            body: `${apt.studentName} requested a ${apt.mode.replace('_', ' ')} session: ${apt.topic}.`,
            type: 'appointment_requested',
            isRead: false,
            actionUrl: '/portal/mentor/appointments',
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      return { ok: true };
    },

    updateAppointmentStatus(id, status, note) {
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('mentor_bookings')
          .update({ status, admin_note: note ?? null })
          .eq('id', id)
          .then(({ error }) => {
            if (error) {
              console.error('mentor_bookings status error:', error);
              alert(`Could not update booking: ${error.message}`);
            }
          });
      }
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, status, mentorResponseNote: note ?? a.mentorResponseNote } : a
        ),
      }));
    },

    assignAppointmentMentor(id, mentorId, mentorName, mentorEmail) {
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('mentor_bookings')
          .update({
            mentor_id: mentorId,
            mentor_name: mentorName,
            mentor_email: mentorEmail ?? null,
            status: 'confirmed',
          })
          .eq('id', id)
          .then(({ error }) => {
            if (error) {
              console.error('assignAppointmentMentor error:', error);
              alert(`Could not assign mentor: ${error.message}`);
              return;
            }
          });
      }
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id
            ? { ...a, mentorId, mentorName, mentorEmail: mentorEmail ?? a.mentorEmail, status: 'confirmed' }
            : a
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actorName: 'Admin',
            actorRole: 'super_admin',
            action: 'mentor_assignment.updated',
            entityType: 'mentor_bookings',
            branchName: 'Hyderabad Central Branch',
            details: `Assigned ${mentorName}${mentorEmail ? ` (${mentorEmail})` : ''} to booking ${id}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },

    async submitBookingFeedback(bookingId, rating, feedback) {
      const feedbackAt = new Date().toISOString();
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.rpc('submit_booking_feedback', {
          _booking_id: bookingId,
          _rating: rating,
          _feedback: feedback.trim(),
        });
        if (error) {
          return { ok: false, error: error.message };
        }
      }
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === bookingId
            ? {
                ...a,
                studentRating: rating,
                studentFeedback: feedback.trim() || undefined,
                feedbackAt,
              }
            : a
        ),
      }));
      return { ok: true };
    },

    addConfidentialNote(note, mentorEmail, mentorName, bookingId) {
      const created: ConfidentialMentorNote = {
        ...note,
        id: `mn-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        supabase.auth.getUser().then(({ data: userData }) => {
          supabase!
            .from('mentor_private_notes')
            .insert({
              id: created.id,
              booking_id: bookingId ?? null,
              student_name: created.studentName,
              mentor_user_id: userData.user?.id ?? null,
              mentor_email: mentorEmail ?? userData.user?.email ?? null,
              mentor_name: mentorName ?? null,
              note_content: created.noteContent,
              safeguarding_flag: created.riskOrSafeguardingFlag,
            })
            .then(({ error }) => {
              if (error) {
                console.error('mentor_private_notes insert error:', error);
                alert(`Could not save private note in Supabase: ${error.message}`);
              }
            });
        });
      }
      setState((prev) => ({
        ...prev,
        confidentialNotes: [created, ...prev.confidentialNotes],
      }));
    },

    updateTaskStatus(planId, taskId, status) {
      setState((prev) => ({
        ...prev,
        actionPlans: prev.actionPlans.map((p) =>
          p.id !== planId
            ? p
            : {
                ...p,
                tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
              }
        ),
      }));
    },

    addActionPlanTask(planId, title, category, dueDate) {
      setState((prev) => ({
        ...prev,
        actionPlans: prev.actionPlans.map((p) =>
          p.id !== planId
            ? p
            : {
                ...p,
                tasks: [
                  ...p.tasks,
                  {
                    id: `t-${Date.now()}`,
                    title,
                    description: 'Added to personal development plan.',
                    category,
                    dueDate,
                    status: 'todo',
                  },
                ],
              }
        ),
      }));
    },

    toggleEventRegistration(eventId) {
      setState((prev) => {
        const already = prev.registeredEventIds.includes(eventId);
        return {
          ...prev,
          registeredEventIds: already
            ? prev.registeredEventIds.filter((id) => id !== eventId)
            : [...prev.registeredEventIds, eventId],
          events: prev.events.map((e) =>
            e.id !== eventId
              ? e
              : {
                  ...e,
                  registeredCount: Math.max(0, e.registeredCount + (already ? -1 : 1)),
                }
          ),
        };
      });
    },

    addEvent(evt) {
      setState((prev) => {
        const next = [{ ...evt, id: `evt-${Date.now()}`, registeredCount: 0, isSample: false }, ...prev.events];
        void syncCmsToSupabase('events', next);
        return { ...prev, events: next };
      });
    },

    addProgramme(prog) {
      setState((prev) => {
        const next = [
          { ...prog, id: `prog-${Date.now()}`, participantsCount: 0, isSample: false },
          ...prev.programmes,
        ];
        void syncCmsToSupabase('programmes', next);
        return { ...prev, programmes: next };
      });
    },

    addBranch(branch) {
      setState((prev) => {
        const next = [...prev.branches, { ...branch, id: `br-${Date.now()}`, studentsCount: 0 }];
        void syncCmsToSupabase('branches', next);
        return { ...prev, branches: next };
      });
    },

    markNotificationRead(id) {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      }));
    },

    submitContactMessage(msg) {
      setState((prev) => ({
        ...prev,
        contactMessages: [
          {
            ...msg,
            id: `msg-${Date.now()}`,
            status: 'new',
            createdAt: new Date().toISOString(),
          },
          ...prev.contactMessages,
        ],
      }));
    },

    toggleParentConsent(linkId, field) {
      setState((prev) => ({
        ...prev,
        parentLinks: prev.parentLinks.map((l) =>
          l.id === linkId ? { ...l, [field]: !l[field] } : l
        ),
      }));
    },
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useAppData must be used inside DataProvider');
  return ctx;
}
