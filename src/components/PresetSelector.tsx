import React, { useState } from 'react';
import { PRESET_CATEGORIES } from '../constants/presets';
import { PresetItem } from '../types';
import { SlidersHorizontal, Smartphone, FileText, Monitor } from 'lucide-react';

interface PresetSelectorProps {
  currentWidth: number;
  currentHeight: number;
  onSelectPreset: (width: number, height: number) => void;
}

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  currentWidth,
  currentHeight,
  onSelectPreset,
}) => {
  const [activeTab, setActiveTab] = useState<'standard' | 'social' | 'documents'>('standard');

  const selectedCategory = PRESET_CATEGORIES.find((cat) => cat.category === activeTab);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
      {/* Category Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Quick Size Presets
          </h3>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('standard')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
            activeTab === 'standard'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Standard</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('social')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
            activeTab === 'social'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Social Media</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
            activeTab === 'documents'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Forms &amp; ID</span>
        </button>
      </div>

      {/* Preset Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {selectedCategory?.presets.map((preset: PresetItem) => {
          const isSelected = currentWidth === preset.width && currentHeight === preset.height;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.width, preset.height)}
              className={`p-3 rounded-xl border text-left transition relative flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className={`text-xs font-bold ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-900 dark:text-slate-100'}`}>
                  {preset.label}
                </span>
                {preset.badge && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {preset.badge}
                  </span>
                )}
              </div>
              <div className="flex items-baseline justify-between mt-1 text-[11px]">
                <span className="font-mono font-medium text-slate-600 dark:text-slate-300">
                  {preset.width} × {preset.height} px
                </span>
                {isSelected && (
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                    Active
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
