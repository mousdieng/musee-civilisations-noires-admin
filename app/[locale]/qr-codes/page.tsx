'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import { isAuthenticated as checkAuth, logout } from '@/lib/admin-auth';
import jsPDF from 'jspdf';

interface Artwork {
  id: string;
  qr_code: string;
  category: string;
  title_fr: string;
  title_en: string;
  title_wo: string;
  image_url: string;
}

export default function AdminQRCodesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations('admin.qrCodes');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [selectedArtwork, setSelectedArtwork] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const checkAuthentication = async () => {
      const authenticated = await checkAuth();

      if (!authenticated) {
        router.push(`/${locale}/login`);
      } else {
        setIsAuthenticated(true);
        await fetchArtworks();
        setLoading(false);
      }
    };

    checkAuthentication();
  }, [router, locale]);

  const fetchArtworks = async () => {
    try {
      const response = await fetch('/api/artworks');
      if (response.ok) {
        const data = await response.json();
        setArtworks(data);

        // Check if there's an id parameter to auto-scroll/highlight
        const highlightId = searchParams.get('id');
        if (highlightId) {
          setTimeout(() => {
            const element = document.getElementById(`artwork-${highlightId}`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              element.classList.add('ring-4', 'ring-yellow-400');
            }
          }, 500);
        }
      }
    } catch (error) {
      console.error('Error fetching artworks:', error);
    }
  };

  const filteredArtworks = artworks.filter(artwork =>
    artwork.title_fr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    artwork.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    artwork.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTitle = (artwork: Artwork) => {
    return artwork[`title_${locale}` as keyof Artwork] || artwork.title_fr;
  };

  const handleDownloadQR = (artworkId: string, artworkTitle: string) => {
    // Get QR code container div
    const container = document.getElementById(`qr-${artworkId}`);
    if (!container) {
      console.error('QR container not found');
      return;
    }

    // Find the canvas element inside the container
    const qrCanvas = container.querySelector('canvas') as HTMLCanvasElement;
    if (!qrCanvas) {
      console.error('Canvas element not found inside QR container');
      return;
    }

    try {
      // Create a new canvas with enhanced design
      const finalCanvas = document.createElement('canvas');
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size (larger to accommodate design elements)
      const canvasWidth = 800;
      const canvasHeight = 1000;
      finalCanvas.width = canvasWidth;
      finalCanvas.height = canvasHeight;

      // Background - Navy blue like navbar
      ctx.fillStyle = '#1e293b'; // slate-800
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Add decorative border
      ctx.strokeStyle = '#F59E0B'; // amber-500
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, canvasWidth - 40, canvasHeight - 40);

      // Add inner border
      ctx.strokeStyle = '#D97706'; // amber-600
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, canvasWidth - 60, canvasHeight - 60);

      // Museum name at top
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('MUSÉE DES CIVILISATIONS', canvasWidth / 2, 90);

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 36px Arial';
      ctx.fillText('NOIRES', canvasWidth / 2, 130);

      // Decorative line
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(150, 160);
      ctx.lineTo(canvasWidth - 150, 160);
      ctx.stroke();

      // Draw QR code in the center
      const qrSize = 500;
      const qrX = (canvasWidth - qrSize) / 2;
      const qrY = 220;

      // White background for QR code
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);

      // Draw QR code
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      // Artwork title at bottom
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';

      // Wrap text if too long
      const maxWidth = canvasWidth - 100;
      const words = artworkTitle.split(' ');
      let line = '';
      let yPosition = 780;

      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          ctx.fillText(line.trim(), canvasWidth / 2, yPosition);
          line = words[i] + ' ';
          yPosition += 35;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), canvasWidth / 2, yPosition);

      // Artwork ID
      ctx.fillStyle = '#F59E0B';
      ctx.font = '20px Arial';
      ctx.fillText(`ID: ${artworkId}`, canvasWidth / 2, yPosition + 50);

      // Footer text
      ctx.fillStyle = '#CBD5E1'; // slate-300
      ctx.font = '16px Arial';
      ctx.fillText('Scannez ce code pour découvrir l\'œuvre', canvasWidth / 2, canvasHeight - 60);
      ctx.fillText('Dakar, Sénégal', canvasWidth / 2, canvasHeight - 35);

      // Convert canvas to image data URL
      const imageData = finalCanvas.toDataURL('image/png');

      // Create PDF with A4 size
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvasWidth, canvasHeight]
      });

      // Add the canvas image directly at full size
      pdf.addImage(imageData, 'PNG', 0, 0, canvasWidth, canvasHeight);

      // Save PDF
      pdf.save(`MCN-QR-${artworkId}-${artworkTitle.replace(/\s+/g, '-')}.pdf`);
    } catch (error) {
      console.error('Error downloading QR code:', error);
    }
  };

  const handlePrintQR = (artworkId: string, artworkTitle: string) => {
    const container = document.getElementById(`qr-${artworkId}`);
    if (!container) {
      console.error('QR container not found');
      return;
    }

    const qrCanvas = container.querySelector('canvas') as HTMLCanvasElement;
    if (!qrCanvas) {
      console.error('Canvas element not found inside QR container');
      return;
    }

    try {
      // Create the same enhanced canvas as download
      const finalCanvas = document.createElement('canvas');
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) return;

      const canvasWidth = 800;
      const canvasHeight = 1000;
      finalCanvas.width = canvasWidth;
      finalCanvas.height = canvasHeight;

      // Background - Navy blue like navbar
      ctx.fillStyle = '#1e293b'; // slate-800
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Add decorative border
      ctx.strokeStyle = '#F59E0B'; // amber-500
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, canvasWidth - 40, canvasHeight - 40);

      // Add inner border
      ctx.strokeStyle = '#D97706'; // amber-600
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, canvasWidth - 60, canvasHeight - 60);

      // Museum name at top
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('MUSÉE DES CIVILISATIONS', canvasWidth / 2, 90);

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 36px Arial';
      ctx.fillText('NOIRES', canvasWidth / 2, 130);

      // Decorative line
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(150, 160);
      ctx.lineTo(canvasWidth - 150, 160);
      ctx.stroke();

      // Draw QR code in the center
      const qrSize = 500;
      const qrX = (canvasWidth - qrSize) / 2;
      const qrY = 220;

      // White background for QR code
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);

      // Draw QR code
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      // Artwork title at bottom with text wrapping
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';

      const maxWidth = canvasWidth - 100;
      const words = artworkTitle.split(' ');
      let line = '';
      let yPosition = 780;

      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          ctx.fillText(line.trim(), canvasWidth / 2, yPosition);
          line = words[i] + ' ';
          yPosition += 35;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), canvasWidth / 2, yPosition);

      // Artwork ID
      ctx.fillStyle = '#F59E0B';
      ctx.font = '20px Arial';
      ctx.fillText(`ID: ${artworkId}`, canvasWidth / 2, yPosition + 50);

      // Footer text
      ctx.fillStyle = '#CBD5E1'; // slate-300
      ctx.font = '16px Arial';
      ctx.fillText('Scannez ce code pour découvrir l\'œuvre', canvasWidth / 2, canvasHeight - 60);
      ctx.fillText('Dakar, Sénégal', canvasWidth / 2, canvasHeight - 35);

      // Convert canvas to image
      const imageData = finalCanvas.toDataURL('image/png');

      // Open print window
      const printWindow = window.open('', '', 'height=800,width=600');
      if (!printWindow) return;

      printWindow.document.write('<html><head><title>QR Code - ' + artworkId + '</title>');
      printWindow.document.write('<style>');
      printWindow.document.write('@page { size: A4 portrait; margin: 0; }');
      printWindow.document.write('body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }');
      printWindow.document.write('img { max-width: 100%; height: auto; display: block; }');
      printWindow.document.write('</style>');
      printWindow.document.write('</head><body>');
      printWindow.document.write('<img src="' + imageData + '" />');
      printWindow.document.write('</body></html>');

      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    } catch (error) {
      console.error('Error printing QR code:', error);
    }
  };

  const handleDownloadAll = () => {
    artworks.forEach((artwork, index) => {
      setTimeout(() => {
        handleDownloadQR(artwork.id, getTitle(artwork));
      }, index * 200);
    });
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
              <button
                onClick={() => router.push(`/${locale}/dashboard`)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white uppercase tracking-wider">{t('title')}</h1>
                <p className="text-sm text-gray-400">{t('subtitle')}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-2">
                {(['fr', 'en', 'wo'] as const).map((lang) => {
                  const langLabel = lang === 'fr' ? 'FR' : lang === 'en' ? 'EN' : 'WO';
                  const pathSegments = window.location.pathname.split('/').filter(Boolean);
                  pathSegments[0] = lang;
                  const newPath = '/' + pathSegments.join('/') + (searchParams.toString() ? '?' + searchParams.toString() : '');

                  return (
                    <button
                      key={lang}
                      onClick={() => window.location.href = newPath}
                      className={`px-3 py-1.5 text-xs uppercase tracking-widest transition-all duration-300 border-b-2 ${
                        locale === lang
                          ? 'text-yellow-400 border-yellow-400'
                          : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      {langLabel}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={handleDownloadAll}
                className="flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black rounded-lg font-bold hover:bg-yellow-300 transition-colors uppercase tracking-wider"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {t('downloadAll')}
              </button>
              <button
                onClick={() => {
                  logout();
                  router.push(`/${locale}/login`);
                }}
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
        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-6 py-4 bg-gray-900 border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
          />
        </div>

        {/* QR Codes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArtworks.map((artwork) => (
            <div key={artwork.id} id={`artwork-${artwork.id}`} className="bg-gray-900 rounded-2xl p-6 border border-gray-800 transition-all">
              {/* Hidden print content */}
              <div id={`print-${artwork.id}`} style={{ display: 'none' }}>
                <div className="qr-container">
                  <h2>Musée des Civilisations Noires</h2>
                  <div id={`qr-print-${artwork.id}`}>
                    <QRCodeDisplay value={artwork.qr_code} size={300} />
                  </div>
                  <h2>{getTitle(artwork)}</h2>
                  <p>{artwork.id}</p>
                </div>
              </div>

              {/* Visible content */}
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold text-white mb-2">{getTitle(artwork)}</h3>
                <p className="text-sm text-gray-400 mb-1">ID: {artwork.id}</p>
                <span className="inline-block px-3 py-1 bg-yellow-400 text-black text-xs font-bold rounded-full uppercase">
                  {artwork.category}
                </span>
              </div>

              <div className="bg-white p-4 rounded-lg mb-4 flex justify-center">
                <div id={`qr-${artwork.id}`}>
                  <QRCodeDisplay value={artwork.qr_code} size={200} />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleDownloadQR(artwork.id, getTitle(artwork))}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-yellow-400 text-black rounded-lg font-bold hover:bg-yellow-300 transition-colors text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t('download')}
                </button>
                <button
                  onClick={() => handlePrintQR(artwork.id, getTitle(artwork))}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition-colors text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  {t('print')}
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800">
                <p className="text-xs text-gray-500 text-center">
                  {t('scansTo')}: /artwork/{artwork.id}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredArtworks.length === 0 && (
          <div className="text-center py-20">
            <svg className="mx-auto h-24 w-24 text-gray-700 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xl font-bold text-white mb-2">Aucune œuvre trouvée</p>
            <p className="text-gray-400">Essayez une autre recherche</p>
          </div>
        )}
      </div>
    </div>
  );
}
