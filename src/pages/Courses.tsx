import { useEffect, useState } from 'react';
import CourseCard from '../components/CourseCard';
import { fetchCourses } from '../services/courseService';
import type { Course } from '../lib/types';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourses = async () => {
    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-semibold text-white">Courses</h1>
        <p className="mt-3 text-slate-400">Browse all available learning experiences.</p>
      </div>

      {loading && <div className="text-slate-300">Loading courses...</div>}
      {error && <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
