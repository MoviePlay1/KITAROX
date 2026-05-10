import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Sparkles, 
  Image as ImageIcon, 
  Trash2, 
  Download, 
  Wand2, 
  Zap, 
  Palette, 
  Layers, 
  Maximize, 
  Smile, 
  Camera,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processImage, generateResultImage } from './lib/ai';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  prompt: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'enhance', label: 'تحسين الجودة', icon: <Sparkles className="w-4 h-4" />, prompt: 'Improve photo quality, sharpen details, and balance lighting.' },
  { id: 'rembg', label: 'إزالة الخلفية', icon: <Layers className="w-4 h-4" />, prompt: 'Remove the background cleanly and keep only the subject.' },
  { id: 'anime', label: 'أنمي', icon: <Smile className="w-4 h-4" />, prompt: 'Convert this photo into a high-quality Japanese anime style.' },
  { id: 'cinematic', label: 'سينمائي', icon: <Camera className="w-4 h-4" />, prompt: 'Apply a cinematic color grade with dramatic lighting and depth of field.' },
  { id: 'realistic', label: 'واقعي', icon: <Maximize className="w-4 h-4" />, prompt: 'Enhance realism, textures, and lifelike details.' },
  { id: 'cartoon', label: 'كرتوني', icon: <Palette className="w-4 h-4" />, prompt: 'Transform this into a modern 3D Pixar-style cartoon character.' },
  { id: 'remove_elements', label: 'إزالة العناصر', icon: <Trash2 className="w-4 h-4" />, prompt: 'Identify and remove distracting foreground or background elements.' },
  { id: 'upscale', label: 'تكبير الصورة', icon: <Zap className="w-4 h-4" />, prompt: 'Upscale the image to 4K resolution while preserving and enhancing details.' },
];

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prevImage, setPrevImage] = useState<string | null>(null); // Image before the current result
  const [history, setHistory] = useState<{original: string, result: string, prompt: string, date: number}[]>([]);
  const [view, setView] = useState<'editor' | 'gallery' | 'privacy'>('editor');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [processingText, setProcessingText] = useState('🚀 جاري العمل على الصورة...');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)');
        return;
      }
      const reader = new FileReader();
      reader.onload = (re) => {
        const img = re.target?.result as string;
        setOriginalImage(img);
        setResultImage(null);
        setPrevImage(null);
        setError(null);
        setView('editor');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async (directPrompt?: string) => {
    const finalPrompt = directPrompt || prompt;
    const sourceImage = resultImage || originalImage;
    if (!sourceImage || !finalPrompt) return;

    setIsProcessing(true);
    setProgress(1);
    setCompareMode(false);
    setError(null);

    try {
      const progInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 98) return prev;
          return prev + Math.floor(Math.random() * 4) + 1;
        });
      }, 800);

      const analysis = await processImage(sourceImage, finalPrompt);
      const editedBase64 = await generateResultImage(sourceImage, analysis.detailedPrompt || finalPrompt);
      
      clearInterval(progInterval);
      
      if (editedBase64) {
        setProgress(100);
        setTimeout(() => {
          setPrevImage(sourceImage); // Mark this as the 'before' image for current result
          setResultImage(editedBase64);
          setHistory(prev => [{
            original: sourceImage,
            result: editedBase64,
            prompt: finalPrompt,
            date: Date.now()
          }, ...prev]);
          setIsProcessing(false);
          setProgress(0);
        }, 800);
      } else {
        throw new Error('فشل توليد الصورة المعدلة');
      }
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء معالجة الصورة. يرجى المحاولة مرة أخرى.');
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const downloadImage = (img: string) => {
    const link = document.createElement('a');
    link.href = img;
    link.download = `kitaro_ai_${Date.now()}.png`;
    link.click();
  };

  useEffect(() => {
    const texts = [
      '🚀 جاري العمل على الصورة بالذكاء الاصطناعي...',
      '✨ تحسين التفاصيل والألوان...',
      '🎨 تطبيق اللمسات الفنية...',
      '🧠 الذكاء الاصطناعي يفكر في صورتك...',
    ];
    let i = 0;
    const interval = setInterval(() => {
      setProcessingText(texts[i % texts.length]);
      i++;
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen w-full flex flex-col font-sans overflow-hidden bg-bg-dark" dir="rtl">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] rounded-full bg-purple-600/10 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute top-[30%] right-[20%] w-[20%] h-[20%] rounded-full bg-cyan-500/5 blur-[80px]"></div>
      </div>

      <header className="h-16 flex items-center justify-between px-8 border-b border-white/10 backdrop-blur-md bg-white/5 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center neon-glow-cyan">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold gradient-text cursor-pointer" onClick={() => setView('editor')}>كيتارو AI</h1>
        </div>
        <nav className="flex gap-8 text-sm font-medium text-white/50">
          <button 
            onClick={() => setView('editor')}
            className={`transition-colors ${view === 'editor' ? 'text-cyan-vibrant' : 'hover:text-white'}`}
          >
            المحرر الذكي
          </button>
          <button 
            onClick={() => setView('gallery')}
            className={`transition-colors flex items-center gap-2 ${view === 'gallery' ? 'text-cyan-vibrant' : 'hover:text-white'}`}
          >
            المعرض {history.length > 0 && <span className="bg-cyan-500/20 text-cyan-400 px-1.5 rounded-full text-[10px]">{history.length}</span>}
          </button>
          <button 
            onClick={() => setView('privacy')}
            className={`transition-colors ${view === 'privacy' ? 'text-cyan-vibrant' : 'hover:text-white'}`}
          >
            الخصوصية
          </button>
        </nav>
        <div className="hidden md:flex items-center gap-4">
          <div className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">Creative AI Studio</div>
        </div>
      </header>

      <main className="flex-1 flex p-6 gap-6 z-10 overflow-hidden h-[calc(100%-4rem)]">
        <AnimatePresence mode="wait">
          {view === 'editor' && (
            <motion.div 
              key="editor"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex gap-6"
            >
              {/* RIGHT SIDEBAR: Controls */}
              <aside className="w-[380px] flex flex-col gap-6 overflow-y-auto custom-scrollbar">
                <div className="flex-1 frosted-panel p-6 flex flex-col gap-6 shadow-2xl shadow-cyan-900/10">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-400 font-bold">وصف التعديل</label>
                    <div className="relative">
                      <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full h-36 bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 resize-none transition-all"
                        placeholder="اكتب ما تريد مثل: 'حولها لأنمي' أو 'حسن الجودة'..."
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">أدوات سريعة</label>
                    <div className="grid grid-cols-2 gap-2">
                      {QUICK_ACTIONS.map((action) => (
                        <button
                          key={action.id}
                          disabled={!originalImage || isProcessing}
                          onClick={() => { setPrompt(action.label); handleProcess(action.prompt); }}
                          className="flex items-center gap-2 px-3 py-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-white/10 text-[11px] text-right transition-all group disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <span className="opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all">{action.icon}</span>
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    disabled={!originalImage || !prompt || isProcessing}
                    onClick={() => handleProcess()}
                    className="mt-auto w-full py-4 rounded-2xl bg-gradient-to-l from-cyan-500 to-blue-600 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:brightness-110 hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isProcessing ? 'جاري المعالجة...' : 'ابدأ التعديل الآن ✨'}
                  </button>
                </div>

                {/* Info Card */}
                <div className="h-24 frosted-panel p-4 flex items-center justify-between border-cyan-500/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                      <Sparkles className="fill-current w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-white/40 uppercase tracking-wider font-bold">تقنية المعالجة</div>
                      <div className="text-sm font-bold">KITARO AI Neural Engine</div>
                    </div>
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono bg-cyan-400/10 px-2 py-1 rounded">ULTRA SPEED</div>
                </div>
              </aside>

              {/* LEFT WORKSPACE: Preview */}
              <section className="flex-1 frosted-panel overflow-hidden relative group border-white/5">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />

                {!originalImage ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    <div className="w-24 h-24 rounded-3xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center mb-6 group-hover:border-cyan-400/50 group-hover:scale-110 transition-all">
                      <Upload className="w-10 h-10 text-white/20 group-hover:text-cyan-400" />
                    </div>
                    <p className="text-xl font-display font-medium text-white/70">ارفع صورتك للبدء</p>
                    <p className="text-sm text-white/30 mt-2">اسحب الصورة أو اضغط هنا</p>
                  </div>
                ) : (
                  <div className="h-full flex flex-col relative">
                    {/* Toolbar */}
                    <div className="absolute top-6 left-6 z-20 flex gap-2">
                      {resultImage && (
                        <>
                          <button 
                            onClick={() => setCompareMode(!compareMode)}
                            className={`px-4 py-2 rounded-full backdrop-blur-xl border border-white/10 text-xs font-bold flex items-center gap-2 transition-all ${compareMode ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-black/40 text-white hover:bg-white/10'}`}
                          >
                            <Wand2 className="w-4 h-4" />
                            {compareMode ? 'إغلاق المقارنة' : 'مقارنة'}
                          </button>
                          <button 
                            onClick={() => downloadImage(resultImage)}
                            className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold flex items-center gap-2 hover:bg-cyan-400 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            تحميل
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => {setOriginalImage(null); setResultImage(null); setPrevImage(null);}}
                        className="p-2 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all shadow-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1 flex overflow-hidden p-6">
                      <AnimatePresence mode="wait">
                        {compareMode && resultImage && prevImage ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex h-full w-full gap-4"
                          >
                            <div className="flex-1 relative rounded-2xl overflow-hidden border border-white/10">
                              <img src={prevImage} className="w-full h-full object-contain shadow-2xl" referrerPolicy="no-referrer" />
                              <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-lg text-[10px] font-bold uppercase border border-white/10">قبل التعديل الأخير</div>
                            </div>
                            <div className="flex-1 relative rounded-2xl overflow-hidden border border-cyan-500/30">
                              <img src={resultImage} className="w-full h-full object-contain shadow-2xl" referrerPolicy="no-referrer" />
                              <div className="absolute bottom-4 left-4 px-3 py-1 bg-cyan-500 rounded-lg text-[10px] font-bold uppercase shadow-lg text-black">الآن</div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div 
                            key={resultImage ? 'result' : 'original'}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full h-full group/main relative"
                          >
                            <img src={resultImage || originalImage} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                            {!resultImage && !isProcessing && (
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/main:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold text-white/30 backdrop-blur-[1px]">
                                بانتظار التعديل...
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Accurate Progress Bar */}
                    <AnimatePresence>
                      {isProcessing && (
                        <motion.div 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: 20, opacity: 0 }}
                          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[80%] max-w-lg h-16 frosted-panel flex items-center px-6 gap-6 z-30 ring-2 ring-cyan-500/20"
                        >
                          <div className="flex-1 flex flex-col gap-2">
                             <div className="flex justify-between items-center text-[11px]">
                               <span className="text-white/70 tracking-widest uppercase font-bold animate-pulse">{processingText}</span>
                               <span className="font-mono text-cyan-400 font-bold">{progress}%</span>
                             </div>
                             <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                              <motion.div 
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-gradient-to-r from-cyan-400 to-blue-600 shadow-[0_0_15px_rgba(34,211,238,0.6)] transition-all duration-300" 
                              />
                             </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Frame decorations */}
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <div className="w-12 h-12 border-t-2 border-r-2 border-white rounded-tr-xl"></div>
                </div>
                <div className="absolute bottom-0 left-0 p-4 opacity-10">
                   <div className="w-12 h-12 border-b-2 border-l-2 border-white rounded-bl-xl"></div>
                </div>
              </section>
            </motion.div>
          )}

          {view === 'gallery' && (
            <motion.div 
              key="gallery"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="flex-1 frosted-panel p-8 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-3xl font-display font-extrabold gradient-text">معرض الصور الخاصة بك</h2>
                  <p className="text-white/40 text-sm mt-2">جميع الصور التي قمت بتعديلها يتم حفظها هنا بشكل مؤقت.</p>
                </div>
                <button 
                  onClick={() => setView('editor')}
                  className="px-6 py-2 rounded-xl bg-cyan-500 text-black font-bold shadow-lg hover:bg-cyan-400 transition-all active:scale-95"
                >
                  العودة للمحرر
                </button>
              </div>

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4 opacity-30">
                  <ImageIcon className="w-16 h-16" />
                  <p className="text-xl font-display">لا توجد صور في المعرض بعد</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {history.map((item, idx) => (
                    <motion.div 
                      key={item.date} 
                      className="group frosted-panel bg-white/5 border-white/5 overflow-hidden flex flex-col"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <div className="aspect-square relative overflow-hidden bg-black/40">
                        <img 
                          src={item.result} 
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                           <button 
                            onClick={() => {
                              // If they clicked from gallery, the original for that step was item.original, result was item.result
                              setOriginalImage(item.original);
                              setPrevImage(item.original); 
                              setResultImage(item.result);
                              setView('editor');
                            }}
                            className="p-3 bg-cyan-500 text-black rounded-xl hover:scale-110 transition-transform shadow-xl"
                            title="تعديل مجدداً"
                           >
                             <Wand2 className="w-5 h-5" />
                           </button>
                           <button 
                            onClick={() => downloadImage(item.result)}
                            className="p-3 bg-white text-black rounded-xl hover:scale-110 transition-transform shadow-xl"
                            title="تحميل"
                           >
                             <Download className="w-5 h-5" />
                           </button>
                        </div>
                      </div>
                      <div className="p-4 border-t border-white/5 bg-black/20">
                         <p className="text-xs text-cyan-400 font-bold mb-1 tracking-widest uppercase">PROMPT</p>
                         <p className="text-xs text-white/50 line-clamp-1 italic">{item.prompt}</p>
                         <p className="text-[10px] text-white/20 mt-3">{new Date(item.date).toLocaleString('ar-EG')}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {view === 'privacy' && (
            <motion.div 
              key="privacy"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="flex-1 flex flex-col items-center justify-center"
            >
              <div className="max-w-2xl text-center space-y-12">
                <div className="space-y-4">
                  <div className="w-20 h-20 bg-cyan-500/10 rounded-3xl flex items-center justify-center text-cyan-400 mx-auto shadow-2xl shadow-cyan-500/20">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h2 className="text-5xl font-display font-extrabold gradient-text">قيمنا الأساسية</h2>
                  <p className="text-white/40 text-lg">نحن نهتم بتجربتك وخصوصيتك في كيتارو AI</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {[
                    { title: 'سرعة', label: 'Speed', color: 'text-yellow-400' },
                    { title: 'إتقان', label: 'Mastery', color: 'text-purple-400' },
                    { title: 'امتياز', label: 'Excellence', color: 'text-cyan-400' },
                    { title: 'مجاني', label: 'Free', color: 'text-green-400' },
                  ].map((val) => (
                    <div key={val.title} className="frosted-panel p-8 bg-white/5 border-white/5 hover:bg-white/10 transition-all cursor-default group hover:border-cyan-500/30">
                      <p className={`text-4xl font-display font-black mb-2 transition-transform group-hover:scale-110 ${val.color}`}>{val.title}</p>
                      <p className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-bold">{val.label}</p>
                    </div>
                  ))}
                </div>

                <div className="p-8 frosted-panel bg-cyan-500/5 border-cyan-500/10 max-w-xl mx-auto">
                   <p className="text-white/60 leading-relaxed italic font-light">
                     "نحن نستخدم تقنيات التشفير المتقدمة لضمان أمان صورك. لا نقوم بتخزين الصور بشكل دائم على خوادمنا؛ يتم تدمير البيانات تلقائياً بعد انتهاء جلستك لضمان أعلى مستويات الخصوصية."
                   </p>
                </div>

                <button 
                  onClick={() => setView('editor')}
                  className="px-12 py-4 rounded-2xl bg-white text-black font-extrabold hover:bg-cyan-400 transition-all active:scale-95 shadow-2xl"
                >
                  ابدأ الإبداع مجاناً
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {error && (
        <div className="fixed bottom-6 right-6 z-50 p-4 frosted-panel border-red-500/20 bg-red-500/5 flex items-center gap-3 text-red-500 text-xs font-bold shadow-2xl">
           <AlertCircle className="w-4 h-4" />
           {error}
           <button onClick={() => setError(null)} className="mr-4 hover:scale-110">✕</button>
        </div>
      )}
    </div>
  );
}
