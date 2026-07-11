import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Brain, RefreshCw, GraduationCap, BookOpen, Compass, Atom, Code } from 'lucide-react';
import { Chatbot, Message } from '../types';
import { motion, AnimatePresence } from 'motion/react';

// Theme configurations
export const COLOR_MAPS: Record<string, {
  primary: string;
  bgLight: string;
  border: string;
  text: string;
  badge: string;
  button: string;
  ring: string;
  gradient: string;
}> = {
  indigo: {
    primary: 'bg-indigo-600',
    bgLight: 'bg-indigo-50/40',
    border: 'border-indigo-100',
    text: 'text-indigo-600',
    badge: 'bg-indigo-100 text-indigo-800',
    button: 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500',
    ring: 'focus:ring-indigo-500',
    gradient: 'from-indigo-600 to-indigo-700'
  },
  emerald: {
    primary: 'bg-emerald-600',
    bgLight: 'bg-emerald-50/40',
    border: 'border-emerald-100',
    text: 'text-emerald-600',
    badge: 'bg-emerald-100 text-emerald-800',
    button: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500',
    ring: 'focus:ring-emerald-500',
    gradient: 'from-emerald-600 to-emerald-700'
  },
  amber: {
    primary: 'bg-amber-600',
    bgLight: 'bg-amber-50/40',
    border: 'border-amber-100',
    text: 'text-amber-600',
    badge: 'bg-amber-100 text-amber-800',
    button: 'bg-amber-600 hover:bg-amber-700 text-white focus:ring-amber-500',
    ring: 'focus:ring-amber-500',
    gradient: 'from-amber-600 to-amber-700'
  },
  rose: {
    primary: 'bg-rose-600',
    bgLight: 'bg-rose-50/40',
    border: 'border-rose-100',
    text: 'text-rose-600',
    badge: 'bg-rose-100 text-rose-800',
    button: 'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500',
    ring: 'focus:ring-rose-500',
    gradient: 'from-rose-600 to-rose-700'
  },
  violet: {
    primary: 'bg-violet-600',
    bgLight: 'bg-violet-50/40',
    border: 'border-violet-100',
    text: 'text-violet-600',
    badge: 'bg-violet-100 text-violet-800',
    button: 'bg-violet-600 hover:bg-violet-700 text-white focus:ring-violet-500',
    ring: 'focus:ring-violet-500',
    gradient: 'from-violet-600 to-violet-700'
  },
  sky: {
    primary: 'bg-sky-600',
    bgLight: 'bg-sky-50/40',
    border: 'border-sky-100',
    text: 'text-sky-600',
    badge: 'bg-sky-100 text-sky-800',
    button: 'bg-sky-600 hover:bg-sky-700 text-white focus:ring-sky-500',
    ring: 'focus:ring-sky-500',
    gradient: 'from-sky-600 to-sky-700'
  },
  slate: {
    primary: 'bg-slate-700',
    bgLight: 'bg-slate-100/50',
    border: 'border-slate-200',
    text: 'text-slate-700',
    badge: 'bg-slate-200 text-slate-800',
    button: 'bg-slate-700 hover:bg-slate-800 text-white focus:ring-slate-500',
    ring: 'focus:ring-slate-500',
    gradient: 'from-slate-700 to-slate-800'
  }
};

// Map string icon names to Lucide elements
export const renderAvatarIcon = (name: string, className: string = 'w-5 h-5') => {
  switch (name) {
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Atom':
      return <Atom className={className} />;
    default:
      return <GraduationCap className={className} />;
  }
};

