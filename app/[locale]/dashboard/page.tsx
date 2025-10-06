'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { isAuthenticated as checkAuth, logout, getAdminUser } from '@/lib/admin-auth';
import { Artwork } from '@/types/artwork';

export default function AdminDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('admin.dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState('');
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    featured: 0,
    categories: 0
  });

  useEffect(() => {
    const checkAuthentication = async () => {
      const authenticated = await checkAuth();

      if (!authenticated) {
        router.push('/fr/login');
      } else {
        const user = getAdminUser();
        if (user) {
          setAdminName(user.name || user.email);
        }
        setIsAuthenticated(true);
        await fetchArtworks();
        setLoading(false);
      }
    };

    checkAuthentication();
  }, [router]);

  const fetchArtworks = async () => {
    try {
      const response = await fetch('/api/artworks');
      if (!response.ok) throw new Error('Failed to fetch artworks');

      const data = await response.json();
      setArtworks(data);

      // Calculate stats
      const categories = new Set(data.map((a: Artwork) => a.category)).size;
      const featured = data.filter((a: Artwork) => a.featured).length;

      setStats({
        total: data.length,
        featured,
        categories
      });
    } catch (error) {
      console.error('Error fetching artworks:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/fr/login');
  };

  const locales = [
    { code: 'fr', label: 'FR' },
    { code: 'en', label: 'EN' },
    { code: 'wo', label: 'WO' },
  ];

  const switchLocale = (newLocale: string) => {
    const pathSegments = pathname.split('/').filter(Boolean);
    if (pathSegments.length > 0) {
      pathSegments[0] = newLocale;
    }
    const newPath = '/' + pathSegments.join('/');
    window.location.href = newPath;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-gray-800"></div>
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-yellow-400 absolute top-0 left-0"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-serif italic text-yellow-400">MCN</div>
              <div className="border-l border-gray-700 pl-4">
                <h1 className="text-2xl font-bold text-white uppercase tracking-wider">{t('administration')}</h1>
                <p className="text-sm text-gray-400">{t('title')}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-2">
                {locales.map((loc) => (
                  <button
                    key={loc.code}
                    onClick={() => switchLocale(loc.code)}
                    className={`px-3 py-1.5 text-xs uppercase tracking-widest transition-all duration-300 border-b-2 ${
                      locale === loc.code
                        ? 'text-yellow-400 border-yellow-400'
                        : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-gray-700'
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                {t('logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-400">{stats.total}</div>
                <div className="text-sm text-gray-400 uppercase tracking-wider">{t('totalArtworks')}</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-400">{stats.featured}</div>
                <div className="text-sm text-gray-400 uppercase tracking-wider">{t('featuredArtworks')}</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-400 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-400">{stats.categories}</div>
                <div className="text-sm text-gray-400 uppercase tracking-wider">{t('categories')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-8">
          <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">{t('quickActions')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href={`/${locale}/artworks`}
              className="flex items-center justify-center gap-2 bg-yellow-400 text-black py-3 px-6 rounded-lg font-bold hover:bg-yellow-300 transition-colors uppercase tracking-wider"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('addArtwork')}
            </Link>

            <Link
              href={`/${locale}/artworks`}
              className="flex items-center justify-center gap-2 bg-gray-800 text-white py-3 px-6 rounded-lg font-bold hover:bg-gray-700 transition-colors uppercase tracking-wider"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              {t('manageArtworks')}
            </Link>

            <Link
              href={`/${locale}/qr-codes`}
              className="flex items-center justify-center gap-2 bg-gray-800 text-white py-3 px-6 rounded-lg font-bold hover:bg-gray-700 transition-colors uppercase tracking-wider"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              {t('qrCodes')}
            </Link>
          </div>
        </div>

        {/* Recent Artworks */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">{t('recentArtworks')}</h2>
            <Link href={`/${locale}/artworks`} className="text-yellow-400 hover:text-yellow-300 text-sm font-medium">
              {t('viewAll')} →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">{t('tableId')}</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">{t('tableTitle')}</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">{t('tableCategory')}</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">{t('tableCulture')}</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400 uppercase tracking-wider">{t('tableActions')}</th>
                </tr>
              </thead>
              <tbody>
                {artworks.slice(0, 5).map((artwork: any) => {
                  // Handle both database format (title_fr) and object format (title.fr)
                  const getTitle = () => {
                    if (artwork.title && typeof artwork.title === 'object') {
                      return artwork.title[locale as keyof typeof artwork.title] || artwork.title.fr;
                    }
                    return artwork[`title_${locale}`] || artwork.title_fr || 'Sans titre';
                  };

                  return (
                    <tr key={artwork.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-4 text-sm text-gray-300">{artwork.id}</td>
                      <td className="py-3 px-4 text-sm text-white font-medium">{getTitle()}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{artwork.category}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{artwork.culture}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => router.push(`/${locale}/artworks?edit=${artwork.id}`)}
                            className="text-yellow-400 hover:text-yellow-300 transition-colors cursor-pointer"
                            title={t('edit')}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => router.push(`/${locale}/qr-codes?id=${artwork.id}`)}
                            className="text-green-400 hover:text-green-300 transition-colors cursor-pointer"
                            title={t('qrCodes')}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
