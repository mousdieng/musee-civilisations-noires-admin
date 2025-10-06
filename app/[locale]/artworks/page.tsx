'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Edit, Trash2, Search, X, ArrowLeft, Image as ImageIcon, Music, Video, Globe } from 'lucide-react';
import ArtworkForm from '@/components/admin/ArtworkForm';
import { isAuthenticated as checkAuth, logout, getAdminUser } from '@/lib/admin-auth';
import { useToast } from '@/hooks/useToast';
import Toast from '@/components/Toast';
import { useLocale, useTranslations } from 'next-intl';

interface Artwork {
  id: string;
  qr_code: string;
  category: string;
  culture: string;
  period: string;
  origin: string;
  materials: string[];
  dimensions: any;
  title_fr: string;
  title_en: string;
  title_wo: string;
  short_description_fr: string;
  short_description_en: string;
  short_description_wo: string;
  description_fr: string;
  description_en: string;
  description_wo: string;
  historical_context_fr: string;
  historical_context_en: string;
  historical_context_wo: string;
  cultural_significance_fr: string;
  cultural_significance_en: string;
  cultural_significance_wo: string;
  image_url: string;

  // Legacy audio fields
  audio_url_fr?: string;
  audio_url_en?: string;
  audio_url_wo?: string;

  // New audio version fields
  audio_short_fr?: string;
  audio_short_en?: string;
  audio_short_wo?: string;
  audio_medium_fr?: string;
  audio_medium_en?: string;
  audio_medium_wo?: string;
  audio_detailed_fr?: string;
  audio_detailed_en?: string;
  audio_detailed_wo?: string;
  audio_storytelling_fr?: string;
  audio_storytelling_en?: string;
  audio_storytelling_wo?: string;

