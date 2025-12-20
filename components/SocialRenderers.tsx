
import React from 'react';
import { TwitterSlide, DarkModeSlide, NotepadSlide } from '../types';
import { MessageCircle, Repeat2, Heart, Share, Bookmark, CheckCircle, Circle, Info, MoreHorizontal, ArrowDown, Wifi } from 'lucide-react';

interface RendererProps {
    data: any;
    profilePic?: string;
}

// --- 1. TWITTER / X RENDERER ---
export const TwitterRenderer: React.FC<RendererProps> = ({ data, profilePic }) => {
    return (
        <div className="flex gap-4 overflow-x-auto pb-4">
            {data.slides?.map((slide: TwitterSlide, idx: number) => {
                // Safety: AI might flatten the object or omit content. 
                const content = slide.content || {}; 
                
                return (
                <div 
                    key={idx} 
                    id={`social-slide-${idx}`}
                    className="social-slide-node flex-shrink-0 w-[320px] aspect-[4/5] bg-[#E6ECF0] p-4 flex flex-col justify-center items-center font-sans text-black relative overflow-hidden rounded-xl shadow-lg"
                >
                    {slide.type === 'tweet_main_hook' && (
                        <div className="bg-white p-6 rounded-xl w-full shadow-sm border border-gray-200">
                             <div className="flex items-start gap-3 mb-3">
                                <img src={profilePic || "https://github.com/shadcn.png"} alt="pfp" className="w-12 h-12 rounded-full object-cover" />
                                <div>
                                    <div className="font-bold text-base leading-tight">{content.profile_name || "Name"}</div>
                                    <div className="text-gray-500 text-sm">{content.handle || "@handle"} · {content.time_posted || "Just now"}</div>
                                </div>
                                <MoreHorizontal className="ml-auto text-gray-400" size={16} />
                             </div>
                             <p className="text-lg whitespace-pre-wrap mb-4 leading-relaxed">
                                {content.tweet_body || "Tweet content loading..."}
                             </p>
                             <div className="flex justify-between text-gray-500 text-xs mt-4 border-t border-gray-100 pt-3">
                                <span className="flex items-center gap-1"><MessageCircle size={14}/> {content.stats?.replies || '0'}</span>
                                <span className="flex items-center gap-1"><Repeat2 size={14}/> {content.stats?.retweets || '0'}</span>
                                <span className="flex items-center gap-1"><Heart size={14}/> {content.stats?.likes || '0'}</span>
                                <span className="flex items-center gap-1"><Share size={14}/></span>
                             </div>
                        </div>
                    )}

                    {slide.type === 'tweet_reply_chain' && (
                        <div className="flex flex-col gap-0 relative w-full">
                            <div className="absolute left-[26px] top-12 bottom-12 w-0.5 bg-gray-300 z-0"></div>
                            
                            {/* Tweet 1 */}
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 relative z-10 mb-2">
                                <div className="flex gap-3">
                                    <img src={profilePic || "https://github.com/shadcn.png"} alt="pfp" className="w-8 h-8 rounded-full object-cover" />
                                    <div className="text-sm">
                                        <span className="font-bold mr-1">{content.profile_name || "Name"}</span>
                                        <span className="text-gray-500">{content.handle || "@handle"}</span>
                                        <p className="mt-1 text-sm">{content.reply_body_1}</p>
                                    </div>
                                </div>
                            </div>

                             {/* Tweet 2 */}
                             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 relative z-10">
                                <div className="flex gap-3">
                                    <img src={profilePic || "https://github.com/shadcn.png"} alt="pfp" className="w-8 h-8 rounded-full object-cover" />
                                    <div className="text-sm">
                                        <span className="font-bold mr-1">{content.profile_name || "Name"}</span>
                                        <span className="text-gray-500">{content.handle || "@handle"}</span>
                                        <p className="mt-1 text-sm">{content.reply_body_2}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {slide.type === 'tweet_cta_profile_card' && (
                        <div className="bg-white w-full h-full flex flex-col items-center justify-center p-8 text-center relative">
                            <img src={profilePic || "https://github.com/shadcn.png"} alt="pfp" className="w-24 h-24 rounded-full border-4 border-blue-50 mb-4 object-cover" />
                            <h3 className="font-bold text-xl">{content.profile_name || "Name"}</h3>
                            <p className="text-gray-500 mb-6">{content.handle || "@handle"}</p>
                            <p className="text-gray-800 mb-8 font-medium">{content.bio_text}</p>
                            <div className="w-full bg-[#1DA1F2] text-white py-3 rounded-full font-bold flex items-center justify-center gap-2">
                                {content.link_text || "Follow"}
                            </div>
                        </div>
                    )}
                </div>
            );
            })}
        </div>
    );
}


// --- 2. DARK MODE RENDERER ---
export const DarkModeRenderer: React.FC<RendererProps> = ({ data }) => {
    return (
        <div className="flex gap-4 overflow-x-auto pb-4">
            {data.slides?.map((slide: DarkModeSlide, idx: number) => {
                const content = slide.content || {};

                return (
                <div 
                    key={idx} 
                    id={`social-slide-${idx}`}
                    className="social-slide-node flex-shrink-0 w-[320px] aspect-[4/5] bg-[#121212] p-6 flex flex-col font-mono text-white border border-gray-800 rounded-xl shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-green-400"></div>
                    
                    {slide.type === 'checklist_hook' && (
                        <div className="flex flex-col h-full justify-center">
                            <div className="flex justify-between items-center mb-8 text-gray-500 text-xs uppercase tracking-[0.2em]">
                                <span>System Check</span>
                                <Wifi size={14} />
                            </div>
                            <div className="w-12 h-12 border border-cyan-500/30 rounded flex items-center justify-center text-cyan-400 mb-6 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
                                <Info size={24} />
                            </div>
                            <h2 className="text-xs text-green-400 mb-2 uppercase tracking-widest">{content.super_title || "CHECKLIST"}</h2>
                            <h1 className="text-3xl font-bold leading-tight mb-6">{content.main_headline || "Headline Loading..."}</h1>
                        </div>
                    )}

                    {slide.type === 'checklist_items' && (
                        <div className="flex flex-col h-full">
                             <h3 className="text-gray-400 uppercase text-xs tracking-widest mb-6 pt-4">{content.title || "Requirements"}</h3>
                             <div className="space-y-4">
                                {content.items?.map((item, i) => (
                                    <div key={i} className={`flex items-start gap-3 p-3 rounded border ${item.checked ? 'border-green-500/30 bg-green-900/10' : 'border-gray-800'}`}>
                                        <div className={`mt-0.5 ${item.checked ? 'text-green-400' : 'text-gray-600'}`}>
                                            {item.checked ? <CheckCircle size={18} /> : <Circle size={18} />}
                                        </div>
                                        <span className={`text-sm ${item.checked ? 'text-white' : 'text-gray-500'}`}>{item.text}</span>
                                    </div>
                                ))}
                             </div>
                        </div>
                    )}

                    {slide.type === 'score_reveal_cta' && (
                        <div className="flex flex-col h-full justify-center items-center text-center">
                            <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 mb-2">3+</div>
                            <p className="text-cyan-400 font-bold mb-8 uppercase text-sm tracking-widest">{content.score_text}</p>
                            
                            <p className="text-gray-300 mb-8 leading-relaxed px-2">{content.solution_text}</p>
                            
                            <div className="w-full border border-gray-700 p-4 rounded flex flex-col items-center justify-center gap-2">
                                <ArrowDown className="text-white animate-bounce" size={20} />
                                <span className="text-xs uppercase text-gray-500 tracking-widest">Action Required</span>
                                <div className="font-bold text-green-400">{content.cta_box}</div>
                            </div>
                        </div>
                    )}
                </div>
            );
            })}
        </div>
    )
}

// --- 3. NOTEPAD RENDERER ---
export const NotepadRenderer: React.FC<RendererProps> = ({ data }) => {
    return (
        <div className="flex gap-4 overflow-x-auto pb-4">
            {data.slides?.map((slide: NotepadSlide, idx: number) => {
                const content = slide.content || {};

                return (
                <div 
                    key={idx} 
                    id={`social-slide-${idx}`}
                    className="social-slide-node flex-shrink-0 w-[320px] aspect-[4/5] bg-[#fdfbf7] p-6 flex flex-col text-gray-800 relative overflow-hidden rounded-xl shadow-sm"
                >
                    {/* Paper Texture Overlay */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}></div>
                    
                    {slide.type === 'note_title' && (
                        <div className="font-sans text-gray-400 text-xs font-medium flex justify-between items-center mb-12">
                            <div className="flex items-center gap-1 text-brand-gold"><span className="text-xs">‹</span> {content.folder_name || "Notes"}</div>
                            <div>{content.date || "Today"}</div>
                        </div>
                    )}
                    
                    {slide.type === 'note_title' && (
                         <div className="font-hand text-4xl leading-snug mt-auto mb-auto px-2">
                            {content.note_headline || "Headline..."}
                         </div>
                    )}

                    {(slide.type === 'note_body_highlighted' || slide.type === 'note_cta') && (
                        <div className="font-hand text-2xl leading-relaxed mt-8 px-1 relative">
                            {content.text_block ? 
                                content.text_block.split(' ').map((word, i) => {
                                    // Clean the word for matching
                                    const cleanWord = word.replace(/[.,]/g, '');
                                    // Check if any highlighted phrase contains this word
                                    const isHighlighted = content.highlighted_words?.some(hw => hw.includes(cleanWord));
                                    return (
                                        <span key={i} className={isHighlighted ? "bg-yellow-100 px-1 rounded" : ""}>
                                            {word}{" "}
                                        </span>
                                    )
                                }) 
                            : (content.text || "")}
                            
                            {content.doodle_asset && (
                                <div className="absolute -bottom-20 right-0 opacity-80 rotate-12">
                                   <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.28 3.6-1.28 5.12 0 1.48 1.25 1.48 3.27 0 4.52-1.51 1.27-3.63 1.27-5.12 0-1.49-1.25-1.49-3.27 0-4.52z"></path><path d="M12 5.33v13.34"></path><path d="M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10z"></path></svg>
                                </div>
                            )}
                        </div>
                    )}

                    {slide.type === 'note_cta' && (
                        <div className="mt-auto">
                             <div className="flex justify-between px-8 mb-8">
                                 <div className="flex flex-col items-center gap-1 text-gray-400">
                                     <Share size={24} />
                                     <span className="text-[10px] font-sans">Share</span>
                                 </div>
                                 <div className="flex flex-col items-center gap-1 text-gray-400">
                                     <Bookmark size={24} />
                                     <span className="text-[10px] font-sans">Save</span>
                                 </div>
                             </div>
                             <div className="text-center font-sans text-xs text-gray-400 border-t border-gray-200 pt-4">
                                {content.ps_line}
                             </div>
                        </div>
                    )}
                </div>
            );
            })}
        </div>
    )
}
