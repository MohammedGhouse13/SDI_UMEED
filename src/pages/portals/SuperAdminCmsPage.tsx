import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useAppData } from '@/context/DataContext';
import type { OfficialTeamMember } from '@/data/officialTeam';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import type { RiasecDimension } from '@/types/domain';

type TabKey = 'site' | 'team' | 'assessment' | 'programmes' | 'events' | 'careers' | 'resources';

export const SuperAdminCmsPage: React.FC = () => {
  const {
    siteContent,
    updateSiteContent,
    teamMembers,
    updateTeamMember,
    addTeamMember,
    deleteTeamMember,
    assessmentQuestions,
    updateAssessmentQuestion,
    programmes,
    addProgramme,
    updateProgramme,
    deleteProgramme,
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    careers,
    updateCareer,
    resources,
    addResource,
    updateResource,
    deleteResource,
  } = useAppData();

  const [tab, setTab] = useState<TabKey>('team');
  const [savedMsg, setSavedMsg] = useState<string>('');
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamDraft, setTeamDraft] = useState<Partial<OfficialTeamMember>>({});

  function flashSaved(label: string) {
    setSavedMsg(`Saved: ${label}`);
    window.setTimeout(() => setSavedMsg(''), 2500);
  }

  function startEditTeam(member: OfficialTeamMember) {
    setEditingTeamId(member.id);
    setTeamDraft({ ...member });
  }

  function saveTeamEdit() {
    if (!editingTeamId) return;
    updateTeamMember(editingTeamId, teamDraft);
    setEditingTeamId(null);
    setTeamDraft({});
    flashSaved('Team / Mentor profile updated');
  }

  function handleAddNewTeamMember() {
    addTeamMember({
      fullName: 'New Mentor Profile',
      initials: 'NM',
      qualification: 'Enter qualification',
      professionalDesignation: 'Career Mentor',
      currentProfessionalInfo: 'Enter current role / organisation',
      accentTone: 'emerald',
    });
    flashSaved('New mentor profile added — click Edit to customize');
  }

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'team', label: `Team & Mentors (${teamMembers.length})`, icon: <Users className="h-4 w-4" /> },
    { key: 'site', label: 'Pages & Site Text', icon: <FileText className="h-4 w-4" /> },
    { key: 'assessment', label: `Assessment Test (${assessmentQuestions.length})`, icon: <ClipboardCheck className="h-4 w-4" /> },
    { key: 'programmes', label: `Programmes (${programmes.length})`, icon: <BookOpen className="h-4 w-4" /> },
    { key: 'events', label: `Events (${events.length})`, icon: <Calendar className="h-4 w-4" /> },
    { key: 'careers', label: `Careers (${careers.length})`, icon: <Compass className="h-4 w-4" /> },
    { key: 'resources', label: `Resources (${resources.length})`, icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Full Website Access
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">Super Admin Website Editor</h1>
          <p className="text-xs text-slate-600">
            Click any box, mentor profile, assessment question, programme, event, or career card to edit it immediately. Changes update across the website right away.
          </p>
        </div>
        {savedMsg && (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emeraldBrand-200 bg-emeraldBrand-50 px-3 py-2 text-xs font-bold text-emeraldBrand">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              tab === t.key
                ? 'border-emeraldBrand bg-emeraldBrand text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-emeraldBrand-50'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TEAM & MENTORS TAB */}
      {tab === 'team' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={handleAddNewTeamMember}>
              <Plus className="h-4 w-4" /> Add Mentor / Team Member
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {teamMembers.map((member) => {
              const isEditing = editingTeamId === member.id;
              return (
                <Card key={member.id} className="p-5">
                  {isEditing ? (
                    <div className="space-y-3 text-xs">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Full Name</label>
                          <input
                            value={teamDraft.fullName ?? ''}
                            onChange={(e) => setTeamDraft({ ...teamDraft, fullName: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Initials</label>
                          <input
                            maxLength={3}
                            value={teamDraft.initials ?? ''}
                            onChange={(e) => setTeamDraft({ ...teamDraft, initials: e.target.value.toUpperCase() })}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">Photo URL (optional)</label>
                        <input
                          placeholder="https://..."
                          value={teamDraft.photoUrl ?? ''}
                          onChange={(e) => setTeamDraft({ ...teamDraft, photoUrl: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Qualification</label>
                          <input
                            value={teamDraft.qualification ?? ''}
                            onChange={(e) => setTeamDraft({ ...teamDraft, qualification: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Designation</label>
                          <input
                            value={teamDraft.professionalDesignation ?? ''}
                            onChange={(e) =>
                              setTeamDraft({ ...teamDraft, professionalDesignation: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Certification</label>
                          <input
                            value={teamDraft.certification ?? ''}
                            onChange={(e) => setTeamDraft({ ...teamDraft, certification: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">Experience</label>
                          <input
                            value={teamDraft.experience ?? ''}
                            onChange={(e) => setTeamDraft({ ...teamDraft, experience: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">Current Professional Info</label>
                        <textarea
                          rows={2}
                          value={teamDraft.currentProfessionalInfo ?? ''}
                          onChange={(e) =>
                            setTeamDraft({ ...teamDraft, currentProfessionalInfo: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">Profile Summary (optional)</label>
                        <textarea
                          rows={3}
                          value={teamDraft.profileSummary ?? ''}
                          onChange={(e) => setTeamDraft({ ...teamDraft, profileSummary: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveTeamEdit}>Save Profile</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingTeamId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.fullName}
                              className="h-12 w-12 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emeraldBrand-dark text-sm font-extrabold text-goldBrand-light">
                              {member.initials}
                            </div>
                          )}
                          <div>
                            <h3 className="text-base font-extrabold text-slate-900">{member.fullName}</h3>
                            <p className="text-xs text-slate-600">{member.qualification}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => startEditTeam(member)}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              deleteTeamMember(member.id);
                              flashSaved('Profile removed');
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700">{member.currentProfessionalInfo}</p>
                      {member.certification && <Badge variant="gold">{member.certification}</Badge>}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* SITE TEXT & PAGES TAB */}
      {tab === 'site' && (
        <Card className="space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Homepage, About, Mission, Leadership & Contact</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Hero Badge</label>
              <input
                value={siteContent.heroBadge}
                onChange={(e) => updateSiteContent({ heroBadge: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Hero Headline</label>
              <input
                value={siteContent.heroHeadline}
                onChange={(e) => updateSiteContent({ heroHeadline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Hero Subtitle</label>
            <textarea
              rows={2}
              value={siteContent.heroSubtitle}
              onChange={(e) => updateSiteContent({ heroSubtitle: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">About Team Summary</label>
            <textarea
              rows={3}
              value={siteContent.aboutSummary}
              onChange={(e) => updateSiteContent({ aboutSummary: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mission Text</label>
              <textarea
                rows={3}
                value={siteContent.missionText}
                onChange={(e) => updateSiteContent({ missionText: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vision Text</label>
              <textarea
                rows={3}
                value={siteContent.visionText}
                onChange={(e) => updateSiteContent({ visionText: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Spiritual Leadership Name</label>
              <input
                value={siteContent.spiritualLeadershipName}
                onChange={(e) => updateSiteContent({ spiritualLeadershipName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title</label>
              <input
                value={siteContent.spiritualLeadershipTitle}
                onChange={(e) => updateSiteContent({ spiritualLeadershipTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Credentials</label>
              <input
                value={siteContent.spiritualLeadershipCredentials}
                onChange={(e) => updateSiteContent({ spiritualLeadershipCredentials: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Address</label>
              <input
                value={siteContent.contactAddress}
                onChange={(e) => updateSiteContent({ contactAddress: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Official Email</label>
              <input
                type="email"
                placeholder="info@example.org"
                value={siteContent.contactEmail}
                onChange={(e) => updateSiteContent({ contactEmail: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Official Phone / Helpline</label>
              <input
                placeholder="+91 ..."
                value={siteContent.contactPhone}
                onChange={(e) => updateSiteContent({ contactPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <Button onClick={() => flashSaved('Site text auto-saved and live')}>
            Confirm All Changes Saved
          </Button>
        </Card>
      )}

      {/* ASSESSMENT QUESTIONS EDITOR */}
      {tab === 'assessment' && (
        <div className="space-y-3">
          {assessmentQuestions.map((q) => (
            <Card key={q.id} className="grid gap-3 p-4 md:grid-cols-12 md:items-center">
              <div className="md:col-span-2">
                <Badge variant="navy">Sec {q.sectionNumber} • {q.id.toUpperCase()}</Badge>
              </div>
              <div className="md:col-span-7">
                <input
                  value={q.prompt}
                  onChange={(e) => updateAssessmentQuestion(q.id, { prompt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex gap-2 md:col-span-3">
                <select
                  value={q.dimension}
                  onChange={(e) =>
                    updateAssessmentQuestion(q.id, { dimension: e.target.value as RiasecDimension })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold"
                >
                  {(['R', 'I', 'A', 'S', 'E', 'C'] as RiasecDimension[]).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="5"
                  value={q.weight}
                  onChange={(e) =>
                    updateAssessmentQuestion(q.id, { weight: Number(e.target.value) || 1 })
                  }
                  className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                  title="Scoring weight"
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* PROGRAMMES EDITOR */}
      {tab === 'programmes' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                addProgramme({
                  title: 'New Programme',
                  slug: `prog-${Date.now()}`,
                  category: 'Career Guidance',
                  description: 'Describe this programme...',
                  eligibility: 'All students',
                  duration: '4 Weeks',
                  status: 'open',
                  isFeatured: true,
                });
                flashSaved('New programme added');
              }}
            >
              <Plus className="h-4 w-4" /> Add Programme
            </Button>
          </div>
          {programmes.map((p) => (
            <Card key={p.id} className="space-y-3 p-5">
              <div className="flex flex-wrap gap-2">
                <input
                  value={p.title}
                  onChange={(e) => updateProgramme(p.id, { title: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold"
                />
                <select
                  value={p.status}
                  onChange={(e) =>
                    updateProgramme(p.id, { status: e.target.value as 'open' | 'ongoing' | 'closed' })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="open">Open</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="closed">Closed</option>
                </select>
                <Button size="sm" variant="danger" onClick={() => deleteProgramme(p.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <textarea
                rows={2}
                value={p.description}
                onChange={(e) => updateProgramme(p.id, { description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <div className="grid gap-2 sm:grid-cols-3">
                <input value={p.category} onChange={(e) => updateProgramme(p.id, { category: e.target.value })} placeholder="Category" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
                <input value={p.eligibility} onChange={(e) => updateProgramme(p.id, { eligibility: e.target.value })} placeholder="Eligibility" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
                <input value={p.duration} onChange={(e) => updateProgramme(p.id, { duration: e.target.value })} placeholder="Duration" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* EVENTS EDITOR */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                addEvent({
                  title: 'New Workshop / Seminar',
                  description: 'Describe this event...',
                  eventType: 'Workshop',
                  startAt: '2027-02-20T10:30:00+05:30',
                  venue: 'Hyderabad',
                  capacity: 100,
                  status: 'upcoming',
                });
                flashSaved('New event added');
              }}
            >
              <Plus className="h-4 w-4" /> Add Event
            </Button>
          </div>
          {events.map((evt) => (
            <Card key={evt.id} className="space-y-3 p-5">
              <div className="flex flex-wrap gap-2">
                <input
                  value={evt.title}
                  onChange={(e) => updateEvent(evt.id, { title: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold"
                />
                <input
                  value={evt.venue}
                  onChange={(e) => updateEvent(evt.id, { venue: e.target.value })}
                  placeholder="Venue"
                  className="w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <Button size="sm" variant="danger" onClick={() => deleteEvent(evt.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <textarea
                rows={2}
                value={evt.description}
                onChange={(e) => updateEvent(evt.id, { description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </Card>
          ))}
        </div>
      )}

      {/* CAREERS EDITOR */}
      {tab === 'careers' && (
        <div className="grid gap-4 md:grid-cols-2">
          {careers.map((c) => (
            <Card key={c.id} className="space-y-2.5 p-4">
              <div className="flex gap-2">
                <input
                  value={c.title}
                  onChange={(e) => updateCareer(c.id, { title: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-bold"
                />
                <Badge variant="navy">{c.riasecCode}</Badge>
              </div>
              <textarea
                rows={2}
                value={c.summary}
                onChange={(e) => updateCareer(c.id, { summary: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
              />
              <input
                value={c.requiredEducation}
                onChange={(e) => updateCareer(c.id, { requiredEducation: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                placeholder="Required Education"
              />
            </Card>
          ))}
        </div>
      )}

      {/* RESOURCES EDITOR */}
      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                addResource({
                  title: 'New Study Guide',
                  description: 'Describe this educational resource...',
                  category: 'Career Guides',
                  resourceType: 'pdf',
                  language: 'en',
                  visibility: 'public',
                  url: '#',
                });
                flashSaved('New resource added');
              }}
            >
              <Plus className="h-4 w-4" /> Add Resource
            </Button>
          </div>
          {resources.map((r) => (
            <Card key={r.id} className="space-y-2.5 p-4">
              <div className="flex flex-wrap gap-2">
                <input
                  value={r.title}
                  onChange={(e) => updateResource(r.id, { title: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold"
                />
                <input
                  value={r.url}
                  onChange={(e) => updateResource(r.id, { url: e.target.value })}
                  placeholder="PDF / Link URL"
                  className="w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <Button size="sm" variant="danger" onClick={() => deleteResource(r.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <textarea
                rows={2}
                value={r.description}
                onChange={(e) => updateResource(r.id, { description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
