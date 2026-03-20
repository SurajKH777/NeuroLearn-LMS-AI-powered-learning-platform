import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCourse } from '../services/courseService';

export default function CreateCourse() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [instructor, setInstructor] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const course = await createCourse({ title, description, videoUrl, instructor });
      setSuccess('Course created successfully. Redirecting to the new course...');
      setTimeout(() => navigate(`/courses/${course.id}`), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create course');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-white/5 p-8">
      <h1 className="text-4xl font-semibold text-white">Create Course</h1>
      <p className="mt-3 text-slate-400">Admin-only publishing workflow for new learning content.</p>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
        <div>
          <label className="mb-2 block text-sm text-slate-300">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400/40" />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={5} className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400/40" />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Video URL (embeddable)</label>
          <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} required placeholder="https://www.youtube.com/embed/..." className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400/40" />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Instructor</label>
          <input value={instructor} onChange={(e) => setInstructor(e.target.value)} required className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white outline-none transition focus:border-cyan-400/40" />
        </div>
        {error && <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
        {success && <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</div>}
        <button disabled={submitting} className="rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60">
          {submitting ? 'Creating...' : 'Create Course'}
        </button>
      </form>
    </div>
  );
}
