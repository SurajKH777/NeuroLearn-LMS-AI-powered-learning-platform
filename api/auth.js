import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabase from './_supabase.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const TOKEN_EXPIRES = '7d';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { action, name, email, password } = req.body || {};
      if (!action) return res.status(400).json({ error: 'Action is required' });

      if (action === 'register') {
        if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' });
        if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

        const normalizedEmail = String(email).trim().toLowerCase();
        const { data: existing, error: existingError } = await supabase
          .from('users')
          .select('id')
          .eq('email', normalizedEmail)
          .maybeSingle();
        if (existingError) throw existingError;
        if (existing) return res.status(400).json({ error: 'Email already registered' });

        const password_hash = await bcrypt.hash(password, 10);
        const { data, error } = await supabase
          .from('users')
          .insert({ name, email: normalizedEmail, password_hash, role: 'student' })
          .select('id, name, email, role, created_at')
          .single();
        if (error) throw error;

        const token = signToken(data);
        return res.status(201).json({ token, user: data });
      }

      if (action === 'login') {
        if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
        const normalizedEmail = String(email).trim().toLowerCase();
        const { data: user, error } = await supabase
          .from('users')
          .select('*')
          .eq('email', normalizedEmail)
          .maybeSingle();
        if (error) throw error;
        if (!user) return res.status(400).json({ error: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(400).json({ error: 'Invalid credentials' });

        const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at };
        const token = signToken(safeUser);
        return res.status(200).json({ token, user: safeUser });
      }

      return res.status(400).json({ error: 'Invalid action' });
    }

    if (req.method === 'GET') {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.replace('Bearer ', '');
      if (!token) return res.status(401).json({ error: 'Unauthorized' });
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const { data, error } = await supabase
          .from('users')
          .select('id, name, email, role, created_at')
          .eq('id', decoded.id)
          .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(401).json({ error: 'User not found' });
        return res.status(200).json({ user: data });
      } catch {
        return res.status(401).json({ error: 'Invalid token' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    const message = err.message || err.error_description || (typeof err === 'string' ? err : 'Server error');
    return res.status(500).json({ error: message });
  }
}
