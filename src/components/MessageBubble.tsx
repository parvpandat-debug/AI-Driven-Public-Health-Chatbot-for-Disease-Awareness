import { ShieldPlus, User } from 'lucide-react';
import { Message } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface Props {
  message: Message;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex items-start gap-2 sm:gap-3 px-3 sm:px-4 py-2 justify-end">
        <div className="max-w-[85%] sm:max-w-[78%] flex flex-col items-end gap-1 min-w-0">
          <div className="bg-teal-600 text-white px-3.5 sm:px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-sm max-w-full">
            <p className="text-sm leading-relaxed break-words">{message.content}</p>
          </div>
          <span className="text-xs text-slate-400">{formatTime(message.timestamp)}</span>
        </div>
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0 shadow-sm">
          <User size={14} className="text-slate-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 sm:gap-3 px-3 sm:px-4 py-2">
      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-teal-600 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
        <ShieldPlus size={15} className="text-white" />
      </div>
      <div className="max-w-[88%] sm:max-w-[82%] flex flex-col gap-1 min-w-0">
        <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-sm overflow-x-auto break-words">
          <MarkdownRenderer content={message.content} />
        </div>
        <span className="text-xs text-slate-400 ml-1">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  );
}
