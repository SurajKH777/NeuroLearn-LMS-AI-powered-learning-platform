import { useState } from 'react';
import { Bot, Sparkles, User2 } from 'lucide-react';
import { sendChat, summarizeText } from '../services/aiService';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
};

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState('');
  const [summaryInput, setSummaryInput] = useState('');
  const [summary, setSummary] = useState('');
  const [summaryProvider, setSummaryProvider] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [error, setError] = useState('');
  const [summaryHint, setSummaryHint] = useState('Use the AI summarizer to condense long-form learning material into concise study notes.');

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const current = message.trim();
    setError('');
    setMessages((prev) => [...prev, { role: 'user', content: current }]);
    setMessage('');
    setChatLoading(true);
    try {
      const response = await sendChat(current);
      setMessages((prev) => [...prev, { role: 'assistant', content: response.reply, provider: response.provider }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chat request failed');
    } finally {
      setChatLoading(false);
    }
  };

  const handleSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summaryInput.trim()) return;
    setError('');
    setSummary('');
    setSummaryProvider('');
    setSummaryHint('Sending your text to the Hugging Face summarization model...');
    setSummaryLoading(true);
    try {
      const response = await summarizeText(summaryInput);
      setSummary(response.summary);
      setSummaryProvider(response.provider || '');
      setSummaryHint('Summary generated successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Summarization failed';
      setError(message);
      setSummaryHint('The summarizer could not complete your request. Review the message below and try again.');
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-500/15 p-3 text-cyan-300"><Bot className="h-6 w-6" /></div>
          <div>
            <h1 className="text-3xl font-semibold text-white">AI Chat Assistant</h1>
            <p className="text-slate-400">Ask questions like you would in a tutoring session.</p>
          </div>
        </div>

        <div className="flex h-[28rem] flex-col rounded-3xl border border-white/10 bg-slate-950/70">
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
                Start a conversation about a lesson, concept, or study plan.
              </div>
            ) : (
              messages.map((item, index) => (
                <div key={`${item.role}-${index}`} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-7 ${item.role === 'user' ? 'bg-cyan-500 text-slate-950' : 'border border-white/10 bg-white/5 text-slate-100'}`}>
                    <div className="mb-2 flex items-center gap-2 text-xs opacity-80">
                      {item.role === 'user' ? <User2 className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    {item.role === 'user' ? 'You' : 'Assistant'}
                    {item.role === 'assistant' && item.provider ? ` · ${item.provider}` : ''}
                    </div>
                    {item.content}
                  </div>
                </div>
              ))
            )}
            {chatLoading && <div className="text-sm text-slate-400">Assistant is thinking...</div>}
          </div>
          <form onSubmit={handleChat} className="border-t border-white/10 p-4">
            <div className="flex gap-3">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask a learning question..."
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-cyan-400/40"
              />
              <button className="rounded-2xl bg-cyan-500 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-400">Send</button>
            </div>
          </form>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-violet-500/15 p-3 text-violet-300"><Sparkles className="h-6 w-6" /></div>
          <div>
            <h2 className="text-3xl font-semibold text-white">Summarizer</h2>
            <p className="text-slate-400">Condense notes, transcripts, or lesson content into key takeaways.</p>
          </div>
        </div>
        <div className="mb-4 rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-slate-300">
          {summaryHint}
        </div>
        <form onSubmit={handleSummary} className="space-y-4">
          <textarea
            value={summaryInput}
            onChange={(e) => setSummaryInput(e.target.value)}
            rows={12}
            placeholder="Paste lesson notes or long text here..."
            className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none transition focus:border-cyan-400/40"
          />
          <button disabled={summaryLoading} className="rounded-2xl bg-violet-500 px-5 py-3 font-medium text-white transition hover:bg-violet-400 disabled:opacity-60">
            {summaryLoading ? 'Summarizing...' : 'Generate Summary'}
          </button>
        </form>
        {error && <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
        {summary && (
          <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/70 p-5">
            <div className="mb-2 text-sm uppercase tracking-[0.2em] text-violet-300">
              Summary {summaryProvider ? `· ${summaryProvider}` : ''}
            </div>
            <p className="leading-7 text-slate-200">{summary}</p>
          </div>
        )}
      </section>
    </div>
  );
}
