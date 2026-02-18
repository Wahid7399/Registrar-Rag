
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Document } from '../types';

interface DocumentModalProps {
  document: Document | null;
  onClose: () => void;
  highlightText?: string;
}

const DocumentModal: React.FC<DocumentModalProps> = ({ document, onClose, highlightText }) => {
  const [currentOccurrence, setCurrentOccurrence] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Split logic memoized: Move hooks to top level, before any early returns
  const contentParts = useMemo(() => {
    if (!document || !highlightText || highlightText.trim() === '') {
      return document ? [document.content] : [];
    }
    
    try {
      return document.content.split(highlightText);
    } catch (err) {
      console.error("Error splitting content for highlight:", err);
      return document ? [document.content] : [];
    }
  }, [document, highlightText]);

  const occurrenceCount = useMemo(() => Math.max(0, contentParts.length - 1), [contentParts]);

  // Effect to handle scrolling when the index changes
  useEffect(() => {
    if (document && occurrenceCount > 0 && highlightText) {
      const timer = setTimeout(() => {
        const el = window.document.getElementById(`highlight-${currentOccurrence}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentOccurrence, occurrenceCount, highlightText, document]);

  // Reset index when doc or query changes
  useEffect(() => {
    setCurrentOccurrence(0);
  }, [document?.id, highlightText]);

  const handleNext = () => {
    if (occurrenceCount <= 0) return;
    setCurrentOccurrence(prev => (prev + 1) % occurrenceCount);
  };

  const handlePrev = () => {
    if (occurrenceCount <= 0) return;
    setCurrentOccurrence(prev => (prev - 1 + occurrenceCount) % occurrenceCount);
  };

  // Rule of hooks: All hooks must be called. Now we can early return if no document.
  if (!document) return null;

  const renderedContent = (
    <>
      {contentParts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < occurrenceCount && (
            <mark 
              id={`highlight-${i}`}
              className={`transition-all duration-300 rounded px-1 ${
                i === currentOccurrence 
                  ? 'bg-amber-400 text-black font-bold ring-4 ring-amber-400/30' 
                  : 'bg-indigo-500/30 text-indigo-100'
              }`}
            >
              {highlightText}
            </mark>
          )}
        </React.Fragment>
      ))}
    </>
  );

  const isPdf = document.name.toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
        onClick={onClose}
      ></div>
      
      <div className="relative w-full max-w-5xl h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isPdf ? 'bg-rose-500/10 text-rose-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
              <i className={`fas ${isPdf ? 'fa-file-pdf' : 'fa-file-alt'} text-2xl`}></i>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white leading-tight truncate max-w-md">{document.name}</h3>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                {highlightText && occurrenceCount > 0 ? (
                  <span className="flex items-center gap-1.5 text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full font-semibold border border-amber-400/20">
                    <i className="fas fa-highlighter text-[10px]"></i>
                    Match {currentOccurrence + 1} of {occurrenceCount}
                  </span>
                ) : (
                  <span>Knowledge Source Reader • {(document.size / 1024).toFixed(1)} KB</span>
                )}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-slate-950/40"
        >
          <div className="max-w-4xl mx-auto">
            <pre className="text-sm text-slate-300 whitespace-pre-wrap font-sans leading-relaxed tracking-wide selection:bg-indigo-500/40">
              {renderedContent}
            </pre>
          </div>
        </div>

        <div className="p-5 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="flex gap-2">
            {highlightText && occurrenceCount > 0 && (
              <>
                <button 
                  onClick={handlePrev}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                  title="Previous occurrence"
                >
                  <i className="fas fa-chevron-up"></i>
                </button>
                <button 
                  onClick={handleNext}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all font-medium"
                  title="Next occurrence"
                >
                  <i className="fas fa-chevron-down text-xs"></i>
                  <span>Next Match</span>
                </button>
              </>
            )}
          </div>
          
          <button 
            onClick={onClose}
            className="px-8 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/20"
          >
            Done Reading
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentModal;
