import React, { useRef, useState, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, Camera, Sparkles, AlertCircle, FileCheck } from 'lucide-react';
import { createSampleImage } from '../utils/imageProcessor';

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  isLoading?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesSelected, isLoading }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clipboard paste listener (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) {
        onFilesSelected(files);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFilesSelected]);

  const validateAndSendFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);

    const validFiles: File[] = [];
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif', 'image/svg+xml', 'image/bmp'];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (validTypes.includes(file.type) || file.type.startsWith('image/')) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      setErrorMsg('Please select a valid image file (JPG, PNG, WebP, etc.)');
      return;
    }

    onFilesSelected(validFiles);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    validateAndSendFiles(e.dataTransfer.files);
  };

  const handleSampleClick = async (type: 'landscape' | 'portrait' | 'badge') => {
    try {
      const sample = await createSampleImage(type);
      onFilesSelected([sample]);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative rounded-3xl border-2 border-dashed transition-all duration-200 cursor-pointer overflow-hidden p-8 sm:p-12 text-center flex flex-col items-center justify-center ${
          isDragOver
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 scale-[1.01] shadow-xl shadow-indigo-500/10'
            : 'border-slate-300 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 shadow-sm'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/jpg,image/gif,image/svg+xml"
          multiple
          className="hidden"
          onChange={(e) => validateAndSendFiles(e.target.files)}
        />

        {/* Animated Glow on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-sky-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Upload Icon Badge */}
        <div
          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-200 group-hover:scale-110 ${
            isDragOver
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-600/25'
          }`}
        >
          <UploadCloud className="w-10 h-10 sm:w-12 sm:h-12" />
        </div>

        {/* Main Headings */}
        <div className="space-y-2 max-w-lg mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            🖼️ Upload an image
          </h2>
          <p className="text-base font-medium text-indigo-600 dark:text-indigo-400">
            Click here or drag &amp; drop
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Supports <strong className="font-semibold text-slate-700 dark:text-slate-300">JPG, JPEG, PNG, WebP</strong>. Multiple files supported for batch resizing.
          </p>
        </div>

        {/* Action Buttons & Features Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
            <Camera className="w-3.5 h-3.5 text-indigo-500" /> Mobile &amp; Camera Ready
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
            <FileCheck className="w-3.5 h-3.5 text-emerald-500" /> Paste via Ctrl + V
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
            🔒 Private &amp; Offline
          </span>
        </div>

        {/* Error message if invalid file */}
        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Or try with a sample image quick bar */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Don't have an image ready? Try a sample:
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSampleClick('portrait');
            }}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition shadow-xs"
          >
            👤 Portrait / Passport
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSampleClick('landscape');
            }}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition shadow-xs"
          >
            🌄 Landscape Photo
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSampleClick('badge');
            }}
            className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition shadow-xs"
          >
            🎨 Square Graphic
          </button>
        </div>
      </div>
    </div>
  );
};
