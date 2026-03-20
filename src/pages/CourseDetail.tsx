import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, PlayCircle } from 'lucide-react';
import { fetchCourse } from '../services/courseService';
import { enrollInCourse, fetchMyEnrollments } from '../services/enrollmentService';
import { useAuth } from '../context/AuthContext';
import type { Course, Enrollment } from '../lib/types';

export default function CourseDetail() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const courseData = await fetchCourse(id);
      setCourse(courseData);
      if (user) {
        const enrollmentData = await fetchMyEnrollments();
        setEnrollments(enrollmentData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user]);

  const isEnrolled = useMemo(() => enrollments.some((item) => item.course_id === Number(id)), [enrollments, id]);

  const handleEnroll = async () => {
    if (!course) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await enrollInCourse(course.id);
      setSuccess('Enrollment successful. This course is now in your learning library.');
      const refreshed = await fetchMyEnrollments();
      setEnrollments(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enrollment failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="text-slate-300">Loading course...</div>;
  if (!course) return <div className="text-slate-300">Course not found.</div>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
          <PlayCircle className="h-4 w-4" />
          Featured lesson
        </div>
        <h1 className="text-4xl font-semibold text-white">{course.title}</h1>
        <p className="mt-4 text-lg leading-8 text-slate-300">{course.description}</p>
        <div className="mt-6 text-sm text-slate-400">Instructor: {course.instructor}</div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-900">
          <div className="aspect-video">
            <iframe
              className="h-full w-full"
              src={course.video_url}
              title={course.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <aside className="space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
          <h2 className="text-2xl font-semibold text-white">Enrollment</h2>
          <p className="mt-3 text-slate-400">Save this course to your personal library and revisit it anytime.</p>
          {error && <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
          {success && <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</div>}
          {user ? (
            <button
              onClick={handleEnroll}
              disabled={isEnrolled || actionLoading}
              className="mt-6 w-full rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEnrolled ? 'Already Enrolled' : actionLoading ? 'Enrolling...' : 'Enroll in Course'}
            </button>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 px-4 py-4 text-sm text-slate-400">Login to enroll in this course.</div>
          )}
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-3 text-white">
            <CheckCircle2 className="h-5 w-5 text-cyan-300" />
            <h3 className="text-lg font-semibold">What you get</h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>On-demand video lesson access</li>
            <li>Personal enrollment tracking</li>
            <li>AI assistant support for concepts and summaries</li>
            <li>Clean dashboard access to your learning library</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
