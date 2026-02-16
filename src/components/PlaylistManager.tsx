import { useContext, useState, useCallback } from 'react';
import { MusicLibraryContext, type Playlist, type PlaylistItem } from '../MusicLibraryContext';
import { Form, Button, ListGroup, InputGroup } from 'react-bootstrap';
import { v4 as uuidv4 } from 'uuid';
import { FaTrash, FaPlus, FaTimes } from 'react-icons/fa';

const PlaylistManager = () => {
  const context = useContext(MusicLibraryContext);

  if (!context) {
    throw new Error('PlaylistManager must be used within a MusicLibraryProvider');
  }

  const { playlists, setPlaylists, activePlaylistId, setActivePlaylistId, addFilesToPlaylist } = context;
  const [newPlaylistName, setNewPlaylistName] = useState<string>('');
  const [dragOverPlaylistId, setDragOverPlaylistId] = useState<string | null>(null);
  const [dragOverDropZone, setDragOverDropZone] = useState(false);

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      const newPlaylist: Playlist = {
        id: uuidv4(),
        name: newPlaylistName.trim(),
        items: [],
      };
      setPlaylists([...playlists, newPlaylist]);
      setNewPlaylistName('');
      setActivePlaylistId(newPlaylist.id);
    }
  };

  const handleDeletePlaylist = useCallback((playlistId: string) => {
    if (!confirm('Delete this playlist?')) return;
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
    if (activePlaylistId === playlistId) {
      setActivePlaylistId(null);
    }
  }, [activePlaylistId, setActivePlaylistId, setPlaylists]);

  const handleRemoveFromPlaylist = useCallback((itemIndex: number) => {
    if (!activePlaylistId) return;
    setPlaylists((prev) =>
      prev.map((p) => {
        if (p.id !== activePlaylistId) return p;
        const newItems = [...p.items];
        newItems.splice(itemIndex, 1);
        return { ...p, items: newItems };
      })
    );
  }, [activePlaylistId, setPlaylists]);

  // --- Drop handlers for playlist list items ---

  const handlePlaylistDragOver = useCallback((e: React.DragEvent, playlistId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverPlaylistId(playlistId);
  }, []);

  const handlePlaylistDragLeave = useCallback(() => {
    setDragOverPlaylistId(null);
  }, []);

  const handlePlaylistDrop = useCallback((e: React.DragEvent, playlistId: string) => {
    e.preventDefault();
    setDragOverPlaylistId(null);

    try {
      const data = e.dataTransfer.getData('application/json');
      if (!data) return;
      const filePaths: string[] = JSON.parse(data);
      if (!Array.isArray(filePaths) || filePaths.length === 0) return;

      const count = addFilesToPlaylist(filePaths, playlistId);
      if (count > 0) {
        setActivePlaylistId(playlistId);
      }
    } catch (err) {
      console.error('Drop error:', err);
    }
  }, [addFilesToPlaylist, setActivePlaylistId]);

  // --- Drop handlers for the active playlist drop zone ---

  const handleDropZoneDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverDropZone(true);
  }, []);

  const handleDropZoneDragLeave = useCallback(() => {
    setDragOverDropZone(false);
  }, []);

  const handleDropZoneDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOverDropZone(false);

    if (!activePlaylistId) return;

    try {
      const data = e.dataTransfer.getData('application/json');
      if (!data) return;
      const filePaths: string[] = JSON.parse(data);
      if (!Array.isArray(filePaths) || filePaths.length === 0) return;

      addFilesToPlaylist(filePaths, activePlaylistId);
    } catch (err) {
      console.error('Drop error:', err);
    }
  }, [activePlaylistId, addFilesToPlaylist]);

  const activePlaylist = activePlaylistId
    ? playlists.find((p) => p.id === activePlaylistId)
    : null;

  return (
    <div className="p-3 bg-secondary text-white d-flex flex-column" style={{ height: '100vh' }}>
      <h4 className="mb-3">Playlists</h4>

      <InputGroup className="mb-3">
        <Form.Control
          placeholder="New playlist name"
          value={newPlaylistName}
          onChange={(e) => setNewPlaylistName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
          className="bg-dark text-white border-secondary"
        />
        <Button variant="primary" onClick={handleCreatePlaylist} title="Create playlist">
          <FaPlus />
        </Button>
      </InputGroup>

      <ListGroup className="flex-shrink-0 overflow-auto mb-3" style={{ maxHeight: '35vh' }}>
        {playlists.length === 0 ? (
          <p className="text-muted small">No playlists yet. Create one!</p>
        ) : (
          playlists.map((playlist) => (
            <ListGroup.Item
              key={playlist.id}
              action
              onClick={() => setActivePlaylistId(playlist.id)}
              active={playlist.id === activePlaylistId}
              className="bg-dark text-white border-secondary d-flex justify-content-between align-items-center"
              onDragOver={(e) => handlePlaylistDragOver(e, playlist.id)}
              onDragLeave={handlePlaylistDragLeave}
              onDrop={(e) => handlePlaylistDrop(e, playlist.id)}
              style={{
                outline: dragOverPlaylistId === playlist.id ? '2px solid #0d6efd' : 'none',
                transition: 'outline 0.15s',
              }}
            >
              <span>
                {playlist.name} <span className="text-muted">({playlist.items.length})</span>
              </span>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleDeletePlaylist(playlist.id); }}
                title="Delete playlist"
              >
                <FaTrash />
              </Button>
            </ListGroup.Item>
          ))
        )}
      </ListGroup>

      <hr className="bg-light opacity-25" />

      {activePlaylist ? (
        <div className="flex-grow-1 d-flex flex-column overflow-hidden">
          <h5 className="mb-2">{activePlaylist.name}</h5>

          <div
            className="flex-grow-1 overflow-auto"
            onDragOver={handleDropZoneDragOver}
            onDragLeave={handleDropZoneDragLeave}
            onDrop={handleDropZoneDrop}
            style={{
              border: dragOverDropZone ? '2px dashed #0d6efd' : '2px dashed transparent',
              borderRadius: '8px',
              transition: 'border-color 0.15s',
              minHeight: '100px',
            }}
          >
            {activePlaylist.items.length === 0 ? (
              <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                <div className="text-center">
                  <p className="mb-1">Drop songs here</p>
                  <small>or use the + button on each song</small>
                </div>
              </div>
            ) : (
              <ListGroup variant="flush">
                {activePlaylist.items.map((item: PlaylistItem, index: number) => (
                  <ListGroup.Item
                    key={`${item.file.path}-${index}`}
                    className="bg-dark text-white border-secondary d-flex justify-content-between align-items-center py-2"
                  >
                    <div className="text-truncate me-2">
                      <span className="text-muted small me-2">{index + 1}.</span>
                      <strong>{item.file.metadata.title || item.file.name.replace(/\.(mp3|flac|wav|ogg)$/i, '')}</strong>
                      <span className="text-muted ms-2">
                        {item.file.metadata.artist || 'Unknown'}
                      </span>
                    </div>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleRemoveFromPlaylist(index)}
                      title="Remove from playlist"
                    >
                      <FaTimes />
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>

          <div className="mt-2 text-muted small">
            {activePlaylist.items.length} song{activePlaylist.items.length !== 1 ? 's' : ''}
          </div>
        </div>
      ) : (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <p className="text-muted">Select a playlist to view its contents.</p>
        </div>
      )}
    </div>
  );
};

export default PlaylistManager;
