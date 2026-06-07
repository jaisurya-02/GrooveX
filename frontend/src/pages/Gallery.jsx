import React, { useEffect, useState } from 'react';
import { ChevronLeft, X, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, Grid } from 'lucide-react';
import api from '../services/api';

const Gallery = () => {
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState(-1); // -1 means closed
  const [zoomScale, setZoomScale] = useState(1);

  const fetchAlbums = async () => {
    setLoading(true);
    try {
      const response = await api.get('/gallery');
      if (response.data.success) {
        setAlbums(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setZoomScale(1);
  };

  const closeLightbox = () => {
    setLightboxIndex(-1);
  };

  const nextPhoto = (e) => {
    e.stopPropagation();
    if (!selectedAlbum) return;
    setLightboxIndex((prev) => (prev + 1) % selectedAlbum.images.length);
    setZoomScale(1);
  };

  const prevPhoto = (e) => {
    e.stopPropagation();
    if (!selectedAlbum) return;
    setLightboxIndex((prev) => (prev - 1 + selectedAlbum.images.length) % selectedAlbum.images.length);
    setZoomScale(1);
  };

  const zoomIn = (e) => {
    e.stopPropagation();
    setZoomScale(prev => Math.min(prev + 0.25, 2.5));
  };

  const zoomOut = (e) => {
    e.stopPropagation();
    setZoomScale(prev => Math.max(prev - 0.25, 0.75));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-t-neon-orange border-r-neon-purple rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16 px-6 max-w-7xl mx-auto relative z-10">
      
      {/* 1. ALBUM PHOTO DETAIL VIEW */}
      {selectedAlbum ? (
        <div className="space-y-8">
          {/* Breadcrumb / Album Header */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-white/5 pb-6">
            <div>
              <button
                onClick={() => setSelectedAlbum(null)}
                className="text-neon-cyan hover:underline text-xs font-medium uppercase tracking-wider mb-2 flex items-center gap-1.5"
              >
                <ChevronLeft size={16} /> Back to Albums
              </button>
              <h1 className="font-anton text-4xl text-white tracking-wide uppercase mt-2">
                {selectedAlbum.albumName}
              </h1>
              <p className="text-xs text-muted-text mt-1 font-light leading-relaxed">
                {selectedAlbum.description || 'Event photos showcase.'} • {new Date(selectedAlbum.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
              </p>
            </div>
            <div className="text-xxs bg-white/5 border border-white/5 text-gray-300 font-semibold px-4 py-2 rounded flex items-center gap-2">
              <Grid size={12} className="text-neon-cyan" />
              <span>{selectedAlbum.images.length} Captured Frames</span>
            </div>
          </div>

          {/* PHOTOS MASONRY GRID */}
          {selectedAlbum.images.length > 0 ? (
            <div className="columns-1 sm:columns-3 gap-6 space-y-6">
              {selectedAlbum.images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => openLightbox(idx)}
                  className="break-inside-avoid bg-bg-card border border-white/5 rounded-lg overflow-hidden cursor-pointer group hover:border-neon-cyan/40 transition-all duration-300 relative"
                >
                  <img
                    src={img}
                    alt={`Shoot ${idx + 1}`}
                    className="w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ZoomIn className="text-white" size={24} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-lg text-muted-text text-sm font-light">
              No photos have been uploaded to this album yet.
            </div>
          )}

          {/* LIGHTBOX MODAL */}
          {lightboxIndex > -1 && (
            <div
              className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center"
              onClick={closeLightbox}
            >
              {/* Controls bar */}
              <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-50 bg-gradient-to-b from-black/80 to-transparent">
                <span className="text-xs tracking-wider text-gray-400">
                  Frame {lightboxIndex + 1} of {selectedAlbum.images.length}
                </span>
                
                <div className="flex items-center gap-4">
                  <button 
                    onClick={zoomIn}
                    className="p-2 text-gray-400 hover:text-white rounded bg-white/5 border border-white/5"
                    title="Zoom In"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <button 
                    onClick={zoomOut}
                    className="p-2 text-gray-400 hover:text-white rounded bg-white/5 border border-white/5"
                    title="Zoom Out"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <button
                    onClick={closeLightbox}
                    className="p-2 text-red-400 hover:text-red-500 rounded bg-red-500/5 border border-red-500/10"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Navigation arrows */}
              <button
                onClick={prevPhoto}
                className="absolute left-6 top-1/2 -translate-y-1/2 p-3 text-white/60 hover:text-neon-cyan hover:bg-white/5 rounded-full border border-white/5 transition-all z-50"
              >
                <ArrowLeft size={24} />
              </button>

              <button
                onClick={nextPhoto}
                className="absolute right-6 top-1/2 -translate-y-1/2 p-3 text-white/60 hover:text-neon-cyan hover:bg-white/5 rounded-full border border-white/5 transition-all z-50"
              >
                <ArrowRight size={24} />
              </button>

              {/* Central image view */}
              <div className="max-w-4xl max-h-[80vh] px-4 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedAlbum.images[lightboxIndex]}
                  alt="Stage capture"
                  style={{ transform: `scale(${zoomScale})` }}
                  className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl transition-transform duration-200 ease-out border border-white/5"
                  onClick={(e) => e.stopPropagation()} // Prevent closing on image click
                />
              </div>

              <p className="absolute bottom-6 text-xxs text-gray-400 font-light tracking-wide">
                USE ARROWS OR CLICK SIDES TO BROWSE. CLICK OUTSIDE TO CLOSE.
              </p>
            </div>
          )}
        </div>
      ) : (
        
        // 2. ALBUMS LIST VIEW
        <div className="space-y-12">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="font-bebas text-xl tracking-widest text-neon-purple uppercase">THE ARCHIVE</span>
            <h1 className="font-anton text-5xl md:text-7xl text-white tracking-wider uppercase mt-2">
              CREW <span className="text-neon-purple neon-glow-purple animate-pulse">GALLERY</span>
            </h1>
            <div className="h-1 w-24 bg-neon-purple mx-auto rounded mt-3" />
            <p className="text-muted-text text-sm max-w-md mx-auto mt-4 font-light leading-relaxed">
              Preserving event memories, national battle stages, cyphers, and training floor routines. Select an album to drill down.
            </p>
          </div>

          {/* ALBUMS GRID */}
          {albums.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {albums.map((album) => (
                <div
                  key={album._id}
                  onClick={() => setSelectedAlbum(album)}
                  className="bg-bg-card border border-white/5 rounded-xl overflow-hidden cursor-pointer group hover:border-neon-purple/40 transition-all duration-300 flex flex-col md:flex-row"
                >
                  {/* COVER PHOTO */}
                  <div className="w-full md:w-[220px] h-[180px] shrink-0 overflow-hidden relative bg-black border-r border-white/5">
                    <img
                      src={album.coverImage || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80'}
                      alt={album.albumName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-bg-card/90" />
                  </div>

                  {/* ALBUM INFO */}
                  <div className="p-6 flex flex-col justify-between flex-grow">
                    <div className="space-y-2">
                      <span className="text-xxs text-neon-cyan font-bold tracking-wider uppercase">
                        {new Date(album.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                      </span>
                      <h3 className="text-xl font-bold text-white group-hover:text-neon-purple transition-colors uppercase truncate">
                        {album.albumName}
                      </h3>
                      <p className="text-xs text-muted-text font-light line-clamp-2 leading-relaxed">
                        {album.description || 'Captured moments from our choreography set.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xxs font-semibold text-gray-400 mt-4">
                      <span>{album.images.length} frames</span>
                      <span className="text-neon-cyan hover:underline font-bebas text-sm uppercase tracking-wider">
                        Explore Album →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-lg text-muted-text font-light">
              No albums exist in the database. Add albums from the Admin control panel!
            </div>
          )}
        </div>
      )}
      
    </div>
  );
};

export default Gallery;
