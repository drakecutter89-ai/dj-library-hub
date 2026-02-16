import React from 'react';
import { 
  Library, 
  LayoutDashboard, 
  ListMusic, 
  Settings, 
  HardDrive, 
  Plus,
  Disc,
  FolderInput,
  FolderOutput,
  Sparkles
} from 'lucide-react';
import { useStore } from '../store';
import { ViewState } from '../types';

export const Sidebar: React.FC = () => {
  const { view, setView, playlists, setSearchQuery, openModal, selectPlaylist, selectedPlaylistId } = useStore();

  const handlePlaylistClick = (playlistId: string) => {
    setView(ViewState.LIBRARY);
    selectPlaylist(playlistId);
    setSearchQuery(''); // Clear text search to show full playlist
  };

  const handleViewChange = (newView: ViewState) => {
    setView(newView);
    selectPlaylist(null); // Deselect playlist when changing main views
    setSearchQuery('');
  };

  const handleCreatePlaylist = () => {
    openModal('CREATE_PLAYLIST');
  };

  const NavItem = ({ 
    active, 
    icon: Icon, 
    label, 
    onClick,
    highlight = false
  }: { active: boolean, icon: any, label: string, onClick: () => void, highlight?: boolean }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium ${
        active 
          ? 'bg-primary/10 text-primary' 
          : highlight 
            ? 'text-text hover:text-white bg-gradient-to-r from-primary/10 to-accent/5 border border-primary/20 hover:border-primary/40' 
            : 'text-textMuted hover:text-text hover:bg-white/5'
      }`}
    >
      <Icon size={18} className={highlight ? "text-primary" : ""} />
      <span className={highlight ? "bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-bold" : ""}>
        {label}
      </span>
    </button>
  );

  return (
    <div className="w-64 bg-surface border-r border-border flex flex-col h-full">
      {/* App Logo/Header */}
      <div className="p-6">
        <div className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
          <Disc className="animate-spin-slow" />
          <span>DJ LIBRARY</span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="px-3 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold text-textMuted uppercase tracking-wider">
          Browse
        </div>
        <NavItem 
          active={view === ViewState.DASHBOARD} 
          icon={LayoutDashboard} 
          label="Dashboard" 
          onClick={() => handleViewChange(ViewState.DASHBOARD)} 
        />
        <NavItem 
          active={view === ViewState.LIBRARY && selectedPlaylistId === null} 
          icon={Library} 
          label="All Tracks" 
          onClick={() => handleViewChange(ViewState.LIBRARY)} 
        />
        
        {/* AI Assistant - Highlighted */}
        <div className="pt-2 pb-1">
          <NavItem 
            active={view === ViewState.AI_ASSISTANT} 
            icon={Sparkles} 
            label="Curator AI" 
            highlight={true}
            onClick={() => handleViewChange(ViewState.AI_ASSISTANT)} 
          />
        </div>

        <NavItem 
          active={false} 
          icon={HardDrive} 
          label="Devices" 
          onClick={() => {}} 
        />
      </div>

      {/* Tools Section */}
      <div className="px-3 mt-6 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold text-textMuted uppercase tracking-wider">
          Tools
        </div>
        <NavItem 
          active={false} 
          icon={FolderInput} 
          label="Import Music" 
          onClick={() => openModal('IMPORT')} 
        />
        <NavItem 
          active={false} 
          icon={FolderOutput} 
          label="Export Library" 
          onClick={() => openModal('EXPORT')} 
        />
      </div>

      {/* Playlists */}
      <div className="mt-6 flex-1 flex flex-col px-3">
        <div className="px-3 pb-2 flex items-center justify-between group">
          <span className="text-xs font-semibold text-textMuted uppercase tracking-wider">Playlists</span>
          <button 
            onClick={handleCreatePlaylist}
            className="text-textMuted hover:text-white hover:bg-surfaceHighlight p-1 rounded transition-colors"
            title="Create Playlist"
          >
            <Plus size={14} />
          </button>
        </div>
        
        <div className="space-y-0.5 overflow-y-auto pr-1 custom-scrollbar">
          {playlists.map(playlist => (
            <button
              key={playlist.id}
              onClick={() => handlePlaylistClick(playlist.id)}
              className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md transition-colors text-sm ${
                selectedPlaylistId === playlist.id 
                  ? 'bg-white/10 text-white' 
                  : 'text-textMuted hover:text-text hover:bg-white/5'
              }`}
            >
              <ListMusic size={16} className={playlist.isSmart ? "text-accent" : "text-textMuted"} />
              <span className="truncate">{playlist.name}</span>
              {playlist.count > 0 && <span className="ml-auto text-[10px] opacity-50">{playlist.count}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Settings / Footer */}
      <div className="p-4 border-t border-border mt-auto">
        <NavItem 
          active={view === ViewState.SETTINGS} 
          icon={Settings} 
          label="Settings" 
          onClick={() => handleViewChange(ViewState.SETTINGS)} 
        />
        
        {/* Connection Status Mock */}
        <div className="mt-4 flex items-center gap-2 px-3">
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
          <span className="text-xs text-textMuted">Online • 14.2k Tracks</span>
        </div>
      </div>
    </div>
  );
};