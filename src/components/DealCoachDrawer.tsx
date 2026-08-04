import React, { useState, useEffect, useRef } from 'react';
import { Deal, Role, CoachAuditItem, EscalatedQuestion } from '../types';
import { 
  Sparkles, 
  Send, 
  X, 
  ShieldCheck, 
  AlertTriangle, 
  Bot, 
  User, 
  HelpCircle, 
  Clock, 
  FileText, 
  ExternalLink, 
  Globe, 
  CheckCircle2, 
  MessageSquare,
  Lock
} from 'lucide-react';
import { Badge, IconButton, useOverlay } from './ui/primitives';

interface DealCoachDrawerProps {
  deal: Deal;
  userRole: Role;
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  activeTab: string;
  onEscalateQuestion: (question: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  citations?: string[];
  refused?: boolean;
  groundedAsOf?: string;
  timestamp: string;
}

interface DealCoachDrawerProps {
  deal: Deal;
  userRole: Role;
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  activeTab: string;
  onEscalateQuestion: (question: string) => void;
  userEmail?: string;
}

export const DealCoachDrawer: React.FC<DealCoachDrawerProps> = ({
  deal,
  userRole,
  isOpen,
  onClose,
  initialPrompt,
  activeTab,
  onEscalateQuestion,
  userEmail
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'en' | 'de' | 'fr'>('en');
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [escalatedSent, setEscalatedSent] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Escape-to-close, focus trap and focus restore. Only armed while open.
  const panelRef = useOverlay(onClose, isOpen);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle initial prompt
  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  // Contextual suggested prompts based on active tab
  const getSuggestedPrompts = () => {
    switch (activeTab) {
      case 'workstreams':
        return [
          'Why did Legal & SPA turn amber?',
          'Which workstreams are worsening?',
          'What is the current status of Tax VDD?'
        ];
      case 'risks':
        return [
          'What are our top 3 active deal risks?',
          'What do you need from me as client management?',
          'How are we mitigating the CTO retention risk?'
        ];
      case 'timeline':
        return [
          'Are we still on track to sign in November?',
          'Which milestone dates shifted recently and why?',
          'What is the next key milestone?'
        ];
      default:
        return [
          'Give me a 30-second summary for tomorrow’s board call',
          'Why is overall deal status amber?',
          'What is a locked box mechanism in M&A?'
        ];
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const geminiApiKey = userEmail
        ? localStorage.getItem(`gemini_api_key_${userEmail}`)
        : null;

      const response = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          dealData: deal,
          userRole,
          language,
          geminiApiKey: geminiApiKey || undefined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to communicate with Deal Coach backend.');
      }

      const coachMsg: ChatMessage = {
        id: `msg-coach-${Date.now()}`,
        sender: 'coach',
        text: data.answer,
        refused: data.refused,
        groundedAsOf: data.groundedAsOf,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, coachMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'coach',
        text: `The Deal Coach answers exclusively from data inside the cockpit. (Service note: ${err.message || 'Error reaching Deal Coach endpoint.'})`,
        refused: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      // The drawer is a dialog: it traps focus, closes on Escape and returns
      // focus to the launcher. Previously it did none of those, so keyboard
      // users could tab out of it into the page behind and get lost.
      role="dialog"
      aria-modal="true"
      aria-labelledby="deal-coach-title"
      tabIndex={-1}
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[30rem] max-w-full bg-surface border-l border-line text-ink shadow-lg flex flex-col"
    >

      {/* 1. Header with Data Boundary Guarantee Stamp */}
      <div className="p-4 bg-subtle border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-brand rounded-lg text-on-brand shrink-0" aria-hidden="true">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 id="deal-coach-title" className="font-semibold text-sm text-ink">
                AI IB
              </h2>
              <Badge tone="pos">100% grounded</Badge>
            </div>
            <p className="text-xs text-ink-muted truncate">
              Grounded exclusively inside {deal.codeName} cockpit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language Selector (AC-9) */}
          <label htmlFor="coach-language" className="sr-only">
            Response language
          </label>
          <select
            id="coach-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'de' | 'fr')}
            className="bg-surface text-ink-soft text-2xs font-semibold px-2 min-h-11 sm:min-h-8 rounded-lg border border-line-strong cursor-pointer"
          >
            <option value="en">EN</option>
            <option value="de">DE</option>
            <option value="fr">FR</option>
          </select>

          {/* Audit Log for Admin */}
          {userRole === 'firm_admin' && (
            <IconButton
              label={showAuditLog ? 'Hide Q&A audit log' : 'View Q&A audit log'}
              aria-pressed={showAuditLog}
              onClick={() => setShowAuditLog(!showAuditLog)}
            >
              <Lock className="w-4 h-4" />
            </IconButton>
          )}

          <IconButton label="Close Deal Coach" onClick={onClose}>
            <X className="w-5 h-5" />
          </IconButton>
        </div>
      </div>

      {/* Strict Data Boundary Warning Banner (6.2) */}
      <div className="bg-brand-surface border-b border-brand px-4 py-2 text-xs text-brand-ink flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-ink" />
          <span>Answers exclusively from cockpit data. Zero document/web access.</span>
        </span>
        <span className="text-2xs text-ink-muted">
          Updated: {new Date(deal.lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
        </span>
      </div>

      {/* Admin Audit Log Modal Overlay */}
      {showAuditLog ? (
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-surface">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
              Firm Admin Q&A Audit Log (CO-5)
            </h4>
            <button onClick={() => setShowAuditLog(false)} className="min-h-11 sm:min-h-0 text-xs text-brand-ink cursor-pointer">
              Back to Chat
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {deal.coachAuditLog.map((log) => (
              <div key={log.id} className="p-3 rounded-lg bg-subtle border border-line space-y-1">
                <div className="flex justify-between text-2xs text-ink-muted">
                  <span>{log.userName} ({log.userRole})</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="font-semibold text-ink">Q: "{log.question}"</div>
                <div className="text-ink-soft text-xs">A: {log.answer}</div>
                {log.citations.length > 0 && (
                  <div className="text-2xs text-brand-ink">
                    Citations: {log.citations.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Chat Conversation View */
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          
          {messages.length === 0 && (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 bg-brand-surface rounded-full flex items-center justify-center mx-auto text-brand-ink border border-brand">
                <Bot className="w-6 h-6" />
              </div>
              <p className="text-xs text-ink-soft max-w-xs mx-auto leading-relaxed font-medium">
                Welcome! Ask me anything about <strong>{deal.codeName}</strong>. I answer exclusively using data entered by your advisory deal team.
              </p>

              {/* Contextual Suggested Prompts */}
              <div className="pt-2 text-left space-y-2">
                <div className="text-2xs font-bold text-ink-muted uppercase tracking-wider">
                  Suggested Prompts ({activeTab}):
                </div>
                {getSuggestedPrompts().map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="min-h-11 sm:min-h-0 w-full text-left p-2.5 rounded-lg bg-subtle hover:bg-strong border border-line-strong text-xs text-ink-soft transition-colors cursor-pointer"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
 msg.sender === 'user' ? 'items-end' : 'items-start'
 }`}
            >
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 text-xs leading-relaxed ${
 msg.sender === 'user'
 ? 'bg-brand text-on-brand font-medium rounded-br-xs'
 : msg.refused
 ? 'bg-strong border border-caution-border text-ink rounded-bl-xs'
 : 'bg-strong border border-line text-ink rounded-bl-xs'
 }`}
              >
                {msg.sender === 'coach' && msg.refused && (
                  <div className="flex items-center gap-1.5 text-caution-ink font-bold mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Out-of-Scope / Non-Grounded Request</span>
                  </div>
                )}

                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Grounding Stamp & 1-Tap Escalation Button */}
                {msg.sender === 'coach' && (
                  <div className="mt-3 pt-2 border-t border-line text-2xs space-y-2">
                    {msg.groundedAsOf && (
                      <div className="text-ink-muted italic">
                        Based on cockpit data as of {msg.groundedAsOf}
                      </div>
                    )}

                    {/* 1-Tap Escalation to Deal Team (AC-5) */}
                    <div className="flex items-center justify-between pt-1">
                      {escalatedSent === msg.id ? (
                        <span className="text-pos-ink font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Question routed to Deal Team queue!
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            const lastUserQuery = messages.find(m => m.sender === 'user')?.text || 'Question about deal status';
                            onEscalateQuestion(lastUserQuery);
                            setEscalatedSent(msg.id);
                          }}
                          className="min-h-11 sm:min-h-0 bg-brand-surface hover:bg-brand-border border border-brand text-brand-ink px-2.5 py-1 rounded font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Ask the Deal Team</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className="text-2xs text-ink-muted mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-2 text-xs text-brand-ink p-2">
              <Bot className="w-4 h-4 animate-spin" />
              <span>Checking cockpit items...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-subtle border-t border-line flex items-center space-x-2"
      >
        <label htmlFor="coach-question" className="sr-only">
          Ask the Deal Coach a question
        </label>
        <input
          id="coach-question"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Ask Deal Coach about workstreams, risks, dates..."
          className="flex-1 min-w-0 bg-surface text-ink placeholder:text-ink-muted text-sm px-3 min-h-11 rounded-lg border border-line disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="min-h-11 sm:min-h-0 p-2.5 bg-brand hover:bg-brand-hover text-on-brand rounded-xl disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
