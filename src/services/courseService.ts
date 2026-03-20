import { apiFetch } from './api';
import type { Course } from '../lib/types';

export async function fetchCourses() {
  return apiFetch<Course[]>('/api/courses');
}

export async function fetchCourse(id: string | number) {
  return apiFetch<Course>(`/api/courses?id=${id}`);
}

export async function createCourse(payload: { title: string; description: string; videoUrl: string; instructor: string }) {
  return apiFetch<Course>('/api/courses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
