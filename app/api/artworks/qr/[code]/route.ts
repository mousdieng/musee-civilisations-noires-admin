import { NextRequest, NextResponse } from 'next/server';
import { artworks } from '@/data/artworks';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const artwork = artworks.find(art => art.qrCode === code);

  if (!artwork) {
    return NextResponse.json(
      { error: 'Artwork not found for this QR code' },
      { status: 404 }
    );
  }

  return NextResponse.json(artwork);
}