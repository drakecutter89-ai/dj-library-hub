import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { LibraryTable } from './components/LibraryTable';
import { PlayerBar } from './components/PlayerBar';
import { Dashboard } from './components/Dashboard';
import { ExportModal } from './components/ExportModal';
import { ImportModal } from './components/ImportModal';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { AiAssistant } from './components/AiAssistant';
import { useStore } from './store';
import { ViewState, Track } from './types';
import { Search, Filter, FolderPlus, Settings, Sparkles } from 'lucide-react';
import { Button } from './components/ui/Button';

const Header: React.FC = () => {
  const { searchQuery, setSearchQuery, view, openModal, selectedPlaylistId, playlists } = useStore();

  const currentPlaylistName = selectedPlaylistId 
    ? playlists.find(p => p.id === selectedPlaylistId)?.name 
    : null;

  return (
    <div className="h-16 bg-surface border-b border-border flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
          {view === ViewState.DASHBOARD && 'Dashboard'}
          {view === ViewState.LIBRARY && !selectedPlaylistId && 'Collection'}
          {view === ViewState.LIBRARY && selectedPlaylistId && currentPlaylistName}
          {view === ViewState.AI_ASSISTANT && (
            <>
              <Sparkles className="text-primary" size={20} />
              AI Curator
            </>
          )}
          {view === ViewState.SETTINGS && 'Settings'}
        </h2>
        
        {view === ViewState.LIBRARY && (
          <div className="relative max-w-md w-full ml-4 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search artists, tracks, genres..." 
              className="w-full h-9 bg-background border border-border rounded-md pl-10 pr-4 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all placeholder:text-zinc-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {view === ViewState.LIBRARY && (
           <>
            <Button variant="secondary" size="sm" className="gap-2">
              <Filter size={14} />
              Filters
            </Button>
            <Button variant="primary" size="sm" className="gap-2" onClick={() => openModal('IMPORT')}>
              <FolderPlus size={14} />
              Import
            </Button>
           </>
        )}
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs border border-primary/30">
          DJ
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const { view, activeModal, addTracks, setView } = useStore();
  const [dragOver, setDragOver] = useState(false);

  // Replicating generation logic here briefly to enable global drop without circular dependencies or extra files
  // In production this would be in a util function
  const processDroppedFiles = (files: FileList) => {
    const audioFiles = Array.from(files).filter(file => 
      file.type.startsWith('audio/') || 
      ['.mp3', '.wav', '.flac', '.aiff', '.m4a'].some(ext => file.name.toLowerCase().endsWith(ext))
    );

    if (audioFiles.length === 0) return;

    const newTracks: Track[] = audioFiles.map(file => {
      let artist = 'Unknown Artist';
      let title = file.name.replace(/\.[^/.]+$/, "");
      if (title.includes(' - ')) {
        const parts = title.split(' - ');
        artist = parts[0];
        title = parts.slice(1).join(' - ');
      }
      const keys = ['Am', 'C', 'G', 'Em', 'F', 'Dm', 'Bm', 'D'];
      const randomIdx = Math.floor(Math.random() * keys.length);
      
      return {
        id: Math.random().toString(36).substr(2, 9),
        title,
        artist,
        album: 'Drop Import',
        genre: 'Unknown',
        year: new Date().getFullYear(),
        bpm: Math.floor(Math.random() * (132 - 118) + 118),
        key: keys[randomIdx],
        camelot: '8A', // Mock
        duration: 300,
        rating: 0,
        dateAdded: new Date().toISOString().split('T')[0],
        fileFormat: file.name.split('.').pop()?.toUpperCase() || 'MP3',
        url: URL.createObjectURL(file)
      };
    });

    addTracks(newTracks);
    setView(ViewState.LIBRARY);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processDroppedFiles(e.dataTransfer.files);
    }
  };

  return (
    <div 
      className="flex h-screen bg-background text-text font-sans overflow-hidden relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {dragOver && (
        <div className="absolute inset-0 z-[200] bg-primary/20 backdrop-blur-sm flex items-center justify-center border-4 border-primary border-dashed m-4 rounded-xl pointer-events-none">
          <div className="bg-surface p-6 rounded-xl shadow-xl flex flex-col items-center">
            <FolderPlus size={48} className="text-primary mb-4" />
            <h3 className="text-2xl font-bold text-white">Drop Audio Files Here</h3>
            <p className="text-textMuted">Add tracks to your library</p>
          </div>
        </div>
      )}

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        
        <main className="flex-1 overflow-hidden relative">
          {view === ViewState.DASHBOARD && <Dashboard />}
          {view === ViewState.LIBRARY && <LibraryTable />}
          {view === ViewState.AI_ASSISTANT && <AiAssistant />}
          {view === ViewState.SETTINGS && (
            <div className="p-10 flex flex-col items-center justify-center h-full text-textMuted">
              <div className="w-16 h-16 bg-surfaceHighlight rounded-full flex items-center justify-center mb-4">
                 <Settings size={32} />
              </div>
              <h3 className="text-lg font-medium text-white">Settings Unavailable</h3>
              <p>Configuration options will be available in the desktop build.</p>
            </div>
          )}
        </main>
        
        <PlayerBar />
      </div>

      {/* Modals */}
      {activeModal === 'EXPORT' && <ExportModal />}
      {activeModal === 'IMPORT' && <ImportModal />}
      {activeModal === 'CREATE_PLAYLIST' && <CreatePlaylistModal />}
    </div>
  );
}