  video_url?: string;
  tags: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export default function ArtworksManagementPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations('admin.artworks');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<Artwork[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [adminName, setAdminName] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const { toasts, hideToast, success, error } = useToast();

  useEffect(() => {
    const checkAuthentication = async () => {
      const authenticated = await checkAuth();

      if (!authenticated) {
        router.push(`/${locale}/login`);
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
      if (response.ok) {
        const data = await response.json();
        setArtworks(data);
        setFilteredArtworks(data);

        // Check if there's an edit parameter and open the form
        const editId = searchParams.get('edit');
        if (editId) {
          const artworkToEdit = data.find((a: Artwork) => a.id === editId);
          if (artworkToEdit) {
            setEditingArtwork(artworkToEdit);
            setShowForm(true);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching artworks:', error);
    }
  };

  useEffect(() => {
    let filtered = [...artworks];

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(art =>
        art.title_fr.toLowerCase().includes(search) ||
        art.title_en.toLowerCase().includes(search) ||
        art.title_wo.toLowerCase().includes(search) ||
        art.culture.toLowerCase().includes(search) ||
        art.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(art => art.category === selectedCategory);
    }

    setFilteredArtworks(filtered);
  }, [searchTerm, selectedCategory, artworks]);

  const handleLogout = async () => {
    await logout();
    router.push(`/${locale}/login`);
  };

  const handleCreateArtwork = async (formData: any, files: FormData) => {
    try {
      // Upload files first
      const uploadedUrls: any = {};

      for (const [key, value] of files.entries()) {
        if (value instanceof File) {
          const fileFormData = new FormData();
          fileFormData.append('file', value);
          fileFormData.append('folder', key === 'image' ? 'images' : key.includes('audio') ? 'audios' : 'videos');

          const response = await fetch('/api/upload', {
            method: 'POST',
            body: fileFormData
          });

          if (response.ok) {
            const data = await response.json();
            uploadedUrls[`${key}_url`] = data.url;
          }
        }
      }

      // Create artwork with uploaded URLs
      // First, remove file objects from formData
      const cleanFormData = { ...formData };
      delete cleanFormData.image;
      delete cleanFormData.video;

      const artworkData = {
        ...cleanFormData,
        image_url: uploadedUrls.image_url || '',

        // Audio versions - FR
        audio_short_fr: uploadedUrls.audio_short_fr_url,
        audio_medium_fr: uploadedUrls.audio_medium_fr_url,
        audio_detailed_fr: uploadedUrls.audio_detailed_fr_url,
        audio_storytelling_fr: uploadedUrls.audio_storytelling_fr_url,

        // Audio versions - EN
        audio_short_en: uploadedUrls.audio_short_en_url,
        audio_medium_en: uploadedUrls.audio_medium_en_url,
        audio_detailed_en: uploadedUrls.audio_detailed_en_url,
        audio_storytelling_en: uploadedUrls.audio_storytelling_en_url,

        // Audio versions - WO
        audio_short_wo: uploadedUrls.audio_short_wo_url,
        audio_medium_wo: uploadedUrls.audio_medium_wo_url,
        audio_detailed_wo: uploadedUrls.audio_detailed_wo_url,
        audio_storytelling_wo: uploadedUrls.audio_storytelling_wo_url,

        video_url: uploadedUrls.video_url,
      };

      const response = await fetch('/api/artworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(artworkData)
      });

      if (response.ok) {
        await fetchArtworks();
        setShowForm(false);
        success('Œuvre créée avec succès!');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création');
      }
    } catch (err: any) {
      error(`Erreur: ${err.message}`);
    }
  };

  const handleUpdateArtwork = async (formData: any, files: FormData) => {
    try {
      // Upload new files if any
      const uploadedUrls: any = {};

      for (const [key, value] of files.entries()) {
        if (value instanceof File) {
          const fileFormData = new FormData();
          fileFormData.append('file', value);
          fileFormData.append('folder', key === 'image' ? 'images' : key.includes('audio') ? 'audios' : 'videos');

          const response = await fetch('/api/upload', {
            method: 'POST',
            body: fileFormData
          });

          if (response.ok) {
            const data = await response.json();
            uploadedUrls[`${key}_url`] = data.url;
          }
        }
      }

      // Update artwork
      // First, remove file objects from formData
      const cleanFormData = { ...formData };
      delete cleanFormData.image;
      delete cleanFormData.video;

      const artworkData = {
        ...cleanFormData,
        id: editingArtwork!.id,
        ...(uploadedUrls.image_url && { image_url: uploadedUrls.image_url }),

        // Audio versions - FR
        ...(uploadedUrls.audio_short_fr_url && { audio_short_fr: uploadedUrls.audio_short_fr_url }),
        ...(uploadedUrls.audio_medium_fr_url && { audio_medium_fr: uploadedUrls.audio_medium_fr_url }),
        ...(uploadedUrls.audio_detailed_fr_url && { audio_detailed_fr: uploadedUrls.audio_detailed_fr_url }),
        ...(uploadedUrls.audio_storytelling_fr_url && { audio_storytelling_fr: uploadedUrls.audio_storytelling_fr_url }),

        // Audio versions - EN
        ...(uploadedUrls.audio_short_en_url && { audio_short_en: uploadedUrls.audio_short_en_url }),
        ...(uploadedUrls.audio_medium_en_url && { audio_medium_en: uploadedUrls.audio_medium_en_url }),
        ...(uploadedUrls.audio_detailed_en_url && { audio_detailed_en: uploadedUrls.audio_detailed_en_url }),
        ...(uploadedUrls.audio_storytelling_en_url && { audio_storytelling_en: uploadedUrls.audio_storytelling_en_url }),

        // Audio versions - WO
        ...(uploadedUrls.audio_short_wo_url && { audio_short_wo: uploadedUrls.audio_short_wo_url }),
        ...(uploadedUrls.audio_medium_wo_url && { audio_medium_wo: uploadedUrls.audio_medium_wo_url }),
        ...(uploadedUrls.audio_detailed_wo_url && { audio_detailed_wo: uploadedUrls.audio_detailed_wo_url }),
        ...(uploadedUrls.audio_storytelling_wo_url && { audio_storytelling_wo: uploadedUrls.audio_storytelling_wo_url }),

        ...(uploadedUrls.video_url && { video_url: uploadedUrls.video_url }),
      };

      const response = await fetch('/api/artworks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(artworkData)
      });

      if (response.ok) {
        await fetchArtworks();
        setShowForm(false);
        setEditingArtwork(null);
        success('Œuvre mise à jour avec succès!');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la mise à jour');
      }
    } catch (err: any) {
      error(`Erreur: ${err.message}`);
    }
  };

  const handleDeleteArtwork = async (id: string) => {
    try {
      const response = await fetch(`/api/artworks?id=${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchArtworks();
        setDeleteConfirm(null);
        success('Œuvre supprimée avec succès!');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la suppression');
      }
    } catch (err: any) {
      error(`Erreur: ${err.message}`);
    }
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

  if (showForm) {
    return (
      <div className="min-h-screen bg-black p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-white">
              {editingArtwork ? `✏️ ${t('editArtwork')}` : `➕ ${t('createArtwork')}`}
            </h1>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingArtwork(null);
              }}
              className="text-gray-400 hover:text-white"
            >
              <X size={32} />
            </button>
          </div>

          <ArtworkForm
            initialData={editingArtwork || undefined}
            onSubmit={editingArtwork ? handleUpdateArtwork : handleCreateArtwork}
            onCancel={() => {
              setShowForm(false);
              setEditingArtwork(null);
            }}
            isEdit={!!editingArtwork}
          />
        </div>
      </div>
    );
  }

  const categories = ['masques', 'sculptures', 'textiles', 'instruments', 'bijoux', 'céramiques', 'peintures'];

  return (
    <div className="min-h-screen bg-black">
      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => hideToast(toast.id)}
        />
      ))}

      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-4">
              <Link href={`/${locale}/dashboard`} className="text-gray-400 hover:text-white">
                <ArrowLeft size={24} />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">{t('title')}</h1>
                <p className="text-sm text-gray-400">{adminName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-yellow-400 text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-300 transition-colors"
              >
                <Plus size={20} />
                {t('addNew')}
              </button>

              {/* Language Switcher */}
              <div className="flex items-center gap-2">
                {(['fr', 'en', 'wo'] as const).map((lang) => {
                  const langLabel = lang === 'fr' ? 'FR' : lang === 'en' ? 'EN' : 'WO';
                  // Remove the current locale and add the new one
                  const pathSegments = pathname.split('/').filter(Boolean);
                  pathSegments[0] = lang;
                  const newPath = '/' + pathSegments.join('/');

                  return (
                    <Link
                      key={lang}
                      href={newPath}
                      className={`px-3 py-1.5 text-xs uppercase tracking-widest transition-all duration-300 border-b-2 ${
                        locale === lang
                          ? 'text-yellow-400 border-yellow-400'
                          : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      {langLabel}
                    </Link>
                  );
                })}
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
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('search')}
                className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-6 py-3 bg-gray-900 border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
            >
              <option value="">{t('allCategories')}</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-gray-400">
              {filteredArtworks.length} {t('artworksFound')}
            </p>
            {(searchTerm || selectedCategory) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }}
                className="text-yellow-400 hover:text-yellow-300 text-sm flex items-center gap-2"
              >
                <X size={16} />
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>

        {/* Artworks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArtworks.map((artwork) => (
            <div key={artwork.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-yellow-400 transition-colors">
              <div className="relative h-64">
                <img
                  src={artwork.image_url}
                  alt={artwork.title_fr}
                  className="w-full h-full object-cover"
                />
                {artwork.featured && (
                  <div className="absolute top-4 right-4 bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">
                    ⭐ Vedette
                  </div>
                )}
                <div className="absolute bottom-4 left-4 flex gap-2">
                  {(artwork.audio_short_fr || artwork.audio_medium_fr || artwork.audio_detailed_fr || artwork.audio_storytelling_fr) && (
                    <div className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1">
                      <Music size={14} className="text-white" />
                      <span className="text-white text-xs font-semibold">
                        {[artwork.audio_short_fr, artwork.audio_medium_fr, artwork.audio_detailed_fr, artwork.audio_storytelling_fr].filter(Boolean).length}
                      </span>
                    </div>
                  )}
                  {artwork.video_url && (
                    <div className="bg-black/60 backdrop-blur-sm p-2 rounded-full">
                      <Video size={16} className="text-white" />
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{artwork.title_fr}</h3>
                    <p className="text-sm text-gray-400">{artwork.culture} • {artwork.period}</p>
                  </div>
                  <span className="px-3 py-1 bg-gray-800 text-yellow-400 rounded-full text-xs">
                    {artwork.category}
                  </span>
                </div>

                <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                  {artwork.short_description_fr}
                </p>

                <div className="flex gap-2 mb-4">
                  {artwork.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-800 text-gray-400 rounded text-xs">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingArtwork(artwork);
                      setShowForm(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <Edit size={16} />
                    {t('edit')}
                  </button>
                  {deleteConfirm === artwork.id ? (
                    <div className="flex-1 flex gap-2">
                      <button
                        onClick={() => handleDeleteArtwork(artwork.id)}
                        className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 text-sm"
                      >
                        Confirmer
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 text-sm"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(artwork.id)}
                      className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredArtworks.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-2xl font-bold text-white mb-2">{t('noArtworks')}</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm || selectedCategory
                ? t('tryDifferentSearch')
                : t('createFirstArtwork')}
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 bg-yellow-400 text-black px-6 py-3 rounded-lg font-bold hover:bg-yellow-300 transition-colors"
            >
              <Plus size={20} />
              Créer une œuvre
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
