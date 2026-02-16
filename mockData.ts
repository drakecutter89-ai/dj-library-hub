import { Track, Playlist } from './types';

export const MOCK_TRACKS: Track[] = [
  { id: '1', title: 'Strobe', artist: 'deadmau5', album: 'For Lack of a Better Name', genre: 'Progressive House', year: 2009, bpm: 128.0, key: 'Gb', camelot: '11B', duration: 637, rating: 5, dateAdded: '2025-10-10', fileFormat: 'FLAC' },
  { id: '2', title: 'Opus', artist: 'Eric Prydz', album: 'Opus', genre: 'Progressive House', year: 2015, bpm: 126.0, key: 'F#m', camelot: '11A', duration: 543, rating: 5, dateAdded: '2025-10-12', fileFormat: 'MP3' },
  { id: '3', title: 'Language', artist: 'Porter Robinson', album: 'Language', genre: 'Electro House', year: 2012, bpm: 128.0, key: 'B', camelot: '1B', duration: 368, rating: 4, dateAdded: '2025-11-01', fileFormat: 'WAV' },
  { id: '4', title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We\'re Dreaming', genre: 'Synthpop', year: 2011, bpm: 105.0, key: 'Bm', camelot: '10A', duration: 243, rating: 3, dateAdded: '2026-01-15', fileFormat: 'MP3' },
  { id: '5', title: 'One More Time', artist: 'Daft Punk', album: 'Discovery', genre: 'French House', year: 2000, bpm: 123.0, key: 'G', camelot: '9B', duration: 320, rating: 5, dateAdded: '2025-09-20', fileFormat: 'AIFF' },
  { id: '6', title: 'Inspector Norse', artist: 'Todd Terje', album: 'It\'s Album Time', genre: 'Nu Disco', year: 2012, bpm: 120.0, key: 'F', camelot: '7B', duration: 419, rating: 4, dateAdded: '2025-12-05', fileFormat: 'FLAC' },
  { id: '7', title: 'Inner City Life', artist: 'Goldie', album: 'Timeless', genre: 'Drum & Bass', year: 1995, bpm: 155.0, key: 'Em', camelot: '9A', duration: 420, rating: 5, dateAdded: '2025-08-15', fileFormat: 'FLAC' },
  { id: '8', title: 'Xpander', artist: 'Sasha', album: 'Xpander EP', genre: 'Trance', year: 1999, bpm: 132.0, key: 'F', camelot: '7B', duration: 696, rating: 4, dateAdded: '2025-11-20', fileFormat: 'MP3' },
  { id: '9', title: 'Glue', artist: 'Bicep', album: 'Bicep', genre: 'Breakbeat', year: 2017, bpm: 130.0, key: 'Em', camelot: '9A', duration: 269, rating: 5, dateAdded: '2026-01-20', fileFormat: 'WAV' },
  { id: '10', title: 'I Remember', artist: 'Kaskade & deadmau5', album: 'Strobelite Seduction', genre: 'Progressive House', year: 2008, bpm: 128.0, key: 'Bm', camelot: '10A', duration: 593, rating: 4, dateAdded: '2025-10-11', fileFormat: 'MP3' },
  { id: '11', title: 'Levels', artist: 'Avicii', album: 'Levels', genre: 'EDM', year: 2011, bpm: 126.0, key: 'C#m', camelot: '12A', duration: 338, rating: 5, dateAdded: '2025-10-15', fileFormat: 'MP3' },
  { id: '12', title: 'Blue Monday', artist: 'New Order', album: 'Power, Corruption & Lies', genre: 'New Wave', year: 1983, bpm: 130.0, key: 'C', camelot: '8B', duration: 449, rating: 4, dateAdded: '2025-07-30', fileFormat: 'FLAC' },
  { id: '13', title: 'Sandstorm', artist: 'Darude', album: 'Before the Storm', genre: 'Trance', year: 1999, bpm: 136.0, key: 'Em', camelot: '9A', duration: 225, rating: 3, dateAdded: '2025-08-01', fileFormat: 'MP3' },
  { id: '14', title: 'Bangarang', artist: 'Skrillex', album: 'Bangarang EP', genre: 'Dubstep', year: 2011, bpm: 110.0, key: 'A', camelot: '11B', duration: 215, rating: 5, dateAdded: '2026-02-01', fileFormat: 'WAV' },
  { id: '15', title: 'Around the World', artist: 'Daft Punk', album: 'Homework', genre: 'French House', year: 1997, bpm: 121.0, key: 'Em', camelot: '9A', duration: 429, rating: 4, dateAdded: '2025-09-21', fileFormat: 'MP3' },
];

export const MOCK_PLAYLISTS: Playlist[] = [
  { id: '1', name: 'Mainstage Bangers', count: 124, isSmart: false, trackIds: ['1', '2', '10', '11'] },
  { id: '2', name: 'Warmup Vibes', count: 85, isSmart: false, trackIds: ['4', '6'] },
  { id: '3', name: 'Techno Peak Time', count: 243, isSmart: false, trackIds: [] },
  { id: '4', name: '90s Classics', count: 56, isSmart: true, trackIds: ['5', '7', '8', '12', '13', '15'] },
  { id: '5', name: 'Harmonic Mix Candidates', count: 12, isSmart: true, trackIds: [] },
];