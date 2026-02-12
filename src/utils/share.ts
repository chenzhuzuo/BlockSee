// Share utility functions

export interface ShareData {
  moduleTitle: string;
  score?: number;
  achievement?: string;
  timeSpent?: number;
}

/**
 * Generate share text for social media
 * @param data - Share data
 * @param locale - Language locale ('zh' or 'en')
 * @returns Formatted share text
 */
export function generateShareText(data: ShareData, locale: string = 'zh'): string {
  if (locale === 'en') {
    if (data.achievement) {
      return `🎉 I just unlocked "${data.achievement}" on BlockSee! I've mastered ${data.moduleTitle}. Can you beat my progress?`;
    }
    if (data.score !== undefined) {
      return `🎯 I scored ${data.score}% on the ${data.moduleTitle} quiz at BlockSee! Blockchain concepts made easy through interactive learning.`;
    }
    return `🚀 Just completed "${data.moduleTitle}" on BlockSee! Understanding blockchain through interactive visualization.`;
  } else {
    if (data.achievement) {
      return `🎉 我在 BlockSee 解锁了"${data.achievement}"成就！掌握了 ${data.moduleTitle}。快来挑战我吧！`;
    }
    if (data.score !== undefined) {
      return `🎯 我在 BlockSee 的${data.moduleTitle}测验中获得了 ${data.score}% 的成绩！区块链概念原来这么简单。`;
    }
    return `🚀 我在 BlockSee 完成了"${data.moduleTitle}"学习！通过交互式可视化理解区块链。`;
  }
}

/**
 * Generate share URL
 * @param baseUrl - Base URL of the site
 * @param path - Specific path to share
 * @returns Full share URL
 */
export function generateShareUrl(baseUrl: string, path: string = '/'): string {
  const url = new URL(path, baseUrl);
  return url.toString();
}

/**
 * Share to Twitter/X
 * @param text - Share text
 * @param url - Share URL
 */
export function shareToTwitter(text: string, url: string): void {
  const twitterUrl = new URL('https://twitter.com/intent/tweet');
  twitterUrl.searchParams.set('text', text);
  twitterUrl.searchParams.set('url', url);
  window.open(twitterUrl.toString(), '_blank', 'width=550,height=420');
}

/**
 * Share to Weibo
 * @param text - Share text
 * @param url - Share URL
 */
export function shareToWeibo(text: string, url: string): void {
  const weiboUrl = new URL('https://service.weibo.com/share/share.php');
  weiboUrl.searchParams.set('title', text);
  weiboUrl.searchParams.set('url', url);
  window.open(weiboUrl.toString(), '_blank', 'width=550,height=420');
}

/**
 * Copy text to clipboard
 * @param text - Text to copy
 * @returns Promise that resolves when copied
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (error) {
      document.body.removeChild(textArea);
      return false;
    }
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

/**
 * Download HTML element as image
 * Note: Requires html2canvas library
 * @param element - HTML element to capture
 * @param filename - Output filename
 */
export async function downloadElementAsImage(element: HTMLElement, filename: string = 'blocksee-achievement.png'): Promise<void> {
  try {
    // Dynamic import of html2canvas
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(element, {
      backgroundColor: '#1a1a2e',
      scale: 2, // Higher resolution
      logging: false
    });

    // Convert to blob and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      }
    });
  } catch (error) {
    console.error('Failed to download image:', error);
  }
}

/**
 * Generate QR code for URL
 * Note: Requires qrcode library
 * @param url - URL to encode
 * @param size - QR code size in pixels
 * @returns Data URL of QR code image
 */
export async function generateQRCode(url: string, size: number = 256): Promise<string> {
  try {
    // Dynamic import of qrcode library
    const QRCode = (await import('qrcode')).default;
    return await QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    return '';
  }
}

/**
 * Get current base URL
 * @returns Current origin or localhost for development
 */
export function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://localhost:5173';
}
