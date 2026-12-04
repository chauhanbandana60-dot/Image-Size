import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Shield, CheckCircle2, FileQuestion } from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
}

const faqs: FaqItem[] = [
  {
    q: 'How do I resize a photo for SSC, UPSC or College Job portals (≤ 20KB or 50KB)?',
    a: 'Upload your photo, select the "Govt / Job Portal (200×230 px)" preset under Forms & ID, or enter custom dimensions. Then enable "Target File Size Limit" in the Quality section and choose 20KB or 50KB. The browser will automatically compress it to the exact required size without exceeding portal limits.',
  },
  {
    q: 'What is the standard pixel size for a passport size photo?',
    a: 'A standard international passport photo is 35 mm × 45 mm. At 300 DPI, this equals 413 × 531 pixels. In our Quick Presets, simply click "Passport Photo" to apply these dimensions instantly.',
  },
  {
    q: 'Are my uploaded photos safe and private?',
    a: 'Yes, 100% private! All image processing, resizing, and format conversions happen directly inside your web browser using HTML5 Canvas API. Your photos are never sent to any server or cloud database.',
  },
  {
    q: 'Which format should I choose: JPG, PNG, or WebP?',
    a: '• JPG / JPEG is best for photographs, application forms, and websites where universal compatibility is needed.\n• PNG is best for logos, signatures, graphics with transparent backgrounds, or crisp text.\n• WebP provides the best compression and highest visual quality with the smallest file size on modern devices.',
  },
  {
    q: 'What does "Keep Aspect Ratio" mean?',
    a: 'When "Keep Aspect Ratio" is enabled (locked), changing the width will automatically update the height (and vice-versa) to prevent your image from looking stretched or squished.',
  },
  {
    q: 'Can I resize multiple photos at once?',
    a: 'Yes! You can drag and drop multiple images at once or click "Add More". You can customize any image or click "Download All (.ZIP)" to download all resized images in one archive.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mt-16 pt-12 border-t border-slate-200 dark:border-slate-800">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 text-xs font-semibold mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Frequently Asked Questions</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Everything You Need to Know
        </h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Helpful guidance for students, job applicants, social media creators, and photographers.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden transition"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-indigo-600' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3 whitespace-pre-line">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
