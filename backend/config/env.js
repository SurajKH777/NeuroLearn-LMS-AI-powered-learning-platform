import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 5000;
export const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY || '';
export const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '*';

console.log('[backend:env] port=', PORT);
console.log('[backend:env] huggingfaceKeyLoaded=', Boolean(HUGGINGFACE_API_KEY));
