import React from 'react';
import { ImageFileItem } from '../types';
import { Plus, X, Layers, Download, CheckCircle2 } from 'lucide-react';
import { formatBytes } from '../utils/imageProcessor';

interface BatchQueueProps {
  images: ImageFileItem[];
  activeId: string;
  onSelectImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
  onAddMore: (files: File[]) => void;
  onDownloadAllZip: () => void;
  isZipping?: boolean;
}

export const BatchQueue: React.FC<BatchQueueProps> = ({
  images,
  activeId,
  onSelectImage,
  onRemoveImage,
  onAddMore,
  onDownloadAllZip,
  isZipping,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (images.length <= 1) {
    return null; // keep UI clean if only 1 image is being edited
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Batch Queue ({images.length} images)
          </h3>
          <span className="text-xs text-slate-500">
            Click to edit individually or export all
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Add more button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add More</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) onAddMore(Array.from(e.target.files));
            }}
          />

          {/* Download all as zip */}
          <button
            type="button"
            onClick={onDownloadAllZip}
            disabled={isZipping}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isZipping ? 'Creating ZIP...' : 'Download All (.ZIP)'}</span>
          </button>
        </div>
      </div>

      {/* Thumbnails list */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-1">
        {images.map((img) => {
          const isActive = img.id === activeId;
          return (
            <div
              key={img.id}
              onClick={() => onSelectImage(img.id)}
              className={`group relative shrink-0 w-24 rounded-xl border p-1.5 cursor-pointer transition ${
                isActive
                  ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
              }`}
            >
              <div className="w-full h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <img
                  src={img.objectUrl}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-1.5 text-center">
                <p className="text-[10px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {img.name}
                </p>
                <p className="text-[9px] font-mono text-slate-500 truncate">
                  {img.originalWidth}×{img.originalHeight}
                </p>
              </div>

              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveImage(img.id);
                }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 transition shadow-xs"
                title="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
