import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

export const runtime = 'nodejs';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function fallbackChatReply(inputMessage) {
  const normalized = String(inputMessage).replace(/\s+/g, ' ').trim();
  if (!normalized) return 'Please share a question or topic and I will help you study it.';

  const lower = normalized.toLowerCase();

  if (lower.includes('react')) {
    return 'React is a component-based UI library. Focus on components, props, state, hooks like useState/useEffect, and how data flows down the tree.';
  }
  if (lower.includes('node') || lower.includes('api')) {
    return 'For backend APIs, focus on routing, middleware, validation, authentication, error handling, and clear request-response contracts.';
  }
  if (lower.includes('system design')) {
    return 'In system design, start with requirements, estimate scale, define data flow, choose storage, plan caching, and discuss reliability and tradeoffs.';
  }
  if (lower.includes('summary') || lower.includes('summarize')) {
    return 'A good summary captures the main idea, the most important supporting points, and the practical takeaway in a shorter form.';
  }

  return `Here is a study-focused response: ${normalized.length > 220 ? `${normalized.slice(0, 220)}...` : normalized} Break the topic into key concepts, define each one clearly, and connect them with one practical example.`;
}

function getHuggingFaceApiKey() {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
  console.log('ENV CHECK:', HF_API_KEY ? '[loaded]' : '[missing]');
  return HF_API_KEY;
}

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

async function queryModel(model, inputs) {
  const HF_API_KEY = getHuggingFaceApiKey();
  if (!HF_API_KEY) {
    throw new Error('API key missing');
  }

  const response = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${HF_API_KEY}`,
    },
    body: JSON.stringify({ inputs }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Hugging Face request failed');
  }
  return data;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { action, message, text } = req.body || {};
    if (action === 'chat') {
      if (!message) return res.status(400).json({ error: 'message is required' });
      const HF_API_KEY = getHuggingFaceApiKey();
      if (!HF_API_KEY) {
        return res.status(200).json({ reply: fallbackChatReply(message), provider: 'local-fallback' });
      }
      const prompt = `You are a helpful LMS learning assistant. Answer clearly and concisely for a student.\nQuestion: ${message}`;
      const data = await queryModel('google/flan-t5-base', prompt);
      const reply = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text || 'No response';
      return res.status(200).json({ reply, provider: 'huggingface' });
    }

    if (action === 'summarize') {
      if (!text) return res.status(400).json({ error: 'text is required' });
      const HF_API_KEY = getHuggingFaceApiKey();
      if (!HF_API_KEY) {
        return res.status(400).json({ error: 'Use /api/summarize for summary requests' });
      }
      const data = await queryModel('facebook/bart-large-cnn', text);
      const summary = Array.isArray(data) ? data[0]?.summary_text : data?.summary_text || 'No summary generated';
      return res.status(200).json({ summary });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (err) {
    console.error('API error:', err);
    if (req.body?.action === 'chat' && req.body?.message) {
      return res.status(200).json({
        reply: fallbackChatReply(req.body.message),
        provider: 'local-fallback',
      });
    }
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
