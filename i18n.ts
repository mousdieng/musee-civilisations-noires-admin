import { getRequestConfig } from 'next-intl/server';

export const locales = ['fr', 'en', 'wo'] as const;
export type Locale = (typeof locales)[number];

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  // Provide a default fallback locale
  if (!locale) {
    locale = 'fr';
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default
  };
});