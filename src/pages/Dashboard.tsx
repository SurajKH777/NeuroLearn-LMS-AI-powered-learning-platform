import { useEffect, useState } from 'react';
import { BookMarked, Brain, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchCourses } from '../services/courseService';
import { fetchMyEnrollments } from '../services/enrollmentService';
import type { Course, Enrollment } from '../lib/types';

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [courseData, enrollmentData] = await Promise.all([fetchCourses(), fetchMyEnrollments()]);
      setCourses(courseData);
      setEnrollments(enrollmentData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <div className="text-slate-300">Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
        <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Dashboard</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">Welcome, {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-slate-300">Track your progress, revisit enrolled content, and use AI tools to accelerate your learning sessions.</p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <BookMarked className="h-7 w-7 text-cyan-300" />
          <div className="mt-4 text-3xl font-semibold text-white">{courses.length}</div>
          <div className="mt-2 text-slate-400">Available courses</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <UserCheck className="h-7 w-7 text-cyan-300" />
          <div className="mt-4 text-3xl font-semibold text-white">{enrollments.length}</div>
          <div className="mt-2 text-slate-400">Active enrollments</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <Brain className="h-7 w-7 text-cyan-300" />
          <div className="mt-4 text-3xl font-semibold text-white">AI Ready</div>
          <div className="mt-2 text-slate-400">Chat and summarize anytime</div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
        <h2 className="text-2xl font-semibold text-white">Recent enrollments</h2>
        <div className="mt-6 space-y-4">
          {enrollments.length ? (
            enrollments.map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <div className="text-lg font-medium text-white">{item.course?.title || 'Course unavailable'}</div>
                <div className="mt-2 text-sm text-slate-400">Instructor: {item.course?.instructor || 'Unknown'}</div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 p-6 text-slate-400">You have not enrolled in any course yet.</div>
          )}
        </div>
      </section>
    </div>
  );
}
