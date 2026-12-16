import { knowledgeBase } from '../data/knowledgeBase';
import { KnowledgeEntry, Language } from '../types';
import { translations } from '../i18n/translations';
import { authorizedFetch, getAccessToken } from './authService';

const PURE_GREETING_PATTERN =
  /^(hi|hello|hey|good morning|good afternoon|good evening|howdy|greetings|start|begin|what can you do\??|help|नमस्ते|வணக்கம்|నమస్కారం)[\s!.,?]*$/i;
const SYMPTOM_CHECK_PATTERNS = /symptoms?|signs?|what are|tell me about|information on|explain|describe|overview|लक्षण|அறிகுறிகள்|లక్షణాలు/i;
const PREVENTION_PATTERNS = /prevent|avoid|protect|reduce risk|stop|ward off|stay healthy|बचाव|रोकथाम|தடுப்பு|నివారణ/i;
const TREATMENT_PATTERNS = /treat|cure|remedy|medicine|medication|drug|therapy|manage|relief|help with|उपचार|दवा|சிகிச்சை|చికిత్స/i;
const WHEN_SEEK_PATTERNS = /when.*doctor|should i see|emergency|urgent|go to hospital|call 911|call 112|seek help|serious|डॉक्टर|மருத்துவர்|వైద్యుడు/i;

export function isGeminiConfigured(): boolean {
  const apiKey =
    import.meta.env.VITE_GEMINI_API_KEY ||
    import.meta.env.VITE_XAI_API_KEY ||
    '';
  return Boolean(
    apiKey &&
    apiKey !== 'YOUR_GEMINI_API_KEY' &&
    apiKey !== 'YOUR_API_KEY' &&
    !apiKey.includes('PASTE_YOUR') &&
    !apiKey.includes('...')
  );
}

export async function fetchServerAIStatus(): Promise<boolean> {
  if (isGeminiConfigured()) {
    return true;
  }
  try {
    const res = await fetch('/api/auth/health');
    if (!res.ok) return false;
    const data = (await res.json()) as { aiConfigured?: boolean };
    return Boolean(data.aiConfigured);
  } catch {
    return false;
  }
}

function scoreEntry(entry: KnowledgeEntry, query: string): number {
  const lowerQuery = query.toLowerCase();
  let score = 0;
  for (const keyword of entry.keywords) {
    if (lowerQuery.includes(keyword.toLowerCase())) {
      score += keyword.length > 5 ? 3 : 2;
    }
  }
  if (lowerQuery.includes(entry.topic.toLowerCase())) score += 10;
  return score;
}

function buildResponse(entry: KnowledgeEntry, query: string, language: Language = 'en'): string {
  const lines: string[] = [];
  lines.push(`## ${entry.topic}`);
  lines.push('');
  lines.push(entry.overview);
  lines.push('');

  const wantsSymptoms = SYMPTOM_CHECK_PATTERNS.test(query) || (!PREVENTION_PATTERNS.test(query) && !TREATMENT_PATTERNS.test(query) && !WHEN_SEEK_PATTERNS.test(query));
  const wantsPrevention = PREVENTION_PATTERNS.test(query);
  const wantsTreatment = TREATMENT_PATTERNS.test(query);
  const wantsWhen = WHEN_SEEK_PATTERNS.test(query);

  const showAll = !wantsPrevention && !wantsTreatment && !wantsWhen;

  if ((wantsSymptoms || showAll) && entry.symptoms) {
    lines.push('**Common Symptoms / प्रमुख लक्षण:**');
    entry.symptoms.forEach(s => lines.push(`- ${s}`));
    lines.push('');
  }

  if ((wantsPrevention || showAll) && entry.prevention) {
    lines.push('**Prevention Strategies / रोकथाम के उपाय:**');
    entry.prevention.forEach(p => lines.push(`- ${p}`));
    lines.push('');
  }

  if ((wantsTreatment || showAll) && entry.treatment) {
    lines.push('**Treatment & Management / उपचार एवं देखभाल:**');
    entry.treatment.forEach(t => lines.push(`- ${t}`));
    lines.push('');
  }

  if ((wantsWhen || showAll) && entry.whenToSeek) {
    lines.push('**When to Seek Medical Help / डॉक्टर से कब मिलें:**');
    lines.push(entry.whenToSeek);
    lines.push('');
  }

  if (entry.facts && showAll) {
    lines.push('**Key Facts / मुख्य तथ्य:**');
    entry.facts.forEach(f => lines.push(`- ${f}`));
    lines.push('');
  }

  lines.push('---');
  lines.push(`*${translations[language].medicalDisclaimerText}*`);

  return lines.join('\n');
}

export async function getAIResponse(query: string, language: Language = 'en'): Promise<string> {
  const trimmed = query.trim();

  // If query is just a greeting, provide the localized greeting
  if (PURE_GREETING_PATTERN.test(trimmed)) {
    return translations[language].welcomeGreeting;
  }

  let lastError: string | null = null;
  try {
    const result = await fetchGeminiWithDetails(trimmed, language);
    if (result.text) return result.text;
    lastError = result.error || null;
  } catch (err) {
    lastError = err instanceof Error ? err.message : 'Network error';
    console.warn('[Gemini] Multilingual query failed, falling back to local KB:', err);
  }

  const localMatch = getLocalResponseOrNull(trimmed, language);
  if (localMatch) {
    return localMatch;
  }

  if (lastError) {
    return `I could not reach Gemini AI right now (${lastError}). Please try sending your question again in a moment.\n\n---\n*${translations[language].medicalDisclaimerText}*`;
  }

  return translations[language].welcomeGreeting;
}

