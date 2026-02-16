import { useEffect, useContext, useCallback, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import SideNav from './components/SideNav';
import MusicTable from './components/MusicTable';
import PlaylistManager from './components/PlaylistManager';
import DuplicateFinder from './components/DuplicateFinder';
import { MusicLibraryContext, type MusicFile } from './MusicLibraryContext';
import * as mm from 'music-metadata-browser';
import './App.css';

// Helper function to recursively read directory entries
async function readDirectory(
  directoryHandle: FileSystemDirectoryHandle,
  path: string = ''
): Promise<MusicFile[]> {
  let musicFiles: MusicFile[] = [];
  for await (const entry of (directoryHandle as any).values()) {
    const entryPath = `${path}/${entry.name}`;
    if (entry.kind === 'file') {
      // Check for common music file extensions
      const lowerCaseName = entry.name.toLowerCase();
      if (lowerCaseName.endsWith('.mp3') || lowerCaseName.endsWith('.flac') || lowerCaseName.endsWith('.wav') || lowerCaseName.endsWith('.ogg')) {
        musicFiles.push({
          name: entry.name,
          path: entryPath,
          fileHandle: entry,
          metadata: {}, // Will be populated later
        });
      }
    } else if (entry.kind === 'directory') {
      musicFiles = musicFiles.concat(
        await readDirectory(entry, entryPath)
      );
    }
  }
  return musicFiles;
}

function App() {
  const context = useContext(MusicLibraryContext);

  if (!context) {
    throw new Error('App must be used within a MusicLibraryProvider');
  }

  const { directoryHandle, setMusicFiles, setLoading } = context;
  const [showDuplicateFinder, setShowDuplicateFinder] = useState(false);

  const processDirectory = useCallback(async () => {
    console.log('App: processDirectory called. directoryHandle:', directoryHandle?.name);
    if (!directoryHandle) {
      setMusicFiles([]);
      console.log('App: No directoryHandle, clearing music files.');
      return;
    }

    setLoading(true);
    console.log('App: Setting loading to true.');
    console.log('Processing directory:', directoryHandle.name);
    let rawMusicFiles: MusicFile[] = [];
    try {
      rawMusicFiles = await readDirectory(directoryHandle);
      console.log('App: Found raw music files:', rawMusicFiles.length);
    } catch (error) {
      console.error('App: Error reading directory:', error);
      setLoading(false);
      return;
    }

    const parsedMusicFiles: MusicFile[] = [];
    for (const musicFile of rawMusicFiles) {
      try {
        console.log('App: Parsing metadata for', musicFile.name);
        const file = await musicFile.fileHandle.getFile();
        const metadata = await mm.parseBlob(file);
        console.log('App: Metadata parsed for', musicFile.name, 'Title:', metadata.common.title, 'Artist:', metadata.common.artist);

        parsedMusicFiles.push({
          ...musicFile,
          metadata: {
            title: metadata.common.title,
            artist: metadata.common.artist,
            album: metadata.common.album,
            genre: metadata.common.genre,
            year: metadata.common.year,
            bpm: (metadata.format as any).bpm, // BPM might be in format or common
            key: metadata.common.key, // Key might be in format or common
          },
        });
      } catch (error) {
        console.warn(`App: Could not parse metadata for ${musicFile.name}:`, error);
        parsedMusicFiles.push(musicFile); // Add without metadata if parsing fails
      }
    }

    setMusicFiles(parsedMusicFiles);
    setLoading(false);
    console.log('App: Setting loading to false.');
    console.log('App: Finished processing music files. Total parsed:', parsedMusicFiles.length);
  }, [directoryHandle, setMusicFiles, setLoading]);

  useEffect(() => {
    processDirectory();
  }, [processDirectory]);

  return (
    <Container fluid>
      <Row className="vh-100">
        <Col xs={2} className="p-0 border-end border-secondary">
          <SideNav onOpenDuplicateFinder={() => setShowDuplicateFinder(true)} />
        </Col>
        <Col xs={7} className="p-0">
          <MusicTable />
        </Col>
        <Col xs={3} className="p-0 border-start border-secondary">
          <PlaylistManager />
        </Col>
      </Row>
      <DuplicateFinder show={showDuplicateFinder} onHide={() => setShowDuplicateFinder(false)} />
    </Container>
  );
}

export default App;
