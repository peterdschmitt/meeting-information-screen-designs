/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Code, 
  Settings, 
  Send, 
  Plus, 
  Sidebar as SidebarIcon,
  Sparkles,
  Terminal,
  Cpu,
  RefreshCw,
  Download
} from 'lucide-react';
import { generateChatResponse, generateImageResponse, ModelType } from './services/geminiService';
import { View, Message, GeneratedImage } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<View>('chat');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Welcome to Valerius. You are exploring Obsidian Silence: a curated observation of monochrome materiality and volcanic forms. How may I assist your inquiry into the collection today?',
      timestamp: Date.now()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelType>('gemini-3-flash-preview');

  // Image State
  const [images, setImages] = useState<GeneratedImage[]>([
    {
      id: '1',
      url: 'https://images.unsplash.com/photo-1614850553900-5807e4d81223?q=80&w=2000&auto=format&fit=crop',
      prompt: 'Basalt Totem No. 4 - Volcanic Stone & Steel',
      timestamp: Date.now()
    },
    {
      id: '2',
      url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=2000&auto=format&fit=crop',
      prompt: 'Monolithic Fragment No. 12',
      timestamp: Date.now() - 100000
    },
    {
      id: '3',
      url: 'https://images.unsplash.com/photo-1515405290396-d9cd18da4017?q=80&w=2000&auto=format&fit=crop',
      prompt: 'Obsidian Void Study',
      timestamp: Date.now() - 200000
    }
  ]);
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Chat scroll ref
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await generateChatResponse(selectedModel, inputMessage);
      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response || 'No response received.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: 'Error: Failed to fetch response. Check API key configuration.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || isGeneratingImage) return;

    setIsGeneratingImage(true);
    try {
      const url = await generateImageResponse(imagePrompt);
      if (url) {
        const newImg: GeneratedImage = {
          id: Date.now().toString(),
          url,
          prompt: imagePrompt,
          timestamp: Date.now(),
        };
        setImages(prev => [newImg, ...prev]);
        setImagePrompt('');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-[#e5e5e7] font-sans overflow-hidden relative border-[1px] border-white/10">
      {/* Background Texture Decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-zinc-800/20 to-transparent rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-5%] left-[-5%] w-[300px] h-[300px] bg-amber-900/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col z-10">
        {/* Navigation Bar from Spec (Mapping spec labels to app views) */}
        <nav className="flex justify-between items-center px-12 py-8 z-20">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-serif italic tracking-tighter text-white">Valerius.</span>
            <span className="h-1 w-1 bg-amber-500 rounded-full"></span>
          </div>
          <div className="flex space-x-12 items-center">
            <div className="flex space-x-10 text-[10px] uppercase tracking-[0.3em] font-medium text-zinc-500">
              <button 
                onClick={() => setActiveView('chat')} 
                className={`hover:text-white transition-colors pb-1 ${activeView === 'chat' ? 'text-white border-b border-white/40' : ''}`}
              >
                Inference
              </button>
              <button 
                onClick={() => setActiveView('image')} 
                className={`hover:text-white transition-colors pb-1 ${activeView === 'image' ? 'text-white border-b border-white/40' : ''}`}
              >
                Exhibits
              </button>
              <button 
                onClick={() => setActiveView('json')} 
                className={`hover:text-white transition-colors pb-1 ${activeView === 'json' ? 'text-white border-b border-white/40' : ''}`}
              >
                Archive
              </button>
              <button 
                onClick={() => setActiveView('settings')} 
                className={`hover:text-white transition-colors pb-1 ${activeView === 'settings' ? 'text-white border-b border-white/40' : ''}`}
              >
                Studio
              </button>
            </div>
            <div className="h-10 w-[1px] bg-white/10 mx-4"></div>
            <button className="px-6 py-2 border border-white/20 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all">
              Inquire
            </button>
          </div>
        </nav>

        {/* Main Body with spec-specific grid and content */}
        <AnimatePresence mode="wait">
          <motion.main 
            key={activeView}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 grid grid-cols-12 gap-12 px-12 pb-12 overflow-hidden"
          >
            {activeView === 'chat' && (
              <>
                {/* Left Branding Section from Spec */}
                <div className="col-span-5 flex flex-col justify-center">
                  <div className="mb-6 flex items-center space-x-4">
                    <div className="w-8 h-[1px] bg-amber-600"></div>
                    <span className="text-[10px] uppercase tracking-[0.5em] text-amber-600 font-bold">Curated Selection 2024</span>
                  </div>
                  <h1 className="text-8xl font-serif leading-[0.9] text-white mb-8">
                    Obsidian <br />
                    <span className="italic font-light opacity-80">Silence</span>
                  </h1>
                  <p className="text-zinc-400 text-sm leading-relaxed max-w-[360px] mb-10 font-light translate-y-[-10px]">
                    An exploration into the depth of monochrome materials. Featuring handcrafted AI inference and architectural reasoning.
                  </p>
                  
                  <div className="space-y-6">
                    <div className="flex items-center space-x-8">
                      <div className="group cursor-pointer" onClick={() => setInputMessage("Explain the materiality of this exhibit.")}>
                        <span className="text-[11px] uppercase tracking-[0.2em] font-semibold border-b border-white pb-1 group-hover:text-amber-500 group-hover:border-amber-500 transition-all">Inquire Now</span>
                      </div>
                      <div className="flex -space-x-2">
                        <div className="w-8 h-8 rounded-full border border-white/20 bg-zinc-800 flex items-center justify-center text-[8px]">01</div>
                        <div className="w-8 h-8 rounded-full border border-white/20 bg-zinc-900 flex items-center justify-center text-[8px]">02</div>
                        <div className="w-8 h-8 rounded-full border border-white/20 bg-black flex items-center justify-center text-[8px]">03</div>
                      </div>
                    </div>

                    <div className="glass-panel p-1 pr-3 rounded-none flex items-end gap-2 border-white/5 max-w-[400px]">
                      <textarea 
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                        placeholder="Define your query..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-xs font-light resize-none p-4 max-h-32 placeholder:text-zinc-700"
                        rows={1}
                      />
                      <button 
                        onClick={handleSendMessage}
                        disabled={!inputMessage.trim() || isTyping}
                        className="p-3 border border-white/10 hover:bg-white hover:text-black transition-all mb-1 rounded-none shadow-2xl"
                      >
                        <Send size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Visual/Output Section from Spec */}
                <div className="col-span-7 flex flex-col justify-between overflow-hidden">
                  <div className="relative flex-1 bg-zinc-900/40 border border-white/5 overflow-hidden group flex flex-col">
                    <div className="flex-1 overflow-y-auto p-12 space-y-12 scrollbar-hide">
                      {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center">
                          <div className="w-64 h-96 border border-white/10 rotate-[15deg] transition-transform duration-700 hover:rotate-0 flex items-center justify-center bg-black/20">
                            <div className="w-48 h-72 bg-[#121212] border border-white/5 shadow-2xl relative">
                              <div className="absolute top-4 left-4 text-[8px] tracking-widest opacity-30 uppercase">Item Ref: 88-04</div>
                              <div className="absolute bottom-4 right-4 w-12 h-12 border border-white/10 rounded-full flex items-center justify-center">
                                <span className="text-[8px] opacity-20">GEMINI</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        messages.map((msg) => (
                          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-8 ${msg.role === 'user' ? 'bg-zinc-800/40 border border-white/5 max-w-[80%]' : 'bg-transparent border-l border-white/10 pl-12 max-w-full'}`}>
                               <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600 mb-4">{msg.role === 'user' ? 'Inquiry' : 'Manifest'}</div>
                               <p className="text-[13px] leading-relaxed font-light text-zinc-300 font-serif italic">{msg.content}</p>
                            </div>
                          </div>
                        ))
                      )}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="p-8 bg-transparent border-l border-amber-600/50 pl-12">
                            <div className="flex items-center gap-4">
                              <div className="w-2 h-2 bg-amber-600/50 rounded-full animate-pulse" />
                              <span className="text-[9px] uppercase tracking-[0.4em] text-amber-600 font-bold">Synthesizing...</span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>
                    
                    <div className="absolute bottom-8 left-8">
                      <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-500 mb-1">Current State</div>
                      <div className="text-xs tracking-widest font-serif italic">{isTyping ? 'Handshake Active' : 'Observation Mode'}</div>
                    </div>
                  </div>
                  
                  {/* Detailed Metadata from Spec */}
                  <div className="grid grid-cols-3 gap-6 pt-10">
                    <div className="border-l border-white/10 pl-6">
                      <div className="text-[9px] uppercase tracking-widest text-zinc-600 mb-2">Materiality</div>
                      <div className="text-[11px] font-medium tracking-wide">Volcanic Stone & Steel</div>
                    </div>
                    <div className="border-l border-white/10 pl-6">
                      <div className="text-[9px] uppercase tracking-widest text-zinc-600 mb-2">Availability</div>
                      <div className="text-[11px] font-medium tracking-wide text-amber-500">4 Units Remaining</div>
                    </div>
                    <div className="border-l border-white/10 pl-6">
                      <div className="text-[9px] uppercase tracking-widest text-zinc-600 mb-2">Dimensions</div>
                      <div className="text-[11px] font-medium tracking-wide">120cm x 45cm x 45cm</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeView === 'image' && (
              <div className="col-span-12 flex flex-col">
                <div className="flex justify-between items-end mb-12">
                  <div className="max-w-xl">
                    <div className="mb-4 flex items-center space-x-4">
                      <div className="w-8 h-[1px] bg-amber-600"></div>
                      <span className="text-[10px] uppercase tracking-[0.5em] text-amber-600 font-bold">Curated Synthesis</span>
                    </div>
                    <h1 className="text-7xl font-serif italic text-white mb-8 leading-tight">Visual <br /><span className="not-italic font-light opacity-60">Synthesis.</span></h1>
                    <div className="glass-panel p-1 pr-3 rounded-none flex items-center gap-2 border-white/10 w-full max-w-md">
                      <input 
                        type="text" 
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerateImage()}
                        placeholder="Define a visual concept..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-xs px-4 py-4 placeholder:text-zinc-700 font-light"
                      />
                      <button 
                        onClick={handleGenerateImage}
                        disabled={!imagePrompt.trim() || isGeneratingImage}
                        className="px-8 py-3 border border-white/10 hover:bg-white hover:text-black transition-all text-[10px] uppercase font-bold tracking-widest"
                      >
                        Materialize
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <div className="w-12 h-12 border border-white/10 rounded-full flex items-center justify-center mb-4">
                      <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                    </div>
                    <div className="text-[9px] uppercase tracking-[0.4em] text-zinc-600 mb-1">Archive Count</div>
                    <div className="text-2xl font-serif italic text-white">{images.length}</div>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-4 gap-12 overflow-y-auto pr-2 scrollbar-hide pb-12">
                  {images.map((img) => (
                    <div key={img.id} className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group border border-white/5">
                      <img src={img.url} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000" alt="" />
                      <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                         <div className="text-[8px] uppercase tracking-[0.2em] text-amber-500 mb-2">Exhibit Ref: {img.id.slice(-5)}</div>
                         <p className="text-[11px] font-serif italic text-zinc-100 leading-relaxed mb-6 line-clamp-3">"{img.prompt}"</p>
                         <button className="w-full py-3 border border-white/10 hover:bg-white hover:text-black transition-all text-[9px] uppercase tracking-widest">
                           Add to Collection
                         </button>
                      </div>
                    </div>
                  ))}
                  {isGeneratingImage && (
                    <div className="aspect-[3/4] bg-black/20 border border-dashed border-white/10 flex flex-col items-center justify-center animate-pulse gap-6 text-zinc-600">
                      <div className="w-16 h-16 border border-white/10 rounded-full flex items-center justify-center">
                        <RefreshCw className="animate-spin text-amber-600/50" size={20} />
                      </div>
                      <span className="text-[9px] uppercase tracking-[0.5em] font-medium text-zinc-700">Synthesizing Material...</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeView === 'json' && (
               <div className="col-span-12 grid grid-cols-12 gap-12">
                  <div className="col-span-4 flex flex-col justify-center">
                    <div className="mb-6 flex items-center space-x-4">
                      <div className="w-8 h-[1px] bg-amber-600"></div>
                      <span className="text-[10px] uppercase tracking-[0.5em] text-amber-600 font-bold">Logical Archive</span>
                    </div>
                    <h1 className="text-7xl font-serif leading-[1.1] text-white italic mb-8">Structured <br /><span className="not-italic font-light opacity-50">Archive.</span></h1>
                    <p className="text-zinc-500 text-sm leading-relaxed mb-10 font-light">
                      Extracting core logical entities from unstructured datasets. Preserving the geometry of data with handcrafted JSON schemas.
                    </p>
                    <button className="w-fit px-10 py-4 border border-white/10 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all">
                      Begin Extraction
                    </button>
                  </div>
                  <div className="col-span-8 flex flex-col">
                    <div className="flex-1 glass-panel bg-black/40 border-white/5 p-12 overflow-hidden flex flex-col shadow-inner">
                       <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                          <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-600">Data Geometry</span>
                          <span className="text-[9px] uppercase tracking-[0.2em] text-amber-600">v1.2.0-STABLE</span>
                       </div>
                       <pre className="flex-1 overflow-y-auto text-[11px] font-mono text-zinc-500 leading-relaxed scrollbar-hide">
{`{
  "entity": "Architectural Synthesis",
  "archetype": "Brutalist Minimalism",
  "materials": [
    "Volcanic Basalt",
    "Reinforced Steel",
    "Hand-poured Concrete"
  ],
  "coordinates": {
    "lat": 59.3293,
    "long": 18.0686
  },
  "status": "Archived"
}`}
                       </pre>
                    </div>
                  </div>
               </div>
            )}

            {activeView === 'settings' && (
               <div className="col-span-12 flex flex-col items-center justify-center">
                  <div className="max-w-2xl w-full">
                    <div className="mb-12 text-center md:text-left">
                      <div className="mb-6 flex items-center justify-center md:justify-start space-x-4">
                        <div className="w-8 h-[1px] bg-amber-600"></div>
                        <span className="text-[10px] uppercase tracking-[0.5em] text-amber-600 font-bold">Kernel Configuration</span>
                      </div>
                      <h1 className="text-8xl font-serif text-white italic mb-12">Studio.</h1>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-12 border-t border-white/5 pt-12">
                        <div className="space-y-4">
                           <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Synthesis Model</div>
                           <select 
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value as ModelType)}
                            className="w-full bg-transparent border border-white/10 p-4 text-[11px] uppercase tracking-widest focus:ring-1 focus:ring-amber-500"
                           >
                             <option value="gemini-3-flash-preview">Flash Pro v3.0</option>
                             <option value="gemini-3.1-pro-preview">Deep Reasoning v3.1</option>
                           </select>
                        </div>
                        <div className="space-y-4">
                           <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">Entropy Level</div>
                           <input type="range" className="w-full h-0.5 bg-zinc-800 appearance-none accent-amber-600 cursor-pointer" />
                        </div>
                    </div>
                  </div>
               </div>
            )}
          </motion.main>
        </AnimatePresence>

        {/* Decorative Progress Bar from Spec */}
        <div className="h-[1px] w-full bg-white/5 flex">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: isTyping || isGeneratingImage ? '40%' : '100%' }}
            className={`h-full bg-amber-600 transition-all duration-1000 ${isTyping || isGeneratingImage ? 'animate-pulse' : ''}`}
          />
        </div>

        {/* Bottom Status Bar from Spec */}
        <footer className="flex justify-between items-center px-12 py-8 text-[9px] uppercase tracking-[0.3em] text-zinc-600 z-10 bg-[#050505]">
          <div className="flex space-x-8">
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 bg-amber-500 rounded-full"></span>
              Stockholm, SE
            </span>
            <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} CET</span>
          </div>
          <div className="flex space-x-12">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Information</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Sale</span>
            <span className="text-zinc-500">Scroll to Explore v</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-300 group ${
        active 
          ? 'bg-white/5 border border-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.02)] translate-x-1' 
          : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className={`${active ? 'text-amber-600' : 'text-zinc-700 group-hover:text-zinc-500'} transition-all`}>
          {icon}
        </div>
        <span className="text-[11px] uppercase tracking-[0.2em] font-medium">{label}</span>
      </div>
      {active && <div className="w-1 h-1 bg-amber-600 rounded-full shadow-[0_0_8px_rgba(217,119,6,0.5)]" />}
    </button>
  );
}

function SuggestionButton({ onClick, label }: { onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className="text-left px-5 py-4 rounded-lg border border-white/5 hover:border-amber-600/50 hover:bg-white/5 transition-all bg-white/5 text-[10px] uppercase tracking-widest font-medium text-zinc-500 hover:text-white shadow-xl"
    >
      {label}
    </button>
  );
}

function SettingGroup({ label, children }: { label: string, children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-2 h-[1px] bg-amber-600"></div>
        <label className="micro-label opacity-70">{label}</label>
      </div>
      {children}
    </div>
  );
}

function ModelOption({ active, onClick, label, desc }: { active: boolean, onClick: () => void, label: string, desc: string }) {
  return (
    <button 
      onClick={onClick}
      className={`p-6 rounded-lg border text-left transition-all relative overflow-hidden group ${
        active 
          ? 'border-amber-600/50 bg-amber-600/5 shadow-[0_0_30px_rgba(217,119,6,0.05)]' 
          : 'border-white/5 bg-white/5 hover:border-white/20'
      }`}
    >
      {active && <div className="absolute top-0 left-0 w-1 h-full bg-amber-600" />}
      <p className={`text-xs font-bold uppercase tracking-widest ${active ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>{label}</p>
      <p className="text-[10px] text-zinc-600 mt-2 leading-relaxed font-light">{desc}</p>
    </button>
  );
}

function RangeInput({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <span className="text-xs font-medium tracking-wide text-zinc-300">{label}</span>
        <p className="text-[9px] text-zinc-600 font-mono tracking-tighter uppercase whitespace-nowrap">Adjustment Parameter [0.00 - 1.00]</p>
      </div>
      <div className="flex items-center gap-6">
        <input type="range" className="w-40 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-amber-600 hover:accent-amber-500 transition-all" />
        <span className="text-[10px] font-mono w-10 text-right font-bold text-amber-600 bg-white/5 px-2 py-1 rounded ring-1 ring-white/10">{value}</span>
      </div>
    </div>
  );
}