async function fetchGeminiWithDetails(
  query: string,
  language: Language = 'en'
): Promise<{ text: string | null; error?: string }> {
  const apiKey =
    import.meta.env.VITE_GEMINI_API_KEY ||
    import.meta.env.VITE_XAI_API_KEY ||
    '';

  const explicitClientModel =
    import.meta.env.VITE_GEMINI_MODEL ||
    import.meta.env.VITE_XAI_MODEL ||
    '';
  const configuredModel = explicitClientModel || 'gemini-2.5-flash';

  const languageInstructions: Record<Language, string> = {
    en: 'Respond in clear, accessible English.',
    hi: 'You MUST respond in natural, empathetic Hindi (हिन्दी) using Devanagari script. Keep medical terms simple and culturally appropriate. You may add common English medical terms in parentheses.',
    ta: 'You MUST respond in natural, empathetic Tamil (தமிழ்) using Tamil script. Keep explanations simple, clear, and culturally appropriate. You may add common English medical terms in parentheses.',
    te: 'You MUST respond in natural, empathetic Telugu (తెలుగు) using Telugu script. Keep explanations simple, clear, and culturally appropriate. You may add common English medical terms in parentheses.',
  };

  const systemPrompt = [
    'You are Health Shield AI, a public health assistant focused on practical health measures and disease awareness.',
    `User preferred language: ${language.toUpperCase()}. ${languageInstructions[language]}`,
    'Answer the user fully and directly in one response. Do not stop mid-explanation.',
    'Give accurate guidance about symptoms, prevention, self-care, treatment, and when to seek urgent medical help.',
    'If the user asks about a disease, symptom, or hospital, explain it in simple terms with clear sections and bullet points.',
    'Always include a brief disclaimer that this is general education, not a substitute for professional medical advice, and in emergencies they should contact 112 / 108 immediately.',
  ].join(' ');

  let serverError: string | undefined;

  if (getAccessToken()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const protectedRes = await authorizedFetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            systemPrompt,
            ...(explicitClientModel ? { model: explicitClientModel } : {}),
          }),
        });

        if (protectedRes.ok) {
          const protectedData = (await protectedRes.json()) as {
            ok?: boolean;
            configured?: boolean;
            response?: string;
            error?: string;
          };
          if (protectedData.ok && protectedData.response) {
            return { text: `${protectedData.response}\n\n---\n*${translations[language].medicalDisclaimerText}*` };
          }
          if (protectedData.error) {
            serverError = protectedData.error;
            console.warn('[Gemini] /api/chat returned error:', protectedData.error);
          }
          if (protectedData.configured === false) {
            return { text: null };
          }
        } else {
          serverError = `HTTP ${protectedRes.status}`;
          console.warn('[Gemini] /api/chat HTTP status:', protectedRes.status);
          if (protectedRes.status >= 500 && attempt === 0) {
            continue;
          }
        }
        break;
      } catch (err) {
        serverError = err instanceof Error ? err.message : 'Network error';
        console.warn('[Gemini] Protected /api/chat failed:', err);
      }
    }
  }

  if (!isGeminiConfigured()) {
    console.info('[Gemini] No active API key found in .env; falling back to local knowledge base.');
    return { text: null, error: serverError };
  }

  const isLocal = import.meta.env.DEV;
  const API_URL = isLocal
    ? '/api/gemini/v1beta/openai/chat/completions'
    : 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

  const modelsToTry = [configuredModel];
  if (configuredModel !== 'gemini-2.5-flash') {
    modelsToTry.push('gemini-2.5-flash');
  }

  for (const model of modelsToTry) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      console.log(`[Gemini] Querying [${language.toUpperCase()}] with model:`, model);
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: query },
          ],
          temperature: 0.2,
          max_tokens: 1500,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);
      console.log(`[Gemini] Response for ${model}:`, response.status, response.ok);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        console.warn(`[Gemini] Error with model ${model}:`, errData);

        if ((response.status === 503 || response.status === 404) && model !== modelsToTry[modelsToTry.length - 1]) {
          console.warn(`[Gemini] Model ${model} returned ${response.status}. Retrying with fallback model...`);
          continue;
        }
        return { text: null, error: serverError || `HTTP ${response.status}` };
      }

      const data = await response.json();
      const messageContent = data?.choices?.[0]?.message?.content;
      const text = Array.isArray(messageContent)
        ? messageContent
            .map(part => (typeof part === 'string' ? part : part?.text || ''))
            .join('')
            .trim()
        : typeof messageContent === 'string'
          ? messageContent.trim()
          : '';

      if (text.length > 0) {
        return { text: `${text}\n\n---\n*${translations[language].medicalDisclaimerText}*` };
      }
      return { text: null, error: serverError };
    } catch (error) {
      clearTimeout(timeout);
      console.warn(`[Gemini] Network error with model ${model}:`, error);
    }
  }

  return { text: null, error: serverError };
}

export async function fetchGeminiResponse(query: string, language: Language = 'en'): Promise<string | null> {
  const result = await fetchGeminiWithDetails(query, language);
  return result.text;
}

// Backward-compatible alias
export const fetchGrokResponse = fetchGeminiResponse;

function getLocalResponseOrNull(query: string, language: Language = 'en'): string | null {
  const scored = knowledgeBase
    .map(entry => ({ entry, score: scoreEntry(entry, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return null;
  }

  if (scored.length > 1 && scored[0].score === scored[1].score) {
    const lines: string[] = [];
    lines.push(`I found information on related topics:\n`);
    scored.slice(0, 2).forEach(({ entry }) => {
      lines.push(`## ${entry.topic}`);
      lines.push(entry.overview);
      lines.push('');
    });
    return lines.join('\n');
  }

  return buildResponse(scored[0].entry, query, language);
}