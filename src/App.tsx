import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Code, 
  Eye, 
  Sparkles, 
  Brain, 
  GraduationCap, 
  Compass, 
  Atom, 
  BookOpen, 
  ChevronRight, 
  AlertCircle,
  FileText,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Chatbot } from './types';
import StudentChatBox, { renderAvatarIcon } from './components/StudentChatBox';
import TrainPanel from './components/TrainPanel';
import EmbedPanel from './components/EmbedPanel';
import LmsSimulator from './components/LmsSimulator';

// Avatars available for chatbots
const AVATAR_OPTIONS = [
  { value: 'GraduationCap', label: 'Graduation Cap' },
  { value: 'BookOpen', label: 'Study Book' },
  { value: 'Brain', label: 'Neural Brain' },
  { value: 'Compass', label: 'Learning Compass' },
  { value: 'Atom', label: 'Physics Atom' }
];

// Color accent options for custom theme styles
const COLOR_OPTIONS = [
  { value: 'indigo', label: 'Indigo Purple' },
  { value: 'emerald', label: 'Emerald Green' },
  { value: 'amber', label: 'Amber Yellow' },
  { value: 'rose', label: 'Rose Red' },
  { value: 'violet', label: 'Violet Indigo' },
  { value: 'sky', label: 'Sky Blue' },
  { value: 'slate', label: 'Slate Gray' }
];

