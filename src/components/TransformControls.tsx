import React from 'react';
import { RotateCw, RotateCcw, FlipHorizontal, FlipVertical, FileSignature, RefreshCw } from 'lucide-react';
import { ResizeSettings, OutputFormat } from '../types';
import { getFileExtension } from '../utils/imageProcessor';

interface TransformControlsProps {
  settings: ResizeSettings;
  originalName: string;
  onChange: (updates: Partial<ResizeSettings>) => void;
}

export const TransformControls: React.FC<TransformControlsProps> = ({
  settings,
  originalName,
  onChange,
}) => {
  const { rotation, flipHorizontal, flipVertical, filenamePattern, customFilename, width, height, format } = settings;

  const handleRotateLeft = () => {
    const newRot = (rotation - 90 + 360) % 360;
    onChange({ rotation: newRot });
  };

  const handleRotateRight = () => {
    const newRot = (rotation + 90) % 360;
    onChange({ rotation: newRot });
  };

  const ext = getFileExtension(format);
  const sampleName =
    filenamePattern === 'custom' && customFilename.trim()
      ? `${customFilename.trim()}.${ext}`
      : filenamePattern === 'original'
      ? `${originalName.replace(/\.[^/.]+$/, '')}-${width}x${height}.${ext}`
      : `resized-${width}x${height}.${ext}`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
      {/* Rotation & Flip */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Rotate &amp; Flip
            </h3>
          </div>
          {rotation !== 0 || flipHorizontal || flipVertical ? (
            <button
              type="button"
              onClick={() => onChange({ rotation: 0, flipHorizontal: false, flipVertical: false })}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Reset transforms
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handleRotateLeft}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition"
            title="Rotate Left 90°"
          >
            <RotateCcw className="w-4 h-4 text-indigo-500" />
            <span>-90°</span>
          </button>

          <button
            type="button"
            onClick={handleRotateRight}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition"
            title="Rotate Right 90°"
          >
            <RotateCw className="w-4 h-4 text-indigo-500" />
            <span>+90°</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ flipHorizontal: !flipHorizontal })}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-semibold transition ${
              flipHorizontal
                ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
            title="Flip Horizontally"
          >
            <FlipHorizontal className="w-4 h-4" />
            <span>Flip H</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ flipVertical: !flipVertical })}
            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-semibold transition ${
              flipVertical
                ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
            title="Flip Vertically"
          >
            <FlipVertical className="w-4 h-4" />
            <span>Flip V</span>
          </button>
        </div>
      </div>

      {/* Output Filename Pattern */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <FileSignature className="w-4 h-4 text-indigo-600" />
          <h4 className="font-bold text-slate-900 dark:text-white text-xs">
            Download Filename
          </h4>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange({ filenamePattern: 'default' })}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
              filenamePattern === 'default'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Standard
          </button>
          <button
            type="button"
            onClick={() => onChange({ filenamePattern: 'original' })}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
              filenamePattern === 'original'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Keep Original
          </button>
          <button
            type="button"
            onClick={() => onChange({ filenamePattern: 'custom' })}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
              filenamePattern === 'custom'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Custom Name
          </button>
        </div>

        {filenamePattern === 'custom' && (
          <input
            type="text"
            placeholder="e.g. passport-photo-john"
            value={customFilename}
            onChange={(e) => onChange({ customFilename: e.target.value })}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg truncate">
          Will save as: <strong className="text-slate-700 dark:text-slate-200">{sampleName}</strong>
        </div>
      </div>
    </div>
  );
};
