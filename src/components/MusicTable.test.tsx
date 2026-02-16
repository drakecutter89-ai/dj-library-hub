import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MusicLibraryContext, MusicLibraryProvider, MusicFile } from '../MusicLibraryContext';
import MusicTable from './MusicTable';
import { vi } from 'vitest';

// Mock FileSystemFileHandle
const mockFileHandle = {
  kind: 'file',
  name: 'mock_file.mp3',
  getFile: async () => new File([], 'mock_file.mp3', { type: 'audio/mpeg' }),
} as unknown as FileSystemFileHandle;

const mockMusicFiles: MusicFile[] = [
  {
    name: 'Test Song 1.mp3',
    path: '/path/to/Test Song 1.mp3',
    fileHandle: mockFileHandle,
    metadata: {
      title: 'Test Song 1',
      artist: 'Test Artist 1',
      genre: ['Pop', 'Rock'],
      year: 2000,
      bpm: 120,
      key: 'C',
    },
  },
  {
    name: 'Test Song 2.mp3',
    path: '/path/to/Test Song 2.mp3',
    fileHandle: mockFileHandle,
    metadata: {
      title: 'Test Song 2',
      artist: 'Test Artist 2',
      genre: ['Electronic'],
      year: 2010,
      bpm: 130,
      key: 'Am',
    },
  },
];

const mockUpdateMusicFileMetadata = vi.fn();
const mockSetPlaylists = vi.fn();

const customRender = (
  ui: React.ReactElement,
  { providerProps, ...renderOptions }: any
) => {
  return render(
    <MusicLibraryContext.Provider value={{
      directoryHandle: null,
      setDirectoryHandle: vi.fn(),
      musicFiles: providerProps.musicFiles,
      setMusicFiles: vi.fn(),
      loading: providerProps.loading,
      setLoading: vi.fn(),
      playlists: [],
      setPlaylists: mockSetPlaylists,
      activePlaylistId: null,
      setActivePlaylistId: vi.fn(),
      updateMusicFileMetadata: mockUpdateMusicFileMetadata,
    }}>
      {ui}
    </MusicLibraryContext.Provider>,
    renderOptions
  );
};

describe('MusicTable', () => {
  beforeEach(() => {
    mockUpdateMusicFileMetadata.mockClear();
    mockSetPlaylists.mockClear();
  });

  it('renders music files correctly', () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    expect(screen.getByText('Test Song 1')).toBeInTheDocument();
    expect(screen.getByText('Test Artist 1')).toBeInTheDocument();
    expect(screen.getByText('Pop, Rock')).toBeInTheDocument();
    expect(screen.getByText('2000')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('C')).toBeInTheDocument();

    expect(screen.getByText('Test Song 2')).toBeInTheDocument();
    expect(screen.getByText('Test Artist 2')).toBeInTheDocument();
    expect(screen.getByText('Electronic')).toBeInTheDocument();
    expect(screen.getByText('2010')).toBeInTheDocument();
    expect(screen.getByText('130')).toBeInTheDocument();
    expect(screen.getByText('Am')).toBeInTheDocument();
  });

  it('switches to edit mode when edit button is clicked', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0]; // Assuming edit button has an accessible name
    fireEvent.click(editButton);

    // Check if input fields appear for the first song
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Song 1')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test Artist 1')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Pop, Rock')).toBeInTheDocument();
      expect(screen.getByDisplayValue('2000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('120')).toBeInTheDocument();
      expect(screen.getByDisplayValue('C')).toBeInTheDocument();
    });
  });

  it('updates input field values during edit mode', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0];
    fireEvent.click(editButton);

    const titleInput = screen.getByDisplayValue('Test Song 1');
    fireEvent.change(titleInput, { target: { value: 'Updated Song Title' } });

    await waitFor(() => {
      expect(screen.getByDisplayValue('Updated Song Title')).toBeInTheDocument();
    });
  });

  it('saves changes and exits edit mode when save button is clicked', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0];
    fireEvent.click(editButton);

    const titleInput = screen.getByDisplayValue('Test Song 1');
    fireEvent.change(titleInput, { target: { value: 'Updated Song Title' } });

    const artistInput = screen.getByDisplayValue('Test Artist 1');
    fireEvent.change(artistInput, { target: { value: 'Updated Artist' } });

    const genreInput = screen.getByDisplayValue('Pop, Rock');
    fireEvent.change(genreInput, { target: { value: 'New Genre 1, New Genre 2' } });

    const yearInput = screen.getByDisplayValue('2000');
    fireEvent.change(yearInput, { target: { value: '2023' } });

    const bpmInput = screen.getByDisplayValue('120');
    fireEvent.change(bpmInput, { target: { value: '125' } });

    const keyInput = screen.getByDisplayValue('C');
    fireEvent.change(keyInput, { target: { value: 'G' } });

    const saveButton = screen.getAllByLabelText('Save')[0]; // Assuming save button has an accessible name
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockUpdateMusicFileMetadata).toHaveBeenCalledWith(
        '/path/to/Test Song 1.mp3',
        {
          title: 'Updated Song Title',
          artist: 'Updated Artist',
          genre: ['New Genre 1', 'New Genre 2'],
          year: 2023,
          bpm: 125,
          key: 'G',
        }
      );
      // Ensure it exits edit mode
      expect(screen.queryByDisplayValue('Updated Song Title')).not.toBeInTheDocument();
      expect(screen.getByText('Updated Song Title')).toBeInTheDocument(); // Check if displayed text is updated
    });
  });

  it('cancels changes and exits edit mode when cancel button is clicked', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0];
    fireEvent.click(editButton);

    const titleInput = screen.getByDisplayValue('Test Song 1');
    fireEvent.change(titleInput, { target: { value: 'Some Unsaved Title' } });

    const cancelButton = screen.getAllByLabelText('Cancel')[0]; // Assuming cancel button has an accessible name
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(mockUpdateMusicFileMetadata).not.toHaveBeenCalled();
      // Ensure it exits edit mode
      expect(screen.queryByDisplayValue('Some Unsaved Title')).not.toBeInTheDocument();
      expect(screen.getByText('Test Song 1')).toBeInTheDocument(); // Original title should be displayed
    });
  });

  it('handles empty genre input correctly', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0];
    fireEvent.click(editButton);

    const genreInput = screen.getByDisplayValue('Pop, Rock');
    fireEvent.change(genreInput, { target: { value: '' } });

    const saveButton = screen.getAllByLabelText('Save')[0];
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockUpdateMusicFileMetadata).toHaveBeenCalledWith(
        '/path/to/Test Song 1.mp3',
        expect.objectContaining({ genre: [] })
      );
    });
  });

  it('handles non-numeric input for year and bpm gracefully', async () => {
    customRender(<MusicTable />, { providerProps: { musicFiles: mockMusicFiles, loading: false } });

    const editButton = screen.getAllByLabelText('Edit')[0];
    fireEvent.click(editButton);

    const yearInput = screen.getByDisplayValue('2000');
    fireEvent.change(yearInput, { target: { value: 'not-a-year' } });

    const bpmInput = screen.getByDisplayValue('120');
    fireEvent.change(bpmInput, { target: { value: 'not-a-bpm' } });

    const saveButton = screen.getAllByLabelText('Save')[0];
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockUpdateMusicFileMetadata).toHaveBeenCalledWith(
        '/path/to/Test Song 1.mp3',
        expect.objectContaining({
          year: NaN, // Number conversion of 'not-a-year' is NaN
          bpm: NaN,  // Number conversion of 'not-a-bpm' is NaN
        })
      );
    });
  });
});