// A highly polished, custom lightweight markdown and formula renderer
const formatMessageText = (text: string) => {
  if (!text) return null;

  // Split text by lines
  const lines = text.split('\n');
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];

  return lines.map((line, idx) => {
    // Check for code blocks
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const finalCode = codeBlockContent.join('\n');
        codeBlockContent = [];
        return (
          <div key={`code-${idx}`} className="my-2 font-mono text-xs bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto border border-slate-800">
            <pre>{finalCode}</pre>
          </div>
        );
      } else {
        inCodeBlock = true;
        return null;
      }
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      return null;
    }

    // Check for lists
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const content = line.trim().substring(2);
      return (
        <ul key={idx} className="list-disc pl-5 my-1 text-sm leading-relaxed">
          <li>{parseInlineFormatting(content)}</li>
        </ul>
      );
    }

    // Numbered lists
    const matchNumbered = line.trim().match(/^(\d+)\.\s(.*)/);
    if (matchNumbered) {
      const num = matchNumbered[1];
      const content = matchNumbered[2];
      return (
        <ol key={idx} className="list-decimal pl-5 my-1 text-sm leading-relaxed">
          <li value={parseInt(num)}>{parseInlineFormatting(content)}</li>
        </ol>
      );
    }

    // Headers
    if (line.trim().startsWith('### ')) {
      return <h4 key={idx} className="text-sm font-semibold mt-3 mb-1 text-slate-800">{parseInlineFormatting(line.trim().substring(4))}</h4>;
    }
    if (line.trim().startsWith('## ')) {
      return <h3 key={idx} className="text-base font-bold mt-4 mb-2 text-slate-900 border-b border-slate-100 pb-1">{parseInlineFormatting(line.trim().substring(3))}</h3>;
    }

    // Normal line
    if (line.trim() === '') {
      return <div key={idx} className="h-2" />;
    }

    return (
      <p key={idx} className="text-sm leading-relaxed my-1.5 text-slate-700">
        {parseInlineFormatting(line)}
      </p>
    );
  }).filter(el => el !== null);
};

// Parse inline bold, inline code, and simple LaTeX formulas
const parseInlineFormatting = (text: string): React.ReactNode[] => {
  let parts: React.ReactNode[] = [];
  let currentStr = '';
  let i = 0;

  while (i < text.length) {
    // Bold: **text**
    if (text.startsWith('**', i)) {
      if (currentStr) {
        parts.push(currentStr);
        currentStr = '';
      }
      const nextDouble = text.indexOf('**', i + 2);
      if (nextDouble !== -1) {
        parts.push(<strong key={`bold-${i}`} className="font-semibold text-slate-900">{text.substring(i + 2, nextDouble)}</strong>);
        i = nextDouble + 2;
      } else {
        currentStr += '**';
        i += 2;
      }
    }
    // Inline Code: `code`
    else if (text.startsWith('`', i)) {
      if (currentStr) {
        parts.push(currentStr);
        currentStr = '';
      }
      const nextBacktick = text.indexOf('`', i + 1);
      if (nextBacktick !== -1) {
        parts.push(<code key={`code-${i}`} className="px-1.5 py-0.5 font-mono text-xs bg-slate-100 text-slate-800 border border-slate-200 rounded">{text.substring(i + 1, nextBacktick)}</code>);
        i = nextBacktick + 1;
      } else {
        currentStr += '`';
        i += 1;
      }
    }
    // Math block: $formula$ or $$formula$$
    else if (text.startsWith('$', i)) {
      if (currentStr) {
        parts.push(currentStr);
        currentStr = '';
      }
      const isDouble = text.startsWith('$$', i);
      const delimiter = isDouble ? '$$' : '$';
      const offset = isDouble ? 2 : 1;
      const nextDelim = text.indexOf(delimiter, i + offset);
      if (nextDelim !== -1) {
        const mathContent = text.substring(i + offset, nextDelim);
        parts.push(
          <span key={`math-${i}`} className={`inline-block font-mono font-medium italic text-slate-900 px-1 py-0.5 rounded ${isDouble ? 'block text-center my-2 bg-slate-50 border border-slate-100' : 'bg-slate-50'}`}>
            {mathContent}
          </span>
        );
        i = nextDelim + offset;
      } else {
        currentStr += '$';
        i += offset;
      }
    }
    else {
      currentStr += text[i];
      i++;
    }
  }

  if (currentStr) {
    parts.push(currentStr);
  }

  return parts;
};

interface StudentChatBoxProps {
  chatbot: Chatbot;
  isEmbedded?: boolean;
}

