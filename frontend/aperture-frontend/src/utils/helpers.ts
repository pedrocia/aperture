// src/utils/helpers.ts

export const Helpers = {
  // ===== VALIDAÇÕES =====
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  hasMinLength: (text: string, min: number): boolean => {
    return text.length >= min;
  },

  // ===== FORMATAÇÃO =====
  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  },

  truncateText: (text: string, maxLength: number = 150): string => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  },

  // ===== EXIF =====
  formatExposureTime: (value: number): string => {
    if (value >= 1) return `${value}s`;
    if (value === 0) return '0s';
    const denominator = Math.round(1 / value);
    return `1/${denominator}`;
  },

  // ===== CURTIDAS =====
  formatLikeCount: (count: number): string => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  },

  // ===== ARQUIVOS =====
  isImageFile: (file: File): boolean => {
    return file.type.startsWith('image/');
  },

  fileToBase64: (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  },

  // ===== GERADORES =====
  generateId: (prefix: string = ''): string => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 9);
    return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
  },

  // ===== CLIPBOARD =====
  copyToClipboard: async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  },
};