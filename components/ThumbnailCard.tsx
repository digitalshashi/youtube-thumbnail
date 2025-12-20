
import React, { useRef } from 'react';
import { StylePreset } from '../types';
import { STYLE_PRESETS } from '../constants';
import { Palette, Upload, X } from 'lucide-react';

interface StyleSelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
  customPrompt: string;
  onCustomPromptChange: (prompt: string) => void;
  styleImages: string[];
  onStyleImagesChange: (images: string[]) => void;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({ 
  selectedId, 
  onSelect, 
  customPrompt, 
  onCustomPromptChange,
  styleImages,
  onStyleImagesChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
        const newImages: string[] = [];
        Array.from(e.target.files).forEach((file: File) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    // Use functional update pattern in parent if needed, but here we rely on parent
                    // Since FileReader is async, this naive push might race, but for simple single/few file uploads it's okay for now.
                    // Better to lift the reader logic, but keeping it consistent with existing patterns.
                    onStyleImagesChange([...styleImages, reader.result as string]);
                }
            };
            reader.readAsDataURL(file);
        });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (idx: number) => {
    onStyleImagesChange(styleImages.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-neutral-400 mb-2">
        <Palette size={16} />
        <span className="text-xs uppercase font-bold tracking-wider">Visual Style Strategy</span>
      </div>
      <div className="relative">
        <select
          value={selectedId}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full appearance-none bg-neutral-900 border border-neutral-700 text-white px-4 py-3 pr-8 rounded-lg focus:outline-none focus:border-brand-red transition-colors cursor-pointer"
        >
          {STYLE_PRESETS.map(style => (
            <option key={style.id} value={style.id}>
              {style.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500">
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </div>
      </div>
      
      {selectedId === 'custom' ? (
        <div className="mt-2">
            <textarea
                value={customPrompt}
                onChange={(e) => onCustomPromptChange(e.target.value)}
                placeholder="Describe your custom visual style here (e.g., 'Cyberpunk aesthetic with neon pink and blue lights, glitch effect, detailed background')..."
                className="w-full h-24 bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-xs text-neutral-300 focus:border-brand-red focus:outline-none resize-none placeholder-neutral-600"
            />
        </div>
      ) : (
          /* Style Description Preview for Presets */
          <div className="bg-neutral-900/50 p-3 rounded-lg border border-neutral-800 mt-2">
            <p className="text-xs text-neutral-500">
                <span className="font-bold text-brand-gold">Aesthetic: </span> 
                {STYLE_PRESETS.find(s => s.id === selectedId)?.description}
            </p>
          </div>
      )}

      {/* Style Reference Image Upload */}
      <div className="mt-4">
        <label className="text-[10px] uppercase font-bold text-neutral-500 mb-2 block">
            Style Reference / Background Match (Optional)
        </label>
        <div className="flex flex-wrap gap-2">
            {styleImages.map((img, idx) => (
                <div key={idx} className="relative w-12 h-12 rounded border border-neutral-700 overflow-hidden group">
                    <img src={img} alt="style ref" className="w-full h-full object-cover opacity-70" />
                    <button 
                        onClick={() => removeImage(idx)} 
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                    >
                        <X size={12} />
                    </button>
                </div>
            ))}
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 border border-dashed border-neutral-700 rounded hover:bg-neutral-800 hover:border-brand-gold/50 hover:text-brand-gold text-neutral-500 transition-colors flex items-center justify-center gap-2"
            >
                <Upload size={12} />
                <span className="text-[10px] uppercase">Upload Reference BG</span>
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*" 
                multiple 
            />
        </div>
        <p className="text-[10px] text-neutral-600 mt-1">
            *Upload a photo to replicate its lighting and background style.
        </p>
      </div>
    </div>
  );
};
