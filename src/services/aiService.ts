import { apiFetch } from './api';

export async function sendChat(message: string) {
  return apiFetch<{ reply: string; provider?: string }>('/api/ai', {
    method: 'POST',
    body: JSON.stringify({ action: 'chat', message }),
  });
}

export async function summarizeText(text: string) {
  try {
    return await apiFetch<{ summary: string; provider?: string }>('/api/summarize', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message || 'Unable to reach the summarizer service');
    }
    throw new Error('Unable to reach the summarizer service');
  }
}
