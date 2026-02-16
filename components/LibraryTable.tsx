import React, { useMemo, useState, useEffect } from 'react';
import { 
  createColumnHelper, 
  flexRender, 
  getCoreRowModel, 
  useReactTable, 
  getSortedRowModel,
  SortingState
} from '@tanstack/react-table';
import { Track } from '../types';
import { useStore } from '../store';
import { Play, Clock, Hash, Calendar, Music2, Activity, MoreVertical, Plus } from 'lucide-react';

const columnHelper = createColumnHelper<Track>();

export const LibraryTable: React.FC = () => {
  const { tracks, searchQuery, playTrack, currentTrack, isPlaying, selectedPlaylistId, playlists, addToPlaylist } = useStore();
  
  // State for Context Menu
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, trackId: string | null }>({ x: 0, y: 0, trackId: null });

  // Close context menu on click elsewhere
  useEffect(() => {
    const handleClick = () => setContextMenu({ x: 0, y: 0, trackId: null });
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleContextMenu = (e: React.MouseEvent, trackId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, trackId });
  };

  const filteredData = useMemo(() => {
    let data = tracks;

    // Filter by Playlist if selected
    if (selectedPlaylistId) {
      const playlist = playlists.find(p => p.id === selectedPlaylistId);
      if (playlist) {
        data = data.filter(t => playlist.trackIds.includes(t.id));
      } else {
        data = []; // Should not happen
      }
    }

    // Filter by Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
      );
    }
    return data;
  }, [tracks, searchQuery, selectedPlaylistId, playlists]);

  const [sorting, setSorting] = React.useState<SortingState>([
    { id: 'dateAdded', desc: true }
  ]);

  const columns = [
    columnHelper.accessor('id', {
      header: '',
      size: 40,
      cell: info => {
        const isCurrent = currentTrack?.id === info.getValue();
        return (
          <div className="group flex items-center justify-center w-full h-full relative">
            <span className={`text-xs text-textMuted ${isCurrent ? 'opacity-0' : 'group-hover:opacity-0'}`}>
              {info.row.index + 1}
            </span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                playTrack(info.row.original);
              }}
              className={`absolute inset-0 flex items-center justify-center ${
                isCurrent ? 'opacity-100 text-primary' : 'opacity-0 group-hover:opacity-100 text-white'
              }`}
            >
              {isCurrent && isPlaying ? <Activity size={14} className="animate-pulse" /> : <Play size={14} fill="currentColor" />}
            </button>
          </div>
        );
      }
    }),
    columnHelper.accessor('title', {
      header: 'Title',
      cell: info => (
        <div className="flex flex-col justify-center h-full">
          <span className={`font-medium ${currentTrack?.id === info.row.original.id ? 'text-primary' : 'text-text'}`}>
            {info.getValue()}
          </span>
        </div>
      )
    }),
    columnHelper.accessor('artist', {
      header: 'Artist',
      cell: info => <span className="text-textMuted hover:text-white cursor-pointer transition-colors">{info.getValue()}</span>
    }),
    columnHelper.accessor('bpm', {
      header: 'BPM',
      size: 80,
      cell: info => <span className="font-mono text-accent">{info.getValue().toFixed(1)}</span>
    }),
    columnHelper.accessor('camelot', {
      header: 'Key',
      size: 80,
      cell: info => (
        <div className="flex items-center gap-2">
           <span className="font-mono font-bold text-white bg-surfaceHighlight px-1.5 py-0.5 rounded text-xs">
             {info.getValue()}
           </span>
           <span className="text-xs text-textMuted">{info.row.original.key}</span>
        </div>
      )
    }),
    columnHelper.accessor('genre', {
      header: 'Genre',
      cell: info => (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-white/5 text-textMuted border border-white/5">
          {info.getValue()}
        </span>
      )
    }),
    columnHelper.accessor('rating', {
      header: 'Energy',
      size: 80,
      cell: info => {
        const rating = info.getValue();
        return (
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div 
                key={i} 
                className={`w-1.5 h-4 rounded-sm ${i < rating ? 'bg-primary' : 'bg-surfaceHighlight'}`} 
              />
            ))}
          </div>
        );
      }
    }),
    columnHelper.accessor('duration', {
      header: () => <Clock size={14} />,
      size: 80,
      cell: info => {
        const sec = info.getValue();
        return <span className="font-mono text-textMuted">{Math.floor(sec / 60)}:{(sec % 60).toString().padStart(2, '0')}</span>
      }
    }),
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface sticky top-0 z-10 shadow-sm">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th 
                    key={header.id} 
                    className="px-4 py-3 text-xs font-semibold text-textMuted uppercase tracking-wider border-b border-border select-none cursor-pointer hover:bg-surfaceHighlight transition-colors"
                    style={{ width: header.getSize() }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border/50">
            {table.getRowModel().rows.map(row => (
              <tr 
                key={row.id} 
                className={`group hover:bg-white/5 transition-colors ${
                  currentTrack?.id === row.original.id ? 'bg-primary/5' : ''
                }`}
                onDoubleClick={() => playTrack(row.original)}
                onContextMenu={(e) => handleContextMenu(e, row.original.id)}
              >
                {row.getVisibleCells().map(cell => (
                  <td 
                    key={cell.id} 
                    className="px-4 py-2 text-sm whitespace-nowrap"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-textMuted">
                  {selectedPlaylistId 
                    ? "This playlist is empty. Right-click tracks in 'All Tracks' to add them."
                    : `No tracks found matching "${searchQuery}"`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="p-2 bg-surface border-t border-border text-xs text-textMuted flex justify-between">
        <span>{filteredData.length} Tracks</span>
        <span>Total Duration: {Math.floor(filteredData.reduce((acc, t) => acc + t.duration, 0) / 3600)}h</span>
      </div>

      {/* Context Menu */}
      {contextMenu.trackId && (
        <div 
          className="fixed z-50 w-48 bg-surfaceHighlight border border-border rounded-lg shadow-xl py-1"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
           <div className="px-3 py-1.5 text-xs font-semibold text-textMuted uppercase tracking-wider border-b border-border/50 mb-1">
              Add to Playlist
           </div>
           {playlists.length > 0 ? (
             playlists.map(playlist => (
               <button
                 key={playlist.id}
                 className="w-full text-left px-3 py-2 text-sm text-text hover:bg-primary/20 hover:text-white flex items-center gap-2"
                 onClick={() => {
                    addToPlaylist(playlist.id, contextMenu.trackId!);
                    setContextMenu({ x: 0, y: 0, trackId: null });
                 }}
               >
                 <Plus size={14} />
                 <span className="truncate">{playlist.name}</span>
               </button>
             ))
           ) : (
             <div className="px-3 py-2 text-xs text-textMuted italic">No playlists created</div>
           )}
        </div>
      )}
    </div>
  );
};