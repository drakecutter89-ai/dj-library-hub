import { create } from 'zustand';
import { Track, Playlist, ViewState, SortField, SortOrder, ModalType, ChatMessage } from './types';
import { MOCK_TRACKS, MOCK_PLAYLISTS } from './mockData';

interface AppState {
  view: ViewState;
  setView: (view: ViewState) => void;
  
  tracks: Track[];
  addTracks: (newTracks: Track[]) => void;
  
  playlists: Playlist[];
  selectedPlaylistId: string | null; // To know which playlist we are viewing
  selectPlaylist: (id: string | null) => void;
  addPlaylist: (name: string, isSmart: boolean) => void;
  addToPlaylist: (playlistId: string, trackId: string) => void;
  
  // UI State
  activeModal: ModalType;
  openModal: (type: ModalType) => void;
  closeModal: () => void;

  // AI State
  chatHistory: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;

  // Library State
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  setSort: (field: SortField) => void;
  
  // Player State
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number;
  playTrack: (track: Track) => void;
  togglePlay: () => void;
  setVolume: (val: number) => void;
  playNext: () => void;
  playPrev: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  view: ViewState.AI_ASSISTANT,
  setView: (view) => set({ view }),
  
  tracks: MOCK_TRACKS,
  
  addTracks: (newTracks) => set((state) => ({
    tracks: [...newTracks, ...state.tracks]
  })),

  playlists: MOCK_PLAYLISTS,
  selectedPlaylistId: null,

  selectPlaylist: (id) => set({ selectedPlaylistId: id }),

  addPlaylist: (name, isSmart) => set((state) => ({
    playlists: [...state.playlists, { 
      id: Math.random().toString(36).substr(2, 9), 
      name, 
      count: 0, 
      isSmart,
      trackIds: []
    }]
  })),

  addToPlaylist: (playlistId, trackId) => set((state) => {
    const playlists = state.playlists.map(p => {
      if (p.id === playlistId) {
        // Avoid duplicates
        if (p.trackIds.includes(trackId)) return p;
        return {
          ...p,
          trackIds: [...p.trackIds, trackId],
          count: p.count + 1
        };
      }
      return p;
    });
    return { playlists };
  }),
  
  activeModal: 'NONE',
  openModal: (type) => set({ activeModal: type }),
  closeModal: () => set({ activeModal: 'NONE' }),

  chatHistory: [
    {
      id: 'welcome',
      role: 'assistant',
      content: "Olá! Sou o seu AI Curator. Já analisei sua biblioteca e estou pronto para ajudar. Quer criar uma playlist para um evento específico (ex: Casamento, Sunset, Club) ou precisa de recomendações técnicas de mixagem?"
    }
  ],
  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  clearChat: () => set({ chatHistory: [] }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  sortField: 'dateAdded',
  sortOrder: 'desc',
  setSort: (field) => set((state) => ({
    sortField: field,
    sortOrder: state.sortField === field && state.sortOrder === 'asc' ? 'desc' : 'asc'
  })),
  
  currentTrack: null,
  isPlaying: false,
  volume: 0.75,
  
  playTrack: (track) => set({ currentTrack: track, isPlaying: true }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setVolume: (volume) => set({ volume }),
  
  playNext: () => {
    const { tracks, currentTrack } = get();
    if (!currentTrack) return;
    const idx = tracks.findIndex(t => t.id === currentTrack.id);
    if (idx < tracks.length - 1) {
      set({ currentTrack: tracks[idx + 1], isPlaying: true });
    }
  },
  
  playPrev: () => {
    const { tracks, currentTrack } = get();
    if (!currentTrack) return;
    const idx = tracks.findIndex(t => t.id === currentTrack.id);
    if (idx > 0) {
      set({ currentTrack: tracks[idx - 1], isPlaying: true });
    }
  }
}));