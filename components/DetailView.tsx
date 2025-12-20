
import React, { useRef, useState } from 'react';
import { ThumbnailConfig, SocialConfig, SocialTemplate } from '../types';
import { analyzeVideoPlan, refineVideoConcept } from '../services/geminiService';
import { StyleSelector } from './ThumbnailCard';
import { Sparkles, Type, Upload, X, Image as ImageIcon, Youtube, Search, Layout, Layers, User, Wand2 } from 'lucide-react';

interface ConfigPanelProps {
  config: ThumbnailConfig;
  setConfig: React.Dispatch<React.SetStateAction<ThumbnailConfig>>;
  socialConfig: SocialConfig;
  setSocialConfig: React.Dispatch<React.SetStateAction<SocialConfig>>;
  mode: 'thumbnail' | 'social';
  setMode: React.Dispatch<React.SetStateAction<'thumbnail' | 'social'>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ 
    config, setConfig, 
    socialConfig, setSocialConfig,
    mode, setMode,
    onGenerate, isGenerating 
}) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [refining, setRefining] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!config.video_title && !config.channel_name) return;
    setAnalyzing(true);
    try {
      const plan = await analyzeVideoPlan(config.video_title, config.channel_name, config.video_url);
      setConfig(prev => ({
        ...prev,
        ...plan
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRefineConcept = async () => {
    if (!config.video_title) return;
    setRefining(true);
    try {
        const refined = await refineVideoConcept(config.video_title);
        setConfig(prev => ({ ...prev, video_title: refined }));
    } catch(e) {
        console.error(e);
    } finally {
        setRefining(false);
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
        Array.from(e.target.files).forEach((file: File) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    if (mode === 'thumbnail') {
                        setConfig(prev => ({
                            ...prev,
                            reference_images: [...prev.reference_images, reader.result as string]
                        }));
                    } else {
                        setSocialConfig(prev => ({
                            ...prev,
                            profile_pic: reader.result as string
                        }));
                    }
                }
            };
            reader.readAsDataURL(file);
        });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    setConfig(prev => ({
        ...prev,
        reference_images: prev.reference_images.filter((_, i) => i !== idx)
    }));
  };

  const handleStyleImagesChange = (images: string[]) => {
    setConfig(prev => ({
        ...prev,
        style_reference_images: images
    }));
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0a0a0a] border-r border-neutral-800 p-6 flex flex-col gap-6 w-full max-w-md shrink-0">
      
      {/* MODE SWITCHER */}
      <div className="bg-neutral-900 p-1 rounded-lg flex gap-1 mb-2">
        <button 
            onClick={() => setMode('thumbnail')}
            className={`flex-1 py-2 px-3 rounded text-xs font-bold flex items-center justify-center gap-2 transition-all ${mode === 'thumbnail' ? 'bg-neutral-800 text-white shadow' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
            <Youtube size={14} />
            Thumbnail
        </button>
        <button 
            onClick={() => setMode('social')}
            className={`flex-1 py-2 px-3 rounded text-xs font-bold flex items-center justify-center gap-2 transition-all ${mode === 'social' ? 'bg-neutral-800 text-white shadow' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
            <Layers size={14} />
            Social Carousel
        </button>
      </div>

      {mode === 'thumbnail' ? (
        /* --- THUMBNAIL MODE --- */
        <>
            {/* 1. Input Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white uppercase tracking-widest">1. Video Context</h2>
                    <div className="bg-brand-red/10 text-brand-red p-1.5 rounded">
                        <Youtube size={18} />
                    </div>
                </div>
                
                <div className="space-y-3">
                    <input
                        type="text"
                        placeholder="Paste YouTube URL..."
                        value={config.video_url}
                        onChange={(e) => setConfig({ ...config, video_url: e.target.value })}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-white focus:border-brand-red focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder="Channel Name"
                            value={config.channel_name}
                            onChange={(e) => setConfig({ ...config, channel_name: e.target.value })}
                            className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-white focus:border-brand-red focus:outline-none"
                        />
                         <div className="relative col-span-1">
                            <input
                                type="text"
                                placeholder="Concept / Title"
                                value={config.video_title}
                                onChange={(e) => setConfig({ ...config, video_title: e.target.value })}
                                className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-white focus:border-brand-red focus:outline-none pr-8"
                            />
                            <button 
                                onClick={handleRefineConcept}
                                disabled={refining || !config.video_title}
                                className={`absolute right-2 top-2 p-1 rounded hover:bg-neutral-700 ${refining ? 'text-neutral-500' : 'text-brand-gold'}`}
                                title="AI Polish Concept"
                            >
                                <Wand2 size={14} className={refining ? 'animate-spin' : ''} />
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={handleAnalyze}
                        disabled={analyzing || !config.video_title}
                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${
                            analyzing ? 'bg-neutral-800 text-neutral-500' : 'bg-neutral-800 hover:bg-neutral-700 text-brand-gold border border-brand-gold/20'
                        }`}
                    >
                        {analyzing ? <span className="animate-pulse">Analyzing Channel...</span> : (
                            <>
                                <Sparkles size={16} />
                                Analyze & Plan Concept
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* 2. Strategy Section */}
            <div className="space-y-6 border-t border-neutral-800 pt-6">
                <h2 className="text-sm font-bold text-white uppercase tracking-widest">2. Strategy & Assets</h2>

                {/* Style Selector */}
                <StyleSelector 
                    selectedId={config.selected_style_id} 
                    onSelect={(id) => setConfig({ ...config, selected_style_id: id })}
                    customPrompt={config.custom_style_prompt}
                    onCustomPromptChange={(val) => setConfig({ ...config, custom_style_prompt: val })}
                    styleImages={config.style_reference_images}
                    onStyleImagesChange={handleStyleImagesChange}
                />

                {/* Hook Text */}
                <div>
                    <div className="flex items-center gap-2 text-neutral-400 mb-2">
                        <Type size={16} />
                        <span className="text-xs uppercase font-bold tracking-wider">Hook Lines (3 Max)</span>
                    </div>
                    <div className="space-y-2">
                        {config.hook_text_lines.map((line, idx) => (
                            <input
                                key={idx}
                                value={line.content}
                                onChange={(e) => {
                                    const newLines = [...config.hook_text_lines];
                                    newLines[idx].content = e.target.value;
                                    setConfig({ ...config, hook_text_lines: newLines });
                                }}
                                placeholder={`Hook Line ${idx + 1}`}
                                className={`w-full bg-neutral-900 border border-neutral-800 rounded p-2 text-sm focus:border-brand-red focus:outline-none ${
                                    line.emphasis === 'strong' ? 'text-brand-red font-bold' : 'text-neutral-300'
                                }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Creator Details (Auto + Manual) */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-neutral-400">
                            <Search size={16} />
                            <span className="text-xs uppercase font-bold tracking-wider">Creator Details</span>
                        </div>
                    </div>
                    
                    <textarea
                        value={config.character_description}
                        onChange={(e) => setConfig({ ...config, character_description: e.target.value })}
                        className="w-full h-20 bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-xs text-neutral-300 mb-3 focus:border-brand-red focus:outline-none resize-none"
                        placeholder="Describe the creator..."
                    />

                    {/* Image Upload */}
                    <div className="flex flex-wrap gap-2">
                        {config.reference_images.map((img, idx) => (
                            <div key={idx} className="relative w-16 h-16 rounded-md overflow-hidden group border border-neutral-700">
                                <img src={img} alt="ref" className="w-full h-full object-cover" />
                                <button onClick={() => removeImage(idx)} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
                                    <X size={12} />
                                </button>
                            </div>
                        ))}
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-16 h-16 border border-dashed border-neutral-700 rounded-md flex flex-col items-center justify-center text-neutral-500 hover:border-brand-red hover:text-brand-red transition-colors"
                        >
                            <Upload size={14} />
                            <span className="text-[8px] mt-1 uppercase">Upload</span>
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" multiple />
                    </div>
                </div>
            </div>
        </>
      ) : (
        /* --- SOCIAL CAROUSEL MODE --- */
        <>
            <div className="space-y-6">
                <div className="space-y-4">
                     <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-white uppercase tracking-widest">1. Carousel Topic</h2>
                        <div className="bg-blue-500/10 text-blue-400 p-1.5 rounded">
                            <Layout size={18} />
                        </div>
                    </div>
                    <input
                        type="text"
                        placeholder="Topic (e.g. 'Unfelt Emotions', 'How to Code')..."
                        value={socialConfig.topic}
                        onChange={(e) => setSocialConfig({ ...socialConfig, topic: e.target.value })}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                </div>

                <div className="space-y-4 border-t border-neutral-800 pt-6">
                    <h2 className="text-sm font-bold text-white uppercase tracking-widest">2. Visual Theme</h2>
                    <div className="grid grid-cols-3 gap-2">
                        {(['twitter_thread', 'dark_mode_checklist', 'notepad_reminder'] as const).map((t) => (
                            <button
                                key={t}
                                onClick={() => setSocialConfig({...socialConfig, selected_template: t})}
                                className={`p-2 rounded border text-[10px] font-bold uppercase tracking-wide transition-all ${socialConfig.selected_template === t ? 'bg-neutral-800 border-white text-white' : 'border-neutral-800 text-neutral-500 hover:border-neutral-600'}`}
                            >
                                {t.replace(/_/g, ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 border-t border-neutral-800 pt-6">
                    <h2 className="text-sm font-bold text-white uppercase tracking-widest">3. Creator Info</h2>
                    <div className="flex gap-4 items-start">
                         <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-700 flex items-center justify-center overflow-hidden cursor-pointer hover:border-white transition-colors shrink-0"
                         >
                            {socialConfig.profile_pic ? (
                                <img src={socialConfig.profile_pic} alt="pfp" className="w-full h-full object-cover" />
                            ) : (
                                <User size={16} className="text-neutral-500" />
                            )}
                         </div>
                         <div className="space-y-2 flex-1">
                            <input
                                type="text"
                                placeholder="Name (e.g. John Doe)"
                                value={socialConfig.coach_name}
                                onChange={(e) => setSocialConfig({ ...socialConfig, coach_name: e.target.value })}
                                className="w-full bg-neutral-900 border border-neutral-800 rounded p-2 text-xs focus:border-blue-500 focus:outline-none"
                            />
                             <input
                                type="text"
                                placeholder="Handle (e.g. @johndoe)"
                                value={socialConfig.coach_handle}
                                onChange={(e) => setSocialConfig({ ...socialConfig, coach_handle: e.target.value })}
                                className="w-full bg-neutral-900 border border-neutral-800 rounded p-2 text-xs focus:border-blue-500 focus:outline-none"
                            />
                         </div>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>
            </div>
        </>
      )}

      {/* Generate Button */}
      <div className="mt-auto pt-6">
         <button
            onClick={onGenerate}
            disabled={isGenerating}
            className={`w-full py-4 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                mode === 'thumbnail' 
                ? 'bg-brand-red hover:bg-red-700 shadow-brand-red/20 text-white'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20 text-white'
            }`}
        >
            {isGenerating ? 'Generating...' : (
                <>
                    <Sparkles size={20} />
                    {mode === 'thumbnail' ? 'GENERATE THUMBNAIL' : 'GENERATE CAROUSEL'}
                </>
            )}
        </button>
      </div>
    </div>
  );
};
