import { Link } from 'react-router-dom';
import { BrainCircuit, BookOpenText, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: BrainCircuit,
    title: 'AI Learning Assistant',
    description: 'Chat with an intelligent tutor and generate concise summaries from long-form learning material.',
  },
  {
    icon: BookOpenText,
    title: 'Structured Course Library',
    description: 'Browse premium learning tracks, watch lesson videos, and keep your enrolled content organized.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Role-Based Access',
    description: 'JWT-authenticated student and admin experiences with protected workflows and course management.',
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="space-y-16">
      <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
            <Sparkles className="h-4 w-4" />
            Production-ready AI LMS experience
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Learn faster with an intelligent, modern LMS built for focused growth.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            NeuroLearn combines secure authentication, immersive course delivery, enrollment tracking, and Hugging Face powered AI tools in one seamless platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to={user ? '/courses' : '/register'} className="rounded-full bg-cyan-500 px-6 py-3 font-medium text-slate-950 transition hover:bg-cyan-400">
              {user ? 'Explore Courses' : 'Create Your Account'}
            </Link>
            <Link to="/ai-assistant" className="rounded-full border border-white/10 bg-white/5 px-6 py-3 font-medium text-white transition hover:bg-white/10">
              Try AI Assistant
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-6 shadow-2xl shadow-cyan-950/20">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
              <div className="text-sm text-slate-400">Core Modules</div>
              <div className="mt-2 text-3xl font-semibold text-white">8+</div>
              <div className="mt-2 text-sm text-slate-300">Auth, courses, enrollments, AI chat, summaries, dashboard, admin creation, protected routes.</div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5">
              <div className="text-sm text-slate-400">Access Model</div>
              <div className="mt-2 text-3xl font-semibold text-white">JWT</div>
              <div className="mt-2 text-sm text-slate-300">7-day token lifecycle with role-aware navigation and guarded pages.</div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 sm:col-span-2">
              <div className="text-sm text-slate-400">AI Tooling</div>
              <div className="mt-2 text-2xl font-semibold text-white">Chatbot + Summarizer</div>
              <div className="mt-2 text-sm text-slate-300">Powered by Hugging Face inference endpoints for practical learning support.</div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold text-white">What makes it production-ready</h2>
            <p className="mt-2 text-slate-400">Thoughtful architecture, real persistence, and a polished user journey.</p>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <div className="inline-flex rounded-2xl bg-cyan-500/15 p-3 text-cyan-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
