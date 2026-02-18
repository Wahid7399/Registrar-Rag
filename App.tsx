
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import DocumentModal from './components/DocumentModal';
import { Document, ChatMessage, AppState, CitedChunk } from './types';
import { chunkText, retrieveContext } from './utils/ragEngine';
import { GeminiRAGService } from './services/geminiService';
import { extractTextFromPDF } from './utils/pdfParser';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [geminiService, setGeminiService] = useState<GeminiRAGService | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [highlightText, setHighlightText] = useState<string | undefined>();

  useEffect(() => {
    // Initialize service
    setGeminiService(new GeminiRAGService());
  }, []);

  const selectedDocument = useMemo(() => 
    documents.find(d => d.id === selectedDocId) || null
  , [documents, selectedDocId]);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setAppState(AppState.PROCESSING);
    
    const newDocs: Document[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        let text = '';
        const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
        
        if (isPdf) {
          text = await extractTextFromPDF(file);
        } else {
          text = await file.text();
        }

        if (!text.trim()) {
          console.warn(`File ${file.name} appears to be empty or unreadable.`);
          continue;
        }

        const chunks = chunkText(text);
        
        newDocs.push({
          id: crypto.randomUUID(),
          name: file.name,
          content: text,
          type: file.type,
          size: file.size,
          uploadedAt: new Date(),
          chunks: chunks
        });
      } catch (err) {
        console.error(`Failed to process ${file.name}`, err);
      }
    }

    setDocuments(prev => [...prev, ...newDocs]);
    setAppState(AppState.IDLE);
    
    // Clear input
    e.target.value = '';
  }, []);

  const handleRemoveDoc = useCallback((id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
    if (selectedDocId === id) setSelectedDocId(null);
  }, [selectedDocId]);

  const handleViewDocById = useCallback((id: string) => {
    setSelectedDocId(id);
    setHighlightText(undefined);
  }, []);

  const handleViewChunk = useCallback((chunk: CitedChunk) => {
    const doc = documents.find(d => d.name === chunk.source);
    if (doc) {
      setSelectedDocId(doc.id);
      setHighlightText(chunk.content);
    }
  }, [documents]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!geminiService || documents.length === 0) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setAppState(AppState.QUERYING);

    try {
      // 1. Retrieval Step: Find relevant chunks across all documents
      const relevantContext = retrieveContext(text, documents);
      
      // 2. Generation Step: Send context + query to Gemini
      const result = await geminiService.generateAnswer(text, relevantContext);

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.answer,
        timestamp: new Date(),
        sources: result.sources,
        citedChunks: result.citedChunks
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error while processing your request. Please check your network connection and try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setAppState(AppState.IDLE);
    }
  }, [geminiService, documents]);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar 
        documents={documents} 
        onUpload={handleFileUpload} 
        onRemove={handleRemoveDoc}
        onSelect={handleViewDocById}
        isProcessing={appState === AppState.PROCESSING}
      />
      <main className="flex-1 overflow-hidden relative">
        <ChatArea 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          onViewChunk={handleViewChunk}
          isLoading={appState === AppState.QUERYING}
          hasDocs={documents.length > 0}
        />
      </main>

      <DocumentModal 
        document={selectedDocument}
        onClose={() => {
          setSelectedDocId(null);
          setHighlightText(undefined);
        }}
        highlightText={highlightText}
      />
    </div>
  );
};

export default App;
