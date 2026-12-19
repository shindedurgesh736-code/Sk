/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AppShortcut {
  id: string;
  name: string;
  hindiName: string;
  category: 'media' | 'search' | 'communication' | 'system' | 'tools';
  icon: string;
  action: () => void;
  description: string;
}

export class MobileControlService {
  // Open YouTube with optional query
  public openYouTube(query?: string) {
    const encoded = query ? encodeURIComponent(query) : '';
    const url = encoded
      ? `https://www.youtube.com/results?search_query=${encoded}`
      : 'https://www.youtube.com';
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // Google Search with query
  public openGoogleSearch(query: string) {
    const encoded = encodeURIComponent(query || 'AI technology');
    window.open(`https://www.google.com/search?q=${encoded}`, '_blank', 'noopener,noreferrer');
  }

  // Google Maps navigation
  public openMaps(location?: string) {
    const query = location ? encodeURIComponent(location) : '';
    window.open(
      query ? `https://www.google.com/maps/search/?api=1&query=${query}` : 'https://www.google.com/maps',
      '_blank',
      'noopener,noreferrer'
    );
  }

  // WhatsApp chat trigger
  public openWhatsApp(phone?: string, text?: string) {
    const query = text ? `?text=${encodeURIComponent(text)}` : '';
    const num = phone ? phone.replace(/[^0-9]/g, '') : '';
    window.open(`https://wa.me/${num}${query}`, '_blank', 'noopener,noreferrer');
  }

  // Phone dialer intent
  public openDialer(phoneNumber?: string) {
    const num = phoneNumber || '';
    window.location.href = `tel:${num}`;
  }

  // Email intent
  public openEmail(to?: string, subject?: string) {
    const s = subject ? `?subject=${encodeURIComponent(subject)}` : '';
    window.location.href = `mailto:${to || ''}${s}`;
  }

  // Share system intent (Web Share API)
  public async shareContent(title: string, text: string, url?: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title,
          text,
          url: url || window.location.href,
        });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  // Trigger vibration / haptic feedback if supported by Android device
  public triggerHaptic(durationMs = 40) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(durationMs);
      } catch {}
    }
  }
}

export const mobileControl = new MobileControlService();