export default function App() {
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'config' | 'train' | 'preview' | 'embed' | 'classroom'>('config');
  const [isEmbeddedRoute, setIsEmbeddedRoute] = useState(false);
  const [embeddedBotId, setEmbeddedBotId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  // Initialize and load chatbots from the Express backend API
  useEffect(() => {
    // 1. Detect if this is an embedded standalone route (iframe view)
    const path = window.location.pathname;
    const searchParams = new URLSearchParams(window.location.search);
    const isEmbedParam = searchParams.get('embed') === 'true';

    if (path.startsWith('/embed/') || isEmbedParam) {
      setIsEmbeddedRoute(true);
      // Try to extract bot ID: either /embed/physics-101 or ?botId=XYZ
      let botId = '';
      if (path.startsWith('/embed/')) {
        botId = path.split('/embed/')[1];
      } else {
        botId = searchParams.get('botId') || '';
      }
      setEmbeddedBotId(botId);
    }

    // 2. Fetch the chatbots list
    fetchChatbots();
  }, []);

  const fetchChatbots = async () => {
    try {
      const res = await fetch('/api/chatbots');
      if (res.ok) {
        const data = await res.json();
        setChatbots(data);
        setApiOnline(true);
        
        // Auto-select the first bot if not set
        if (data.length > 0 && !selectedBotId) {
          setSelectedBotId(data[0].id);
        }
      } else {
        setApiOnline(false);
      }
    } catch (err) {
      console.warn("Failed to reach full-stack API, using client fallback", err);
      setApiOnline(false);
    }
  };

  // Handle bot selection
  const selectedBot = chatbots.find(b => b.id === selectedBotId) || chatbots[0] || null;

  // Render ONLY the student chat interface if loaded inside an LMS Iframe
  if (isEmbeddedRoute) {
    const targetId = embeddedBotId || (chatbots[0]?.id);
    const botToEmbed = chatbots.find(b => b.id === targetId) || chatbots[0];

    if (!botToEmbed) {
      return (
        <div className="h-screen w-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
          <div className="p-3 bg-rose-100 text-rose-700 rounded-full mb-3">
            <AlertCircle className="w-6 h-6 animate-bounce" />
          </div>
          <h3 className="font-semibold text-slate-800 text-sm">LMS Chatbot Not Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">This chatbot might have been removed or configured incorrectly by the educator.</p>
        </div>
      );
    }

    return (
      <div className="h-screen w-screen bg-white">
        <StudentChatBox chatbot={botToEmbed} isEmbedded={true} />
      </div>
    );
  }

  // Create a new customized chatbot
  const handleCreateBot = async () => {
    const newBot: Chatbot = {
      id: '', // Server will populate unique ID
      name: 'Custom Study Guide Assistant',
      description: 'A study helper trained on custom resources.',
      welcomeMessage: 'Hello student! Ready to learn? Ask me any questions based on our course documents!',
      systemInstruction: 'You are a patient and knowledgeable tutor. Answer questions step-by-step.',
      accentColor: 'indigo',
      enableThinking: false,
      avatar: 'GraduationCap',
      documents: [],
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/chatbots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBot)
      });

      if (res.ok) {
        const savedBot = await res.json();
        setChatbots(prev => [...prev, savedBot]);
        setSelectedBotId(savedBot.id);
        setActiveTab('config');
      }
    } catch (err) {
      console.error(err);
      // Client-side fallback if server fails
      const fallbackBot = { ...newBot, id: 'bot-' + Date.now() };
      setChatbots(prev => [...prev, fallbackBot]);
      setSelectedBotId(fallbackBot.id);
    }
  };

  // Update chatbot details
  const handleUpdateBot = (updatedBot: Chatbot) => {
    setChatbots(prev => prev.map(b => b.id === updatedBot.id ? updatedBot : b));
  };

  // Save current bot updates to server
  const handleSaveBot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBot) return;

    setIsSaving(true);
    try {
      const res = await fetch('/api/chatbots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedBot)
      });
      if (res.ok) {
        const savedBot = await res.json();
        handleUpdateBot(savedBot);
        // Simple success banner pause
        await new Promise(resolve => setTimeout(resolve, 400));
      }
    } catch (err) {
      console.error("Failed to persist bot details", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Delete a chatbot
  const handleDeleteBot = async (id: string) => {
    if (chatbots.length <= 1) {
      alert("You must keep at least one active chatbot configuration.");
      return;
    }

    if (!confirm("Are you sure you want to delete this chatbot and all its trained resources? This cannot be undone.")) {
      return;
    }

    try {
      const res = await fetch(`/api/chatbots/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        const remaining = chatbots.filter(b => b.id !== id);
        setChatbots(remaining);
        setSelectedBotId(remaining[0].id);
      }
    } catch (err) {
      console.error(err);
      const remaining = chatbots.filter(b => b.id !== id);
      setChatbots(remaining);
      setSelectedBotId(remaining[0].id);
    }
  };

  return (
    <div id="builder-dashboard-root" className="min-h-screen bg-[#fafbfc] flex flex-col font-sans">
      
      {/* Top Professional Header */}
      <header className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shadow-sm shadow-slate-100/50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-100">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 tracking-tight leading-none">LMS Document Chatbot Builder</h1>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase tracking-wider">Educator Command Suite</p>
          </div>
        </div>

        {/* Server Status Indicator */}
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            apiOnline 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
              : apiOnline === false 
                ? 'bg-amber-50 border-amber-100 text-amber-700'
                : 'bg-slate-50 border-slate-100 text-slate-400'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${apiOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400 animate-pulse'}`} />
            <span>{apiOnline ? 'Grounded Engine Connected' : 'Local Demo Mode'}</span>
          </div>
        </div>
      </header>

      {/* Main Core Layout: Sidebar + Workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        
        {/* Left Side: Chatbot Inventory & Actions */}
        <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-100 bg-white flex flex-col shrink-0">
          
          <div className="p-4 border-b border-slate-100/80">
            <button
              onClick={handleCreateBot}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Build New Chatbot
            </button>
          </div>

          {/* List of active bots */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Active Tutoring Bots</p>
            {chatbots.map((bot) => {
              const isSelected = bot.id === selectedBotId;
              return (
                <button
                  key={bot.id}
                  onClick={() => setSelectedBotId(bot.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-50 border border-slate-100 text-slate-900 shadow-sm'
                      : 'border border-transparent text-slate-600 hover:bg-slate-50/50 hover:text-slate-800'
                  }`}
                >
                  <div className={`p-2 rounded-lg text-white shadow-sm shrink-0 ${
                    isSelected 
                      ? `bg-${bot.accentColor}-600` 
                      : 'bg-slate-400'
                  }`}>
                    {renderAvatarIcon(bot.avatar, 'w-4 h-4')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs truncate leading-tight">{bot.name}</h4>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{bot.description}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[9px] bg-slate-100 text-slate-600 px-1 py-0.5 rounded">
                        {bot.documents ? bot.documents.length : 0} resources
                      </span>
                      {bot.enableThinking && (
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 text-[9px] font-medium bg-purple-50 text-purple-700 rounded border border-purple-100/50">
                          <Brain className="w-2 h-2" />
                          Thinking
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-[10px] text-slate-400 leading-relaxed">
            <span className="font-medium block text-slate-500 mb-0.5">Integration Guidelines</span>
            <span>Grounding documents are ingested and cached dynamically to power student support channels.</span>
          </div>
        </aside>

        {/* Right Side: Tabbed Builder Workspace */}
        <main className="flex-1 overflow-y-auto bg-[#fafbfc] flex flex-col">
          {selectedBot ? (
            <div className="p-6 max-w-6xl w-full mx-auto space-y-6 flex-1 flex flex-col min-h-0">
              
              {/* Workspace Header Info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/60">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                    <span>Selected Bot Workspace</span>
                    <ChevronRight className="w-3 h-3" />
                    <span className="font-semibold text-indigo-600">ID: {selectedBot.id}</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 mt-1 flex items-center gap-2">
                    {selectedBot.name}
                  </h2>
                </div>

                <button
                  onClick={() => handleDeleteBot(selectedBot.id)}
                  className="py-1.5 px-3 rounded-lg border border-rose-100 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer ml-auto sm:ml-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Companion
                </button>
              </div>

              {/* Workspace Menu Tabs */}
              <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pr-2 shrink-0">
                <button
                  onClick={() => setActiveTab('config')}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'config'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  1. Configure Companion
                </button>

                <button
                  onClick={() => setActiveTab('train')}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'train'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  2. Train with Documentation ({selectedBot.documents ? selectedBot.documents.length : 0})
                </button>

                <button
                  onClick={() => setActiveTab('preview')}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'preview'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  3. Test Playground
                </button>

                <button
                  onClick={() => setActiveTab('embed')}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'embed'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  4. LMS Embed Setup
                </button>

                <button
                  onClick={() => setActiveTab('classroom')}
                  className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === 'classroom'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  5. Student Classroom Preview
                </button>
              </div>

              {/* Tab Contents */}
              <div className="flex-1">
                <AnimatePresence mode="wait">
                  {activeTab === 'config' && (
                    <motion.div
                      key="config"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                      className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm space-y-6"
                    >
                      <form onSubmit={handleSaveBot} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          
                          {/* Name & Desc */}
                          <div className="space-y-4">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Companion Name (e.g. Physics Course Tutor)
                              </label>
                              <input
                                type="text"
                                required
                                value={selectedBot.name}
                                onChange={(e) => handleUpdateBot({ ...selectedBot, name: e.target.value })}
                                placeholder="Physics 101 AI Tutor"
                                className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Short Description
                              </label>
                              <input
                                type="text"
                                value={selectedBot.description}
                                onChange={(e) => handleUpdateBot({ ...selectedBot, description: e.target.value })}
                                placeholder="Grounded kinematics study guide companion"
                                className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Welcome Message (Greets the student)
                              </label>
                              <textarea
                                rows={2}
                                value={selectedBot.welcomeMessage}
                                onChange={(e) => handleUpdateBot({ ...selectedBot, welcomeMessage: e.target.value })}
                                placeholder="Hello! I am your AI assistant trained on our kinematics guidelines. Ask me anything!"
                                className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                              />
                            </div>
                          </div>

                          {/* Avatar, Theme & High Thinking */}
                          <div className="space-y-4">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Choose Companion Avatar
                              </label>
                              <div className="grid grid-cols-5 gap-2">
                                {AVATAR_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleUpdateBot({ ...selectedBot, avatar: opt.value })}
                                    className={`p-2.5 rounded-lg border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                                      selectedBot.avatar === opt.value
                                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                        : 'border-slate-100 hover:bg-slate-50 text-slate-500'
                                    }`}
                                  >
                                    {renderAvatarIcon(opt.value, 'w-5 h-5')}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Accent Color Theme
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {COLOR_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => handleUpdateBot({ ...selectedBot, accentColor: opt.value })}
                                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                                      selectedBot.accentColor === opt.value
                                        ? 'border-slate-800 bg-slate-900 text-white'
                                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    <span className={`inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle bg-${opt.value}-600`} />
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Reasoning/Thinking Toggle */}
                            <div className="p-4 rounded-xl border border-purple-100 bg-purple-50/30 flex items-start gap-3">
                              <Brain className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold text-slate-800">Enable High Thinking Mode</span>
                                  <input
                                    type="checkbox"
                                    checked={selectedBot.enableThinking}
                                    onChange={(e) => handleUpdateBot({ ...selectedBot, enableThinking: e.target.checked })}
                                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 accent-purple-600 cursor-pointer"
                                  />
                                </div>
                                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                                  Forces the tutor to use **gemini-3.1-pro-preview** with an active reasoning trace. Ideal for complex STEM syllabus courses, mathematical proofs, and advanced coding guides.
                                </p>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* System Instructions / Ground Rules */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                              System Instruction & Pedagogical Rules
                            </label>
                            <span className="text-[10px] text-slate-400">Guides the AI's general personality and boundaries</span>
                          </div>
                          <textarea
                            rows={4}
                            required
                            value={selectedBot.systemInstruction}
                            onChange={(e) => handleUpdateBot({ ...selectedBot, systemInstruction: e.target.value })}
                            placeholder="You are an expert Physics 101 tutor. Guide students step-by-step without providing the final answer directly..."
                            className="w-full text-sm px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-sans leading-relaxed"
                          />
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-100">
                          <button
                            type="submit"
                            disabled={isSaving}
                            className="py-2 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <span>{isSaving ? 'Saving Changes...' : 'Save Configuration'}</span>
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {activeTab === 'train' && (
                    <motion.div
                      key="train"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TrainPanel chatbot={selectedBot} onUpdateBot={handleUpdateBot} />
                    </motion.div>
                  )}

                  {activeTab === 'preview' && (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                      className="max-w-md mx-auto h-[600px] flex flex-col"
                    >
                      <div className="p-3 bg-slate-100/50 rounded-t-xl border-t border-x border-slate-200 flex items-center justify-between text-[11px] text-slate-500 shrink-0 font-medium">
                        <span>Educator Testing Sandbox</span>
                        <span>Grounding: active</span>
                      </div>
                      <div className="flex-1 min-h-0 bg-white rounded-b-xl border border-slate-200 overflow-hidden shadow-sm">
                        <StudentChatBox chatbot={selectedBot} />
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'embed' && (
                    <motion.div
                      key="embed"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                    >
                      <EmbedPanel chatbot={selectedBot} />
                    </motion.div>
                  )}

                  {activeTab === 'classroom' && (
                    <motion.div
                      key="classroom"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.2 }}
                    >
                      <LmsSimulator chatbot={selectedBot} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/50">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full mb-3 shadow-md shadow-indigo-100">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No Chatbot Configured</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">Create a custom learning companion to train with study files and embed directly into students' Canvas/Moodle environments.</p>
              <button
                onClick={handleCreateBot}
                className="mt-4 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
              >
                Create First Bot
              </button>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
