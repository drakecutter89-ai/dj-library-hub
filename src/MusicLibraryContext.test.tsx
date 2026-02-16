import { renderHook, act } from '@testing-library/react-hooks';
import { MusicLibraryProvider, MusicLibraryContext, MusicFile } from './MusicLibraryContext';
import { useContext } from 'react';

// Mock FileSystemFileHandle
const mockFileHandle = {
  kind: 'file',
  name: 'mock_file.mp3',
  getFile: async () => new File([], 'mock_file.mp3', { type: 'audio/mpeg' }),
} as unknown as FileSystemFileHandle;

describe('MusicLibraryContext', () => {
  it('should update metadata for a specific music file', () => {
    const initialMusicFiles: MusicFile[] = [
      {
        name: 'Song A.mp3',
        path: '/path/to/Song A.mp3',
        fileHandle: mockFileHandle,
        metadata: { title: 'Song A', artist: 'Artist A' },
      },
      {
        name: 'Song B.mp3',
        path: '/path/to/Song B.mp3',
        fileHandle: mockFileHandle,
        metadata: { title: 'Song B', artist: 'Artist B' },
      },
    ];

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MusicLibraryProvider>{children}</MusicLibraryProvider>
    );
    const { result } = renderHook(() => useContext(MusicLibraryContext), { wrapper });

    // Set initial music files
    act(() => {
      result.current?.setMusicFiles(initialMusicFiles);
    });

    // Update metadata for Song A
    const updatedMetadata = { artist: 'New Artist A', year: 2023 };
    act(() => {
      result.current?.updateMusicFileMetadata('/path/to/Song A.mp3', updatedMetadata);
    });

    // Verify
    expect(result.current?.musicFiles).toHaveLength(2);
    const updatedSongA = result.current?.musicFiles.find(f => f.path === '/path/to/Song A.mp3');
    expect(updatedSongA?.metadata).toEqual({ title: 'Song A', artist: 'New Artist A', year: 2023 });

    // Ensure Song B is not affected
    const songB = result.current?.musicFiles.find(f => f.path === '/path/to/Song B.mp3');
    expect(songB?.metadata).toEqual({ title: 'Song B', artist: 'Artist B' });
  });

  it('should handle updating metadata for a non-existent music file gracefully', () => {
    const initialMusicFiles: MusicFile[] = [
      {
        name: 'Song A.mp3',
        path: '/path/to/Song A.mp3',
        fileHandle: mockFileHandle,
        metadata: { title: 'Song A', artist: 'Artist A' },
      },
    ];

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MusicLibraryProvider>{children}</MusicLibraryProvider>
    );
    const { result } = renderHook(() => useContext(MusicLibraryContext), { wrapper });

    act(() => {
      result.current?.setMusicFiles(initialMusicFiles);
    });

    // Attempt to update a non-existent file
    const updatedMetadata = { artist: 'Non Existent Artist' };
    act(() => {
      result.current?.updateMusicFileMetadata('/path/to/NonExistent.mp3', updatedMetadata);
    });

    // Expect no changes to the music files array
    expect(result.current?.musicFiles).toHaveLength(1);
    expect(result.current?.musicFiles[0].metadata).toEqual({ title: 'Song A', artist: 'Artist A' });
  });

  it('should correctly update genre from string to array', () => {
    const initialMusicFiles: MusicFile[] = [
      {
        name: 'Song C.mp3',
        path: '/path/to/Song C.mp3',
        fileHandle: mockFileHandle,
        metadata: { title: 'Song C', genre: ['Pop'] },
      },
    ];

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MusicLibraryProvider>{children}</MusicLibraryProvider>
    );
    const { result } = renderHook(() => useContext(MusicLibraryContext), { wrapper });

    act(() => {
      result.current?.setMusicFiles(initialMusicFiles);
    });

    act(() => {
      result.current?.updateMusicFileMetadata('/path/to/Song C.mp3', { genre: ['Rock', 'Metal'] });
    });

    const updatedSongC = result.current?.musicFiles.find(f => f.path === '/path/to/Song C.mp3');
    expect(updatedSongC?.metadata.genre).toEqual(['Rock', 'Metal']);
  });

  it('should handle partial metadata updates', () => {
    const initialMusicFiles: MusicFile[] = [
      {
        name: 'Song D.mp3',
        path: '/path/to/Song D.mp3',
        fileHandle: mockFileHandle,
        metadata: { title: 'Song D', artist: 'Artist D', year: 2000 },
      },
    ];

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MusicLibraryProvider>{children}</MusicLibraryProvider>
    );
    const { result } = renderHook(() => useContext(MusicLibraryContext), { wrapper });

    act(() => {
      result.current?.setMusicFiles(initialMusicFiles);
    });

    // Only update artist
    act(() => {
      result.current?.updateMusicFileMetadata('/path/to/Song D.mp3', { artist: 'New Artist D' });
    });

    const updatedSongD = result.current?.musicFiles.find(f => f.path === '/path/to/Song D.mp3');
    expect(updatedSongD?.metadata).toEqual({ title: 'Song D', artist: 'New Artist D', year: 2000 });
  });
});
