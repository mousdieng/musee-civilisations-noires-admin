'use client';

import { useState } from 'react';
import { Upload, X, Image as ImageIcon, Video, Music } from 'lucide-react';

interface ArtworkFormData {
  // Metadata
  category: string;
  culture: string;
  period: string;
  origin: string;
  materials: string[];
  dimensions: {
    height: number;
    width: number;
    depth?: number;
    unit: string;
  };

  // Multilingual content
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

  // Media files
  image?: File;

  // Audio versions - FR
  audio_short_fr?: File;
  audio_medium_fr?: File;
  audio_detailed_fr?: File;
  audio_storytelling_fr?: File;

  // Audio versions - EN
  audio_short_en?: File;
  audio_medium_en?: File;
  audio_detailed_en?: File;
  audio_storytelling_en?: File;

  // Audio versions - WO
  audio_short_wo?: File;
  audio_medium_wo?: File;
  audio_detailed_wo?: File;
  audio_storytelling_wo?: File;

  video?: File;

  // Tags
  tags: string[];
  featured: boolean;
}

interface ArtworkFormProps {
  initialData?: Partial<ArtworkFormData>;
  onSubmit: (data: ArtworkFormData, files: FormData) => Promise<void>;
  onCancel: () => void;
  isEdit?: boolean;
}

