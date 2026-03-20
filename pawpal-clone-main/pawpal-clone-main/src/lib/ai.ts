export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

// Provider autodetect: if GROQ key exists, use Groq (free tier often available); otherwise OpenAI
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
const CUSTOM_MODEL = import.meta.env.VITE_AI_MODEL as string | undefined;
const PROXY_URL = import.meta.env.VITE_AI_PROXY_URL as string | undefined;

const PROVIDER = GROQ_KEY ? 'groq' : 'openai';
const API_URL = PROVIDER === 'groq'
  ? 'https://api.groq.com/openai/v1/chat/completions'
  : 'https://api.openai.com/v1/chat/completions';

// Defaults
const DEFAULT_MODEL_OPENAI = 'gpt-4o-mini';
const DEFAULT_MODEL_GROQ = 'llama-3.1-8b-instant';

export async function askAssistant(messages: ChatMessage[], model?: string): Promise<string> {
  const resolvedModel = model || CUSTOM_MODEL || (PROVIDER === 'groq' ? DEFAULT_MODEL_GROQ : DEFAULT_MODEL_OPENAI);
  const apiKey = PROVIDER === 'groq' ? GROQ_KEY : OPENAI_KEY;
  if (!apiKey) {
    throw new Error(PROVIDER === 'groq' ? 'Missing VITE_GROQ_API_KEY' : 'Missing VITE_OPENAI_API_KEY');
  }

  const url = PROXY_URL || API_URL;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!PROXY_URL) headers['Authorization'] = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: resolvedModel,
      messages,
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${PROVIDER} error: ${res.status} ${errText}`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? '';
}


