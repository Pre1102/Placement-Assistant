import React, { useState } from 'react';
import { Bot, User, AlertTriangle, Copy, Check } from 'lucide-react';
import Badge from './Badge';
import EligibilityCard from './EligibilityCard';
import SourceCard from './SourceCard';

export default function ChatMessage({ message }) {
  const isUser = message.sender === 'user';
  const [copied, setCopied] = useState(false);
  const copyAnswer = async () => {
    await navigator.clipboard?.writeText(message.text || '');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const categoryBadgeVariant = {
    "PLACEMENT_ELIGIBILITY": "emerald",
    "COMPANY_REQUIREMENTS": "purple",
    "PLACEMENT_PROCEDURE": "amber",
    "INTERNSHIP": "purple",
    "CAREER_GUIDANCE": "emerald",
    "INTERVIEW_PREPARATION": "amber",
    "RESUME_GUIDANCE": "emerald",
    "GENERAL": "slate"
  };

  return (
    <div className={`flex items-start space-x-3 my-4 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      
      {/* Avatar Icon */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-xs ${
        isUser ? 'bg-slate-800' : 'bg-emerald-600'
      }`}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble Container */}
      <div className={`max-w-[88%] sm:max-w-[78%] rounded-2xl p-4 shadow-sm ${
        isUser 
          ? 'bg-slate-900 text-white rounded-tr-xs' 
          : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
      }`}>
        
        {/* Category Badge & Timestamp for Assistant */}
        {!isUser && (
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
            {message.category && (
              <Badge variant={categoryBadgeVariant[message.category] || "slate"}>
                {message.category.replace("_", " ")}
              </Badge>
            )}
            <span className="text-[10px] text-slate-400 font-medium">
              {message.unknown_query ? 'No document source' : 'AI · sources when available'}
            </span>
          </div>
        )}

        {/* Query or Answer Text */}
        <div className="text-[13px] leading-6 whitespace-pre-line">
          {message.text}
        </div>
        {!isUser && (
          <button type="button" onClick={copyAnswer} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-slate-700">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy answer'}
          </button>
        )}

        {/* Unknown Query Warning Alert */}
        {message.unknown_query && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Information Not Found in Knowledge Base</p>
              <p className="text-[11px] text-amber-800 mt-0.5">This answer has no supporting placement document and may not reflect official policy. Check with the placement cell for verified requirements.</p>
            </div>
          </div>
        )}

        {/* Structured Eligibility Card if applicable */}
        {message.eligibility_result && (
          <EligibilityCard eligibility={message.eligibility_result} />
        )}

        {/* Grounded Source Citations */}
        {message.sources && message.sources.length > 0 && (
          <SourceCard sources={message.sources} />
        )}

      </div>

    </div>
  );
}
