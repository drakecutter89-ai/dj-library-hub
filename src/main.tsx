import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import App from './App.tsx'
import { MusicLibraryProvider } from './MusicLibraryContext.tsx'; // Import the provider

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MusicLibraryProvider> {/* Wrap App with MusicLibraryProvider */}
      <App />
    </MusicLibraryProvider>
  </StrictMode>,
)
