
import React, { useState, useEffect } from 'react';
import { ConfigPanel } from './components/DetailView';
import { constructGeminiPrompt, generateThumbnailImage, generateCarouselContent } from './services/geminiService';
import { ThumbnailConfig, GeneratedResult, SocialConfig } from './types';
import { INITIAL_CONFIG } from './constants';
import { Download, Copy, Check, Code, Image as ImageIcon, Monitor, Smartphone, Square } from 'lucide-react';
import { TwitterRenderer, DarkModeRenderer, NotepadRenderer } from './components/SocialRenderers';
import html2canvas from 'html2canvas';

export default function App() {
  // Thumbnail State
  const [config, setConfig] = useState<ThumbnailConfig>(INITIAL_CONFIG);
  const [result, setResult] = useState<GeneratedResult>({ image_url: null, final_prompt: '', json_data: null });
  
  // Social State
  const [socialConfig, setSocialConfig] = useState<SocialConfig>({
      topic: '',
      coach_name: '',
      coach_handle: '',
      selected_template: 'twitter_thread'
  });
  const [socialResult, setSocialResult] = useState<any>(null);

  // Global UI State
  const [mode, setMode] = useState<'thumbnail' | 'social'>('thumbnail');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Update prompt preview when config changes (Thumbnail Mode)
  useEffect(() => {
    if (mode === 'thumbnail') {
        const prompt = constructGeminiPrompt(config);
        setResult(prev => ({ ...prev, final_prompt: prompt, json_data: config }));
    }
  }, [config, mode]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
        if (mode === 'thumbnail') {
            const prompt = constructGeminiPrompt(config);
            const imgUrl = await generateThumbnailImage(
                prompt, 
                config.aspect_ratio, 
                config.reference_images,
                config.style_reference_images
            );
            setResult({
                image_url: imgUrl,
                final_prompt: prompt,
                json_data: config
            });
        } else {
            // Social Generation
            const jsonContent = await generateCarouselContent(socialConfig);
            setSocialResult(jsonContent);
        }
    } catch (error) {
        alert("Generation failed. Check API Key.");
        console.error(error);
    } finally {
        setIsGenerating(false);
    }
  };

  const copyPrompt = () => {
    const textToCopy = mode === 'thumbnail' 
        ? result.final_prompt 
        : `Topic: ${socialConfig.topic}. Template: ${socialConfig.selected_template}. JSON: ${JSON.stringify(socialResult || {})}`;
        
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCarouselImages = async () => {
      const elements = document.querySelectorAll('.social-slide-node');
      if (elements.length === 0) return;

      for (let i = 0; i < elements.length; i++) {
          const el = elements[i] as HTMLElement;
          try {
              const canvas = await html2canvas(el, { 
                  backgroundColor: null,
                  scale: 2 // Better resolution
              });
              
              const link = document.createElement('a');
              link.download = `${socialConfig.topic.replace(/\s+/g, '_')}_slide_${i+1}.png`;
              link.href = canvas.toDataURL('image/png');
              link.click();
          } catch (err) {
              console.error("Screenshot failed for slide " + i, err);
          }
      }
  };

  return (
    <div className="h-screen w-screen bg-black text-white flex overflow-hidden font-sans">
      
      {/* Left Panel: Configuration */}
      <ConfigPanel 
        config={config} 
        setConfig={setConfig} 
        socialConfig={socialConfig}
        setSocialConfig={setSocialConfig}
        mode={mode}
        setMode={setMode}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      {/* Right Panel: Preview & Results */}
      <div className="flex-1 flex flex-col h-full relative bg-neutral-950">
         {/* Header */}
         <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-8 bg-black/50 backdrop-blur-md">
            <h1 className="font-bold tracking-tight text-neutral-400">Preview Workspace</h1>
            {mode === 'thumbnail' && (
                <div className="flex bg-neutral-900 rounded-lg p-1 border border-neutral-800">
                    {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                        <button 
                            key={ratio}
                            onClick={() => setConfig({ ...config, aspect_ratio: ratio })}
                            className={`p-2 rounded transition-all flex items-center gap-2 text-xs font-bold ${config.aspect_ratio === ratio ? 'bg-neutral-800 text-white shadow' : 'text-neutral-500 hover:text-neutral-300'}`}
                        >
                            {ratio === '16:9' && <Monitor size={14} />}
                            {ratio === '9:16' && <Smartphone size={14} />}
                            {ratio === '1:1' && <Square size={14} />}
                            {ratio}
                        </button>
                    ))}
                </div>
            )}
         </header>

         {/* Main Preview Area */}
         <div className="flex-1 p-8 flex flex-col items-center justify-center overflow-y-auto">
            
            {mode === 'thumbnail' ? (
                /* THUMBNAIL PREVIEW */
                <div className={`relative w-full max-w-4xl bg-neutral-900 rounded-xl border-2 border-neutral-800 shadow-2xl flex items-center justify-center overflow-hidden group transition-all duration-500 ${
                    config.aspect_ratio === '9:16' ? 'aspect-[9/16] max-h-[80vh] w-auto' : 
                    config.aspect_ratio === '1:1' ? 'aspect-square max-h-[80vh] w-auto' : 
                    'aspect-video'
                }`}>
                    {result.image_url ? (
                        <img src={result.image_url} className="w-full h-full object-contain bg-black" alt="Result" />
                    ) : (
                        <div className="flex flex-col items-center text-neutral-700">
                            <ImageIcon size={64} strokeWidth={1} />
                            <p className="mt-4 font-medium">Generated Thumbnail will appear here</p>
                        </div>
                    )}
                    
                    {isGenerating && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-red"></div>
                            <p className="mt-4 text-brand-red font-mono text-sm animate-pulse">Rendering Pixels...</p>
                        </div>
                    )}
                </div>
            ) : (
                /* SOCIAL CAROUSEL PREVIEW */
                <div className="w-full h-full flex items-center justify-start overflow-x-auto px-4">
                    {socialResult ? (
                        <>
                            {socialConfig.selected_template === 'twitter_thread' && <TwitterRenderer data={socialResult} profilePic={socialConfig.profile_pic} />}
                            {socialConfig.selected_template === 'dark_mode_checklist' && <DarkModeRenderer data={socialResult} />}
                            {socialConfig.selected_template === 'notepad_reminder' && <NotepadRenderer data={socialResult} />}
                        </>
                    ) : (
                         <div className="flex flex-col items-center text-neutral-700 w-full">
                            <ImageIcon size={64} strokeWidth={1} />
                            <p className="mt-4 font-medium">Generated Carousel Slides will appear here</p>
                        </div>
                    )}

                    {isGenerating && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                            <p className="mt-4 text-blue-500 font-mono text-sm animate-pulse">Drafting Content...</p>
                        </div>
                    )}
                </div>
            )}

            {/* Action Bar */}
            {mode === 'thumbnail' && result.image_url && (
                <div className="flex gap-4 mt-8">
                    <a 
                        href={result.image_url} 
                        download={`thumbnail-${Date.now()}.png`}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                    >
                        <Download size={18} /> Download Image
                    </a>
                </div>
            )}
            
            {mode === 'social' && socialResult && (
                <div className="flex gap-4 mt-8">
                    <button
                        onClick={downloadCarouselImages}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(37,99,235,0.2)]"
                    >
                        <Download size={18} /> Download All Slides
                    </button>
                </div>
            )}
         </div>

         {/* Bottom Prompt Bar (Both Modes) */}
         <div className="h-32 border-t border-neutral-800 bg-black p-4 flex gap-4 shrink-0">
             <div className="flex-1 bg-neutral-900 rounded-lg border border-neutral-800 p-3 relative group">
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-neutral-500">
                        <Code size={14} />
                        <span className="text-[10px] uppercase font-bold">
                            {mode === 'thumbnail' ? 'Final Image Prompt' : 'System Prompt & Data'}
                        </span>
                    </div>
                    <button onClick={copyPrompt} className="text-neutral-400 hover:text-white">
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                </div>
                <textarea 
                    readOnly 
                    value={
                        mode === 'thumbnail' 
                        ? result.final_prompt 
                        : socialResult ? JSON.stringify(socialResult, null, 2) : 'No data generated yet...'
                    }
                    className="w-full h-16 bg-transparent text-neutral-400 text-xs font-mono resize-none focus:outline-none"
                />
             </div>
         </div>
      </div>
    </div>
  );
}