export default function ArtworkForm({ initialData, onSubmit, onCancel, isEdit = false }: ArtworkFormProps) {
  const [activeTab, setActiveTab] = useState<'fr' | 'en' | 'wo'>('fr');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<ArtworkFormData>({
    category: initialData?.category || '',
    culture: initialData?.culture || '',
    period: initialData?.period || '',
    origin: initialData?.origin || '',
    materials: initialData?.materials || [],
    dimensions: initialData?.dimensions || {
      height: 0,
      width: 0,
      depth: 0,
      unit: 'cm'
    },
    title_fr: initialData?.title_fr || '',
    title_en: initialData?.title_en || '',
    title_wo: initialData?.title_wo || '',
    short_description_fr: initialData?.short_description_fr || '',
    short_description_en: initialData?.short_description_en || '',
    short_description_wo: initialData?.short_description_wo || '',
    description_fr: initialData?.description_fr || '',
    description_en: initialData?.description_en || '',
    description_wo: initialData?.description_wo || '',
    historical_context_fr: initialData?.historical_context_fr || '',
    historical_context_en: initialData?.historical_context_en || '',
    historical_context_wo: initialData?.historical_context_wo || '',
    cultural_significance_fr: initialData?.cultural_significance_fr || '',
    cultural_significance_en: initialData?.cultural_significance_en || '',
    cultural_significance_wo: initialData?.cultural_significance_wo || '',
    tags: initialData?.tags || [],
    featured: initialData?.featured || false,
  });

  const [materialInput, setMaterialInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [previews, setPreviews] = useState<{
    image?: string;
    audio_short_fr?: string;
    audio_medium_fr?: string;
    audio_detailed_fr?: string;
    audio_storytelling_fr?: string;
    audio_short_en?: string;
    audio_medium_en?: string;
    audio_detailed_en?: string;
    audio_storytelling_en?: string;
    audio_short_wo?: string;
    audio_medium_wo?: string;
    audio_detailed_wo?: string;
    audio_storytelling_wo?: string;
    video?: string;
  }>({});

  // Track existing media URLs from initialData
  const [existingMedia, setExistingMedia] = useState<Record<string, string>>(() => {
    if (!initialData) return {};
    const media: Record<string, string> = {};

    // Check for existing media URLs
    if (initialData.image_url) media.image = initialData.image_url;
    if (initialData.video_url) media.video = initialData.video_url;

    // Audio versions
    const audioFields = [
      'audio_short_fr', 'audio_medium_fr', 'audio_detailed_fr', 'audio_storytelling_fr',
      'audio_short_en', 'audio_medium_en', 'audio_detailed_en', 'audio_storytelling_en',
      'audio_short_wo', 'audio_medium_wo', 'audio_detailed_wo', 'audio_storytelling_wo'
    ];

    audioFields.forEach(field => {
      const url = (initialData as any)[field];
      if (url) media[field] = url;
    });

    return media;
  });

  type MediaField = keyof Pick<ArtworkFormData, 'image' | 'video' |
    'audio_short_fr' | 'audio_medium_fr' | 'audio_detailed_fr' | 'audio_storytelling_fr' |
    'audio_short_en' | 'audio_medium_en' | 'audio_detailed_en' | 'audio_storytelling_en' |
    'audio_short_wo' | 'audio_medium_wo' | 'audio_detailed_wo' | 'audio_storytelling_wo'>;

  const handleFileChange = (field: MediaField, file: File) => {
    setFormData(prev => ({ ...prev, [field]: file }));

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviews(prev => ({ ...prev, [field]: url }));
  };

  const removeFile = (field: MediaField) => {
    setFormData(prev => ({ ...prev, [field]: undefined }));
    setPreviews(prev => {
      const newPreviews = { ...prev };
      delete newPreviews[field];
      return newPreviews;
    });
  };

  const removeExistingMedia = (field: string) => {
    setExistingMedia(prev => {
      const newMedia = { ...prev };
      delete newMedia[field];
      return newMedia;
    });
  };

  const addMaterial = () => {
    if (materialInput.trim()) {
      setFormData(prev => ({
        ...prev,
        materials: [...prev.materials, materialInput.trim()]
      }));
      setMaterialInput('');
    }
  };

  const removeMaterial = (index: number) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (tagInput.trim()) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create FormData for file uploads
      const filesFormData = new FormData();

      if (formData.image) filesFormData.append('image', formData.image);

      // Audio versions - FR
      if (formData.audio_short_fr) filesFormData.append('audio_short_fr', formData.audio_short_fr);
      if (formData.audio_medium_fr) filesFormData.append('audio_medium_fr', formData.audio_medium_fr);
      if (formData.audio_detailed_fr) filesFormData.append('audio_detailed_fr', formData.audio_detailed_fr);
      if (formData.audio_storytelling_fr) filesFormData.append('audio_storytelling_fr', formData.audio_storytelling_fr);

      // Audio versions - EN
      if (formData.audio_short_en) filesFormData.append('audio_short_en', formData.audio_short_en);
      if (formData.audio_medium_en) filesFormData.append('audio_medium_en', formData.audio_medium_en);
      if (formData.audio_detailed_en) filesFormData.append('audio_detailed_en', formData.audio_detailed_en);
      if (formData.audio_storytelling_en) filesFormData.append('audio_storytelling_en', formData.audio_storytelling_en);

      // Audio versions - WO
      if (formData.audio_short_wo) filesFormData.append('audio_short_wo', formData.audio_short_wo);
      if (formData.audio_medium_wo) filesFormData.append('audio_medium_wo', formData.audio_medium_wo);
      if (formData.audio_detailed_wo) filesFormData.append('audio_detailed_wo', formData.audio_detailed_wo);
      if (formData.audio_storytelling_wo) filesFormData.append('audio_storytelling_wo', formData.audio_storytelling_wo);

      if (formData.video) filesFormData.append('video', formData.video);

      await onSubmit(formData, filesFormData);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['masques', 'sculptures', 'textiles', 'instruments', 'bijoux', 'céramiques', 'peintures'];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Basic Information */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 className="text-xl font-bold text-white mb-6">📋 Informations de base</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Catégorie *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Culture *</label>
            <input
              type="text"
              value={formData.culture}
              onChange={(e) => setFormData(prev => ({ ...prev, culture: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Ex: Dogon"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Période *</label>
            <input
              type="text"
              value={formData.period}
              onChange={(e) => setFormData(prev => ({ ...prev, period: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Ex: 19ème siècle"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Origine *</label>
            <input
              type="text"
              value={formData.origin}
              onChange={(e) => setFormData(prev => ({ ...prev, origin: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Ex: Mali"
              required
            />
          </div>
        </div>

        {/* Materials */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Matériaux *</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={materialInput}
              onChange={(e) => setMaterialInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMaterial())}
              className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Ajouter un matériau"
            />
            <button
              type="button"
              onClick={addMaterial}
              className="px-4 py-2 bg-yellow-400 text-black rounded-lg font-semibold hover:bg-yellow-300"
            >
              Ajouter
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.materials.map((material, index) => (
              <span key={index} className="px-3 py-1 bg-gray-800 text-white rounded-full text-sm flex items-center gap-2">
                {material}
                <button type="button" onClick={() => removeMaterial(index)} className="text-red-400 hover:text-red-300">
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Dimensions */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Dimensions *</label>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <input
                type="number"
                value={formData.dimensions.height}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dimensions: { ...prev.dimensions, height: Number(e.target.value) }
                }))}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Hauteur"
                required
              />
            </div>
            <div>
              <input
                type="number"
                value={formData.dimensions.width}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dimensions: { ...prev.dimensions, width: Number(e.target.value) }
                }))}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Largeur"
                required
              />
            </div>
            <div>
              <input
                type="number"
                value={formData.dimensions.depth || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dimensions: { ...prev.dimensions, depth: Number(e.target.value) || undefined }
                }))}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Profondeur"
              />
            </div>
            <div>
              <select
                value={formData.dimensions.unit}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dimensions: { ...prev.dimensions, unit: e.target.value }
                }))}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="cm">cm</option>
                <option value="m">m</option>
                <option value="mm">mm</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Multilingual Content */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 className="text-xl font-bold text-white mb-6">🗣️ Contenu Multilingue</h3>

        {/* Language Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('fr')}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'fr' ? 'bg-yellow-400 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            🇫🇷 Français
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('en')}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'en' ? 'bg-yellow-400 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            🇬🇧 English
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wo')}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === 'wo' ? 'bg-yellow-400 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            🇸🇳 Wolof
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Titre *</label>
            <input
              type="text"
              value={formData[`title_${activeTab}` as keyof ArtworkFormData] as string}
              onChange={(e) => setFormData(prev => ({ ...prev, [`title_${activeTab}`]: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description courte *</label>
            <textarea
              value={formData[`short_description_${activeTab}` as keyof ArtworkFormData] as string}
              onChange={(e) => setFormData(prev => ({ ...prev, [`short_description_${activeTab}`]: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              rows={2}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description complète *</label>
            <textarea
              value={formData[`description_${activeTab}` as keyof ArtworkFormData] as string}
              onChange={(e) => setFormData(prev => ({ ...prev, [`description_${activeTab}`]: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Contexte historique *</label>
            <textarea
              value={formData[`historical_context_${activeTab}` as keyof ArtworkFormData] as string}
              onChange={(e) => setFormData(prev => ({ ...prev, [`historical_context_${activeTab}`]: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Signification culturelle *</label>
            <textarea
              value={formData[`cultural_significance_${activeTab}` as keyof ArtworkFormData] as string}
              onChange={(e) => setFormData(prev => ({ ...prev, [`cultural_significance_${activeTab}`]: e.target.value }))}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              rows={4}
              required
            />
          </div>
        </div>
      </div>

      {/* Media Uploads */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 className="text-xl font-bold text-white mb-6">📸 Médias</h3>

        <div className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <ImageIcon className="inline mr-2" size={18} />
              Image principale *
            </label>
            {existingMedia.image && !formData.image && !previews.image ? (
              <div className="space-y-2">
                <div className="relative">
                  <img
                    src={existingMedia.image}
                    alt="Current image"
                    className="w-full h-64 object-cover rounded-lg border-2 border-green-500/50"
                  />
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    Current Image
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExistingMedia('image')}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="border-2 border-dashed border-gray-700 rounded-lg p-4 text-center hover:border-yellow-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileChange('image', e.target.files[0])}
                    className="hidden"
                    id="image-upload-replace"
                  />
                  <label htmlFor="image-upload-replace" className="cursor-pointer">
                    <Upload className="mx-auto mb-2 text-gray-400" size={24} />
                    <p className="text-gray-400 text-sm">Cliquer pour remplacer l'image</p>
                  </label>
                </div>
              </div>
            ) : !formData.image && !previews.image ? (
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center hover:border-yellow-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileChange('image', e.target.files[0])}
                  className="hidden"
                  id="image-upload"
                  required={!isEdit}
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                  <p className="text-gray-400">Cliquer pour télécharger une image</p>
                  <p className="text-sm text-gray-500 mt-1">PNG, JPG jusqu'à 10MB</p>
                </label>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={previews.image}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg border-2 border-yellow-400/50"
                />
                <div className="absolute top-2 left-2 bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
                  New Image
                </div>
                <button
                  type="button"
                  onClick={() => removeFile('image')}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>

          {/* Audio Uploads - Multiple Versions */}
          {(['fr', 'en', 'wo'] as const).map(lang => {
            const langFlag = lang === 'fr' ? '🇫🇷 Français' : lang === 'en' ? '🇬🇧 English' : '🇸🇳 Wolof';
            const audioVersions = [
              { key: 'short', label: 'Court (15-20s)', emoji: '⚡' },
              { key: 'medium', label: 'Moyen (45-60s)', emoji: '📝' },
              { key: 'detailed', label: 'Détaillé (90-120s)', emoji: '📚' },
              { key: 'storytelling', label: 'Récit (2-3min)', emoji: '🎭' }
            ];

            return (
              <div key={lang} className="bg-gray-800 rounded-lg p-6">
                <h4 className="text-lg font-semibold text-white mb-4">
                  <Music className="inline mr-2" size={20} />
                  {langFlag}
                </h4>
                <div className="space-y-4">
                  {audioVersions.map(version => {
                    const fieldName = `audio_${version.key}_${lang}` as MediaField;
                    const hasNewFile = formData[fieldName] || previews[fieldName];
                    const hasExistingFile = existingMedia[fieldName];

                    return (
                      <div key={version.key}>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          {version.emoji} {version.label}
                        </label>
                        {hasExistingFile && !hasNewFile ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 p-2 bg-green-900/20 border border-green-500/30 rounded-lg">
                              <div className="bg-green-500 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                                Current
                              </div>
                              <audio controls preload="metadata" src={hasExistingFile} className="flex-1 h-8" style={{ maxHeight: '32px' }} />
                              <button
                                type="button"
                                onClick={() => removeExistingMedia(fieldName)}
                                className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 flex-shrink-0"
                                title="Delete"
                              >
                                <X size={14} />
                              </button>
                            </div>
                            <div className="border-2 border-dashed border-gray-700 rounded-lg p-2 text-center hover:border-yellow-400 transition-colors">
                              <input
                                type="file"
                                accept="audio/*"
                                onChange={(e) => e.target.files?.[0] && handleFileChange(fieldName, e.target.files[0])}
                                className="hidden"
                                id={`${fieldName}-upload-replace`}
                              />
                              <label htmlFor={`${fieldName}-upload-replace`} className="cursor-pointer flex items-center justify-center gap-2">
                                <Upload className="text-gray-500" size={16} />
                                <p className="text-gray-500 text-xs">Replace</p>
                              </label>
                            </div>
                          </div>
                        ) : !hasNewFile ? (
                          <div className="border-2 border-dashed border-gray-700 rounded-lg p-4 text-center hover:border-yellow-400 transition-colors">
                            <input
                              type="file"
                              accept="audio/*"
                              onChange={(e) => e.target.files?.[0] && handleFileChange(fieldName, e.target.files[0])}
                              className="hidden"
                              id={`${fieldName}-upload`}
                            />
                            <label htmlFor={`${fieldName}-upload`} className="cursor-pointer">
                              <Upload className="mx-auto mb-1 text-gray-500" size={20} />
                              <p className="text-gray-500 text-xs">Cliquer pour télécharger</p>
                            </label>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 p-2 bg-yellow-900/20 border border-yellow-400/30 rounded-lg">
                            <div className="bg-yellow-400 text-black px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                              New
                            </div>
                            <audio controls preload="metadata" src={previews[fieldName]} className="flex-1 h-8" style={{ maxHeight: '32px' }} />
                            <button
                              type="button"
                              onClick={() => removeFile(fieldName)}
                              className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 flex-shrink-0"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Video Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Video className="inline mr-2" size={18} />
              Vidéo (optionnel)
            </label>
            {!formData.video && !previews.video ? (
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-yellow-400 transition-colors">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => e.target.files?.[0] && handleFileChange('video', e.target.files[0])}
                  className="hidden"
                  id="video-upload"
                />
                <label htmlFor="video-upload" className="cursor-pointer">
                  <Upload className="mx-auto mb-2 text-gray-400" size={24} />
                  <p className="text-gray-400 text-sm">Cliquer pour télécharger une vidéo</p>
                  <p className="text-xs text-gray-500 mt-1">MP4, WebM jusqu'à 100MB</p>
                </label>
              </div>
            ) : (
              <div className="relative">
                <video controls src={previews.video} className="w-full h-64 rounded-lg" />
                <button
                  type="button"
                  onClick={() => removeFile('video')}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tags & Featured */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h3 className="text-xl font-bold text-white mb-6">🏷️ Tags & Mise en avant</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Tags</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Ajouter un tag"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-yellow-400 text-black rounded-lg font-semibold hover:bg-yellow-300"
              >
                Ajouter
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span key={index} className="px-3 py-1 bg-gray-800 text-white rounded-full text-sm flex items-center gap-2">
                  {tag}
                  <button type="button" onClick={() => removeTag(index)} className="text-red-400 hover:text-red-300">
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
              className="w-5 h-5 bg-gray-800 border-gray-700 rounded focus:ring-yellow-400"
            />
            <label htmlFor="featured" className="text-white font-medium">
              ⭐ Marquer comme œuvre vedette
            </label>
          </div>
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-yellow-400 text-black py-4 rounded-lg font-bold hover:bg-yellow-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
        >
          {loading ? 'Enregistrement...' : isEdit ? 'Mettre à jour l\'œuvre' : 'Créer l\'œuvre'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-8 py-4 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
