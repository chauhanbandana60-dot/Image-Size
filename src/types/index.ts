export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ImageFileItem {
  id: string;
  file: File;
  name: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number; // in bytes
  originalFormat: string;
  objectUrl: string;
  imgElement: HTMLImageElement;
}

export interface ResizeSettings {
  width: number;
  height: number;
  keepAspectRatio: boolean;
  format: OutputFormat;
  quality: number; // 0.1 to 1.0 (10 to 100%)
  rotation: number; // 0, 90, 180, 270
  flipHorizontal: boolean;
  flipVertical: boolean;
  backgroundColor: string; // for jpeg or non-transparent fill, default '#ffffff'
  maintainTransparency: boolean;
  targetSizeKb: number | null; // e.g. 50 (for ≤ 50KB) or null if disabled
  filenamePattern: 'default' | 'original' | 'custom';
  customFilename: string;
  fitMode: 'exact' | 'contain' | 'cover';
}

export interface PresetCategory {
  category: 'standard' | 'social' | 'documents';
  title: string;
  presets: PresetItem[];
}

export interface PresetItem {
  id: string;
  label: string;
  width: number;
  height: number;
  description?: string;
  iconName?: string;
  badge?: string;
}

export interface ProcessedResult {
  blob: Blob;
  dataUrl: string;
  size: number;
  width: number;
  height: number;
  format: OutputFormat;
  filename: string;
}
