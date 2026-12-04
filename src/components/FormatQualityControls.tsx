import React, { useState } from 'react';
import { OutputFormat, ResizeSettings } from '../types';
import { FileType, Gauge, Sparkles, Check, HardDrive } from 'lucide-react';
import { formatBytes } from '../utils/imageProcessor';

interface FormatQualityControlsProps {
  settings: ResizeSettings;
  originalSize: number;
  estimatedSize: number | null;
  onChange: (updates: Partial<ResizeSettings>) => void;
}

export const FormatQualityControls: React.FC<FormatQualityControlsProps> = ({
  settings,
  originalSize,
  estimatedSize,
  onChange,
}) => {
  const { format, quality, targetSizeKb, backgroundColor, maintainTransparency } = settings;
  const [useTargetSize, setUseTargetSize] = useState<boolean>(targetSizeKb !== null);

  const formats: { id: OutputFormat; label: string; desc: string; ext: string }[] = [
    { id: 'image/jpeg', label: 'JPG / JPEG', desc: 'Universal, best for photos', ext: '.jpg' },
    { id: 'image/png', label: 'PNG', desc: 'Lossless, supports transparency', ext: '.png' },
    { id: 'image/webp', label: 'WebP', desc: 'Modern & superior compression', ext: '.webp' },
  ];

  const qualityPresets = [
    { label: 'Low', val: 0.4 },
    { label: 'Good', val: 0.7 },
    { label: 'High (Default)', val: 0.9 },
    { label: 'Max', val: 1.0 },
  ];

  const handleTargetSizeToggle = (enable: boolean) => {
    setUseTargetSize(enable);
    if (enable) {
      onChange({ targetSizeKb: 50 }); // default 50KB target for job forms
    } else {
      onChange({ targetSizeKb: null });
    }
  };

  const commonTargetSizes = [20, 50, 100, 200, 500];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
      {/* Format Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileType className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Output Format
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select format
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {formats.map((fmt) => {
            const isSelected = format === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onChange({ format: fmt.id })}
                className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`font-bold text-sm ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'}`}>
                  {fmt.label}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {fmt.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* JPEG Background warning / setting */}
        {format === 'image/jpeg' && (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              Background color for transparent areas:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => onChange({ backgroundColor: e.target.value })}
                className="w-7 h-7 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                title="Select background color for JPEG"
              />
              <span className="font-mono text-[11px] text-slate-500">{backgroundColor}</span>
            </div>
          </div>
        )}
      </div>

      {/* Quality Controls */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              Image Quality &amp; Compression
            </h4>
          </div>
          <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60">
            {Math.round(quality * 100)}%
          </span>
        </div>

        {/* Quality Slider (10% to 100%, default 90%) */}
        <div className="space-y-2">
          <input
            type="range"
            min="10"
            max="100"
            step="1"
            value={Math.round(quality * 100)}
            disabled={useTargetSize}
            onChange={(e) => onChange({ quality: parseInt(e.target.value, 10) / 100 })}
            className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-600 ${
              useTargetSize ? 'opacity-40 cursor-not-allowed bg-slate-200 dark:bg-slate-700' : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
          <div className="flex justify-between text-[11px] font-medium text-slate-400">
            <span>10% (Smaller file)</span>
            <span>90% (Recommended)</span>
            <span>100% (Maximum)</span>
          </div>
        </div>

        {/* Quality Quick Buttons */}
        {!useTargetSize && (
          <div className="flex gap-2">
            {qualityPresets.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => onChange({ quality: qp.val })}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                  Math.abs(quality - qp.val) < 0.05
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {qp.label}
              </button>
            ))}
          </div>
        )}

        {/* Target File Size Feature (Job / Portal application limit) */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label
                htmlFor="target-size-toggle"
                className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-900 dark:text-slate-100"
              >
                <input
                  id="target-size-toggle"
                  type="checkbox"
                  checked={useTargetSize}
                  onChange={(e) => handleTargetSizeToggle(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                />
                <span>Target File Size Limit (for Job/Govt Forms)</span>
              </label>
            </div>
            <span className="text-[10px] uppercase font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              Smart Fit
            </span>
          </div>

          {useTargetSize && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compress automatically to stay below a strict file size limit (e.g. for SSC, UPSC, PAN or Passport portals).
              </p>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target: Under
                </span>
                <div className="relative w-28">
                  <input
                    type="number"
                    min="5"
                    max="5000"
                    value={targetSizeKb || 50}
                    onChange={(e) =>
                      onChange({
                        targetSizeKb: Math.max(5, parseInt(e.target.value, 10) || 10),
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
                    KB
                  </span>
                </div>
              </div>

              {/* Quick KB Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {commonTargetSizes.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    onClick={() => onChange({ targetSizeKb: kb })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                      targetSizeKb === kb
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    ≤ {kb} KB
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live File Size Estimation */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-500" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Estimated output size:
                </p>
                <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {estimatedSize !== null ? formatBytes(estimatedSize) : 'Calculating...'}
                </p>
              </div>
            </div>

            {estimatedSize !== null && (
              <div className="text-right">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Original: {formatBytes(originalSize)}
                </span>
                {originalSize > estimatedSize ? (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    -{Math.round(((originalSize - estimatedSize) / originalSize) * 100)}% smaller
                  </span>
                ) : (
                  <span className="text-xs font-medium text-slate-500">
                    +{Math.round(((estimatedSize - originalSize) / originalSize) * 100)}% larger
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
