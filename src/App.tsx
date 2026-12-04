import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Download,
  Copy,
  Check,
  RefreshCw,
  UploadCloud,
  FileImage,
  Sparkles,
  ShieldCheck,
  Sliders,
  Layers,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import JSZip from 'jszip';

import { ImageFileItem, OutputFormat, ProcessedResult, ResizeSettings } from './types';
import {
  loadImageFromFile,
  processImage,
  downloadBlob,
  copyBlobToClipboard,
  formatBytes,
  createSampleImage,
} from './utils/imageProcessor';

import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { ResizeControls } from './components/ResizeControls';
import { PresetSelector } from './components/PresetSelector';
import { FormatQualityControls } from './components/FormatQualityControls';
import { TransformControls } from './components/TransformControls';
import { ImagePreview } from './components/ImagePreview';
import { BatchQueue } from './components/BatchQueue';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('image_size_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('image_size_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('image_size_theme', 'light');
    }
  }, [darkMode]);

  // Image list and active selection
  const [images, setImages] = useState<ImageFileItem[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [isLoadingImages, setIsLoadingImages] = useState(false);

  // Settings for the active image
  const [settings, setSettings] = useState<ResizeSettings>({
    width: 1920,
    height: 1080,
    keepAspectRatio: true,
    format: 'image/jpeg',
    quality: 0.9, // Default quality 90%
    rotation: 0,
    flipHorizontal: false,
    flipVertical: false,
    backgroundColor: '#ffffff',
    maintainTransparency: true,
    targetSizeKb: null,
    filenamePattern: 'default',
    customFilename: '',
    fitMode: 'exact',
  });

  // Current processed output result & state
  const [processedResult, setProcessedResult] = useState<ProcessedResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadSuccessNotice, setDownloadSuccessNotice] = useState<string | null>(null);

  // Reference to debounce live rendering
  const processTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Find active image object
  const activeImage = images.find((img) => img.id === activeImageId) || null;

  // Handle file uploads
  const handleFilesSelected = async (files: File[]) => {
    if (!files || files.length === 0) return;
    setIsLoadingImages(true);

    try {
      const loadedList: ImageFileItem[] = [];
      for (const file of files) {
        try {
          const item = await loadImageFromFile(file);
          loadedList.push(item);
        } catch (err) {
          console.error('Error loading image file:', err);
        }
      }

      if (loadedList.length > 0) {
        setImages((prev) => [...prev, ...loadedList]);

        // If no active image, select the first newly added one
        if (!activeImageId) {
          const first = loadedList[0];
          setActiveImageId(first.id);
          // Set initial dimensions matching the uploaded image
          setSettings((prev) => ({
            ...prev,
            width: first.originalWidth,
            height: first.originalHeight,
            format: (first.originalFormat.includes('png')
              ? 'image/png'
              : first.originalFormat.includes('webp')
              ? 'image/webp'
              : 'image/jpeg') as OutputFormat,
          }));
        }
      }
    } finally {
      setIsLoadingImages(false);
    }
  };

  // Switch active image in batch
  const handleSelectImage = (id: string) => {
    const selected = images.find((i) => i.id === id);
    if (!selected) return;

    setActiveImageId(id);
    setSettings((prev) => ({
      ...prev,
      width: selected.originalWidth,
      height: selected.originalHeight,
      rotation: 0,
      flipHorizontal: false,
      flipVertical: false,
    }));
  };

  // Remove image
  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      if (activeImageId === id) {
        if (updated.length > 0) {
          setActiveImageId(updated[0].id);
          setSettings((s) => ({
            ...s,
            width: updated[0].originalWidth,
            height: updated[0].originalHeight,
          }));
        } else {
          setActiveImageId(null);
          setProcessedResult(null);
        }
      }
      return updated;
    });
  };

  // Update Settings
  const handleSettingsChange = (updates: Partial<ResizeSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  // Apply a preset dimension
  const handleSelectPreset = (presetW: number, presetH: number) => {
    setSettings((prev) => ({
      ...prev,
      width: presetW,
      height: presetH,
      keepAspectRatio: false, // Preset intentionally sets exact target aspect
    }));
  };

  // Re-process image whenever active image or settings change (debounced for buttery smoothness)
  useEffect(() => {
    if (!activeImage) {
      setProcessedResult(null);
      return;
    }

    if (processTimeoutRef.current) {
      clearTimeout(processTimeoutRef.current);
    }

    setIsProcessing(true);

    processTimeoutRef.current = setTimeout(async () => {
      try {
        const result = await processImage(activeImage, settings);
        setProcessedResult(result);
      } catch (err) {
        console.error('Processing error:', err);
      } finally {
        setIsProcessing(false);
      }
    }, 150);

    return () => {
      if (processTimeoutRef.current) {
        clearTimeout(processTimeoutRef.current);
      }
    };
  }, [activeImage, settings]);

  // Execute single image download
  const handleDownload = () => {
    if (!processedResult) return;
    downloadBlob(processedResult.blob, processedResult.filename);
    setDownloadSuccessNotice(`Downloaded ${processedResult.filename}`);
    setTimeout(() => setDownloadSuccessNotice(null), 3500);
  };

  // Execute Copy to Clipboard
  const handleCopy = async () => {
    if (!processedResult) return;
    const ok = await copyBlobToClipboard(processedResult.blob);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } else {
      alert('Direct image copy to clipboard is not supported in this browser version. You can use Download instead.');
    }
  };

  // Batch download all images as ZIP
  const handleDownloadAllZip = async () => {
    if (images.length === 0) return;
    setIsZipping(true);

    try {
      const zip = new JSZip();
      for (let i = 0; i < images.length; i++) {
        const item = images[i];
        // If image has the same aspect ratio or apply current settings
        const itemSettings: ResizeSettings = {
          ...settings,
          // Calculate proportional width/height if keepAspectRatio is on
          width: settings.keepAspectRatio
            ? Math.round(
                (item.originalWidth / item.originalHeight) * settings.height
              )
            : settings.width,
          height: settings.height,
        };

        const res = await processImage(item, itemSettings);
        // Ensure unique name inside zip
        const zipFilename = `${i + 1}-${res.filename}`;
        zip.file(zipFilename, res.blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `resized-images-bundle-${Date.now()}.zip`);
      setDownloadSuccessNotice(`Downloaded all ${images.length} images in ZIP!`);
      setTimeout(() => setDownloadSuccessNotice(null), 4000);
    } catch (err) {
      console.error('Zip generation error:', err);
    } finally {
      setIsZipping(false);
    }
  };

  // Trigger demo sample
  const handleTrySample = async (type: 'landscape' | 'portrait' | 'badge') => {
    const sample = await createSampleImage(type);
    handleFilesSelected([sample]);
  };

  // Clear all and return to upload view
  const handleResetAll = () => {
    setImages([]);
    setActiveImageId(null);
    setProcessedResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <Header
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
        onSelectSample={handleTrySample}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* If NO images are loaded yet: Hero + DropZone View */}
        {!activeImage && (
          <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12 animate-fadeIn">
            {/* Hero Heading */}
            <div className="text-center space-y-4 pt-4 sm:pt-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold shadow-xs">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Simple, Fast &amp; Mobile-Friendly Image Resizer</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight">
                Resize, Convert &amp; Download Images
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
                Resize dimensions in pixels, convert between JPG, PNG, and WebP, adjust quality or compress to target file sizes (20KB, 50KB, 100KB) for application forms and social media.
              </p>
            </div>

            {/* Upload Drop Zone */}
            <DropZone onFilesSelected={handleFilesSelected} isLoading={isLoadingImages} />

            {/* Quick Benefits Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    100% Private &amp; Offline
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Processes completely in your browser via Canvas API. No server uploads.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Target File Size Limit
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Fit strict requirements (≤ 20KB, 50KB) for SSC, UPSC, colleges &amp; job portals.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Presets &amp; Batch Convert
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Instagram Story, Full HD, Passport photo, or bulk resize multiple files at once.
                  </p>
                </div>
              </div>
            </div>

            {/* FAQ Guide Section */}
            <FaqSection />
          </div>
        )}

        {/* If IMAGES ARE LOADED: Editor Section */}
        {activeImage && (
          <div className="space-y-6">
            {/* Top Toolbar / Breadcrumb */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition"
                >
                  <UploadCloud className="w-4 h-4 text-indigo-500" />
                  <span>Upload New</span>
                </button>

                <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-700"></div>

                <div className="flex items-center gap-2">
                  <FileImage className="w-4 h-4 text-slate-400" />
                  <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                    {activeImage.name}
                  </span>
                  <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    {activeImage.originalWidth} × {activeImage.originalHeight} px
                  </span>
                </div>
              </div>

              {/* Action Buttons: Copy & Download */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!processedResult}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                  title="Copy resized image to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-500" />
                      <span className="hidden sm:inline">Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!processedResult || isProcessing}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md shadow-indigo-600/20 active:scale-95 transition disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Resize &amp; Download</span>
                </button>
              </div>
            </div>

            {/* Success toast notice */}
            {downloadSuccessNotice && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-between shadow-sm animate-bounce">
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {downloadSuccessNotice}
                </span>
                <span className="text-[11px] font-normal opacity-75">Check your downloads folder</span>
              </div>
            )}

            {/* Batch thumbnails queue if multiple images are loaded */}
            <BatchQueue
              images={images}
              activeId={activeImage.id}
              onSelectImage={handleSelectImage}
              onRemoveImage={handleRemoveImage}
              onAddMore={handleFilesSelected}
              onDownloadAllZip={handleDownloadAllZip}
              isZipping={isZipping}
            />

            {/* Responsive 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Resize, Presets, Format & Quality Controls (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                {/* 1. Dimensions & Aspect Ratio Controls */}
                <ResizeControls
                  settings={settings}
                  activeImage={activeImage}
                  onChange={handleSettingsChange}
                />

                {/* 2. Quick Size Presets */}
                <PresetSelector
                  currentWidth={settings.width}
                  currentHeight={settings.height}
                  onSelectPreset={handleSelectPreset}
                />

                {/* 3. Output Format, Quality & Target Size Controls */}
                <FormatQualityControls
                  settings={settings}
                  originalSize={activeImage.originalSize}
                  estimatedSize={processedResult ? processedResult.size : null}
                  onChange={handleSettingsChange}
                />

                {/* 4. Transform (Rotate/Flip) & Filename */}
                <TransformControls
                  settings={settings}
                  originalName={activeImage.name}
                  onChange={handleSettingsChange}
                />

                {/* Mobile Sticky Download Button */}
                <div className="lg:hidden sticky bottom-4 z-30 pt-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!processedResult || isProcessing}
                    className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 active:scale-[0.98] transition disabled:opacity-50"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download Resized Image</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Live Image Preview & Visual Comparison (5 cols) */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                <ImagePreview
                  image={activeImage}
                  result={processedResult}
                  settings={settings}
                  isProcessing={isProcessing}
                />

                {/* Desktop Primary Action Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Ready to save:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {processedResult?.filename || 'resized-image.jpg'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!processedResult || isProcessing}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-600/25 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download Resized Image</span>
                  </button>

                  <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> No Watermark
                    </span>
                    <span>•</span>
                    <span>Free &amp; Unlimited</span>
                    <span>•</span>
                    <span>Instant Save</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom FAQ */}
            <FaqSection />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
