import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Plus, Play, MoreHorizontal } from 'lucide-react';
import { useStore } from '../store';
import { ChatMessage, Track } from '../types';

export const AiAssistant: React.FC = () => {
  const { chatHistory, addChatMessage, tracks, addPlaylist, playTrack } = useStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isTyping]);

  const generateResponse = async (userQuery: string) => {
    setIsTyping(true);
    
    // Simulate API Network Delay
    setTimeout(() => {
      let responseText = "";
      let suggestedPlaylist = undefined;
      const query = userQuery.toLowerCase();

      // Mock Intelligence Logic (This would be replaced by a real LLM call)
      if (query.includes('wedding') || query.includes('party')) {
        responseText = "For a wedding party, you need high energy but universal appeal. I've scanned your library and found some classics that work perfectly. I recommend starting with 'One More Time' and mixing into some modern disco vibes.";
        suggestedPlaylist = {
          name: "Wedding Peak Hour",
          tracks: tracks.filter(t => t.genre.includes('House') || t.genre.includes('Disco') || t.year < 2010).slice(0, 5)
        };
      } else if (query.includes('techno') || query.includes('dark') || query.includes('club')) {
        responseText = "Understood. Aiming for a warehouse atmosphere. I'm prioritizing tracks in the 128-135 BPM range with minor keys for that hypnotic feel.";
        suggestedPlaylist = {
          name: "Warehouse Techno",
          tracks: tracks.filter(t => t.bpm > 125 && (t.genre === 'Techno' || t.genre === 'Progressive House')).slice(0, 5)
        };
      } else if (query.includes('sunset') || query.includes('chill') || query.includes('lounge')) {
        responseText = "Sunset sessions call for emotional melodies and steady, relaxed grooves. I've pulled some Progressive House and Nu Disco tracks that fit that 'Golden Hour' vibe perfectly.";
        suggestedPlaylist = {
          name: "Sunset Vibes",
          tracks: tracks.filter(t => t.bpm < 128 && (t.genre === 'Nu Disco' || t.genre === 'Progressive House')).slice(0, 5)
        };
      } else {
        responseText = "I can definitely help with that. Could you tell me a bit more about the vibe? Are we looking for high energy, deep hypnotic grooves, or maybe some classics?";
      }

      const aiMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: responseText,
        suggestedPlaylist
      };

      addChatMessage(aiMsg);
      setIsTyping(false);
    }, 1500);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    };

    addChatMessage(userMsg);
    setInput('');
    generateResponse(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute top-[40%] -left-[10%] w-[400px] h-[400px] bg-accent/5 rounded-full blur-[80px]" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">Curator AI</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <p className="text-xs text-textMuted">Online • Connected to Music Knowledge Base</p>
            </div>
          </div>
        </div>
        <button className="text-textMuted hover:text-white transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 z-10">
        {chatHistory.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-4 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'assistant' ? 'bg-surfaceHighlight border border-primary/30 text-primary' : 'bg-surfaceHighlight border border-border text-textMuted'
            }`}>
              {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
            </div>

            {/* Bubble */}
            <div className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'assistant' 
                  ? 'bg-surface border border-border text-text rounded-tl-none shadow-sm' 
                  : 'bg-primary text-white rounded-tr-none shadow-md shadow-primary/10'
              }`}>
                {msg.content}
              </div>

              {/* Playlist Suggestion Card (if any) */}
              {msg.role === 'assistant' && msg.suggestedPlaylist && (
                 <div className="mt-1 w-full max-w-sm bg-surfaceHighlight/50 border border-border rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="p-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles size={14} className="text-accent" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">Suggested Playlist</span>
                      </div>
                      <button 
                        onClick={() => addPlaylist(msg.suggestedPlaylist!.name, false)}
                        className="text-[10px] bg-primary hover:bg-primaryHover text-white px-2 py-1 rounded transition-colors flex items-center gap-1"
                      >
                        <Plus size={10} /> Save
                      </button>
                    </div>
                    <div className="p-3">
                      <h4 className="text-sm font-bold text-white mb-2">{msg.suggestedPlaylist.name}</h4>
                      <div className="space-y-1">
                        {msg.suggestedPlaylist.tracks.map((track, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs group cursor-pointer hover:bg-white/5 p-1.5 rounded transition-colors" onClick={() => playTrack(track)}>
                            <div className="flex items-center gap-2 overflow-hidden">
                              <span className="text-textMuted w-3">{idx + 1}</span>
                              <div className="truncate">
                                <span className="text-text">{track.title}</span>
                                <span className="text-textMuted mx-1">-</span>
                                <span className="text-textMuted">{track.artist}</span>
                              </div>
                            </div>
                            <Play size={10} className="opacity-0 group-hover:opacity-100 text-primary" />
                          </div>
                        ))}
                      </div>
                    </div>
                 </div>
              )}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-4 max-w-3xl">
             <div className="w-8 h-8 rounded-full bg-surfaceHighlight border border-primary/30 text-primary flex items-center justify-center shrink-0">
                <Bot size={16} />
             </div>
             <div className="bg-surface border border-border px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
               <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce [animation-delay:-0.3s]"></span>
               <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce [animation-delay:-0.15s]"></span>
               <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce"></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 pt-2 z-10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask for a playlist, track suggestions, or mixing advice..."
            className="w-full bg-surface border border-border rounded-xl pl-4 pr-12 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-lg"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-2 bg-primary text-white rounded-lg hover:bg-primaryHover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="text-center mt-2">
           <p className="text-[10px] text-textMuted">Curator AI can make mistakes. Verify track compatibility manually.</p>
        </div>
      </div>
    </div>
  );
};