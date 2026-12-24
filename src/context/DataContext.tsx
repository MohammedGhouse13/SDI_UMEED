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
  addConfidentialNote: (note: Omit<ConfidentialMentorNote, 'id' | 'createdAt'>) => void;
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

const STORAGE_KEY = 'sdi_ummeed_hyd_state_v2';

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

  const value: DataContextValue = {
    ...state,

    updateSiteContent(patch) {
      setState((prev) => ({ ...prev, siteContent: { ...prev.siteContent, ...patch } }));
    },

    updateTeamMember(id, patch) {
      setState((prev) => ({
        ...prev,
        teamMembers: prev.teamMembers.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },

    addTeamMember(member) {
      setState((prev) => ({
        ...prev,
        teamMembers: [
          ...prev.teamMembers,
          { ...member, id: `team-${Date.now()}`, order: prev.teamMembers.length + 1 },
        ],
      }));
    },

    deleteTeamMember(id) {
      setState((prev) => ({
        ...prev,
        teamMembers: prev.teamMembers.filter((m) => m.id !== id),
      }));
    },

    updateAssessmentQuestion(id, patch) {
      setState((prev) => ({
        ...prev,
        assessmentQuestions: prev.assessmentQuestions.map((q) =>
          q.id === id ? { ...q, ...patch } : q
        ),
      }));
    },

    updateCareer(id, patch) {
      setState((prev) => ({
        ...prev,
        careers: prev.careers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },

    updateProgramme(id, patch) {
      setState((prev) => ({
        ...prev,
        programmes: prev.programmes.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },

    deleteProgramme(id) {
      setState((prev) => ({
        ...prev,
        programmes: prev.programmes.filter((p) => p.id !== id),
      }));
    },

    updateEvent(id, patch) {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    },

    deleteEvent(id) {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
      }));
    },

    addResource(res) {
      setState((prev) => ({
        ...prev,
        resources: [
          { ...res, id: `res-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) },
          ...prev.resources,
        ],
      }));
    },

    updateResource(id, patch) {
      setState((prev) => ({
        ...prev,
        resources: prev.resources.map((r) =>
          r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : r
        ),
      }));
    },

    deleteResource(id) {
      setState((prev) => ({
        ...prev,
        resources: prev.resources.filter((r) => r.id !== id),
      }));
    },

    updateBranch(id, patch) {
      setState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
    },

    deleteBranch(id) {
      setState((prev) => ({
        ...prev,
        branches: prev.branches.filter((b) => b.id !== id),
      }));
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
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === id ? { ...a, status, mentorResponseNote: note ?? a.mentorResponseNote } : a
        ),
      }));
    },

    addConfidentialNote(note) {
      const created: ConfidentialMentorNote = {
        ...note,
        id: `mn-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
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
      setState((prev) => ({
        ...prev,
        events: [{ ...evt, id: `evt-${Date.now()}`, registeredCount: 0, isSample: false }, ...prev.events],
      }));
    },

    addProgramme(prog) {
      setState((prev) => ({
        ...prev,
        programmes: [
          { ...prog, id: `prog-${Date.now()}`, participantsCount: 0, isSample: false },
          ...prev.programmes,
        ],
      }));
    },

    addBranch(branch) {
      setState((prev) => ({
        ...prev,
        branches: [...prev.branches, { ...branch, id: `br-${Date.now()}`, studentsCount: 0 }],
      }));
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
