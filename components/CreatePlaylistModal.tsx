import React, { useState } from 'react';
import { X, ListMusic } from 'lucide-react';
import { useStore } from '../store';
import { Button } from './ui/Button';

export const CreatePlaylistModal: React.FC = () => {
  const { closeModal, addPlaylist } = useStore();
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      addPlaylist(name.trim(), false);
      closeModal();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ListMusic size={20} className="text-primary" />
            New Playlist
          </h2>
          <button onClick={closeModal} className="text-textMuted hover:text-white">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            placeholder="Playlist Name (e.g., Tech House Warmup)"
            className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary mb-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={closeModal}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" disabled={!name.trim()}>Create</Button>
          </div>
        </form>
      </div>
    </div>
  );
};