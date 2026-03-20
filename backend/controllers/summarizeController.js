import fetch from 'node-fetch';
import { HUGGINGFACE_API_KEY } from '../config/env.js';

const MODEL_URL = 'https://api-inference.huggingface.co/models/facebook/bart-large-cnn';

export async function summarizeText(req, res, next) {
  try {
    const { text } = req.body || {};

    console.log('[backend:summarize] requestReceived=', Boolean(text));
    console.log('[backend:summarize] envCheck=', HUGGINGFACE_API_KEY ? '[loaded]' : '[missing]');

    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (!HUGGINGFACE_API_KEY) {
      return res.status(500).json({ error: 'HUGGINGFACE_API_KEY is not configured on the backend' });
    }

    const response = await fetch(MODEL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
    });

    const data = await response.json();
    console.log('[backend:summarize] hfStatus=', response.status);

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error || 'HuggingFace API request failed',
      });
    }

    const summary = Array.isArray(data)
      ? data[0]?.summary_text
      : data?.summary_text;

    if (!summary) {
      return res.status(502).json({ error: 'Invalid response from HuggingFace API' });
    }

    return res.status(200).json({ summary });
  } catch (error) {
    return next(error);
  }
}
