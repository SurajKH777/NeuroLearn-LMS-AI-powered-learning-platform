import jwt from 'jsonwebtoken';
import supabase from './_supabase.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function getUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    if (req.method === 'GET') {
      const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select('id, user_id, course_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;

      const courseIds = enrollments.map((item) => item.course_id);
      let courses = [];
      if (courseIds.length) {
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*')
          .in('id', courseIds);
        if (courseError) throw courseError;
        courses = courseData;
      }

      const merged = enrollments.map((enrollment) => ({
        ...enrollment,
        course: courses.find((course) => course.id === enrollment.course_id) || null,
      }));

      return res.status(200).json(merged);
    }

    if (req.method === 'POST') {
      const { courseId } = req.body || {};
      if (!courseId) return res.status(400).json({ error: 'courseId is required' });

      const { data: existing, error: existingError } = await supabase
        .from('enrollments')
        .select('id')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing) return res.status(400).json({ error: 'Already enrolled in this course' });

      const { data, error } = await supabase
        .from('enrollments')
        .insert({ user_id: user.id, course_id: courseId })
        .select('*')
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
