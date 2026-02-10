
import React, { useState, useRef, useEffect } from 'react';
import { getPhotographyCoaching } from './services/geminiService';
import { CoachFeedback, AnalysisState } from './types';

// --- Constants ---

const OWNED_LENSES = [
  "Canon RF 24–105mm f/4L IS USM",
  "Canon RF 70–200mm f/2.8L IS USM",
  "Canon RF 85mm f/2 Macro IS STM",
  "Canon RF 35mm f/1.8 Macro IS STM"
];

const SCENE_TYPES = [
  "General / Everyday",
  "Portrait (People)",
  "Landscape / Nature",
  "Street / Urban",
  "Architecture",
  "Action / Sports",
  "Macro / Detail",
  "Low Light / Night",
  "Event / Party"
];

const ATMOSPHERIC_GOALS = [
  "Cinematic / Storytelling",
  "Clean / Commercial",
  "Moody / Dramatic",
  "Warm / Golden Hour",
  "Bright / Airy",
  "High Contrast / B&W",
  "Soft / Ethereal",
  "Vibrant / Punchy",
  "Minimalist",
  "CUSTOM_INPUT"
];

// --- Sub-Components ---

const Header: React.FC<{ onBack?: () => void; title?: string }> = ({ onBack, title = "Visual Coach" }) => (
  <header className="fixed top-0 left-0 right-0 z-50 glass-header border-b border-gray-100 px-6 py-4 flex items-center justify-between safe-top">
    <div className="flex items-center gap-3">
      {onBack && (
        <button onClick={onBack} className="p-1 -ml-1 text-gray-900 ios-btn-active">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
      )}
      <div className="flex items-center gap-2">
        {!onBack && <div className="w-6 h-6 bg-canon-red rounded-sm flex items-center justify-center font-bold text-white text-[10px]">R</div>}
        <h1 className="text-base font-bold tracking-tight text-gray-900">{title}</h1>
      </div>
    </div>
    <div className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">R6 MK III</div>
  </header>
);

const FieldGuide: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#F9FAFB] rounded-t-[3.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-500 transition-all">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-10" />
        <h3 className="text-2xl font-extrabold mb-8 tracking-tight text-gray-900">Composition Field Guide</h3>
        <div className="space-y-8 max-h-[65vh] overflow-y-auto pr-2 pb-10">
          <div className="flex gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 soft-shadow flex items-center justify-center shrink-0">
               <span className="text-xl">📐</span>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-gray-900">Rule of Thirds</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Place subjects along the intersection points of a 3x3 grid to create natural balance and eye-catching compositions.</p>
            </div>
          </div>
          <div className="flex gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 soft-shadow flex items-center justify-center shrink-0">
               <span className="text-xl">🛣️</span>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-gray-900">Leading Lines</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Utilize natural elements like paths, walls, or architectural features to "lead" the viewer's eye toward your subject.</p>
            </div>
          </div>
          <div className="flex gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 soft-shadow flex items-center justify-center shrink-0">
               <span className="text-xl">🌌</span>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-gray-900">Negative Space</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Embrace "empty" areas to help isolate your subject. It gives the image breathing room and creates a high-end, editorial feel.</p>
            </div>
          </div>
          <div className="flex gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 soft-shadow flex items-center justify-center shrink-0">
               <span className="text-xl">📸</span>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-gray-900">Perspective Depth</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Lowering your camera height often creates a more heroic perspective, while high angles are better for patterns and scale.</p>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="w-full bg-gray-900 text-white py-5 rounded-[1.5rem] font-bold ios-btn-active shadow-xl shadow-gray-200"
        >
          Close Guide
        </button>
      </div>
    </div>
  );
};

