import { useContext } from 'react';
import { MusicLibraryContext } from '../MusicLibraryContext';
import { FaCopy } from 'react-icons/fa';

interface SideNavProps {
  onOpenDuplicateFinder: () => void;
}

const SideNav = ({ onOpenDuplicateFinder }: SideNavProps) => {
  const context = useContext(MusicLibraryContext);

  if (!context) {
    throw new Error('SideNav must be used within a MusicLibraryProvider');
  }

  const { setDirectoryHandle, musicFiles } = context;

  const handleDirectorySelect = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        const directoryHandle = await (window as any).showDirectoryPicker();
        setDirectoryHandle(directoryHandle);
        console.log('SideNav: Selected directory:', directoryHandle.name);
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log('User aborted directory selection.');
        } else {
          console.error('Error selecting directory:', error);
          alert('Error selecting directory. Please try again.');
        }
      }
    } else {
      alert('Your browser does not support the File System Access API. Please use a modern browser like Chrome, Edge, or Opera.');
    }
  };

  return (
    <div className="p-3 bg-dark text-white d-flex flex-column" style={{ height: '100vh' }}>
      <h4 className="mb-3">DJ Library Hub</h4>
      <button className="btn btn-primary mb-2" onClick={handleDirectorySelect}>
        Select Music Folder
      </button>

      {musicFiles.length > 0 && (
        <button
          className="btn btn-outline-warning mb-4"
          onClick={onOpenDuplicateFinder}
        >
          <FaCopy className="me-2" />
          Find Duplicates
        </button>
      )}

      <hr className="bg-light opacity-25" />
      <h5 className="mb-2">Navigation</h5>
      <ul className="nav flex-column flex-grow-1">
        <li className="nav-item">
          <a href="#" className="nav-link text-white">Library</a>
        </li>
        <li className="nav-item">
          <a href="#" className="nav-link text-white">Playlists</a>
        </li>
        <li className="nav-item">
          <a href="#" className="nav-link text-white">Artists</a>
        </li>
        <li className="nav-item">
          <a href="#" className="nav-link text-white">Genres</a>
        </li>
      </ul>

      {musicFiles.length > 0 && (
        <div className="text-muted small mb-2">
          {musicFiles.length} songs loaded
        </div>
      )}

      <div className="mt-auto text-muted small">
        Version 0.2
      </div>
    </div>
  );
};

export default SideNav;
