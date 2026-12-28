import { APP_VERSION } from '../version';
/**
 * The ONE place for names and switches. Rename the app here; nothing else is hard-coded.
 */
export const APP_CONFIG = {
  name: 'Tasbeeh Al-Ehsan',
  nameArabic: 'تسبيح الإحسان',
  nameUrdu: 'تسبیح الاحسان',
  subtitle: 'Digital Tasbeeh',
  supportEmail: 'support.tasbeeh.app@gmail.com',
  developer: 'Muhammad Kashif',
  version: APP_VERSION,
  /** Public web address of the app, printed on shared dua pictures and added to the share text.
   *  Set at build time with VITE_SHARE_URL (for example https://your-domain). Empty = no link is added. */
  shareUrl: (import.meta.env.VITE_SHARE_URL as string | undefined) ?? '',
  support: {
    /** Ships OFF until the legal check is done. Turn on with VITE_SUPPORT_ENABLED=true at build time. */
    enabled: import.meta.env.VITE_SUPPORT_ENABLED === 'true',
    /** Placeholders. Real details are added only when the sheet is enabled. */
    paypal: '[your PayPal email]',
    ibanHolder: 'Muhammad Kashif',
    iban: 'AE00 0000 0000 0000 0000 000',
  },
} as const;
