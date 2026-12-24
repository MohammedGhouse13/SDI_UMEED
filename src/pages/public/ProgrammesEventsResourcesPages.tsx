import React, { useState } from 'react';
import { BookOpen, Calendar, CheckCircle2, Mail, MapPin, Phone, Search } from 'lucide-react';
import { useAppData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { Badge, Button, Card, SampleDataBanner } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';

export const ProgrammesPage: React.FC = () => {
  const { programmes } = useAppData();
  return (
    <div>
      <div className="bg-emeraldBrand-dark text-white">
        <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">Our Programmes</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Academic & Career Development Programmes</h1>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <SampleDataBanner />
        <div className="grid gap-6 md:grid-cols-2">
          {programmes.map((p) => (
            <Card key={p.id} className="flex flex-col p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="emerald">{p.category}</Badge>
                <Badge variant={p.status === 'open' ? 'gold' : 'navy'}>{p.status}</Badge>
              </div>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">{p.title}</h2>
              <p className="mt-2 flex-1 text-sm text-slate-600">{p.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span><strong>Eligibility:</strong> {p.eligibility}</span>
                <span><strong>Duration:</strong> {p.duration}</span>
                <span><strong>Participants:</strong> {p.participantsCount}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export const EventsPage: React.FC = () => {
  const { events, registeredEventIds, toggleEventRegistration } = useAppData();
  return (
    <div>
      <div className="bg-emeraldBrand-dark text-white">
        <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">Events & Workshops</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Career Seminars, Workshops & Q&A Sessions</h1>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <SampleDataBanner />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => {
            const isRegistered = registeredEventIds.includes(evt.id);
            return (
              <Card key={evt.id} className="flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="navy">{evt.eventType}</Badge>
                  {evt.isSample && <Badge variant="amber">Sample Event</Badge>}
                </div>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">{evt.title}</h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{evt.description}</p>
                <div className="mt-4 space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-emeraldBrand" /> {formatDateTime(evt.startAt)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emeraldBrand" /> {evt.venue}
                  </p>
                  <p>Registered: <strong>{evt.registeredCount}</strong> / {evt.capacity}</p>
                </div>
                <Button
                  className="mt-4 w-full"
                  variant={isRegistered ? 'outline' : 'primary'}
                  onClick={() => toggleEventRegistration(evt.id)}
                >
                  {isRegistered ? 'Registered (Click to Cancel)' : 'Register for Event'}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ResourcesPage: React.FC = () => {
  const { resources } = useAppData();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');

  const visibleResources = resources.filter((r) => {
    if (r.visibility === 'mentors_only' && !['mentor', 'admin', 'super_admin'].includes(user?.role ?? '')) {
      return false;
    }
    if (r.visibility !== 'public') return false;
    if (category !== 'ALL' && r.category !== category) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
  });

  const categories = Array.from(new Set(resources.map((r) => r.category)));

  return (
    <div>
      <div className="bg-emeraldBrand-dark text-white">
        <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">Educational Resources</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Guides, Study Templates & Career Material</h1>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <Card className="grid gap-3 p-4 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pe-3 ps-9 text-sm outline-none focus:border-emeraldBrand"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand md:col-span-4"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Card>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleResources.map((res) => (
            <Card key={res.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="emerald">{res.category}</Badge>
                <Badge variant="slate">{res.resourceType.toUpperCase()} • {res.language.toUpperCase()}</Badge>
              </div>
              <h2 className="mt-3 text-base font-bold text-slate-900">{res.title}</h2>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{res.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-500">Updated {res.updatedAt}</span>
{res.url && !res.url.startsWith('#') ? (
  <a
    href={res.url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 font-bold text-emeraldBrand hover:underline"
  >
    <BookOpen className="h-3.5 w-3.5" /> Open Resource
  </a>
) : (
  <span className="inline-flex items-center gap-1 font-medium text-slate-400">
    <BookOpen className="h-3.5 w-3.5" /> Coming Soon
  </span>
)}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { submitContactMessage } = useAppData();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    submitContactMessage({ fullName, email, phone, subject, message });
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  }

  return (
    <div>
      <div className="bg-emeraldBrand-dark text-white">
        <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">Contact Us</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Get in Touch with SDI Ummeed Hyderabad</h1>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <SampleDataBanner text="Replace placeholder phone and email below with verified Sunni Dawate Islami Hyderabad office details." />
          <Card className="space-y-4 p-6 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-emeraldBrand" />
              <div>
                <p className="font-bold text-slate-900">Primary Location</p>
                <p className="text-xs text-slate-600">Hyderabad, Telangana, India</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-emeraldBrand" />
              <div>
                <p className="font-bold text-slate-900">Official Email</p>
                <p className="text-xs text-slate-600">Pending official organisation email update</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-emeraldBrand" />
              <div>
                <p className="font-bold text-slate-900">Helpline / Office Phone</p>
                <p className="text-xs text-slate-600">Pending official helpline number update</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6 sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emeraldBrand" />
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">Message Saved</h2>
              <p className="mt-2 text-sm text-slate-600">
                Your inquiry has been recorded for the SDI Ummeed Hyderabad desk.
              </p>
              <Button className="mt-5" onClick={() => setSubmitted(false)}>Send Another Message</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Send an Inquiry</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Subject *</label>
                  <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
              </div>
              <Button type="submit" size="lg">Submit Message</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};
