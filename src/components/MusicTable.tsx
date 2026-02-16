import { useContext, useState, useMemo, useCallback, useRef } from 'react';
import { MusicLibraryContext, type MusicFile, type Playlist } from '../MusicLibraryContext';
import { Spinner, Form, InputGroup, Button, ButtonGroup, Modal } from 'react-bootstrap';
import { FaSort, FaSortUp, FaSortDown, FaSearch, FaPlus, FaEdit, FaSave, FaTimes, FaGripVertical } from 'react-icons/fa';

type SortKey = keyof MusicFile['metadata'] | 'name' | 'path';

const MusicTable = () => {
  const context = useContext(MusicLibraryContext);

  if (!context) {
    throw new Error('MusicTable must be used within a MusicLibraryProvider');
  }

  const {
    musicFiles,
    loading,
    activePlaylistId,
    playlists,
    addFilesToPlaylist,
    updateMusicFileMetadata,
    updateMultipleFilesMetadata,
    selectedFiles,
    setSelectedFiles,
  } = context;

  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterText, setFilterText] = useState<string>('');
  const [lastClickedIndex, setLastClickedIndex] = useState<number | null>(null);

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingFiles, setEditingFiles] = useState<MusicFile[]>([]);
  const [editFormData, setEditFormData] = useState<Partial<MusicFile['metadata']>>({});

  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const dragImageRef = useRef<HTMLDivElement>(null);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedMusicFiles = useMemo(() => {
    let filteredFiles = musicFiles;

    if (filterText) {
      const lowerCaseFilterText = filterText.toLowerCase();
      filteredFiles = musicFiles.filter(file => {
        const title = file.metadata.title?.toLowerCase() || file.name.toLowerCase();
        const artist = file.metadata.artist?.toLowerCase() || '';
        const genre = file.metadata.genre?.join(', ').toLowerCase() || '';
        const year = file.metadata.year?.toString() || '';
        const bpm = file.metadata.bpm?.toString() || '';
        const key = file.metadata.key?.toLowerCase() || '';
        const path = file.path.toLowerCase();

        return (
          title.includes(lowerCaseFilterText) ||
          artist.includes(lowerCaseFilterText) ||
          genre.includes(lowerCaseFilterText) ||
          year.includes(lowerCaseFilterText) ||
          bpm.includes(lowerCaseFilterText) ||
          key.includes(lowerCaseFilterText) ||
          path.includes(lowerCaseFilterText)
        );
      });
    }

    if (filteredFiles.length === 0) return [];

    return [...filteredFiles].sort((a, b) => {
      let valA: any;
      let valB: any;

      if (sortBy === 'name' || sortBy === 'path') {
        valA = a[sortBy]?.toLowerCase() || '';
        valB = b[sortBy]?.toLowerCase() || '';
      } else {
        valA = a.metadata[sortBy];
        valB = b.metadata[sortBy];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (Array.isArray(valA)) valA = valA.join(', ').toLowerCase();
        if (Array.isArray(valB)) valB = valB.join(', ').toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [musicFiles, sortBy, sortDirection, filterText]);

  const getSortIcon = (key: SortKey) => {
    if (sortBy === key) {
      return sortDirection === 'asc' ? <FaSortUp /> : <FaSortDown />;
    }
    return <FaSort />;
  };

  // --- Multi-select ---

  const handleRowClick = useCallback((file: MusicFile, index: number, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input[type="checkbox"], .btn')) return;

    setSelectedFiles((prev) => {
      const next = new Set(prev);

      if (e.shiftKey && lastClickedIndex !== null) {
        // Range select
        const start = Math.min(lastClickedIndex, index);
        const end = Math.max(lastClickedIndex, index);
        for (let i = start; i <= end; i++) {
          next.add(filteredAndSortedMusicFiles[i].path);
        }
      } else if (e.ctrlKey || e.metaKey) {
        // Toggle single
        if (next.has(file.path)) {
          next.delete(file.path);
        } else {
          next.add(file.path);
        }
      } else {
        // Single select (replace selection)
        next.clear();
        next.add(file.path);
      }

      return next;
    });
    setLastClickedIndex(index);
  }, [lastClickedIndex, filteredAndSortedMusicFiles, setSelectedFiles]);

  const handleCheckboxChange = useCallback((filePath: string) => {
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(filePath)) {
        next.delete(filePath);
      } else {
        next.add(filePath);
      }
      return next;
    });
  }, [setSelectedFiles]);

  const handleSelectAll = useCallback(() => {
    setSelectedFiles((prev) => {
      if (prev.size === filteredAndSortedMusicFiles.length) {
        return new Set();
      }
      return new Set(filteredAndSortedMusicFiles.map((f) => f.path));
    });
  }, [filteredAndSortedMusicFiles, setSelectedFiles]);

  const isAllSelected = filteredAndSortedMusicFiles.length > 0 && selectedFiles.size === filteredAndSortedMusicFiles.length;

  // --- Drag & Drop ---

  const handleDragStart = useCallback((e: React.DragEvent, file: MusicFile) => {
    setIsDragging(true);

    // If dragged file isn't selected, select only it
    let pathsToDrag: string[];
    if (selectedFiles.has(file.path)) {
      pathsToDrag = Array.from(selectedFiles);
    } else {
      pathsToDrag = [file.path];
      setSelectedFiles(new Set([file.path]));
    }

    e.dataTransfer.setData('application/json', JSON.stringify(pathsToDrag));
    e.dataTransfer.effectAllowed = 'copy';

    // Custom drag image
    if (dragImageRef.current) {
      dragImageRef.current.textContent = `${pathsToDrag.length} song${pathsToDrag.length > 1 ? 's' : ''}`;
      dragImageRef.current.style.display = 'block';
      e.dataTransfer.setDragImage(dragImageRef.current, 0, 0);
      requestAnimationFrame(() => {
        if (dragImageRef.current) dragImageRef.current.style.display = 'none';
      });
    }
  }, [selectedFiles, setSelectedFiles]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // --- Add to playlist ---

  const handleAddSelectedToPlaylist = useCallback(() => {
    if (selectedFiles.size === 0) return;
    if (!activePlaylistId) {
      alert('Select or create a playlist first!');
      return;
    }
    const count = addFilesToPlaylist(Array.from(selectedFiles));
    if (count > 0) {
      const playlist = playlists.find((p) => p.id === activePlaylistId);
      alert(`${count} song${count > 1 ? 's' : ''} added to "${playlist?.name}"`);
    } else {
      alert('All selected songs are already in the playlist.');
    }
  }, [selectedFiles, activePlaylistId, addFilesToPlaylist, playlists]);

  const handleAddSingleToPlaylist = useCallback((file: MusicFile) => {
    if (!activePlaylistId) {
      alert('Select or create a playlist first!');
      return;
    }
    const count = addFilesToPlaylist([file.path]);
    if (count === 0) {
      alert(`"${file.metadata.title || file.name}" is already in this playlist.`);
    }
  }, [activePlaylistId, addFilesToPlaylist]);

  // --- Edit modal ---

  const openEditModal = useCallback((files: MusicFile[]) => {
    setEditingFiles(files);
    if (files.length === 1) {
      const f = files[0];
      setEditFormData({
        title: f.metadata.title || '',
        artist: f.metadata.artist || '',
        album: f.metadata.album || '',
        genre: f.metadata.genre || [],
        year: f.metadata.year,
        bpm: f.metadata.bpm,
        key: f.metadata.key || '',
      });
    } else {
      // Batch edit: start with empty fields (only filled fields will be applied)
      setEditFormData({});
    }
    setEditModalOpen(true);
  }, []);

  const handleEditSelected = useCallback(() => {
    const files = musicFiles.filter((f) => selectedFiles.has(f.path));
    if (files.length === 0) return;
    openEditModal(files);
  }, [musicFiles, selectedFiles, openEditModal]);

  const handleEditSingle = useCallback((file: MusicFile) => {
    openEditModal([file]);
  }, [openEditModal]);

  const handleEditFormChange = (field: string, value: any) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditSave = () => {
    const metadata: Partial<MusicFile['metadata']> = {};

    if (editFormData.title !== undefined && editFormData.title !== '') metadata.title = editFormData.title as string;
    if (editFormData.artist !== undefined && editFormData.artist !== '') metadata.artist = editFormData.artist as string;
    if (editFormData.album !== undefined && editFormData.album !== '') metadata.album = editFormData.album as string;
    if (editFormData.key !== undefined && editFormData.key !== '') metadata.key = editFormData.key as string;

    if (editFormData.year !== undefined && String(editFormData.year) !== '') {
      const y = Number(editFormData.year);
      if (!isNaN(y)) metadata.year = y;
    }
    if (editFormData.bpm !== undefined && String(editFormData.bpm) !== '') {
      const b = Number(editFormData.bpm);
      if (!isNaN(b)) metadata.bpm = b;
    }
    if (editFormData.genre !== undefined) {
      if (typeof editFormData.genre === 'string') {
        metadata.genre = (editFormData.genre as string).split(',').map((s) => s.trim()).filter((s) => s.length > 0);
      } else if (Array.isArray(editFormData.genre)) {
        metadata.genre = editFormData.genre;
      }
    }

    if (Object.keys(metadata).length === 0) {
      setEditModalOpen(false);
      return;
    }

    if (editingFiles.length === 1) {
      updateMusicFileMetadata(editingFiles[0].path, metadata);
    } else {
      updateMultipleFilesMetadata(editingFiles.map((f) => f.path), metadata);
    }

    setEditModalOpen(false);
    setEditingFiles([]);
    setEditFormData({});
  };

  const isBatchEdit = editingFiles.length > 1;

  return (
    <div className="p-3">
      {/* Hidden drag image */}
      <div
        ref={dragImageRef}
        style={{
          position: 'fixed',
          top: -100,
          left: -100,
          display: 'none',
          background: '#0d6efd',
          color: '#fff',
          padding: '6px 14px',
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          zIndex: 9999,
          pointerEvents: 'none',
        }}
      />

      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">Music Library</h4>
        {selectedFiles.size > 0 && (
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted small">{selectedFiles.size} selected</span>
            <ButtonGroup size="sm">
              <Button variant="primary" onClick={handleAddSelectedToPlaylist} title="Add selected to playlist">
                <FaPlus className="me-1" /> Add to Playlist
              </Button>
              <Button variant="info" onClick={handleEditSelected} title="Edit selected">
                <FaEdit className="me-1" /> Edit
              </Button>
            </ButtonGroup>
            <Button size="sm" variant="outline-secondary" onClick={() => setSelectedFiles(new Set())}>
              Clear
            </Button>
          </div>
        )}
      </div>

      <InputGroup className="mb-3">
        <InputGroup.Text>
          <FaSearch />
        </InputGroup.Text>
        <Form.Control
          placeholder="Filter by title, artist, genre, etc."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="bg-dark text-white border-secondary"
        />
      </InputGroup>

      {loading && (
        <div className="d-flex justify-content-center align-items-center mb-3">
          <Spinner animation="border" role="status" className="me-2">
            <span className="visually-hidden">Loading music files...</span>
          </Spinner>
          <span>Loading music files... This might take a while for large libraries.</span>
        </div>
      )}
      {!loading && musicFiles.length === 0 && (
        <p className="text-muted">No music files loaded. Select a folder to start.</p>
      )}
      {!loading && musicFiles.length > 0 && (
        <p className="text-muted">Displaying {filteredAndSortedMusicFiles.length} of {musicFiles.length} music files.</p>
      )}

      <div style={{ maxHeight: 'calc(100vh - 220px)', overflowY: 'auto' }}>
        <table className="table table-dark table-striped table-hover" style={{ userSelect: 'none' }}>
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <Form.Check
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={handleSelectAll}
                  title="Select all"
                />
              </th>
              <th style={{ width: '30px' }}></th>
              <th onClick={() => handleSort('title')} style={{ cursor: 'pointer' }}>
                Title {getSortIcon('title')}
              </th>
              <th onClick={() => handleSort('artist')} style={{ cursor: 'pointer' }}>
                Artist {getSortIcon('artist')}
              </th>
              <th onClick={() => handleSort('genre')} style={{ cursor: 'pointer' }}>
                Genre {getSortIcon('genre')}
              </th>
              <th onClick={() => handleSort('year')} style={{ cursor: 'pointer' }}>
                Year {getSortIcon('year')}
              </th>
              <th onClick={() => handleSort('bpm')} style={{ cursor: 'pointer' }}>
                BPM {getSortIcon('bpm')}
              </th>
              <th onClick={() => handleSort('key')} style={{ cursor: 'pointer' }}>
                Key {getSortIcon('key')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedMusicFiles.map((file, index) => {
              const isSelected = selectedFiles.has(file.path);
              return (
                <tr
                  key={file.path}
                  onClick={(e) => handleRowClick(file, index, e)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, file)}
                  onDragEnd={handleDragEnd}
                  className={isSelected ? 'table-active' : ''}
                  style={{ cursor: 'grab' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <Form.Check
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleCheckboxChange(file.path)}
                    />
                  </td>
                  <td className="text-muted" style={{ cursor: 'grab' }}>
                    <FaGripVertical />
                  </td>
                  <td>{file.metadata.title || file.name.replace(/\.(mp3|flac|wav|ogg)$/i, '')}</td>
                  <td>{file.metadata.artist || 'Unknown'}</td>
                  <td>{file.metadata.genre ? file.metadata.genre.join(', ') : 'Unknown'}</td>
                  <td>{file.metadata.year || 'Unknown'}</td>
                  <td>{file.metadata.bpm || 'Unknown'}</td>
                  <td>{file.metadata.key || 'Unknown'}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <ButtonGroup size="sm">
                      <Button variant="outline-primary" onClick={() => handleAddSingleToPlaylist(file)} title="Add to playlist">
                        <FaPlus />
                      </Button>
                      <Button variant="outline-info" onClick={() => handleEditSingle(file)} title="Edit details">
                        <FaEdit />
                      </Button>
                    </ButtonGroup>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <Modal show={editModalOpen} onHide={() => setEditModalOpen(false)} centered size="lg" data-bs-theme="dark">
        <Modal.Header closeButton className="bg-dark text-white border-secondary">
          <Modal.Title>
            {isBatchEdit
              ? `Edit ${editingFiles.length} songs`
              : `Edit: ${editingFiles[0]?.metadata.title || editingFiles[0]?.name || ''}`
            }
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="bg-dark text-white">
          {isBatchEdit && (
            <p className="text-warning small mb-3">
              Batch edit: Only fields you fill in will be applied to all {editingFiles.length} selected songs. Leave blank to keep unchanged.
            </p>
          )}
          <div className="row g-3">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label>Title</Form.Label>
                <Form.Control
                  type="text"
                  value={(editFormData.title as string) ?? ''}
                  onChange={(e) => handleEditFormChange('title', e.target.value)}
                  placeholder={isBatchEdit ? 'Leave blank to keep current' : ''}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label>Artist</Form.Label>
                <Form.Control
                  type="text"
                  value={(editFormData.artist as string) ?? ''}
                  onChange={(e) => handleEditFormChange('artist', e.target.value)}
                  placeholder={isBatchEdit ? 'Leave blank to keep current' : ''}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label>Album</Form.Label>
                <Form.Control
                  type="text"
                  value={(editFormData.album as string) ?? ''}
                  onChange={(e) => handleEditFormChange('album', e.target.value)}
                  placeholder={isBatchEdit ? 'Leave blank to keep current' : ''}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label>Genre</Form.Label>
                <Form.Control
                  type="text"
                  value={
                    typeof editFormData.genre === 'string'
                      ? editFormData.genre
                      : Array.isArray(editFormData.genre)
                        ? editFormData.genre.join(', ')
                        : ''
                  }
                  onChange={(e) => handleEditFormChange('genre', e.target.value)}
                  placeholder={isBatchEdit ? 'Comma-separated, leave blank to keep' : 'e.g. House, Techno'}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label>Year</Form.Label>
                <Form.Control
                  type="number"
                  value={editFormData.year ?? ''}
                  onChange={(e) => handleEditFormChange('year', e.target.value)}
                  placeholder={isBatchEdit ? 'Keep current' : ''}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label>BPM</Form.Label>
                <Form.Control
                  type="number"
                  value={editFormData.bpm ?? ''}
                  onChange={(e) => handleEditFormChange('bpm', e.target.value)}
                  placeholder={isBatchEdit ? 'Keep current' : ''}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label>Key</Form.Label>
                <Form.Control
                  type="text"
                  value={(editFormData.key as string) ?? ''}
                  onChange={(e) => handleEditFormChange('key', e.target.value)}
                  placeholder={isBatchEdit ? 'Keep current' : 'e.g. Am, Bb'}
                  className="bg-dark text-white border-secondary"
                />
              </Form.Group>
            </div>
          </div>

          {!isBatchEdit && editingFiles[0] && (
            <div className="mt-3 pt-3 border-top border-secondary">
              <small className="text-muted">
                File: {editingFiles[0].path}
              </small>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-dark border-secondary">
          <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
            <FaTimes className="me-1" /> Cancel
          </Button>
          <Button variant="primary" onClick={handleEditSave}>
            <FaSave className="me-1" /> Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MusicTable;
