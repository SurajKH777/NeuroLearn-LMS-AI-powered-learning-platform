import { Link } from 'react-router-dom';
import { PlayCircle, UserRound } from 'lucide-react';
import type { Course } from '../lib/types';

export default function CourseCard({ course }: { course: Course }) {
  return (
    <article className="group rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-950/10 transition hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/[0.07]">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-medium text-cyan-300">Course</span>
        <PlayCircle className="h-5 w-5 text-slate-400 transition group-hover:text-cyan-300" />
      </div>
      <h3 className="text-xl font-semibold text-white">{course.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">{course.description}</p>
      <div className="mt-5 flex items-center gap-2 text-sm text-slate-400">
        <UserRound className="h-4 w-4" />
        {course.instructor}
      </div>
      <Link
        to={`/courses/${course.id}`}
        className="mt-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-cyan-400/30 hover:bg-cyan-500/10"
      >
        View Course
      </Link>
    </article>
  );
}
