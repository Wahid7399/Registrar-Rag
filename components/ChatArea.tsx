
import React, { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage, CitedChunk } from '../types';

interface ChatAreaProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onViewChunk: (chunk: CitedChunk) => void;
  isLoading: boolean;
  hasDocs: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, onSendMessage, onViewChunk, isLoading, hasDocs }) => {
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading && hasDocs) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 relative">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-10"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-indigo-600/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20">
              <i className="fas fa-comments text-3xl"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Knowledge Base Chat</h2>
              <p className="text-slate-400">
                {!hasDocs 
                  ? "Start by uploading some documents in the sidebar. I'll analyze them and answer your questions with precise citations."
                  : "I've indexed your library. Ask a question and I'll retrieve relevant segments to answer you."}
              </p>
            </div>
            
            {hasDocs && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {['Summarize my documents', 'What are the key takeaways?', 'Find specific details', 'Compare information'].map(suggestion => (
                  <button 
                    key={suggestion}
                    onClick={() => onSendMessage(suggestion)}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left hover:border-indigo-500/50 transition-all text-sm text-slate-300"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <i className={`fas ${msg.role === 'user' ? 'fa-user-circle text-indigo-400' : 'fa-robot text-emerald-400'} text-xs opacity-70`}></i>
                <span className="text-[10px] uppercase tracking-widest opacity-50 font-bold">
                  {msg.role === 'user' ? 'You' : 'Gemini Studio'}
                </span>
              </div>
              
              <div className={`max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-none' : 'bg-slate-900/80 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none'} p-5 shadow-xl`}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>
                )}
              </div>

              {msg.role === 'assistant' && msg.citedChunks && msg.citedChunks.length > 0 && (
                <div className="mt-4 w-full max-w-[90%] md:max-w-[80%] space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <div className="h-[1px] flex-1 bg-slate-800"></div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest whitespace-nowrap">Source Verification</span>
                    <div className="h-[1px] flex-1 bg-slate-800"></div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {msg.citedChunks.map((chunk, i) => (
                      <button 
                        key={i} 
                        onClick={() => onViewChunk(chunk)}
                        className="text-left bg-slate-900/30 hover:bg-slate-900 border border-slate-800/40 hover:border-indigo-500/40 p-3 rounded-xl transition-all group relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/20 group-hover:bg-indigo-500/60 transition-all"></div>
                        <div className="flex items-center justify-between mb-1 pl-2">
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-tighter bg-indigo-500/5 px-1.5 py-0.5 rounded border border-indigo-500/10">
                            [{i + 1}] {chunk.source}
                          </span>
                          <span className="text-[9px] text-slate-600 group-hover:text-indigo-400 font-medium">Click to inspect</span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 italic leading-relaxed pl-2">
                          "{chunk.content.length > 180 ? chunk.content.substring(0, 180) + '...' : chunk.content}"
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/80 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none p-5 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <span className="text-xs text-slate-400 font-medium">Retrieving evidence...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-950/80 backdrop-blur-md border-t border-slate-900">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading || !hasDocs}
            placeholder={hasDocs ? "Ask about your documents..." : "Upload files in the sidebar to begin"}
            className="w-full bg-slate-900 border border-slate-800 text-white pl-6 pr-14 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading || !hasDocs}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:bg-slate-800"
          >
            <i className="fas fa-paper-plane text-xs"></i>
          </button>
        </form>
        <p className="text-center text-[9px] text-slate-700 mt-3 uppercase tracking-[0.2em] font-bold">
          Advanced Context Retrieval Engine
        </p>
      </div>
    </div>
  );
};

export default ChatArea;
