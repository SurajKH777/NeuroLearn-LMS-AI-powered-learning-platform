import { apiFetch } from './api';
import type { Enrollment } from '../lib/types';

export async function fetchMyEnrollments() {
  return apiFetch<Enrollment[]>('/api/enrollments');
}

export async function enrollInCourse(courseId: number) {
  return apiFetch('/api/enrollments', {
    method: 'POST',
    body: JSON.stringify({ courseId }),
  });
}
