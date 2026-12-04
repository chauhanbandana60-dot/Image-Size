import { PresetCategory } from '../types';

export const PRESET_CATEGORIES: PresetCategory[] = [
  {
    category: 'standard',
    title: 'Standard Display',
    presets: [
      { id: 'full-hd', label: 'Full HD', width: 1920, height: 1080, description: '1080p 16:9 Display', badge: '1080p' },
      { id: 'hd', label: 'HD', width: 1280, height: 720, description: '720p 16:9 Standard', badge: '720p' },
      { id: 'square', label: 'Square', width: 1080, height: 1080, description: '1:1 Standard Square', badge: '1:1' },
      { id: 'svga', label: 'Web Medium', width: 800, height: 600, description: '4:3 Web Standard', badge: '4:3' },
      { id: '4k', label: '4K Ultra HD', width: 3840, height: 2160, description: '4K High Res', badge: '4K' },
    ],
  },
  {
    category: 'social',
    title: 'Social Media',
    presets: [
      { id: 'ig-story', label: 'Instagram Story / Reel', width: 1080, height: 1920, description: '9:16 Vertical Video / Story', badge: '9:16' },
      { id: 'social-post', label: 'Social Post', width: 1200, height: 628, description: 'Facebook & Twitter Feed Card', badge: '1.91:1' },
      { id: 'yt-thumb', label: 'YouTube Thumbnail', width: 1280, height: 720, description: 'Video Preview Thumbnail', badge: '16:9' },
      { id: 'profile-pic', label: 'Profile Picture', width: 400, height: 400, description: 'Avatar / Profile photo', badge: '1:1' },
      { id: 'pinterest-pin', label: 'Pinterest Pin', width: 1000, height: 1500, description: '2:3 Portrait Pin', badge: '2:3' },
    ],
  },
  {
    category: 'documents',
    title: 'Forms & Documents',
    presets: [
      { id: 'passport-standard', label: 'Passport Photo', width: 413, height: 531, description: '35×45mm standard photo', badge: '35×45 mm' },
      { id: 'job-exam', label: 'Govt / Job Portal', width: 200, height: 230, description: 'SSC, UPSC, College portals', badge: 'Portal' },
      { id: 'signature', label: 'Signature Upload', width: 300, height: 100, description: 'Wide signature box (3:1)', badge: 'Sign' },
      { id: 'aadhaar-pan', label: 'ID / PAN Card Photo', width: 213, height: 213, description: 'Standard 2.5×2.5cm photo', badge: 'ID' },
      { id: 'card-landscape', label: 'Document Card', width: 600, height: 400, description: 'ID / Certificate preview', badge: '3:2' },
    ],
  },
];
