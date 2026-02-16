import { useContext, useMemo, useState, useCallback } from 'react';
import { MusicLibraryContext, type MusicFile } from '../MusicLibraryContext';
import { Modal, Button, Form, Badge, ListGroup } from 'react-bootstrap';
import { FaTrash, FaCheck, FaExclamationTriangle } from 'react-icons/fa';

interface DuplicateGroup {
  key: string;
  matchType: 'filename' | 'title+artist';
  files: MusicFile[];
}

function normalizeForComparison(str: string): string {
  return str
    .toLowerCase()
    .replace(/\.(mp3|flac|wav|ogg|aac|wma|m4a)$/i, '')
    .replace(/[\(\)\[\]\{\}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface DuplicateFinderProps {
  show: boolean;
  onHide: () => void;
}

const DuplicateFinder = ({ show, onHide }: DuplicateFinderProps) => {
  const context = useContext(MusicLibraryContext);

  if (!context) {
    throw new Error('DuplicateFinder must be used within a MusicLibraryProvider');
  }

  const { musicFiles, removeMusicFiles } = context;

  // Track which files the user wants to KEEP (one per group)
  const [keepSelections, setKeepSelections] = useState<Record<string, string>>({});
  const [removedCount, setRemovedCount] = useState(0);

  const duplicateGroups = useMemo((): DuplicateGroup[] => {
    const groups: DuplicateGroup[] = [];
    const seenKeys = new Set<string>();

    // Strategy 1: Same filename (case-insensitive)
    const byFilename = new Map<string, MusicFile[]>();
    for (const file of musicFiles) {
      const key = normalizeForComparison(file.name);
      if (!byFilename.has(key)) byFilename.set(key, []);
      byFilename.get(key)!.push(file);
    }

    for (const [key, files] of byFilename) {
      if (files.length > 1) {
        const groupKey = `fname:${key}`;
        seenKeys.add(groupKey);
        groups.push({
          key: groupKey,
          matchType: 'filename',
          files,
        });
      }
    }

    // Strategy 2: Same Title + Artist in metadata
    const byTitleArtist = new Map<string, MusicFile[]>();
    for (const file of musicFiles) {
      const title = file.metadata.title?.toLowerCase().trim();
      const artist = file.metadata.artist?.toLowerCase().trim();
      if (!title || !artist) continue;

      const key = `${title}|||${artist}`;
      if (!byTitleArtist.has(key)) byTitleArtist.set(key, []);
      byTitleArtist.get(key)!.push(file);
    }

    for (const [key, files] of byTitleArtist) {
      if (files.length > 1) {
        const groupKey = `meta:${key}`;
        // Check if these files are already grouped by filename
        const pathSet = new Set(files.map((f) => f.path));
        const alreadyCovered = groups.some(
          (g) => g.files.length === files.length && g.files.every((f) => pathSet.has(f.path))
        );
        if (!alreadyCovered) {
          groups.push({
            key: groupKey,
            matchType: 'title+artist',
            files,
          });
        }
      }
    }

    return groups;
  }, [musicFiles]);

  // Initialize keep selections: default to first file in each group
  useMemo(() => {
    const defaults: Record<string, string> = {};
    for (const group of duplicateGroups) {
      if (!keepSelections[group.key]) {
        defaults[group.key] = group.files[0].path;
      }
    }
    if (Object.keys(defaults).length > 0) {
      setKeepSelections((prev) => ({ ...defaults, ...prev }));
    }
  }, [duplicateGroups]);

  const handleKeepSelect = useCallback((groupKey: string, filePath: string) => {
    setKeepSelections((prev) => ({ ...prev, [groupKey]: filePath }));
  }, []);

  const handleRemoveGroup = useCallback((group: DuplicateGroup) => {
    const keepPath = keepSelections[group.key] || group.files[0].path;
    const toRemove = group.files.filter((f) => f.path !== keepPath).map((f) => f.path);

    if (toRemove.length === 0) return;

    removeMusicFiles(toRemove);
    setRemovedCount((prev) => prev + toRemove.length);
  }, [keepSelections, removeMusicFiles]);

  const handleRemoveAll = useCallback(() => {
    if (!confirm(`Remove all duplicates? (${totalToRemove} files will be removed from library)`)) return;

    const allToRemove: string[] = [];
    for (const group of duplicateGroups) {
      const keepPath = keepSelections[group.key] || group.files[0].path;
      for (const file of group.files) {
        if (file.path !== keepPath) {
          allToRemove.push(file.path);
        }
      }
    }

    removeMusicFiles(allToRemove);
    setRemovedCount((prev) => prev + allToRemove.length);
  }, [duplicateGroups, keepSelections, removeMusicFiles]);

  const totalDuplicateFiles = duplicateGroups.reduce((sum, g) => sum + g.files.length, 0);
  const totalToRemove = duplicateGroups.reduce((sum, g) => sum + g.files.length - 1, 0);

  return (
    <Modal show={show} onHide={onHide} centered size="xl" data-bs-theme="dark">
      <Modal.Header closeButton className="bg-dark text-white border-secondary">
        <Modal.Title>
          Find Duplicates
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="bg-dark text-white" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        {musicFiles.length === 0 ? (
          <p className="text-muted">No music files loaded. Select a folder first.</p>
        ) : duplicateGroups.length === 0 ? (
          <div className="text-center py-4">
            <FaCheck size={48} className="text-success mb-3" />
            <h5>No duplicates found!</h5>
            <p className="text-muted">
              {removedCount > 0
                ? `${removedCount} duplicate${removedCount > 1 ? 's' : ''} removed this session.`
                : `Scanned ${musicFiles.length} files — all unique.`
              }
            </p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <Badge bg="warning" text="dark" className="me-2">
                  {duplicateGroups.length} group{duplicateGroups.length !== 1 ? 's' : ''}
                </Badge>
                <Badge bg="danger">
                  {totalToRemove} duplicate{totalToRemove !== 1 ? 's' : ''} to remove
                </Badge>
                {removedCount > 0 && (
                  <Badge bg="success" className="ms-2">
                    {removedCount} removed
                  </Badge>
                )}
              </div>
              <Button variant="danger" size="sm" onClick={handleRemoveAll}>
                <FaTrash className="me-1" /> Remove All Duplicates
              </Button>
            </div>

            <p className="text-muted small mb-3">
              For each group, select which file to <strong>keep</strong>. The others will be removed from the library.
            </p>

            {duplicateGroups.map((group) => (
              <div key={group.key} className="mb-3 border border-secondary rounded p-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <Badge bg={group.matchType === 'filename' ? 'info' : 'purple'} className="me-2"
                      style={group.matchType === 'title+artist' ? { backgroundColor: '#6f42c1' } : {}}
                    >
                      {group.matchType === 'filename' ? 'Same Filename' : 'Same Title + Artist'}
                    </Badge>
                    <span className="text-muted small">{group.files.length} files</span>
                  </div>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleRemoveGroup(group)}
                  >
                    <FaTrash className="me-1" /> Remove Duplicates
                  </Button>
                </div>

                <ListGroup variant="flush">
                  {group.files.map((file) => {
                    const isKept = keepSelections[group.key] === file.path;
                    return (
                      <ListGroup.Item
                        key={file.path}
                        className="bg-dark text-white border-secondary d-flex align-items-center py-2 px-2"
                        style={{
                          borderLeft: isKept ? '3px solid #198754' : '3px solid transparent',
                        }}
                      >
                        <Form.Check
                          type="radio"
                          name={`keep-${group.key}`}
                          checked={isKept}
                          onChange={() => handleKeepSelect(group.key, file.path)}
                          className="me-3"
                          id={`keep-${group.key}-${file.path}`}
                        />
                        <div className="flex-grow-1">
                          <div>
                            <strong>{file.metadata.title || file.name.replace(/\.(mp3|flac|wav|ogg)$/i, '')}</strong>
                            <span className="text-muted ms-2">{file.metadata.artist || ''}</span>
                          </div>
                          <small className="text-muted">{file.path}</small>
                          <div className="d-flex gap-3 mt-1">
                            {file.metadata.album && (
                              <small className="text-muted">Album: {file.metadata.album}</small>
                            )}
                            {file.metadata.genre && file.metadata.genre.length > 0 && (
                              <small className="text-muted">Genre: {file.metadata.genre.join(', ')}</small>
                            )}
                            {file.metadata.year && (
                              <small className="text-muted">Year: {file.metadata.year}</small>
                            )}
                            {file.metadata.bpm && (
                              <small className="text-muted">BPM: {file.metadata.bpm}</small>
                            )}
                          </div>
                        </div>
                        {isKept && (
                          <Badge bg="success" className="ms-2">KEEP</Badge>
                        )}
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              </div>
            ))}
          </>
        )}
      </Modal.Body>
      <Modal.Footer className="bg-dark border-secondary">
        <div className="text-muted small me-auto">
          <FaExclamationTriangle className="me-1" />
          Files are removed from the library only, not from disk.
        </div>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DuplicateFinder;