const FeedbackCard: React.FC<{ feedback: CoachFeedback; image: string; onSave: () => void }> = ({ feedback, image, onSave }) => {
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className="space-y-6 pb-24 animate-fade-scale">
      <div className="relative aspect-[4/5] w-full bg-white rounded-[2.8rem] soft-shadow overflow-hidden border border-gray-100">
        <img src={image} alt="Preview" className="w-full h-full object-cover" />
        {showGrid && (
          <div className="absolute inset-0 pointer-events-none transition-opacity duration-500 ease-in-out">
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="border-[0.5px] border-white/25 relative">
                  {(i === 0 || i === 1 || i === 3 || i === 4) && (
                    <div className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-white/40 blur-[1px]" />
                  )}
                </div>
              ))}
            </div>
            <div className="absolute inset-0 border-[4px] border-white/10 m-4 rounded-xl" />
          </div>
        )}
        <button 
          onClick={() => setShowGrid(!showGrid)}
          className={`absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-xl border transition-all shadow-lg active:scale-90 ${showGrid ? 'bg-white/90 text-gray-900 border-white' : 'bg-black/50 text-white border-white/20'}`}
        >
          {showGrid ? 'Grid Active' : 'Enable Grid'}
        </button>
      </div>

      {/* Section 1: What the Camera Sees */}
      <div className="bg-white p-8 rounded-[2.8rem] soft-shadow border border-gray-100">
        <h3 className="text-xl font-bold mb-6 text-gray-900 tracking-tight flex items-center gap-2">
          <span>👁️</span> What the Camera Sees
        </h3>
        <div className="space-y-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 mb-3 block">Works</span>
            <ul className="space-y-3">
              {feedback.whatTheCameraSees.works.map((item, i) => (
                <li key={i} className="text-sm text-gray-600 leading-relaxed flex items-start gap-4">
                  <div className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-5 border-t border-gray-50">
            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-500 mb-3 block">Weakens</span>
            <ul className="space-y-3">
              {feedback.whatTheCameraSees.weakens.map((item, i) => (
                <li key={i} className="text-sm text-gray-600 leading-relaxed flex items-start gap-4">
                  <div className="w-5 h-5 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Section 2: Strongest Subject */}
      <div className="bg-white p-8 rounded-[2.8rem] soft-shadow border border-gray-100">
        <h3 className="text-xl font-bold mb-6 text-gray-900 tracking-tight flex items-center gap-2">
          <span>🎯</span> Subject Opportunity
        </h3>
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-gray-50 p-5 rounded-2xl">
             <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-2 block">Main Focus</span>
             <p className="text-sm font-bold text-gray-900">{feedback.strongestSubjectOpportunity.mainSubject}</p>
          </div>
          <div className="bg-gray-50 p-5 rounded-2xl">
             <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-2 block">Remove / Avoid</span>
             <p className="text-sm font-medium text-gray-500">{feedback.strongestSubjectOpportunity.toAvoid}</p>
          </div>
        </div>
      </div>

      {/* Section 3: Composition Fixes */}
      <div className="bg-white p-8 rounded-[2.8rem] soft-shadow border border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
             <span>📐</span> Fixes
          </h3>
          <div className="text-[10px] font-bold text-gray-400 border border-gray-100 px-3 py-1.5 rounded-full tracking-wider">ACTIONABLE</div>
        </div>
        
        {feedback.compositionFixes.diagram && (
          <div className="mb-10 bg-gray-900 p-8 rounded-[2rem] border border-gray-800 flex flex-col items-center shadow-inner relative overflow-hidden">
             <div className="absolute inset-0 opacity-[0.1] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 0.5px, transparent 0.5px)', backgroundSize: '10px 10px' }}></div>
             <pre className="text-2xl font-mono text-canon-red tracking-[0.4em] leading-relaxed relative z-10 text-center font-bold">
               {feedback.compositionFixes.diagram}
             </pre>
             <div className="flex gap-6 mt-6 text-[9px] font-bold uppercase tracking-[0.2em] text-gray-500 relative z-10">
               <span className="flex items-center gap-2"><span className="text-canon-red font-mono text-xs">s</span> Current</span>
               <span className="flex items-center gap-2"><span className="text-canon-red font-mono text-xs">o</span> Optimal</span>
             </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-y-8 gap-x-6">
          <div className="space-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400">Position</span>
            <p className="text-sm font-semibold text-gray-900 leading-tight">{feedback.compositionFixes.whereToStand}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400">Elevation</span>
            <p className="text-sm font-semibold text-gray-900 leading-tight">{feedback.compositionFixes.cameraHeight}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400">Framing</span>
            <p className="text-sm font-semibold text-gray-900 leading-tight">{feedback.compositionFixes.cropReframe}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-gray-400">Guidance</span>
            <p className="text-sm font-semibold text-gray-900 leading-tight">{feedback.compositionFixes.placementAdvice}</p>
          </div>
        </div>
      </div>

      {/* Section 4: Canon Hardware Tip */}
      <div className="bg-gray-100 p-8 rounded-[2.8rem] border border-gray-200/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-canon-red flex items-center justify-center font-bold text-white text-[10px]">R</div>
          <h3 className="text-lg font-bold text-gray-900 tracking-tight">Canon Pro-Tip</h3>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed font-medium">
          {feedback.canonProTip}
        </p>
      </div>

      {/* Section 5: Lens & Next Shot */}
      <div className="bg-gray-900 p-10 rounded-[3rem] shadow-2xl shadow-gray-400/20 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-canon-red/10 blur-[80px] rounded-full" />
        <div className="relative z-10 space-y-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
               <span className="text-xl">🔍</span>
               <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 block">Lens Recommendation</span>
            </div>
            <h4 className="text-2xl font-bold mb-4 tracking-tight text-white">{feedback.lensRecommendation.lens}</h4>
            <p className="text-sm text-gray-400 leading-relaxed font-medium">{feedback.lensRecommendation.reason}</p>
          </div>
          <div className="pt-10 border-t border-white/10">
            <div className="flex items-center gap-2 mb-4">
               <span className="text-xl">🧪</span>
               <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-canon-red block">Next Shot Challenge</span>
            </div>
            <p className="text-xl font-medium leading-relaxed italic">"{feedback.nextShotChallenge}"</p>
          </div>
          
          <button 
            onClick={onSave}
            className="w-full bg-white text-gray-900 py-5 rounded-[1.5rem] font-extrabold text-sm tracking-widest uppercase flex items-center justify-center gap-3 ios-btn-active"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Save Analysis Card
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState>({
    isAnalyzing: false,
    feedback: null,
    error: null
  });
  const [view, setView] = useState<'home' | 'preview' | 'results'>('home');
  const [context, setContext] = useState({ 
    lens: OWNED_LENSES[0], 
    intent: ATMOSPHERIC_GOALS[0], 
    customIntent: '',
    sceneType: SCENE_TYPES[0]
  });
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis({ isAnalyzing: false, feedback: null, error: null });
        setView('preview');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setAnalysis({ isAnalyzing: true, feedback: null, error: null });
    try {
      const finalIntent = context.intent === 'CUSTOM_INPUT' ? context.customIntent : context.intent;
      const feedback = await getPhotographyCoaching(image, { ...context, intent: finalIntent });
      // Simulate reading/processing time for better UX
      await new Promise(r => setTimeout(r, 2000));
      setAnalysis({ isAnalyzing: false, feedback, error: null });
      setView('results');
    } catch (err) {
      console.error(err);
      setAnalysis({ isAnalyzing: false, feedback: null, error: 'Analysis failed. Please try again.' });
    }
  };

  const handleSaveCard = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const reset = () => {
    setImage(null);
    setAnalysis({ isAnalyzing: false, feedback: null, error: null });
    setContext({ lens: OWNED_LENSES[0], intent: ATMOSPHERIC_GOALS[0], customIntent: '', sceneType: SCENE_TYPES[0] });
    setView('home');
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans overflow-x-hidden selection:bg-red-100">
      <Header 
        onBack={view !== 'home' ? reset : undefined} 
        title={view === 'results' ? "Mentor Report" : view === 'preview' ? "Analyze Frame" : "Visual Coach"}
      />
      
      <main className="flex-1 pt-24 pb-12 px-6 flex flex-col max-w-md mx-auto w-full">
        
        {view === 'home' && (
          <div className="flex-1 flex flex-col animate-fade-scale">
            <div className="mb-14 pt-10">
              <div className="w-10 h-10 bg-canon-red rounded-xl flex items-center justify-center font-bold text-white text-base shadow-lg shadow-red-500/20 mb-6">R</div>
              <span className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.5em] mb-4 block">Visual Mentor</span>
              <h2 className="text-[2.6rem] font-black text-gray-900 tracking-tight leading-[1.05] mb-8">
                Master the art of the frame.
              </h2>
              <div className="bg-gray-100/50 p-4 rounded-2xl mb-8 border border-gray-100">
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 block mb-1">Current Body</span>
                <p className="text-sm font-bold text-gray-900">Canon EOS R6 Mark III</p>
              </div>
              <p className="text-gray-500 text-[1.05rem] leading-relaxed max-w-[320px]">
                Professional composition analysis and hardware coaching for Canon explorers.
              </p>
            </div>

            <div className="space-y-5">
              <button 
                onClick={() => cameraInputRef.current?.click()}
                className="w-full bg-gray-900 text-white flex items-center justify-between p-8 rounded-[2.5rem] soft-shadow ios-btn-active group overflow-hidden relative"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full" />
                <div className="text-left relative z-10">
                  <span className="block text-xl font-bold mb-1">Take Shot</span>
                  <span className="text-xs text-gray-400">Direct iPhone Camera Access</span>
                </div>
                <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-all relative z-10">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
              </button>
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-white text-gray-900 border border-gray-100 flex items-center justify-between p-8 rounded-[2.5rem] soft-shadow ios-btn-active group"
              >
                <div className="text-left">
                  <span className="block text-xl font-bold mb-1">Import</span>
                  <span className="text-xs text-gray-400">From Photo Library</span>
                </div>
                <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-gray-100 transition-all">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
              </button>
            </div>

            <button 
              onClick={() => setIsGuideOpen(true)}
              className="mt-16 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] hover:text-canon-red transition-all flex items-center justify-center gap-3 bg-white py-4 rounded-full soft-shadow mx-auto px-10 border border-gray-50"
            >
              Learn Composition
            </button>

            <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleFileUpload} />
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            <FieldGuide isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
          </div>
        )}

        {view === 'preview' && (
          <div className="flex-1 flex flex-col space-y-10 animate-fade-scale">
            <div className="relative aspect-[4/5] w-full bg-white rounded-[3rem] soft-shadow overflow-hidden border border-gray-100">
              <img src={image!} alt="Preview" className="w-full h-full object-cover" />
              {analysis.isAnalyzing && (
                <>
                  <div className="absolute top-0 left-0 w-full h-1 bg-canon-red/80 blur-[1px] shadow-[0_0_20px_rgba(211,17,24,1)] z-10 animate-scan" />
                  <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px] z-0" />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                     <div className="w-32 h-32 border border-white/40 rounded-lg relative opacity-80">
                        <div className="absolute -top-2 -left-2 w-6 h-6 border-t-[3px] border-l-[3px] border-white/80 animate-pulse" />
                        <div className="absolute -top-2 -right-2 w-6 h-6 border-t-[3px] border-r-[3px] border-white/80 animate-pulse" />
                        <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-[3px] border-l-[3px] border-white/80 animate-pulse" />
                        <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-[3px] border-r-[3px] border-white/80 animate-pulse" />
                     </div>
                  </div>
                </>
              )}
            </div>

            {!analysis.isAnalyzing ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-5">
                  <div className="relative group">
                    <span className="absolute left-6 top-3 text-[9px] font-black uppercase text-gray-400 tracking-[0.25em] transition-colors group-focus-within:text-canon-red">Active Glass</span>
                    <select 
                      className="w-full bg-white border border-gray-100 rounded-[1.8rem] px-6 pt-9 pb-4 text-sm font-bold focus:border-canon-red outline-none transition-all shadow-sm focus:shadow-md appearance-none"
                      value={context.lens}
                      onChange={e => setContext({...context, lens: e.target.value})}
                    >
                      {OWNED_LENSES.map(lens => <option key={lens} value={lens}>{lens}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1 mt-1 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>

                  <div className="relative group">
                    <span className="absolute left-6 top-3 text-[9px] font-black uppercase text-gray-400 tracking-[0.25em] transition-colors group-focus-within:text-canon-red">Scene Context</span>
                    <select 
                      className="w-full bg-white border border-gray-100 rounded-[1.8rem] px-6 pt-9 pb-4 text-sm font-bold focus:border-canon-red outline-none transition-all shadow-sm focus:shadow-md appearance-none"
                      value={context.sceneType}
                      onChange={e => setContext({...context, sceneType: e.target.value})}
                    >
                      {SCENE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1 mt-1 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>

                  <div className="relative group">
                    <span className="absolute left-6 top-3 text-[9px] font-black uppercase text-gray-400 tracking-[0.25em] transition-colors group-focus-within:text-canon-red">Creative Intent</span>
                    <select 
                      className="w-full bg-white border border-gray-100 rounded-[1.8rem] px-6 pt-9 pb-4 text-sm font-bold focus:border-canon-red outline-none transition-all shadow-sm focus:shadow-md appearance-none"
                      value={context.intent}
                      onChange={e => setContext({...context, intent: e.target.value})}
                    >
                      {ATMOSPHERIC_GOALS.map(goal => (
                        <option key={goal} value={goal}>
                          {goal === 'CUSTOM_INPUT' ? 'Specific Vision...' : goal}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1 mt-1 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>

                  {context.intent === 'CUSTOM_INPUT' && (
                    <div className="relative group animate-in slide-in-from-top duration-300">
                      <span className="absolute left-6 top-3 text-[9px] font-black uppercase text-gray-400 tracking-[0.25em]">Define Vision</span>
                      <input 
                        type="text" 
                        placeholder="Describe your creative goal..." 
                        className="w-full bg-white border border-gray-100 rounded-[1.8rem] px-6 pt-9 pb-4 text-sm font-bold focus:border-canon-red outline-none transition-all shadow-sm focus:shadow-md"
                        value={context.customIntent}
                        onChange={e => setContext({...context, customIntent: e.target.value})}
                        autoFocus
                      />
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleAnalyze}
                  className="w-full bg-canon-red text-white py-6 rounded-[2rem] font-black text-sm tracking-[0.1em] uppercase shadow-2xl shadow-red-500/20 ios-btn-active active:translate-y-1 transition-all flex items-center justify-center gap-3"
                >
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6" />
                  </svg>
                  Consult Mentor
                </button>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="flex justify-center gap-1.5">
                   <div className="w-2 h-2 rounded-full bg-canon-red animate-bounce" style={{ animationDelay: '0s' }} />
                   <div className="w-2 h-2 rounded-full bg-canon-red animate-bounce" style={{ animationDelay: '0.2s' }} />
                   <div className="w-2 h-2 rounded-full bg-canon-red animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
                <div>
                  <p className="font-black text-xl tracking-tight text-gray-900">Analysing Scene Geometry...</p>
                  <p className="text-[11px] text-gray-400 uppercase tracking-[0.2em] mt-1">Applying R6 Mark III Composition Logic</p>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'results' && analysis.feedback && (
          <div className="animate-fade-scale">
             <div className="mb-10 flex items-center justify-between pt-4">
                <div>
                   <h2 className="text-4xl font-black text-gray-900 tracking-tight">The Verdict.</h2>
                   <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.3em] mt-2">Professional Grade Analysis</p>
                </div>
             </div>
             <FeedbackCard 
              feedback={analysis.feedback} 
              image={image!} 
              onSave={handleSaveCard}
            />
          </div>
        )}

      </main>

      {showToast && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top fade-in duration-500">
           <div className="bg-gray-900 text-white px-8 py-3.5 rounded-full shadow-2xl flex items-center gap-4 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-bold tracking-tight">Analysis Card Saved to Camera Roll</span>
           </div>
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}
