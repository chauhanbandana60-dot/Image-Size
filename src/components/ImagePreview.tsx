import React, { useState } from 'react';
import { Eye, ZoomIn, ZoomOut, Maximize2, SplitSquareVertical, Sliders, Check } from 'lucide-react';
import { ImageFileItem, ProcessedResult, ResizeSettings } from '../types';
import { formatBytes } from '../utils/imageProcessor';

interface ImagePreviewProps {
  image: ImageFileItem;
  result: ProcessedResult | null;
  settings: ResizeSettings;
  isProcessing: boolean;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  image,
  result,
  settings,
  isProcessing,
}) => {
  const [zoom, setZoom] = useState(1);
  const [viewMode, setViewMode] = useState<'preview' | 'compare'>('preview');
  const [compareSplit, setCompareSplit] = useState(50); // percentage 0-100

  const handleZoomIn = () => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)));
  const handleZoomReset = () => setZoom(1);

  const previewSrc = result ? result.dataUrl : image.objectUrl;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full">
      {/* Top Preview Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            Live Preview
          </span>
          {isProcessing && (
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full">
              Updating...
            </span>
          )}
        </div>

        {/* View Mode & Zoom Toolbar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Comparison Mode Toggle */}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'preview' ? 'compare' : 'preview'))}
            className={`p-1.5 px-2 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              viewMode === 'compare'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
            }`}
            title="Toggle Split Comparison Mode"
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Compare</span>
          </button>

          {/* Zoom controls */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 0.5}
              className="p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomReset}
              className="px-1.5 text-[11px] font-mono font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600"
              title="Reset Zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              className="p-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Preview Canvas Container */}
      <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] max-h-[580px] w-full rounded-2xl overflow-hidden bg-checkerboard flex items-center justify-center border border-slate-200/80 dark:border-slate-800">
        {viewMode === 'preview' ? (
          <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
            <img
              src={previewSrc}
              alt="Resized preview"
              style={{
                transform: `scale(${zoom})`,
                transition: 'transform 0.15s ease-out',
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
              }}
              className="rounded-lg shadow-md select-none pointer-events-none"
            />
          </div>
        ) : (
          /* Split comparison mode */
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none p-4">
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.15s ease-out' }}
            >
              {/* After / Resized image (Bottom layer) */}
              <img
                src={previewSrc}
                alt="Processed"
                className="absolute max-w-full max-h-full object-contain pointer-events-none rounded-lg"
              />

              {/* Before / Original image (Top layer clipped) */}
              <div
                className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
              >
                <img
                  src={image.objectUrl}
                  alt="Original"
                  className="max-w-full max-h-full object-contain pointer-events-none rounded-lg"
                />
              </div>

              {/* Split Line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none z-10"
                style={{ left: `${compareSplit}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-indigo-600 flex items-center justify-center shadow-md">
                  <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                </div>
              </div>
            </div>

            {/* Comparison Split Slider overlay */}
            <input
              type="range"
              min="0"
              max="100"
              value={compareSplit}
              onChange={(e) => setCompareSplit(parseInt(e.target.value, 10))}
              className="absolute inset-x-4 bottom-4 z-20 opacity-70 hover:opacity-100 transition cursor-ew-resize accent-indigo-600"
            />

            {/* Labels for Before / After */}
            <div className="absolute top-4 left-4 z-10 px-2 py-1 rounded bg-black/60 backdrop-blur text-white text-[10px] font-bold">
              Original ({image.originalWidth}×{image.originalHeight})
            </div>
            <div className="absolute top-4 right-4 z-10 px-2 py-1 rounded bg-indigo-600/80 backdrop-blur text-white text-[10px] font-bold">
              Resized ({result ? `${result.width}×${result.height}` : `${settings.width}×${settings.height}`})
            </div>
          </div>
        )}
      </div>

      {/* Comparison Statistics Badges */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        {/* Original Specs */}
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
            Original File
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
              {image.originalWidth} × {image.originalHeight} px
            </span>
            <span className="text-xs font-mono text-slate-500">
              {formatBytes(image.originalSize)}
            </span>
          </div>
        </div>

        {/* Resized Specs */}
        <div className="p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/40">
          <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 block mb-0.5">
            Resized Output
          </span>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs font-bold text-indigo-900 dark:text-indigo-200">
              {result ? `${result.width} × ${result.height} px` : `${settings.width} × ${settings.height} px`}
            </span>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {result ? formatBytes(result.size) : '...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
