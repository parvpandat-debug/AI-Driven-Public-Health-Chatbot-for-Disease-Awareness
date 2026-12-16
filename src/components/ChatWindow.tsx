import { useRef, useEffect, useState } from 'react';
import { Send, Stethoscope, RotateCcw, ShieldPlus, MapPin } from 'lucide-react';
import { Message, Language } from '../types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import SymptomCheckerGuide from './SymptomCheckerGuide';
import { fetchServerAIStatus, getAIResponse, isGeminiConfigured } from '../services/aiService';
import { translations } from '../i18n/translations';

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

interface Props {
  language: Language;
  pendingPrompt: string | null;
  onPromptConsumed: () => void;
  onOpenHospitals: () => void;
}

export default function ChatWindow({
  language,
  pendingPrompt,
  onPromptConsumed,
  onOpenHospitals,
}: Props) {
  const t = translations[language];

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'assistant',
      content: t.welcomeGreeting,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSymptomChecker, setShowSymptomChecker] = useState(true);
  const [isAIConnected, setIsAIConnected] = useState<boolean>(() => isGeminiConfigured());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    fetchServerAIStatus().then(configured => {
      if (active) setIsAIConnected(configured);
    });
    return () => {
      active = false;
    };
  }, []);

  // Update initial message when language changes if no user messages sent yet
  useEffect(() => {
    setMessages(prev => {
      if (prev.length <= 1 && prev[0]?.role === 'assistant') {
        return [
          {
            id: 'init',
            role: 'assistant',
            content: t.welcomeGreeting,
            timestamp: new Date(),
          },
        ];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (pendingPrompt) {
      sendMessage(pendingPrompt);
      onPromptConsumed();
    }
  }, [pendingPrompt]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setShowSymptomChecker(false);

    try {
      const response = await getAIResponse(trimmed, language);
      const aiMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch {
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content:
          language === 'hi'
            ? 'जानकारी प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।'
            : language === 'ta'
              ? 'தகவலைப் பெறுவதில் சிக்கல் ஏற்பட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.'
              : language === 'te'
                ? 'సమాచారాన్ని పొందడంలో సమస్య ఎదురైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
                : 'I encountered an issue retrieving that information. Please try again or rephrase your question.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleReset() {
    setMessages([
      {
        id: generateId(),
        role: 'assistant',
        content: t.welcomeGreeting,
        timestamp: new Date(),
      },
    ]);
    setShowSymptomChecker(true);
    setInput('');
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden bg-slate-50">
      {/* Chat Header */}
      <div className="bg-white border-b border-slate-100 px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 shrink-0 shadow-xs">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="relative">
            <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center shadow-sm">
              <ShieldPlus size={18} className="text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">Health Shield AI</p>
            <p className="text-xs font-medium">
              {isAIConnected ? (
                <span className="text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t.onlineStatus}
                </span>
              ) : (
                <span className="text-slate-500">{t.offlineMode}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Nearby Hospitals Quick Button */}
          <button
            onClick={onOpenHospitals}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors border border-rose-100 shadow-2xs"
            title={t.nearbyHospitals}
          >
            <MapPin size={13} className="text-rose-600" />
            <span className="hidden sm:inline">{t.nearbyHospitals}</span>
          </button>

          {/* Symptom Checker Toggle */}
          <button
            onClick={() => setShowSymptomChecker(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors border border-teal-100"
          >
            <Stethoscope size={13} />
            <span className="hidden sm:inline">{t.symptomChecker}</span>
          </button>

          {/* New Chat Button */}
          <button
            onClick={handleReset}
            title={t.newChat}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-2">
        {messages.map(message => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isTyping && <TypingIndicator />}

        {showSymptomChecker && !isTyping && messages.length <= 1 && (
          <SymptomCheckerGuide
            language={language}
            onSelect={sendMessage}
            onDismiss={() => setShowSymptomChecker(false)}
          />
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-100 px-3 sm:px-4 pt-2.5 sm:pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 shadow-lg">
        <div className="flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-100 transition-all">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t.chatPlaceholder}
            rows={1}
            disabled={isTyping}
            className="flex-1 bg-transparent resize-none outline-none text-base sm:text-sm text-slate-800 placeholder:text-slate-400 max-h-28 leading-relaxed disabled:opacity-50"
            style={{ minHeight: '24px' }}
            onInput={e => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${Math.min(target.scrollHeight, 112)}px`;
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            aria-label="Send message"
            className="w-9 h-9 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all shadow-sm active:scale-95 shrink-0 mb-0.5"
          >
            <Send
              size={15}
              className={input.trim() && !isTyping ? 'text-white' : 'text-slate-400'}
            />
          </button>
        </div>
        <p className="hidden sm:block text-center text-[11px] text-slate-400 mt-2">
          {t.inputHelpText}
        </p>
      </div>
    </div>
  );
}
