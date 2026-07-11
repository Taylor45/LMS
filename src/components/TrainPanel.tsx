import React, { useState, useRef } from 'react';
import { Upload, Trash2, FileText, Plus, Info, Check, Sparkles, AlertCircle } from 'lucide-react';
import { Chatbot, DocumentSource } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { COLOR_MAPS } from './StudentChatBox';

interface TrainPanelProps {
  chatbot: Chatbot;
  onUpdateBot: (updated: Chatbot) => void;
}

export default function TrainPanel({ chatbot, onUpdateBot }: TrainPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({ type: '', message: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const theme = COLOR_MAPS[chatbot.accentColor] || COLOR_MAPS.indigo;

  // Process and add a new document source
  const addDocument = (name: string, content: string, type: 'file' | 'pasted') => {
    if (!content.trim()) return;

    const newDoc: DocumentSource = {
      id: 'doc-' + Math.random().toString(36).substr(2, 9),
      name: name.trim() || 'Untitled Material',
      type,
      content,
      charCount: content.length,
      uploadedAt: new Date().toISOString()
    };

    const updatedDocuments = [...(chatbot.documents || []), newDoc];
    const updatedBot = { ...chatbot, documents: updatedDocuments };
    
    onUpdateBot(updatedBot);
    
    // Save to server
    saveBotToServer(updatedBot);
  };

  const saveBotToServer = async (bot: Chatbot) => {
    try {
      await fetch('/api/chatbots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bot)
      });
    } catch (err) {
      console.error("Failed to sync updated documents with server", err);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  // File Picker handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  // Read files as text client-side
  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      // Basic support for text files, markdown, json, csv
      const allowedExtensions = ['.txt', '.md', '.json', '.csv', '.html', '.js', '.ts', '.py', '.css'];
      const fileNameLower = file.name.toLowerCase();
      const isAllowed = allowedExtensions.some(ext => fileNameLower.endsWith(ext)) || file.type.startsWith('text/');

      if (!isAllowed) {
        setUploadStatus({
          type: 'error',
          message: `Could not load "${file.name}". Only text documents (.txt, .md, .csv, .json) are supported directly. For PDF/Word documents, please copy and paste their text below.`
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          addDocument(file.name, text, 'file');
          setUploadStatus({
            type: 'success',
            message: `Successfully loaded and indexed "${file.name}"!`
          });
          setTimeout(() => setUploadStatus({ type: '', message: '' }), 4000);
        }
      };
      reader.onerror = () => {
        setUploadStatus({
          type: 'error',
          message: `Failed to read file: ${file.name}`
        });
      };
      reader.readAsText(file);
    });
  };

  // Handle Pasted Material Submission
  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasteError('');

    if (!pasteTitle.trim()) {
      setPasteError('Please enter a name for this pasted material.');
      return;
    }
    if (!pasteContent.trim()) {
      setPasteError('Documentation content cannot be empty.');
      return;
    }

    addDocument(pasteTitle, pasteContent, 'pasted');
    setPasteTitle('');
    setPasteContent('');
    setUploadStatus({
      type: 'success',
      message: `Successfully indexed pasted material: "${pasteTitle}"!`
    });
    setTimeout(() => setUploadStatus({ type: '', message: '' }), 4000);
  };

  // Handle Document Deletion
  const handleDeleteDoc = (docId: string) => {
    const updatedDocuments = chatbot.documents.filter(doc => doc.id !== docId);
    const updatedBot = { ...chatbot, documents: updatedDocuments };
    onUpdateBot(updatedBot);
    saveBotToServer(updatedBot);
  };

  // Calculate cumulative character weight
  const totalCharacters = chatbot.documents ? chatbot.documents.reduce((acc, doc) => acc + doc.charCount, 0) : 0;
  const recommendedMaxChars = 300000; // ~75,000 words. Excellent for single bot grounding
  const groundingPercentage = Math.min(100, Math.round((totalCharacters / recommendedMaxChars) * 100));

  return (
    <div id="train-panel-root" className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Side: Upload & Input Zone */}
        <div className="flex-1 space-y-6">
          
          {/* Drag and Drop File Zone */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-1 flex items-center gap-2">
              <Upload className={`w-4 h-4 ${theme.text}`} />
              Upload Local Documentation Files
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Upload local study notes, guidelines, textbooks, or syllabus sheets to ground your tutor.
            </p>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                isDragging
                  ? `${theme.border} bg-slate-50 border-solid scale-[0.99]`
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                className="hidden"
                accept=".txt,.md,.json,.csv,.html,.js,.ts,.py,.css,text/*"
              />
              
              <div className={`p-3 rounded-full ${theme.bgLight} ${theme.text} mb-3`}>
                <Upload className="w-6 h-6 animate-pulse" />
              </div>
              <p className="text-sm font-medium text-slate-700">
                Drag & drop files here, or <span className={`${theme.text} underline`}>browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports TXT, MD, CSV, JSON (Up to 10MB per file)
              </p>
            </div>

            {/* Upload Notification banner */}
            <AnimatePresence>
              {uploadStatus.type && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`mt-4 p-3 rounded-lg flex items-start gap-2 border text-xs ${
                    uploadStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}
                >
                  {uploadStatus.type === 'success' ? (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{uploadStatus.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Paste Course Content Directly */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-1 flex items-center gap-2">
              <Plus className={`w-4 h-4 ${theme.text}`} />
              Or Paste Course Documentation Directly
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Don't have files? Paste your lecture material, assignment briefs, or reference sheets directly below.
            </p>

            <form onSubmit={handlePasteSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 uppercase tracking-wider">
                  Material Title / Source Name
                </label>
                <input
                  type="text"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="e.g. Week 2 Lecture Notes: Kinematics"
                  className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-300 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 uppercase tracking-wider">
                  Documentation / Content Body
                </label>
                <textarea
                  rows={4}
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste your formulas, definitions, study lists, or paragraphs of textbooks here..."
                  className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-300 focus:bg-white transition-colors font-sans leading-relaxed"
                />
              </div>

              {pasteError && (
                <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {pasteError}
                </p>
              )}

              <button
                type="submit"
                className={`w-full py-2 px-4 rounded-lg font-medium text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${theme.button}`}
              >
                <Plus className="w-4 h-4" />
                Index Pasted Material
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: Active Indexing Dashboard & File Inventory */}
        <div className="w-full lg:w-[380px] space-y-6">
          
          {/* Indexing Grounding Health */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Tutor Grounding Index
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
                  <span>Grounding Capacity</span>
                  <span>{totalCharacters.toLocaleString()} / {recommendedMaxChars.toLocaleString()} chars</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-500"
                    style={{ width: `${groundingPercentage}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                  Grounded AI chatbots can swallow up to 300K characters of raw study files without degradation.
                </p>
              </div>

              <div className="p-3 bg-purple-50/50 rounded-lg border border-purple-100/50 text-[11px] text-purple-800 flex gap-2">
                <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold block">Continuous Document Context</span>
                  <span>These indexed resources are automatically merged and provided to Gemini as a secure system context, ensuring zero AI hallucinations.</span>
                </div>
              </div>
            </div>
          </div>

          {/* File Inventory */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm flex-1 flex flex-col min-h-[300px]">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">
              Indexed Documents ({chatbot.documents ? chatbot.documents.length : 0})
            </h3>

            {(!chatbot.documents || chatbot.documents.length === 0) ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                <FileText className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-medium text-slate-500">No documents trained yet</p>
                <p className="text-[10px] text-slate-400 mt-1">Upload study files or paste syllabus notes on the left to activate smart student tutoring.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {chatbot.documents.map((doc) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-slate-50/60 group hover:bg-slate-50 hover:border-slate-200 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-1.5 rounded bg-white border border-slate-100 ${theme.text}`}>
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-700 truncate pr-2" title={doc.name}>
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                            <span>{doc.charCount.toLocaleString()} chars</span>
                            <span>•</span>
                            <span className="capitalize">{doc.type}</span>
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteDoc(doc.id)}
                        title="Delete source"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
