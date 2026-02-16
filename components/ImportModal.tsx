import React, { useState, useRef } from 'react';
import { X, FolderInput, UploadCloud, Database, Music, FileJson, Loader2, FileAudio, Folder } from 'lucide-react';
import { useStore } from '../store';
import { Button } from './ui/Button';
import { Track, ViewState } from '../types';

type ImportTab = 'MUSIC' | 'RESTORE';

export const ImportModal: React.FC = () => {
  const { closeModal, addTracks, setView } = useStore();
  const [activeTab, setActiveTab] = useState<ImportTab>('MUSIC');
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Separate refs for files and folders
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleBrowseFiles = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleBrowseFolder = () => {
    if (folderInputRef.current) {
      folderInputRef.current.value = '';
      folderInputRef.current.click();
    }
  };

  const generateMockMetadata = (file: File): Track => {
    // Basic filename parsing "Artist - Title.mp3" or just "Title.mp3"
    let artist = 'Unknown Artist';
    let title = file.name.replace(/\.[^/.]+$/, "");
    
    if (title.includes(' - ')) {
      const parts = title.split(' - ');
      artist = parts[0];
      title = parts.slice(1).join(' - ');
    }

    // Simulate analysis (BPM between 110-140, Random Key)
    const keys = ['Am', 'C', 'G', 'Em', 'F', 'Dm', 'Bm', 'D'];
    const camelots = ['8A', '8B', '9B', '9A', '7B', '7A', '10A', '10B'];
    const randomIdx = Math.floor(Math.random() * keys.length);

    // Create a local URL for the file to enable playback
    const objectUrl = URL.createObjectURL(file);

    return {
      id: Math.random().toString(36).substr(2, 9),
      title: title,
      artist: artist,
      album: 'Imported Upload',
      genre: 'Unclassified',
      year: new Date().getFullYear(),
      bpm: Math.floor(Math.random() * (132 - 118) + 118),
      key: keys[randomIdx],
      camelot: camelots[randomIdx],
      duration: 300, // Default to 5 mins if we don't parse real duration
      rating: 0,
      dateAdded: new Date().toISOString().split('T')[0],
      fileFormat: file.name.split('.').pop()?.toUpperCase() || 'MP3',
      url: objectUrl // IMPORTANT: Pass the blob URL
    };
  };

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setIsProcessing(true);
    
    // Convert FileList to Array and filter for audio types
    const files = Array.from(fileList).filter(file => 
      file.type.startsWith('audio/') || 
      ['.mp3', '.wav', '.flac', '.aiff', '.m4a', '.ogg'].some(ext => file.name.toLowerCase().endsWith(ext))
    );

    if (files.length === 0) {
      alert("No valid audio files found in selection.");
      setIsProcessing(false);
      return;
    }

    // Short delay to show UI feedback
    setTimeout(() => {
      try {
        const newTracks: Track[] = files.map(file => generateMockMetadata(file));
        addTracks(newTracks);
        closeModal();
        setView(ViewState.LIBRARY);
      } catch (error) {
        console.error("Import failed", error);
        alert("Failed to process files");
      } finally {
        setIsProcessing(false);
      }
    }, 1000);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Hidden File Input for Single/Multiple Files */}
        <input 
          type="file" 
          ref={fileInputRef}
          style={{ display: 'none' }} 
          multiple
          accept="audio/*,.mp3,.wav,.flac,.aiff,.m4a"
          onChange={(e) => processFiles(e.target.files)}
        />

        {/* Hidden Input for Folder Selection */}
        <input
          type="file"
          ref={folderInputRef}
          style={{ display: 'none' }}
          // @ts-ignore
          webkitdirectory=""
          directory=""
          multiple
          onChange={(e) => processFiles(e.target.files)}
        />

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderInput size={24} className="text-primary" />
            Import Manager
          </h2>
          <button onClick={closeModal} className="text-textMuted hover:text-white transition-colors" disabled={isProcessing}>
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border px-6">
          <button 
            onClick={() => setActiveTab('MUSIC')}
            disabled={isProcessing}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'MUSIC' 
                ? 'border-primary text-white' 
                : 'border-transparent text-textMuted hover:text-text'
            }`}
          >
            <Music size={16} />
            Add Music
          </button>
          <button 
             onClick={() => setActiveTab('RESTORE')}
             disabled={isProcessing}
             className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'RESTORE' 
                ? 'border-primary text-white' 
                : 'border-transparent text-textMuted hover:text-text'
            }`}
          >
            <Database size={16} />
            Restore Backup
          </button>
        </div>

        {/* Content */}
        <div className="p-6 relative">
          
          {isProcessing && (
            <div className="absolute inset-0 bg-surface/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-b-xl border-t border-primary/20">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-primary">AI</div>
              </div>
              <p className="text-white font-medium mt-4">Analyzing Tracks...</p>
              <p className="text-xs text-textMuted mt-1">Detecting BPM, Key & Energy</p>
            </div>
          )}

          {activeTab === 'MUSIC' ? (
            <>
              <div 
                className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-colors ${
                  dragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-white/5'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="w-16 h-16 bg-surfaceHighlight rounded-full flex items-center justify-center mb-4 text-textMuted group-hover:text-white pointer-events-none">
                  <UploadCloud size={32} />
                </div>
                <h3 className="text-lg font-medium text-white mb-2 pointer-events-none">Drag & Drop Audio Files</h3>
                <p className="text-textMuted text-sm max-w-xs mb-6 pointer-events-none">
                  Supports MP3, WAV, FLAC, AIFF. Drop individual files or entire folders.
                </p>
                
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={handleBrowseFiles} className="gap-2">
                     <FileAudio size={16} />
                     Select Files
                  </Button>
                  <Button variant="secondary" onClick={handleBrowseFolder} className="gap-2">
                     <Folder size={16} />
                     Select Folder
                  </Button>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-xs font-semibold text-textMuted uppercase tracking-wider mb-3">Supported Formats</h4>
                <div className="flex gap-2 flex-wrap">
                   {['MP3', 'WAV', 'FLAC', 'AIFF', 'M4A'].map(fmt => (
                     <span key={fmt} className="px-2 py-1 rounded bg-surfaceHighlight text-xs text-textMuted border border-border">
                       {fmt}
                     </span>
                   ))}
                </div>
              </div>
            </>
          ) : (
            <>
               <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Database size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-white">Restore Library Database</h3>
                  <p className="text-textMuted text-sm mt-2">
                    Import a previously exported JSON or DB file to restore playlists, history, and analysis data.
                  </p>
               </div>

               <div className="bg-surfaceHighlight p-4 rounded-lg border border-border flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                     <FileJson className="text-textMuted" />
                     <span className="text-sm text-textMuted">Select backup file...</span>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleBrowseFiles}>Browse</Button>
               </div>
               
               <div className="mt-6 flex justify-end">
                  <Button variant="primary" className="w-full">Restore Database</Button>
               </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};