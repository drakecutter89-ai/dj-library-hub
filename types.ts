export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  year: number;
  bpm: number;
  key: string; // Musical key e.g., "Am"
  camelot: string; // Camelot key e.g., "8A"
  duration: number; // in seconds
  rating: number; // 1-5 energy rating
  dateAdded: string;
  fileFormat: string;
  url?: string; // URL for local playback
}

export interface Playlist {
  id: string;
  name: string;
  count: number;
  isSmart: boolean;
  trackIds: string[]; // List of tracks in this playlist
}

export enum ViewState {
  LIBRARY = 'LIBRARY',
  DASHBOARD = 'DASHBOARD',
  PLAYLISTS = 'PLAYLISTS',
  SETTINGS = 'SETTINGS',
  AI_ASSISTANT = 'AI_ASSISTANT'
}

export type SortField = 'title' | 'artist' | 'bpm' | 'key' | 'year' | 'dateAdded';
export type SortOrder = 'asc' | 'desc';

export type ModalType = 'NONE' | 'EXPORT' | 'IMPORT' | 'CREATE_PLAYLIST';

export enum ExportFormat {
  M3U = 'M3U (Universal)',
  M3U8 = 'M3U8 (Unicode)',
  REKORDBOX_XML = 'Rekordbox XML',
  CSV = 'CSV (Excel/Spreadsheet)',
  TXT = 'Text File'
}

export enum AudioConversionFormat {
  NONE = 'Do not convert',
  MP3_320 = 'MP3 (320kbps)',
  MP3_V0 = 'MP3 (V0 Variable)',
  FLAC = 'FLAC (Lossless)',
  WAV = 'WAV (Lossless)',
  AIFF = 'AIFF (Lossless)'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedPlaylist?: {
    name: string;
    tracks: Track[];
  };
}