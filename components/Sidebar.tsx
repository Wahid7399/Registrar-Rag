
import React from 'react';
import { Document } from '../types';

interface SidebarProps {
  documents: Document[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  isProcessing: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ documents, onUpload, onRemove, onSelect, isProcessing }) => {
  return (
    <div className="w-80 flex flex-col border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl h-full">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <i className="fas fa-brain text-xl"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Registrar RAG Studio</h1>
            <p className="text-xs text-slate-400">Knowledge Assistant</p>
          </div>
        </div>

        <label className={`
          flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed 
          cursor-pointer transition-all duration-200
          ${isProcessing ? 'border-indigo-500/50 bg-indigo-500/5 text-indigo-400' : 'border-slate-700 hover:border-indigo-500 hover:bg-slate-800/50 text-slate-400 hover:text-indigo-400'}
        `}>
          <input 
            type="file" 
            className="hidden" 
            accept=".txt,.md,.json,.csv,.pdf" 
            onChange={onUpload} 
            disabled={isProcessing}
            multiple
          />
          <i className={`fas ${isProcessing ? 'fa-spinner fa-spin' : 'fa-plus'} text-sm`}></i>
          <span className="text-sm font-medium">{isProcessing ? 'Processing...' : 'Add Document'}</span>
        </label>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
          Your Library ({documents.length})
        </h2>
        
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center px-4">
            <i className="fas fa-file-invoice text-slate-700 text-3xl mb-3"></i>
            <p className="text-sm text-slate-500">No documents yet. Upload PDF, text, MD, or JSON files to begin.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => {
              const isPdf = doc.name.toLowerCase().endsWith('.pdf');
              return (
                <div 
                  key={doc.id}
                  onClick={() => onSelect(doc.id)}
                  className="group p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all duration-200 relative overflow-hidden cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {isPdf ? (
                        <i className="fas fa-file-pdf text-rose-400"></i>
                      ) : (
                        <i className="far fa-file-alt text-indigo-400"></i>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate pr-6">{doc.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tight">
                        {(doc.size / 1024).toFixed(1)} KB • {doc.chunks.length} chunks
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(doc.id);
                    }}
                    className="absolute top-2 right-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-900/80">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs font-medium text-indigo-200">System Ready</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
