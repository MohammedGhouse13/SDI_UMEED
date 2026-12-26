import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Flame,
  Plus,
  Sparkles,
  Star,
  Target,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { CAREER_CATALOGUE } from '@/data/careerCatalogue';
import { Badge, Button, Card, StatCard } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';
import type { TaskStatus } from '@/types/domain';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    assessmentHistory,
    appointments,
    sessions,
    actionPlans,
    registeredEventIds,
    events,
    bookAppointment,
    submitBookingFeedback,
    updateTaskStatus,
    addActionPlanTask,
  } = useAppData();

  const myAppointments = appointments.filter((a) => a.studentId === user?.id || a.studentId === 'u-student-1');
  const myPlan = actionPlans[0];
  const latestResult = assessmentHistory[0];

  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('2027-01-05');
  const [time, setTime] = useState('16:00');
  const [mode, setMode] = useState<'online' | 'in_person' | 'phone'>('online');
  const [aptFeedback, setAptFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [ratingDrafts, setRatingDrafts] = useState<Record<string, number>>({});
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [feedbackStatus, setFeedbackStatus] = useState<Record<string, string>>({});

  const completedTasks = myPlan ? myPlan.tasks.filter((t) => t.status === 'completed').length : 0;
  const totalTasks = myPlan?.tasks.length ?? 0;
  const planProgressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Meaningful XP & Genuine Achievement Badges earned ONLY from real student activities
  const { totalXp, earnedBadges } = useMemo(() => {
    const assessmentXp = latestResult ? 120 : 0;
    const taskXp = completedTasks * 40;
    const eventXp = registeredEventIds.length * 25;
    const appointmentXp = myAppointments.length * 30;
    const xp = assessmentXp + taskXp + eventXp + appointmentXp;

    const badges: Array<{ title: string; desc: string; tone: 'emerald' | 'gold' | 'navy' | 'violet'; unlocked: boolean }> = [
      {
        title: 'Self-Discovery Starter',
        desc: 'Complete the 12-section RIASEC assessment',
        tone: 'emerald',
        unlocked: Boolean(latestResult),
      },
      {
        title: 'Action Taker',
        desc: 'Complete at least 1 action-plan milestone',
        tone: 'gold',
        unlocked: completedTasks >= 1,
      },
      {
        title: 'Mentor Connected',
        desc: 'Request or confirm a guidance appointment',
        tone: 'navy',
        unlocked: myAppointments.length >= 1,
      },
      {
        title: 'Active Learner',
        desc: 'Register for an upcoming workshop or seminar',
        tone: 'violet',
        unlocked: registeredEventIds.length >= 1,
      },
    ];
    return { totalXp: xp, earnedBadges: badges };
  }, [latestResult, completedTasks, registeredEventIds.length, myAppointments.length]);

  const nextAction = !latestResult
    ? {
        title: 'Complete your 12-section RIASEC Career Assessment',
        desc: 'Takes ~10 minutes and unlocks personalized career matches and your printable PDF report.',
        cta: 'Start Assessment',
        to: '/portal/student/assessment',
      }
    : completedTasks < totalTasks
    ? {
        title: 'Complete your next weekly action-plan goal',
        desc: `You have completed ${completedTasks} of ${totalTasks} tasks. Keep building steady momentum.`,
        cta: 'Go to Goals',
        to: '#action-plan',
      }
    : {
        title: 'Explore careers aligned with your profile',
        desc: 'Compare required education and foundational skills in the Career Explorer.',
        cta: 'Explore Careers',
        to: '/career-explorer',
      };

  const recommendedCareers = latestResult
    ? latestResult.matches.slice(0, 3).map((m) => m.career)
    : CAREER_CATALOGUE.slice(0, 3);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    const start = new Date(`${date}T${time}:00+05:30`);
    const end = new Date(start.getTime() + 45 * 60000);
    const res = bookAppointment({
      branchId: user?.branchId ?? 'br-hyd-main',
      studentId: user?.id ?? 'u-student-1',
      studentName: user?.fullName ?? 'Sample Student',
      mentorId: 'u-mentor-1',
      mentorName: 'Sample Career Guider / Mentor',
      scheduledStart: start.toISOString(),
      scheduledEnd: end.toISOString(),
      mode,
      topic: topic || 'Career Guidance Follow-Up',
    });
    if (!res.ok) {
      setAptFeedback({ ok: false, msg: res.error ?? 'Conflict detected.' });
    } else {
      setAptFeedback({ ok: true, msg: 'Appointment request submitted successfully!' });
      setTopic('');
    }
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim() || !myPlan) return;
    addActionPlanTask(myPlan.id, newTaskTitle.trim(), 'personal', '2027-01-30');
    setNewTaskTitle('');
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Personalised Gen Z Hero Banner */}
      <div className="genz-hero-mesh rounded-3xl p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-limeAccent">
              <Sparkles className="h-3.5 w-3.5" /> Personal Learning Space
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
              Welcome back, {user?.fullName}
            </h1>
            <p className="mt-1 text-xs text-white/80 sm:text-sm">
              {user?.educationLevel ?? 'Student Profile'} • {user?.stream ?? 'Exploring interests'} • Progress is private to you
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur">
              <p className="flex items-center gap-1 text-lg font-extrabold text-limeAccent">
                <Flame className="h-4 w-4" /> {totalXp} XP
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/75">
                Activity Points
              </p>
            </div>
            <Link
              to="/portal/student/assessment"
              className="inline-flex items-center gap-2 rounded-2xl bg-goldBrand px-5 py-3 text-sm font-extrabold text-emeraldBrand-dark transition hover:bg-goldBrand-light"
            >
              <ClipboardCheck className="h-4 w-4" />
              {latestResult ? 'View RIASEC Report' : 'Take Assessment'}
            </Link>
          </div>
        </div>
      </div>

      {/* Clear Next Recommended Action */}
      <div className="bento-card flex flex-col justify-between gap-4 border-emeraldBrand-200 bg-emeraldBrand-50/50 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-emeraldBrand">
            Next Recommended Action
          </p>
          <h2 className="mt-0.5 text-base font-extrabold text-slate-900">{nextAction.title}</h2>
          <p className="mt-0.5 text-xs text-slate-600">{nextAction.desc}</p>
        </div>
        {nextAction.to.startsWith('#') ? (
          <a
            href={nextAction.to}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emeraldBrand px-4 py-2.5 text-xs font-bold text-white hover:bg-emeraldBrand-dark"
          >
            {nextAction.cta} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link
            to={nextAction.to}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emeraldBrand px-4 py-2.5 text-xs font-bold text-white hover:bg-emeraldBrand-dark"
          >
            {nextAction.cta} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="RIASEC Code"
          value={latestResult ? latestResult.topThreeCode : 'Pending'}
          helper={latestResult ? 'Completed' : '12 sections ready'}
          icon={<Compass className="h-5 w-5" />}
        />
        <StatCard
          label="Action Plan"
          value={`${planProgressPct}%`}
          helper={`${completedTasks} of ${totalTasks} goals done`}
          icon={<Target className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="Appointments"
          value={myAppointments.length}
          helper="Mentor sessions"
          icon={<Calendar className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Workshops"
          value={registeredEventIds.length}
          helper={`${events.length} upcoming`}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      {/* Genuine Achievement Badges (earned from real activities only) */}
      <Card className="rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Award className="h-5 w-5 text-violetAccent" /> Learning Milestones & Badges
            </h2>
            <p className="text-xs text-slate-500">
              Earned privately through genuine completed activities — zero public ranking pressure.
            </p>
          </div>
          <Badge variant="emerald">
            {earnedBadges.filter((b) => b.unlocked).length} / {earnedBadges.length} Unlocked
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {earnedBadges.map((badge) => (
            <div
              key={badge.title}
              className={`rounded-2xl border p-4 transition ${
                badge.unlocked
                  ? 'border-emeraldBrand-200 bg-emeraldBrand-50/40'
                  : 'border-slate-200 bg-slate-50 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <Award
                  className={`h-5 w-5 ${badge.unlocked ? 'text-emeraldBrand' : 'text-slate-400'}`}
                />
                <Badge variant={badge.unlocked ? 'emerald' : 'slate'}>
                  {badge.unlocked ? 'Earned' : 'Locked'}
                </Badge>
              </div>
              <p className="mt-2.5 text-sm font-extrabold text-slate-900">{badge.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{badge.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Recommended Careers Preview */}
      <Card className="rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">
            {latestResult ? 'Top Career Matches For You' : 'Explore Featured Careers'}
          </h2>
          <Link to="/career-explorer" className="text-xs font-bold text-emeraldBrand hover:underline">
            Open Career Explorer →
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {recommendedCareers.map((career) => (
            <div key={career.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="navy">{career.riasecCode}</Badge>
                <span className="text-[11px] font-semibold text-slate-500">{career.category}</span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">{career.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">{career.summary}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Appointments + Booking */}
      <div id="appointments" className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-3xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">My Guidance Appointments</h2>
            <Link to="/team" className="inline-flex items-center gap-1 text-xs font-bold text-emeraldBrand hover:underline">
              <Users className="h-3.5 w-3.5" /> Official Team
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {myAppointments.map((apt) => {
              const draftRating = ratingDrafts[apt.id] ?? 5;
              const draftText = feedbackDrafts[apt.id] ?? '';
              return (
                <div key={apt.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{apt.topic}</p>
                    <Badge
                      variant={
                        apt.status === 'confirmed'
                          ? 'emerald'
                          : apt.status === 'completed'
                          ? 'navy'
                          : apt.status === 'cancelled' || apt.status === 'rejected'
                          ? 'rose'
                          : 'amber'
                      }
                    >
                      {apt.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {formatDateTime(apt.scheduledStart)} • {apt.mode.replace('_', ' ')} • {apt.mentorName}
                  </p>

                  {apt.status === 'completed' && typeof apt.studentRating === 'number' && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs">
                      <div className="flex items-center gap-1 font-bold text-amber-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        Your rating: {apt.studentRating}/5
                      </div>
                      {apt.studentFeedback && (
                        <p className="mt-1 text-slate-700">“{apt.studentFeedback}”</p>
                      )}
                    </div>
                  )}

                  {apt.status === 'completed' && typeof apt.studentRating !== 'number' && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-xs font-bold text-slate-800">Rate & review this session</p>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingDrafts((prev) => ({ ...prev, [apt.id]: star }))}
                            className="p-0.5 transition hover:scale-110"
                            aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= draftRating
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs font-semibold text-slate-600">{draftRating}/5</span>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Share brief feedback about your mentor session (optional)..."
                        value={draftText}
                        onChange={(e) =>
                          setFeedbackDrafts((prev) => ({ ...prev, [apt.id]: e.target.value }))
                        }
                        className="mt-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-emeraldBrand"
                      />
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {feedbackStatus[apt.id] ? (
                          <span className="text-[11px] font-medium text-rose-600">
                            {feedbackStatus[apt.id]}
                          </span>
                        ) : (
                          <span />
                        )}
                        <Button
                          size="sm"
                          onClick={async () => {
                            const res = await submitBookingFeedback(apt.id, draftRating, draftText);
                            if (!res.ok) {
                              setFeedbackStatus((prev) => ({
                                ...prev,
                                [apt.id]: res.error ?? 'Could not save feedback.',
                              }));
                            }
                          }}
                        >
                          Submit Feedback
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            Shared guidance summaries: <strong>{sessions.length}</strong> (Confidential mentor notes remain private.)
          </p>
        </Card>

        <Card className="rounded-3xl p-6 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-slate-900">Book Mentor Appointment</h2>
          <p className="mt-1 text-xs text-slate-500">
            Double-booking prevention validates mentor availability automatically.
          </p>
          {aptFeedback && (
            <div
              className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
                aptFeedback.ok
                  ? 'border border-emeraldBrand-200 bg-emeraldBrand-50 text-emeraldBrand'
                  : 'border border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {aptFeedback.msg}
            </div>
          )}
          <form onSubmit={handleBook} className="mt-4 space-y-3">
            <input required placeholder="Topic (e.g. Stream Selection)" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            <div className="grid grid-cols-2 gap-2">
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <select value={mode} onChange={(e) => setMode(e.target.value as 'online' | 'in_person' | 'phone')} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="online">Online Session</option>
              <option value="in_person">In-Person (Hyderabad Desk)</option>
              <option value="phone">Phone Call</option>
            </select>
            <Button type="submit" className="w-full">Request Slot</Button>
          </form>
        </Card>
      </div>

      {/* Action Plan & Weekly Goals */}
      {myPlan && (
        <Card id="action-plan" className="rounded-3xl p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{myPlan.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{myPlan.goalStatement}</p>
            </div>
            <Badge variant="gold">Target: {myPlan.targetCareer}</Badge>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Goal Completion</span>
              <span>{planProgressPct}%</span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emeraldBrand to-limeAccent transition-all duration-300"
                style={{ width: `${planProgressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {myPlan.tasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className={`text-sm font-bold ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  <p className="text-[11px] text-slate-500">Due: {task.dueDate} • {task.category}</p>
                </div>
                <select
                  value={task.status}
                  onChange={(e) => updateTaskStatus(myPlan.id, task.id, e.target.value as TaskStatus)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddTask} className="mt-4 flex gap-2">
            <input
              placeholder="Add a personal weekly goal..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
            />
            <Button type="submit" variant="secondary">
              <Plus className="h-4 w-4" /> Add Goal
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
