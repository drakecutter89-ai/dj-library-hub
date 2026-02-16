import { createContext, useState, useCallback, type ReactNode, type Dispatch, type SetStateAction } from 'react';

export interface MusicFile {
  name: string;
  path: string; // Relative path from the selected root directory
  fileHandle: FileSystemFileHandle;
  metadata: {
    title?: string;
    artist?: string;
    album?: string;
    genre?: string[];
    year?: number;
    bpm?: number;
    key?: string;
    // Add more metadata fields as needed
  };
}

export interface PlaylistItem {
  file: MusicFile;
  addedAt: number; // Timestamp for when it was added
}

export interface Playlist {
  id: string;
  name: string;
  items: PlaylistItem[];
}

interface MusicLibraryContextType {
  directoryHandle: FileSystemDirectoryHandle | null;
  setDirectoryHandle: (handle: FileSystemDirectoryHandle | null) => void;
  musicFiles: MusicFile[];
  setMusicFiles: (files: MusicFile[]) => void;
  loading: boolean;
  setLoading: (isLoading: boolean) => void;
  playlists: Playlist[];
  setPlaylists: Dispatch<SetStateAction<Playlist[]>>;
  activePlaylistId: string | null;
  setActivePlaylistId: (id: string | null) => void;
  updateMusicFileMetadata: (path: string, newMetadata: Partial<MusicFile['metadata']>) => void;
  selectedFiles: Set<string>;
  setSelectedFiles: Dispatch<SetStateAction<Set<string>>>;
  addFilesToPlaylist: (filePaths: string[], playlistId?: string) => number;
  updateMultipleFilesMetadata: (paths: string[], newMetadata: Partial<MusicFile['metadata']>) => void;
  removeMusicFiles: (paths: string[]) => void;
}

export const MusicLibraryContext = createContext<MusicLibraryContextType | undefined>(undefined);

interface MusicLibraryProviderProps {
  children: ReactNode;
}

export const MusicLibraryProvider = ({ children }: MusicLibraryProviderProps) => {
  const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [musicFiles, setMusicFiles] = useState<MusicFile[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const updateMusicFileMetadata = (path: string, newMetadata: Partial<MusicFile['metadata']>) => {
    setMusicFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.path === path ? { ...file, metadata: { ...file.metadata, ...newMetadata } } : file
      )
    );
  };

  const updateMultipleFilesMetadata = useCallback((paths: string[], newMetadata: Partial<MusicFile['metadata']>) => {
    setMusicFiles((prevFiles) =>
      prevFiles.map((file) =>
        paths.includes(file.path) ? { ...file, metadata: { ...file.metadata, ...newMetadata } } : file
      )
    );
  }, []);

  const removeMusicFiles = useCallback((paths: string[]) => {
    const pathSet = new Set(paths);
    setMusicFiles((prev) => prev.filter((f) => !pathSet.has(f.path)));
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      for (const p of paths) next.delete(p);
      return next;
    });
    // Also remove from playlists
    setPlaylists((prev) =>
      prev.map((playlist) => ({
        ...playlist,
        items: playlist.items.filter((item) => !pathSet.has(item.file.path)),
      }))
    );
  }, []);

  const addFilesToPlaylist = useCallback((filePaths: string[], playlistId?: string): number => {
    const targetId = playlistId || activePlaylistId;
    if (!targetId) return 0;

    let addedCount = 0;
    setPlaylists((prevPlaylists) =>
      prevPlaylists.map((playlist) => {
        if (playlist.id !== targetId) return playlist;

        const existingPaths = new Set(playlist.items.map((item) => item.file.path));
        const newItems: PlaylistItem[] = [];

        for (const path of filePaths) {
          if (existingPaths.has(path)) continue;
          const file = musicFiles.find((f) => f.path === path);
          if (file) {
            newItems.push({ file, addedAt: Date.now() });
            addedCount++;
          }
        }

        if (newItems.length === 0) return playlist;
        return { ...playlist, items: [...playlist.items, ...newItems] };
      })
    );

    return addedCount;
  }, [activePlaylistId, musicFiles]);

  return (
    <MusicLibraryContext.Provider value={{
      directoryHandle,
      setDirectoryHandle,
      musicFiles,
      setMusicFiles,
      loading,
      setLoading,
      playlists,
      setPlaylists,
      activePlaylistId,
      setActivePlaylistId,
      updateMusicFileMetadata,
      selectedFiles,
      setSelectedFiles,
      addFilesToPlaylist,
      updateMultipleFilesMetadata,
      removeMusicFiles,
    }}>
      {children}
    </MusicLibraryContext.Provider>
  );
};
