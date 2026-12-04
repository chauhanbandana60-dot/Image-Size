import React from 'react';
import { ShieldCheck, Heart, Zap, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              IS
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                Image Size
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Resize, Convert and Download Images Online
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" /> 100% Client-side Processing
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" /> Ultra-fast Canvas API
            </span>
            <span>No Server Uploads</span>
            <span>Free Forever</span>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 text-center md:text-right">
            Designed for students, applicants, and creators.
          </p>
        </div>
      </div>
    </footer>
  );
};
