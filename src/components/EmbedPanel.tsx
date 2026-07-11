import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Code, BookOpen, Compass, Info, CheckCircle2 } from 'lucide-react';
import { Chatbot } from '../types';
import { COLOR_MAPS } from './StudentChatBox';

interface EmbedPanelProps {
  chatbot: Chatbot;
}

export default function EmbedPanel({ chatbot }: EmbedPanelProps) {
  const [copied, setCopied] = useState(false);
  const [embedWidth, setEmbedWidth] = useState('100%');
  const [embedHeight, setEmbedHeight] = useState('600');
  const [selectedLms, setSelectedLms] = useState<'canvas' | 'moodle' | 'classroom' | 'blackboard'>('canvas');

  const theme = COLOR_MAPS[chatbot.accentColor] || COLOR_MAPS.indigo;

  // Dynamically compute the chatbot embed URL using current browser origin
  const appOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://lms-chatbot-builder.cloud.run';
  const embedUrl = `${appOrigin}/embed/${chatbot.id}`;
  
  // Custom generated iframe snippet
  const iframeCode = `<iframe 
  src="${embedUrl}" 
  width="${embedWidth}" 
  height="${embedHeight}" 
  style="border: 0; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);"
  allow="microphone"
></iframe>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(iframeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="embed-panel-root" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Iframe Knobs & Snippet */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Knob & Iframe generator */}
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-1 flex items-center gap-2">
              <Code className={`w-4 h-4 ${theme.text}`} />
              Configure Embed Code
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Fine-tune the size and shape of your student AI widget to fit seamlessly inside your LMS pages.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
                  Iframe Width
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={embedWidth}
                    onChange={(e) => setEmbedWidth(e.target.value)}
                    placeholder="e.g. 100% or 400px"
                    className="flex-1 text-xs px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                  />
                  <button
                    onClick={() => setEmbedWidth('100%')}
                    className="px-2.5 py-1 text-[10px] bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors"
                  >
                    Set Full
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
                  Iframe Height (pixels)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={embedHeight}
                    onChange={(e) => setEmbedHeight(e.target.value)}
                    placeholder="600"
                    className="flex-1 text-xs px-3 py-2 bg-slate-50 text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEmbedHeight('500')}
                      className="px-2 py-1 text-[10px] bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors"
                    >
                      500px
                    </button>
                    <button
                      onClick={() => setEmbedHeight('700')}
                      className="px-2 py-1 text-[10px] bg-slate-100 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors"
                    >
                      700px
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Code Box */}
            <div className="relative rounded-lg bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                <span>Dynamic LMS Iframe Snippet</span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] text-indigo-200 overflow-x-auto leading-relaxed font-mono">
                {iframeCode}
              </pre>
            </div>

            <div className="mt-4 p-3 bg-indigo-50/40 rounded-lg border border-indigo-100/50 flex gap-2 text-xs text-indigo-900">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Student Security & sandboxing</span>
                <span>The embedded student view has all settings and creator dashboards completely stripped out. It is fully sandboxed, keeping students focused solely on questions and learning documentation.</span>
              </div>
            </div>
          </div>

          {/* Test Link */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div className="space-y-0.5">
              <h4 className="text-xs font-semibold text-slate-700">Open Student view in a clean tab</h4>
              <p className="text-[11px] text-slate-500">Test the direct student iframe URL directly inside a standalone browser frame.</p>
            </div>
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-2 bg-slate-50 border border-slate-100 hover:border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer`}
            >
              <span>Launch clean tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

        {/* Right Columns: LMS Integration Instructions */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              LMS Installation Manual
            </h3>

            {/* LMS Tabs */}
            <div className="flex border-b border-slate-100 gap-1 mb-4">
              {(['canvas', 'moodle', 'classroom', 'blackboard'] as const).map((lms) => (
                <button
                  key={lms}
                  onClick={() => setSelectedLms(lms)}
                  className={`flex-1 text-[11px] font-semibold py-1.5 capitalize border-b-2 transition-all cursor-pointer ${
                    selectedLms === lms
                      ? `border-indigo-600 text-indigo-600`
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {lms === 'classroom' ? 'Classroom' : lms}
                </button>
              ))}
            </div>

            {/* Instructions list */}
            <div className="space-y-4">
              {selectedLms === 'canvas' && (
                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">1</span>
                    <span>Go to your Canvas Course Page and select **Pages** or **Modules**.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">2</span>
                    <span>Create a new page and open the Rich Content Editor.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">3</span>
                    <span>Click on the **HTML Editor** icon (represented by `&lt;/&gt;`).</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">4</span>
                    <span>Paste the copied iframe snippet and click **Save & Publish**.</span>
                  </div>
                </div>
              )}

              {selectedLms === 'moodle' && (
                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">1</span>
                    <span>In your Moodle Course, enable **Turn editing on**.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">2</span>
                    <span>Click **Add an activity or resource** and select **Page** or **Label**.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">3</span>
                    <span>Expand the toolbar and click the **HTML Code** toggle button.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">4</span>
                    <span>Paste the iframe code inside and save changes to make it live for students.</span>
                  </div>
                </div>
              )}

              {selectedLms === 'classroom' && (
                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">1</span>
                    <span>Navigate to your Google Classroom and click on the **Classwork** tab.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">2</span>
                    <span>Click **Create** and select **Material**.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">3</span>
                    <span>Click the **Add Link** icon and paste the direct Student tab URL: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] text-slate-700">{embedUrl}</code>.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">4</span>
                    <span>Post the material. Students can now access the dedicated tutor in full screen.</span>
                  </div>
                </div>
              )}

              {selectedLms === 'blackboard' && (
                <div className="space-y-3 text-xs text-slate-600">
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">1</span>
                    <span>Under course materials, hover over **Build Content** and select **Item**.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">2</span>
                    <span>Inside the content box editor, click the **HTML Source code** view button.</span>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold text-[10px] text-slate-700">3</span>
                    <span>Paste the customized iframe block and click **Submit**.</span>
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Compatible with iframe LTI embeds.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
