import type { Metadata, Viewport } from 'next';

export const PAGE_METADATA: Metadata = {
  title: { default: 'CM Aurora · Agenda ambulatoria', template: '%s · CM Aurora' },
  description: 'Agenda del día, cupos liberados y recordatorios del centro ambulatorio.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export const VIEWPORT: Viewport = { themeColor: '#6b2d8a' };
