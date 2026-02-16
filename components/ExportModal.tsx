import React, { useState } from 'react';
import { X, Download, FileAudio, FolderOutput, RefreshCw, CheckCircle2, Database, ListMusic, HardDrive } from 'lucide-react';
import { useStore } from '../store';
import { Button } from './ui/Button';
import { ExportFormat, AudioConversionFormat } from '../types';

type ExportTab = 'DJ' | 'LIBRARY';

export const ExportModal: React.FC = () => {
  const { closeModal, playlists, tracks } = useStore();
  const [activeTab, setActiveTab] = useState<ExportTab>('DJ');
  
  // DJ Export State
  const [selectedPlaylist, setSelectedPlaylist] = useState<string>('all');
  const [exportFormat, setExportFormat] = useState<ExportFormat>(ExportFormat.M3U);
  const [audioFormat, setAudioFormat] = useState<AudioConversionFormat>(AudioConversionFormat.NONE);
  
  // Shared State
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setProgress(0);

    // Simulate export process
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setCompleted(true);
          return 100;
        }
        // Slower if converting audio, faster if just library backup
        const step = activeTab === 'LIBRARY' ? 25 : (audioFormat !== AudioConversionFormat.NONE ? 5 : 20);
        return prev + step;
      });
    }, 200);
  };

  if (completed) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-surface border border-border rounded-xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center">
              <CheckCircle2 size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white">Export Complete!</h2>
            <p className="text-textMuted">
              {activeTab === 'DJ' 
                ? `Your playlist has been exported to ${exportFormat}.`
                : 'Your library backup (JSON) has been created successfully.'}
            </p>
            <div className="pt-4 w-full">
              <Button onClick={closeModal} className="w-full">Close</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-2xl shadow-2xl relative animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <FolderOutput size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Export Manager</h2>
              <p className="text-xs text-textMuted">Export tracks for DJing or backup your library</p>
            </div>
          </div>
          <button onClick={closeModal} className="text-textMuted hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border px-6">
          <button 
            onClick={() => setActiveTab('DJ')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'DJ' 
                ? 'border-primary text-white' 
                : 'border-transparent text-textMuted hover:text-text'
            }`}
          >
            <ListMusic size={16} />
            DJ Export (Tracks)
          </button>
          <button 
             onClick={() => setActiveTab('LIBRARY')}
             className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'LIBRARY' 
                ? 'border-primary text-white' 
                : 'border-transparent text-textMuted hover:text-text'
            }`}
          >
            <Database size={16} />
            Library Backup
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar flex-1">
          
          {/* DJ EXPORT TAB */}
          {activeTab === 'DJ' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-medium text-text">Source Playlist</label>
                  <select 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                    value={selectedPlaylist}
                    onChange={(e) => setSelectedPlaylist(e.target.value)}
                  >
                    <option value="all">Entire Collection ({tracks.length} Tracks)</option>
                    <optgroup label="Playlists">
                      {playlists.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.count} tracks)</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium text-text">Target Software Format</label>
                  <select 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                  >
                    {Object.values(ExportFormat).map(fmt => (
                      <option key={fmt} value={fmt}>{fmt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Audio Conversion Section */}
              <div className="bg-surfaceHighlight/30 rounded-lg p-5 border border-border/50">
                <div className="flex items-start gap-3 mb-4">
                  <RefreshCw className="text-accent mt-0.5" size={20} />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Audio Conversion</h3>
                    <p className="text-xs text-textMuted">Transcode audio files to ensure hardware compatibility (e.g., CDJs).</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.values(AudioConversionFormat).map((fmt) => (
                    <button
                    key={fmt}
                    onClick={() => setAudioFormat(fmt)}
                    className={`text-xs px-3 py-2 rounded border transition-all text-left ${
                      audioFormat === fmt 
                        ? 'bg-accent/20 border-accent text-accent' 
                        : 'bg-background border-border text-textMuted hover:border-textMuted'
                    }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* LIBRARY BACKUP TAB */}
          {activeTab === 'LIBRARY' && (
            <div className="space-y-6">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 flex items-start gap-4">
                <HardDrive className="text-primary mt-1" size={32} />
                <div>
                  <h3 className="text-lg font-semibold text-white">Full Library Backup</h3>
                  <p className="text-sm text-textMuted mt-1">
                    This will create a compressed file containing your entire database, analysis data (BPM, Keys), custom tags, and playlists. 
                  </p>
                  <p className="text-xs text-primary mt-2 font-medium">
                    Does not include audio files (only metadata references).
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-surfaceHighlight rounded-md border border-border">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded bg-background flex items-center justify-center text-textMuted font-mono text-xs border border-border">JSON</div>
                       <div>
                          <div className="text-sm font-medium text-white">Library_Backup_{new Date().getFullYear()}.json</div>
                          <div className="text-xs text-textMuted">~2.4 MB • Database & Settings</div>
                       </div>
                    </div>
                    <CheckCircle2 size={18} className="text-primary" />
                 </div>
              </div>
            </div>
          )}

          {/* Progress Bar */}
          {isExporting && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-textMuted">
                <span>Processing...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-background rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-200" 
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex justify-end gap-3 bg-surfaceHighlight/20">
          <Button variant="secondary" onClick={closeModal} disabled={isExporting}>Cancel</Button>
          <Button 
            variant="primary" 
            onClick={handleExport} 
            disabled={isExporting}
            className="min-w-[140px]"
          >
            {isExporting 
              ? 'Processing...' 
              : activeTab === 'DJ' ? 'Export Tracks' : 'Download Backup'}
          </Button>
        </div>

      </div>
    </div>
  );
};