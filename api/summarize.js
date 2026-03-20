import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

export const runtime = 'nodejs';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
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

function getHuggingFaceApiKey() {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
  console.log('ENV CHECK:', HF_API_KEY ? '[loaded]' : '[missing]');
  return HF_API_KEY;
}

function buildHelpfulError(message) {
  const lower = String(message || '').toLowerCase();

  if (lower.includes('loading')) {
    return 'The Hugging Face summarization model is loading. Please wait a moment and try again.';
  }

  if (lower.includes('api key missing')) {
    return 'The summarizer is not configured yet because the Hugging Face API key is missing on the server.';
  }

  if (lower.includes('authorization') || lower.includes('token') || lower.includes('unauthorized')) {
    return 'The summarizer could not authenticate with Hugging Face. Please verify the server API key.';
  }

  return message || 'Summarization failed';
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const HF_API_KEY = getHuggingFaceApiKey();
    const { text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (!HF_API_KEY) {
      return res.status(500).json({ error: buildHelpfulError('API key missing') });
    }

    const response = await fetch('https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: text,
        parameters: {
          max_length: 120,
          min_length: 30,
        },
      }),
    });

    const data = await response.json();
    console.log('HF SUMMARIZER RESPONSE:', JSON.stringify(data));

    if (!response.ok) {
      if (data?.error && String(data.error).toLowerCase().includes('loading')) {
        return res.status(503).json({ error: buildHelpfulError(data.error) });
      }
      return res.status(response.status).json({
        error: buildHelpfulError(data?.error || 'Summarization failed'),
      });
    }

    if (data?.error && String(data.error).toLowerCase().includes('loading')) {
      return res.status(503).json({ error: buildHelpfulError(data.error) });
    }

    const summary = Array.isArray(data) ? data[0]?.summary_text : undefined;
    if (!summary) {
      return res.status(502).json({ error: 'Hugging Face did not return a valid summary. Please try a different text block.' });
    }

    return res.status(200).json({
      summary,
      provider: 'huggingface',
    });
  } catch (error) {
    console.error('Summarizer error:', error);
    return res.status(500).json({ error: buildHelpfulError(error instanceof Error ? error.message : 'Summarization failed') });
  }
}
