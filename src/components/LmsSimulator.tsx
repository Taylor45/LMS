import React, { useState } from 'react';
import { BookOpen, HelpCircle, Monitor, Laptop, GraduationCap, ChevronRight, Compass, Settings, AlertCircle } from 'lucide-react';
import { Chatbot } from '../types';
import StudentChatBox from './StudentChatBox';

interface LmsSimulatorProps {
  chatbot: Chatbot;
}

export default function LmsSimulator({ chatbot }: LmsSimulatorProps) {
  const [activeModule, setActiveModule] = useState<1 | 2 | 3>(1);

  return (
    <div id="lms-simulator-root" className="bg-[#f0f2f5] p-2 sm:p-4 rounded-xl border border-slate-200 shadow-inner flex flex-col min-h-[600px] overflow-hidden">
      {/* Simulator Control Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 text-slate-100 rounded-lg text-xs font-mono mb-4 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block" />
          </div>
          <span className="text-slate-400">|</span>
          <span className="flex items-center gap-1.5 text-[11px]">
            <Laptop className="w-3.5 h-3.5" />
            <strong>LMS STUDENT SIMULATION</strong> (Mocking Canvas Integration)
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-slate-400 text-[10px]">
          <span>CONTAINER RESOLUTION: FLUID</span>
        </div>
      </div>

      {/* Main Canvas LMS Body */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col lg:flex-row">
        
        {/* Mock Canvas Sidebar */}
        <div className="w-full lg:w-64 bg-[#3a3e47] text-slate-200 flex flex-col shrink-0 border-r border-slate-700">
          {/* Institution Header */}
          <div className="p-4 bg-[#2f323a] border-b border-slate-700/60 flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-rose-600 text-white font-bold flex items-center justify-center text-sm shadow-md">
              Ω
            </div>
            <div>
              <h4 className="font-semibold text-xs leading-tight text-white">Omega University</h4>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5">Canvas Course Room</p>
            </div>
          </div>

          {/* Module Outline */}
          <div className="p-3">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2 px-2">Course syllabus</p>
            
            <div className="space-y-1">
              <button
                onClick={() => setActiveModule(1)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                  activeModule === 1
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700/40 hover:text-white'
                }`}
              >
                <span className="truncate">Module 1: Principles & Formulas</span>
                <ChevronRight className="w-3 h-3 shrink-0" />
              </button>

              <button
                onClick={() => setActiveModule(2)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                  activeModule === 2
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700/40 hover:text-white'
                }`}
              >
                <span className="truncate">Module 2: Practical Lab Work</span>
                <ChevronRight className="w-3 h-3 shrink-0" />
              </button>

              <button
                onClick={() => setActiveModule(3)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                  activeModule === 3
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700/40 hover:text-white'
                }`}
              >
                <span className="truncate">Module 3: Project Sandbox</span>
                <ChevronRight className="w-3 h-3 shrink-0" />
              </button>
            </div>
          </div>

          {/* User profile bottom */}
          <div className="mt-auto p-4 bg-[#2f323a] border-t border-slate-700/60 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-slate-500 font-semibold text-xs flex items-center justify-center text-white">
              S
            </div>
            <div>
              <p className="text-xs font-medium text-white">brucemabasa4@gmail.com</p>
              <p className="text-[10px] text-slate-400 leading-none">Logged in as Student</p>
            </div>
          </div>
        </div>

        {/* Mock Lecture Material (Left main) */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] font-bold text-rose-600 tracking-wider uppercase">Active lecture reading</span>
            <h2 className="text-xl font-bold text-slate-800 mt-1 leading-tight">
              {activeModule === 1 && "Unit 1: Foundational Frameworks and Variables"}
              {activeModule === 2 && "Unit 2: Active Case Studies & Worksheets"}
              {activeModule === 3 && "Unit 3: Applied Lab Exercise Sandbox"}
            </h2>
          </div>

          {/* Module Content Body */}
          {activeModule === 1 && (
            <div className="prose prose-sm text-slate-600 leading-relaxed space-y-4 text-xs sm:text-sm">
              <p>
                Welcome to active learning! This unit explores core paradigms of our topic. Here, variables operate on continuous scales of observation and prompt specific mathematical formulas that determine real-world solutions.
              </p>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <h4 className="font-semibold text-slate-800 mb-1 text-xs sm:text-sm">🔑 Core Takeaways</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>Formulate theories based strictly on verified inputs.</li>
                  <li>Understand standard notations and follow consistent variable layouts.</li>
                  <li>Keep questions targeted to prompt granular concept maps.</li>
                </ul>
              </div>
              <p>
                Students are highly encouraged to use the **AI Course Assistant** on the right side of this screen. The assistant is fully trained directly on our custom weekly syllabus and formulas, ensuring answers match course concepts exactly.
              </p>
            </div>
          )}

          {activeModule === 2 && (
            <div className="prose prose-sm text-slate-600 leading-relaxed space-y-4 text-xs sm:text-sm">
              <p>
                In this unit, we move from passive formulas to interactive exploration. Check out the problem set parameters below, analyze calculations, and complete your weekly lab worksheet.
              </p>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs">
                <span className="text-slate-400"># MOCK LAB DATA CONSTANTS</span><br />
                g = 9.8 m/s^2<br />
                MAX_LOOPS = 500<br />
                SCALE_FACTOR = 1.05
              </div>
              <p>
                If you get stuck debugging a list iteration, resolving gravity vector symbols, or solving free body diagrams, prompt the tutor next door! It will guide you step-by-step without spoiling the final answers.
              </p>
            </div>
          )}

          {activeModule === 3 && (
            <div className="prose prose-sm text-slate-600 leading-relaxed space-y-4 text-xs sm:text-sm">
              <p>
                The sandbox unit gives you full structural flexibility. Compile your notes, check variables, and apply calculations to simulated environments.
              </p>
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-lg flex gap-2.5">
                <AlertCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-800">
                  <strong className="block font-semibold">Tutor Integration Status: ACTIVE</strong>
                  <span>Our grounded chatbot has been securely embedded on this page using the custom LMS iframe configurations.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Embedded Iframe Chatbot (Right sidebar) */}
        <div className="w-full lg:w-[380px] h-[550px] lg:h-auto border-t lg:border-t-0 lg:border-l border-slate-100 shrink-0 flex flex-col bg-white">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <span>Embedded AI Assistant Widget</span>
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-emerald-600">Online</span>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <StudentChatBox chatbot={chatbot} isEmbedded={true} />
          </div>
        </div>

      </div>
    </div>
  );
}
