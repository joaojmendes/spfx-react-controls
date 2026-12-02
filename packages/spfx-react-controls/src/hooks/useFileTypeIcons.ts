/**
 * React hook for file type to icon mapping
 * Maps file extensions to their corresponding icons from assets/2D folder
 */

import { useCallback, useMemo } from 'react';

// Import icons
import WordIcon from '../assets/2D/Word_512.png';
import ExcelIcon from '../assets/2D/Excel_512.png';
import PowerPointIcon from '../assets/2D/PowerPoint_512.png';
import OneNoteIcon from '../assets/2D/OneNote_512.png';
import AccessIcon from '../assets/2D/Access_512.png';
import SharePointIcon from '../assets/2D/SharePoint_512.png';
import DocumentIcon from '../assets/2D/fluent-color--document-20.svg';
import ImageIcon from '../assets/2D/fluent-color--image-20.svg';
import PDFIcon from '../assets/2D/material-icon-theme--pdf.svg';
import aspxIcon from '../assets/file-type-aspx.svg';
/**
 * Custom hook for file type icon utilities
 * @returns Object with icon map and utility functions
 */
export const useFileTypeIcons = () => {
  /**
   * File type icon map
   * Memoized to avoid recreating on every render
   */
  const fileTypeIconMap = useMemo(() => ({
    // Microsoft Word
    'doc': WordIcon,
    'docx': WordIcon,
    'docm': WordIcon,
    'dot': WordIcon,
    'dotx': WordIcon,
    'dotm': WordIcon,
    
    // Microsoft Excel
    'xls': ExcelIcon,
    'xlsx': ExcelIcon,
    'xlsm': ExcelIcon,
    'xlsb': ExcelIcon,
    'xlt': ExcelIcon,
    'xltx': ExcelIcon,
    'xltm': ExcelIcon,
    'csv': ExcelIcon,
    
    // Microsoft PowerPoint
    'ppt': PowerPointIcon,
    'pptx': PowerPointIcon,
    'pptm': PowerPointIcon,
    'pot': PowerPointIcon,
    'potx': PowerPointIcon,
    'potm': PowerPointIcon,
    'pps': PowerPointIcon,
    'ppsx': PowerPointIcon,
    'ppsm': PowerPointIcon,
    
    // Microsoft OneNote
    'one': OneNoteIcon,
    'onetoc2': OneNoteIcon,
    
    // Microsoft Access
    'accdb': AccessIcon,
    'mdb': AccessIcon,
    
    // SharePoint
    'aspx': aspxIcon,
    'spsite': SharePointIcon,
    
    // Images (all formats including HEIC)
    'jpg': ImageIcon,
    'jpeg': ImageIcon,
    'png': ImageIcon,
    'gif': ImageIcon,
    'bmp': ImageIcon,
    'svg': ImageIcon,
    'webp': ImageIcon,
    'ico': ImageIcon,
    'tif': ImageIcon,
    'tiff': ImageIcon,
    'heic': ImageIcon,
    'heif': ImageIcon,
    'raw': ImageIcon,
    'cr2': ImageIcon,
    'nef': ImageIcon,
    'arw': ImageIcon,
    
    // PDF
    'pdf': PDFIcon,
    
    // Text files
    'txt': DocumentIcon,
    'rtf': DocumentIcon,
    
    // Generic document (fallback)
    'default': DocumentIcon,
  }), []);

  /**
   * Get icon for file based on file name or extension
   * @param fileName - The name of the file or just the extension
   * @returns The icon path to use
   */
  const getFileTypeIcon = useCallback((fileName?: string): string => {
    if (!fileName) {
      return fileTypeIconMap['default'];
    }

    // Extract extension
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (!extension) {
      return fileTypeIconMap['default'];
    }

    // Return mapped icon or default
    return fileTypeIconMap[extension as keyof typeof fileTypeIconMap] || fileTypeIconMap['default'];
  }, [fileTypeIconMap]);

  /**
   * Explicit type → icon lookup for all known Microsoft Graph resourceVisualization.type values.
   * Keys are lowercased. Checked first — before any substring / MIME / extension fallback.
   */
  const INSIGHT_TYPE_MAP = useMemo<Record<string, string>>(() => ({
    // Word
    'word':         WordIcon,
    'docx':         WordIcon,
    'doc':          WordIcon,
    'dotx':         WordIcon,
    'dotm':         WordIcon,
    // Excel
    'excel':        ExcelIcon,
    'xlsx':         ExcelIcon,
    'xls':          ExcelIcon,
    'xlsm':         ExcelIcon,
    'csv':          ExcelIcon,
    // PowerPoint
    'powerpoint':   PowerPointIcon,
    'pptx':         PowerPointIcon,
    'ppt':          PowerPointIcon,
    'pptm':         PowerPointIcon,
    // OneNote
    'onenote':      OneNoteIcon,
    'one':          OneNoteIcon,
    // PDF
    'pdf':          PDFIcon,
    // Images
    'image':        ImageIcon,
    'photo':        ImageIcon,
    'jpg':          ImageIcon,
    'jpeg':         ImageIcon,
    'png':          ImageIcon,
    'gif':          ImageIcon,
    'webp':         ImageIcon,
    'heic':         ImageIcon,
    // SharePoint sites / pages
    'spsite':       SharePointIcon,
    'site':         SharePointIcon,
    'page':         aspxIcon,
    'aspx':         aspxIcon,
    'microsoftteams.page.section': SharePointIcon,
    // Access
    'access':       AccessIcon,
    'accdb':        AccessIcon,
  }), []);

  /**
   * Get icon for insight item using Microsoft Graph driveItem pattern
   * @param item - The insight item with resourceVisualization and resourceReference
   * @returns The icon path to use
   */
  const getInsightIcon = useCallback((item: any): string => {
    const rv = item?.resourceVisualization;
    const type = (
      item?.type ??
      item?.resourceType ??
      rv?.type
    )?.toLowerCase();
    const mediaType = (
      item?.mediaType ??
      rv?.mediaType
    )?.toLowerCase();
    const refType = (
      item?.resourceReferenceType ??
      item?.resourceReference?.type
    )?.toLowerCase();
    const title = item?.fileName ?? item?.title ?? rv?.title;
    const url = item?.url ?? item?.webUrl ?? item?.resourceReference?.webUrl;

    // ── 1. Exact type lookup (fastest path, covers all known Graph types) ──
    if (type && INSIGHT_TYPE_MAP[type]) {
      return INSIGHT_TYPE_MAP[type];
    }

    // ── 2. Graph refType (e.g. microsoft.graph.site) ───────────────────────
    if (refType === 'microsoft.graph.site') {
      return SharePointIcon;
    }

    // ── 3. MIME type ───────────────────────────────────────────────────────
    if (mediaType) {
      if (mediaType.includes('spreadsheet') || mediaType.includes('ms-excel') || mediaType.includes('vnd.ms-excel')) return ExcelIcon;
      if (mediaType.includes('wordprocessingml') || mediaType.includes('msword') || mediaType.includes('vnd.ms-word')) return WordIcon;
      if (mediaType.includes('presentationml') || mediaType.includes('ms-powerpoint') || mediaType.includes('vnd.ms-powerpoint')) return PowerPointIcon;
      if (mediaType === 'application/pdf' || mediaType.includes('pdf')) return PDFIcon;
      if (mediaType.startsWith('image/')) return ImageIcon;
      if (mediaType.includes('onenote')) return OneNoteIcon;
      if (mediaType.includes('ms-access') || mediaType.includes('vnd.ms-access')) return AccessIcon;
    }

    // ── 4. Substring type fallback ─────────────────────────────────────────
    if (type) {
      if (type.includes('excel') || type.includes('spreadsheet')) return ExcelIcon;
      if (type.includes('word') || type.includes('document')) return WordIcon;
      if (type.includes('powerpoint') || type.includes('presentation')) return PowerPointIcon;
      if (type.includes('pdf')) return PDFIcon;
      if (type.includes('image') || type.includes('photo') || type.includes('picture')) return ImageIcon;
      if (type.includes('onenote')) return OneNoteIcon;
      if (type.includes('access')) return AccessIcon;
      if (type.includes('site') || type.includes('sharepoint') || type.includes('aspx') || type.includes('page')) return SharePointIcon;
    }

    // ── 5. File extension fallback (from title / filename / url) ──────────
    if (title && title.includes('.')) {
      const extension = title.split('.').pop()?.toLowerCase();
      if (extension && fileTypeIconMap[extension as keyof typeof fileTypeIconMap]) {
        return fileTypeIconMap[extension as keyof typeof fileTypeIconMap];
      }
    }

    if (url) {
      const cleanUrl = String(url).split('?')[0].split('#')[0];
      const extension = cleanUrl.split('.').pop()?.toLowerCase();
      if (extension && fileTypeIconMap[extension as keyof typeof fileTypeIconMap]) {
        return fileTypeIconMap[extension as keyof typeof fileTypeIconMap];
      }
    }

    // ── 6. Explicit consumer-provided iconUrl ─────────────────────────────
    if (item?.iconUrl) {
      return item.iconUrl;
    }

    // ── 7. Generic document fallback ──────────────────────────────────────
    return fileTypeIconMap['default'];
  }, [fileTypeIconMap, INSIGHT_TYPE_MAP]);

  /**
   * Get icon for resource type (legacy support)
   * @param resourceType - The type of resource (e.g., 'spsite', 'document', 'image')
   * @returns The icon path to use
   * @deprecated Use getInsightIcon instead for better detection
   */
  const getResourceTypeIcon = useCallback((resourceType?: string): string => {
    if (!resourceType) {
      return fileTypeIconMap['default'];
    }

    const type = resourceType.toLowerCase();
    
    // Check if it's a SharePoint site
    if (type.includes('site') || type.includes('sharepoint')) {
      return SharePointIcon;
    }
    
    // Check if it's an image
    if (type.includes('image') || type.includes('photo') || type.includes('picture')) {
      return ImageIcon;
    }
    
    return fileTypeIconMap['default'];
  }, [fileTypeIconMap]);

  return {
    fileTypeIconMap,
    getFileTypeIcon,
    getInsightIcon,
    getResourceTypeIcon,
  };
};