export default function StudentChatBox({ chatbot, isEmbedded = false }: StudentChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: chatbot.welcomeMessage || `Hello! I'm ${chatbot.name}. Ask me any questions based on our course materials!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Choose the theme colors from our map
  const theme = COLOR_MAPS[chatbot.accentColor] || COLOR_MAPS.indigo;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessageText = input;
    setInput('');
    setIsLoading(true);

    const userMsgId = 'user-' + Date.now();
    const newUserMessage: Message = {
      id: userMsgId,
      role: 'user',
      text: userMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMessage]);

    try {
      // Pack the chat history (excluding the welcome message to be clean, or include it)
      const chatHistory = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.role,
          text: m.text
        }));

      const response = await fetch(`/api/chatbots/${chatbot.id}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessageText,
          history: chatHistory
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get response from student chatbot service');
      }

      const data = await response.json();

      setMessages(prev => [...prev, {
        id: 'bot-' + Date.now(),
        role: 'model',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isThinking: chatbot.enableThinking
      }]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: 'error-' + Date.now(),
        role: 'model',
        text: "⚠️ [Error] I couldn't reach the tutoring server. Make sure your local Express server is running and the internet connection is active.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: chatbot.welcomeMessage || `Hello! I'm ${chatbot.name}. Ask me any questions based on our course materials!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsRefreshing(false);
    }, 400);
  };

  return (
    <div id="student-chatbox-root" className={`flex flex-col h-full bg-white overflow-hidden ${isEmbedded ? 'border-0 rounded-none' : 'border border-slate-100 rounded-xl shadow-lg shadow-slate-100/50'}`}>
      {/* Top Banner / Course Title */}
      <div className={`px-4 py-3 border-b border-slate-100 flex items-center justify-between ${theme.bgLight}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg text-white ${theme.primary} shadow-md shadow-slate-100`}>
            {renderAvatarIcon(chatbot.avatar, 'w-5 h-5')}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm leading-tight flex items-center gap-1.5">
              {chatbot.name}
              {chatbot.enableThinking && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium bg-purple-50 text-purple-700 rounded-md border border-purple-100">
                  <Brain className="w-2.5 h-2.5 animate-pulse" />
                  Thinking Tutor
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {chatbot.documents && chatbot.documents.length > 0
                ? `Active Context: ${chatbot.documents.length} study resource(s)`
                : 'General Knowledge Mode'}
            </p>
          </div>
        </div>

        <button
          onClick={handleResetChat}
          title="Reset conversation"
          disabled={isRefreshing}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isBot = msg.role === 'model';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 max-w-[88%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                {isBot ? (
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${theme.primary} shadow-sm`}>
                    {renderAvatarIcon(chatbot.avatar, 'w-4 h-4')}
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-slate-300 text-slate-700 font-semibold text-xs shadow-sm">
                    S
                  </div>
                )}

                {/* Message Box */}
                <div className="space-y-1">
                  <div
                    className={`p-3.5 rounded-2xl shadow-sm border ${
                      isBot
                        ? 'bg-white text-slate-700 rounded-tl-none border-slate-100'
                        : `text-white rounded-tr-none border-transparent ${theme.primary}`
                    }`}
                  >
                    {/* Deep Thinking Badge */}
                    {isBot && msg.isThinking && msg.id !== 'welcome' && (
                      <div className="flex items-center gap-1.5 text-[10px] text-purple-600 font-medium mb-2 pb-1.5 border-b border-slate-100">
                        <Sparkles className="w-3 h-3 text-purple-500 animate-pulse" />
                        <span>Analyzed documentation via Deep Reasoning</span>
                      </div>
                    )}

                    <div className="prose prose-sm max-w-none">
                      {isBot ? formatMessageText(msg.text) : <p className="text-sm leading-relaxed">{msg.text}</p>}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <p className={`text-[10px] text-slate-400 ${!isBot ? 'text-right' : 'text-left'}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading Bubbles */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto items-start">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${theme.primary} shadow-sm`}>
              {renderAvatarIcon(chatbot.avatar, 'w-4 h-4')}
            </div>
            <div className="bg-white border border-slate-100 shadow-sm p-4 rounded-2xl rounded-tl-none space-y-2 w-48">
              {chatbot.enableThinking ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-purple-600 font-semibold animate-pulse">
                    <Brain className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
                    <span>Tutor is thinking...</span>
                  </div>
                  <div className="text-[10px] text-slate-400 italic">Synthesizing study guides</div>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${chatbot.name}...`}
          disabled={isLoading}
          className="flex-1 bg-slate-50 text-slate-800 text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-300 focus:bg-white transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className={`p-2.5 rounded-xl transition-all shadow-sm ${
            input.trim() && !isLoading
              ? `${theme.primary} text-white cursor-pointer hover:scale-105 active:scale-95`
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
