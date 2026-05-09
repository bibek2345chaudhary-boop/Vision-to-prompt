import { useState, useCallback, useRef, type ChangeEvent, type DragEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  Image as ImageIcon, 
  X, 
  Sparkles, 
  Copy, 
  Check, 
  AlertCircle,
  RefreshCw,
  Terminal,
  Zap
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      return;
    }
    setError("");
    setDescription("");
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(",")[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, []);

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const generateDescription = async () => {
    if (!imageFile) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setDescription("");

    try {
      const base64Data = await fileToBase64(imageFile);
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              {
                text: "Analyze this image and provide a highly detailed, evocative, and artistic description that could be used as a prompt for an AI image generator. Focus on composition, lighting, mood, colors, and specific textures. Keep the description under 100 words.",
              },
              {
                inlineData: {
                  data: base64Data,
                  mimeType: imageFile.type,
                },
              },
            ],
          },
        ],
      });

      const text = response.text;
      if (!text) {
        throw new Error("Gemini returned an empty response.");
      }

      setDescription(text);
    } catch (err: any) {
      console.error("AI Error:", err);
      setError(err.message || "Failed to analyze image with AI.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (description) {
      navigator.clipboard.writeText(description);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImageFile(null);
    setDescription("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 selection:bg-purple-500/30 font-sans overflow-x-hidden">
      {/* Background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 mb-16 text-center md:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono tracking-widest uppercase mb-4">
            <Zap className="w-3 h-3 fill-current" />
            AI Powered Inference
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white">
            Vision<span className="text-purple-500">Prompt</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl">
            Transform pixels into detailed descriptions. Upload any image to generate
            precise AI-generated prompts for your next project.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <div className="bg-[#111114] border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="p-1 border-b border-white/5 flex items-center justify-between px-4 py-2 bg-white/2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Image Source</span>
              </div>

              {!image ? (
                <div
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "relative aspect-square md:aspect-auto md:h-80 flex flex-col items-center justify-center p-8 cursor-pointer transition-all duration-300",
                    isDragging 
                      ? "bg-purple-500/10 border-2 border-dashed border-purple-500/40" 
                      : "hover:bg-white/[0.03]"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="relative mb-6">
                    <motion.div 
                      className="absolute -inset-4 bg-purple-500/20 blur-xl rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                    <Upload className="w-12 h-12 text-purple-500 relative z-10" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">Initialize Upload</h3>
                  <p className="text-slate-500 text-sm text-center max-w-[240px]">
                    Drag and drop your asset here or click to browse files
                  </p>
                  <p className="mt-8 text-[10px] font-mono text-slate-600 uppercase tracking-[0.2em]">
                    JPG • PNG • WEBP • 10MB MAX
                  </p>
                </div>
              ) : (
                <div className="relative group/preview overflow-hidden">
                  <img
                    src={image}
                    alt="Preview"
                    className="w-full aspect-square md:aspect-auto md:h-80 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button
                      onClick={handleReset}
                      className="p-3 bg-red-500/20 text-red-500 border border-red-500/40 rounded-full hover:bg-red-500 hover:text-white transition-all transform hover:scale-110"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    <button
                      onClick={generateDescription}
                      disabled={loading}
                      className="p-3 bg-purple-500/20 text-purple-400 border border-purple-500/40 rounded-full hover:bg-purple-500 hover:text-white transition-all transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw className={cn("w-6 h-6", loading && "animate-spin")} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-red-500">System Error</p>
                    <p className="text-xs text-red-400 leading-relaxed">{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!image && (
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                  <ImageIcon className="w-4 h-4 text-slate-500" />
                  <h4 className="text-xs font-medium text-slate-300">Format Support</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider">Web-standard image formats supported</p>
                </div>
                <div className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-2">
                  <Sparkles className="w-4 h-4 text-slate-500" />
                  <h4 className="text-xs font-medium text-slate-300">BLIP Tech</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider">Multi-modal AI vision processing</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Result Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-[#111114] border border-white/5 rounded-2xl overflow-hidden shadow-2xl h-full flex flex-col">
              <div className="p-1 border-b border-white/5 flex items-center justify-between px-4 py-2 bg-white/2">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-purple-500" />
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Console Output</span>
                </div>
                {description && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500 hover:text-purple-400 transition-colors uppercase tracking-widest"
                  >
                    {copied ? (
                      <>
                        <Check className="w-2.5 h-2.5 text-green-400" />
                        <span className="text-green-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-2.5 h-2.5" />
                        <span>Copy Output</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex-1 p-6 relative min-h-[300px]">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-black/20 backdrop-blur-[2px]">
                    <div className="relative mb-4">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-2 border-purple-500/20 border-t-purple-500 rounded-full"
                      />
                      <Sparkles className="absolute inset-0 m-auto w-4 h-4 text-purple-400 animate-pulse" />
                    </div>
                    <p className="text-sm font-mono text-purple-400 animate-pulse uppercase tracking-[0.2em]">Analyzing Buffers...</p>
                    <p className="mt-2 text-xs text-slate-600 font-mono tracking-tight max-w-[200px]">
                      Querying Hugging Face inference endpoints for scene description
                    </p>
                  </div>
                ) : description ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                      <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">Inference Complete</span>
                    </div>
                    <p className="text-lg md:text-xl font-mono text-slate-300 leading-relaxed font-light lowercase">
                      <span className="text-purple-500 mr-2">➜</span>
                      {description}
                    </p>
                    <div className="pt-6 border-t border-white/5">
                      <p className="text-[10px] font-mono text-slate-600 uppercase tracking-widest mb-4">Inference Details</p>
                      <div className="grid grid-cols-1 gap-2">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-white/2 border border-white/5">
                          <span className="text-[10px] font-mono text-slate-500">Model</span>
                          <span className="text-[10px] font-mono text-purple-400 text-right">Gemini 3 Flash</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-white/2 border border-white/5">
                          <span className="text-[10px] font-mono text-slate-500">Service</span>
                          <span className="text-[10px] font-mono text-green-500 text-right uppercase">Google GenAI</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-30">
                    <Terminal className="w-12 h-12 mb-4 text-slate-700" />
                    <p className="text-xs font-mono text-slate-700 uppercase tracking-widest text-center">Await Payload...</p>
                  </div>
                )}
              </div>

              {/* Bottom padding for mobile if needed */}
              <div className="p-4 bg-black/20 border-t border-white/5">
                {!description && image && !loading && (
                   <button
                   onClick={generateDescription}
                   className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-mono uppercase tracking-widest transition-all transform active:scale-95 shadow-lg shadow-purple-500/20"
                 >
                   Execute Analysis
                 </button>
                )}
                {description && (
                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-400 border border-white/5 rounded-xl text-[10px] font-mono uppercase tracking-widest transition-all"
                  >
                    Flush Cache & Reset
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer info */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-24 pt-8 border-t border-white/5 text-center flex flex-col items-center gap-4"
        >
          <div className="flex items-center gap-6 text-slate-500">
             <a href="https://ai.google.dev/gemini-api/docs" target="_blank" rel="noreferrer" className="text-[10px] font-mono uppercase hover:text-purple-400 transition-colors tracking-widest flex items-center gap-2">
                <Sparkles className="w-3 h-3" />
                Google Gemini API
             </a>
             <span className="w-1 h-1 rounded-full bg-white/10" />
             <a href="#" className="text-[10px] font-mono uppercase hover:text-purple-400 transition-colors tracking-widest flex items-center gap-2">
                <AlertCircle className="w-3 h-3" />
                System Health
             </a>
          </div>
          <p className="text-[9px] text-slate-600 uppercase tracking-[0.3em] font-mono">
            VisionPrompt System v1.1.0 • Optimized for Gemini Multi-Modal Synthesis
          </p>
        </motion.footer>
      </main>
    </div>
  );
}
