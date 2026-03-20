import dotenv from 'dotenv';

dotenv.config();

export const runtime = 'nodejs';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const hasKey = Boolean(process.env.HUGGINGFACE_API_KEY);
  console.log('ENV CHECK:', process.env.HUGGINGFACE_API_KEY ? '[loaded]' : '[missing]');

  return res.status(200).json({
    runtime: 'nodejs',
    nodeEnv: process.env.NODE_ENV || 'unknown',
    huggingFaceKeyLoaded: hasKey,
    message: hasKey
      ? 'HUGGINGFACE_API_KEY is available to serverless functions.'
      : 'HUGGINGFACE_API_KEY is missing from the deployment environment.',
  });
}
