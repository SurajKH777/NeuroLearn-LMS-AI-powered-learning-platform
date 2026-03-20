import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyEnrollments } from '../services/enrollmentService';
import type { Enrollment } from '../lib/types';

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEnrollments = async () => {
    try {
      const data = await fetchMyEnrollments();
      setEnrollments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enrolled courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-white">My Courses</h1>
        <p className="mt-3 text-slate-400">Your personal learning library.</p>
      </div>

      {loading && <div className="text-slate-300">Loading your courses...</div>}
      {error && <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

      <div className="grid gap-5">
        {enrollments.length ? (
          enrollments.map((item) => (
            <div key={item.id} className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <h2 className="text-2xl font-semibold text-white">{item.course?.title}</h2>
              <p className="mt-3 text-slate-300">{item.course?.description}</p>
              <div className="mt-4 text-sm text-slate-400">Instructor: {item.course?.instructor}</div>
              <Link to={`/courses/${item.course_id}`} className="mt-6 inline-flex rounded-full bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400">
                Continue Learning
              </Link>
            </div>
          ))
        ) : (
          !loading && <div className="rounded-3xl border border-dashed border-white/10 p-8 text-slate-400">No enrolled courses yet. Browse the catalog to get started.</div>
        )}
      </div>
    </div>
  );
}
