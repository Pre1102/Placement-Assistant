import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Building2, BotMessageSquare, CheckCircle2, Compass,
  FileText, HelpCircle, User, Sparkles, TrendingUp
} from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import PageHeader from '../components/PageHeader';
import Skeleton from '../components/Skeleton';
import { getCompanies } from '../services/api';
import { useAuth } from '../context/AuthContext';

const quickActions = [
  { title: 'Check eligibility', description: 'Compare your profile with drive criteria.', path: '/placement', icon: CheckCircle2 },
  { title: 'Explore companies', description: 'Review roles and placement opportunities.', path: '/companies', icon: Building2 },
  { title: 'Ask the assistant', description: 'Get answers grounded in campus documents.', path: '/ai-assistant', icon: BotMessageSquare },
  { title: 'Prepare for interviews', description: 'Practice role-specific questions.', path: '/interview-prep', icon: HelpCircle },
  { title: 'Build a roadmap', description: 'Plan your preparation by timeline.', path: '/career', icon: Compass },
  { title: 'Analyze my resume', description: 'Review role and skills alignment.', path: '/resume-guidance', icon: FileText },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCompanies().then(setCompanies).catch(console.error).finally(() => setLoading(false));
  }, []);

  const fields = [
    profile?.branch,
    profile?.cgpa !== undefined && profile?.cgpa !== null,
    profile?.backlogs !== undefined && profile?.backlogs !== null,
    profile?.skills,
    profile?.preferred_role,
  ];
  const completion = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  const missing = [
    !profile?.branch && 'Academic branch',
    !(profile?.cgpa !== undefined && profile?.cgpa !== null) && 'CGPA',
    !(profile?.backlogs !== undefined && profile?.backlogs !== null) && 'Backlog details',
    !profile?.skills && 'Skills',
    !profile?.preferred_role && 'Preferred role',
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <PageHeader
        title={`Good day, ${user?.name || 'Student'}`}
        description="Your placement preparation at a glance"
        actions={<Button variant="outline" onClick={() => navigate('/profile')}><User className="w-4 h-4 mr-2" /> Update profile</Button>}
      />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          <Skeleton className="h-52" /><Skeleton className="h-52" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          <section className="relative overflow-hidden rounded-2xl bg-emerald-950 px-6 py-7 text-white shadow-sm">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border-[40px] border-emerald-700/25" />
            <div className="relative">
              <Badge className="border-emerald-400/20 bg-emerald-400/10 text-emerald-100"><Sparkles className="w-3 h-3 mr-1" /> Placement journey</Badge>
              <h2 className="mt-4 max-w-xl text-2xl font-bold tracking-tight">Stay focused on the next right step.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100/80">Review your eligibility, explore active opportunities, and prepare for the roles you are targeting.</p>
              <Button onClick={() => navigate('/placement')} className="mt-5 bg-white text-emerald-900 hover:bg-emerald-50">Check my eligibility <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </div>
          </section>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">Profile setup</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{completion}% complete</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-[5px] border-emerald-100 text-xs font-bold text-emerald-700">{completion}%</div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${completion}%` }} /></div>
            {missing.length > 0 ? (
              <p className="mt-4 text-xs leading-5 text-slate-500">Still needed: {missing.slice(0, 3).join(', ')}{missing.length > 3 ? ` +${missing.length - 3} more` : ''}</p>
            ) : (
              <p className="mt-4 text-xs text-emerald-700">Your profile details are complete.</p>
            )}
            <button onClick={() => navigate('/profile')} className="mt-4 inline-flex items-center text-xs font-bold text-emerald-700 hover:text-emerald-900">Complete profile <ArrowRight className="ml-1 w-3.5 h-3.5" /></button>
          </Card>
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Quick actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {quickActions.map(({ title, description, path, icon: Icon }) => (
            <button key={path} onClick={() => navigate(path)} className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon className="w-5 h-5" /></div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
              </div>
              <ArrowRight className="ml-auto mt-1 w-4 h-4 shrink-0 text-slate-300 group-hover:text-emerald-600" />
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-sm font-bold text-slate-900">Upcoming opportunities</h2><p className="mt-1 text-xs text-slate-500">Company data from the placement knowledge base</p></div>
            <button onClick={() => navigate('/companies')} className="text-xs font-bold text-emerald-700">View all</button>
          </div>
          {loading ? <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div> : companies.length ? (
            <div className="divide-y divide-slate-100">
              {companies.slice(0, 4).map((company) => (
                <button key={company.id} onClick={() => navigate('/companies')} className="flex w-full items-center gap-3 py-3 text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700">{company.name?.charAt(0)}</div>
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{company.name}</p><p className="mt-0.5 text-xs text-slate-500">Min CGPA {company.min_cgpa ?? 'Not specified'}</p></div>
                  {company.ctc && <Badge variant="emerald" className="ml-auto whitespace-nowrap">{company.ctc}</Badge>}
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">No company opportunities are currently indexed.</div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900">Placement profile</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[['CGPA', profile?.cgpa ?? 'Not set'], ['Branch', profile?.branch || 'Not set'], ['Backlogs', profile?.backlogs ?? 'Not set'], ['Target role', profile?.preferred_role || 'Not set']].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-50 p-3 ring-1 ring-inset ring-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-1 truncate text-xs font-bold text-slate-800">{value}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
