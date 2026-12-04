import React from 'react';
import { Lock, Unlock, ArrowLeftRight, RotateCcw, Percent } from 'lucide-react';
import { ResizeSettings, ImageFileItem } from '../types';

interface ResizeControlsProps {
  settings: ResizeSettings;
  activeImage: ImageFileItem;
  onChange: (updates: Partial<ResizeSettings>) => void;
}

export const ResizeControls: React.FC<ResizeControlsProps> = ({
  settings,
  activeImage,
  onChange,
}) => {
  const { width, height, keepAspectRatio } = settings;
  const originalWidth = activeImage.originalWidth;
  const originalHeight = activeImage.originalHeight;
  const aspectRatio = originalWidth / (originalHeight || 1);

  // Handle Width Change
  const handleWidthChange = (valStr: string) => {
    const newWidth = Math.max(1, parseInt(valStr, 10) || 1);
    if (keepAspectRatio) {
      const calculatedHeight = Math.max(1, Math.round(newWidth / aspectRatio));
      onChange({ width: newWidth, height: calculatedHeight });
    } else {
      onChange({ width: newWidth });
    }
  };

  // Handle Height Change
  const handleHeightChange = (valStr: string) => {
    const newHeight = Math.max(1, parseInt(valStr, 10) || 1);
    if (keepAspectRatio) {
      const calculatedWidth = Math.max(1, Math.round(newHeight * aspectRatio));
      onChange({ width: calculatedWidth, height: newHeight });
    } else {
      onChange({ height: newHeight });
    }
  };

  // Handle Percentage Scale
  const applyPercentage = (pct: number) => {
    const factor = pct / 100;
    const newW = Math.max(1, Math.round(originalWidth * factor));
    const newH = Math.max(1, Math.round(originalHeight * factor));
    onChange({ width: newW, height: newH });
  };

  // Swap Width and Height
  const handleSwapDimensions = () => {
    onChange({ width: height, height: width });
  };

  // Reset to original
  const handleResetToOriginal = () => {
    onChange({
      width: originalWidth,
      height: originalHeight,
      keepAspectRatio: true,
      rotation: 0,
      flipHorizontal: false,
      flipVertical: false,
    });
  };

  const currentScalePct = Math.round((width / originalWidth) * 100);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
      {/* Header with Title and Reset */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Dimensions (Pixels)
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSwapDimensions}
            title="Swap Width and Height"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs flex items-center gap-1 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Swap</span>
          </button>
          <button
            type="button"
            onClick={handleResetToOriginal}
            title="Reset to Original Dimensions"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Inputs: Width, Lock Ratio, Height */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] gap-3 items-center">
        {/* Width */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Width (px)
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              max="16000"
              value={width || ''}
              onChange={(e) => handleWidthChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-semibold text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
              PX
            </span>
          </div>
        </div>

        {/* Lock Aspect Ratio Button */}
        <div className="flex flex-col items-center justify-end sm:pt-6">
          <button
            type="button"
            onClick={() => onChange({ keepAspectRatio: !keepAspectRatio })}
            className={`p-2.5 rounded-xl border transition flex items-center justify-center ${
              keepAspectRatio
                ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
            title={keepAspectRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
            aria-label="Toggle keep aspect ratio"
          >
            {keepAspectRatio ? (
              <Lock className="w-4 h-4" />
            ) : (
              <Unlock className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Height */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Height (px)
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              max="16000"
              value={height || ''}
              onChange={(e) => handleHeightChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-semibold text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
              PX
            </span>
          </div>
        </div>
      </div>

      {/* Ratio lock status indicator */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
        <span className="flex items-center gap-1.5 font-medium">
          {keepAspectRatio ? (
            <>
              <Lock className="w-3 h-3 text-indigo-500" />
              <span>Aspect ratio linked ({aspectRatio.toFixed(2)} : 1)</span>
            </>
          ) : (
            <>
              <Unlock className="w-3 h-3 text-amber-500" />
              <span className="text-amber-600 dark:text-amber-400 font-medium">Free resize (may stretch)</span>
            </>
          )}
        </span>
        <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
          {currentScalePct}% of original
        </span>
      </div>

      {/* Percentage Presets */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <Percent className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Quick Scale Percentage:
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {[25, 50, 75, 100, 150, 200].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => applyPercentage(pct)}
              className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                currentScalePct === pct
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
