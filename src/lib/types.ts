export type User = {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'admin';
  created_at?: string;
};

export type Course = {
  id: number;
  title: string;
  description: string;
  video_url: string;
  instructor: string;
  created_by?: number;
  created_at?: string;
};

export type Enrollment = {
  id: number;
  user_id: number;
  course_id: number;
  created_at?: string;
  course: Course | null;
};
