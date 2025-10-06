import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// GET all artworks with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');

    let query = supabase
      .from('artworks')
      .select('*')
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    if (featured === 'true') {
      query = query.eq('featured', true);
    }

    if (search) {
      query = query.or(`title_fr.ilike.%${search}%,title_en.ilike.%${search}%,title_wo.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data || []);
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST - Create new artwork
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate unique ID and QR code
    const id = `ART${Date.now()}`;
    const qr_code = `MCN-${id}`;

    const artworkData = {
      id,
      qr_code,
      ...body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('artworks')
      .insert([artworkData])
      .select()
      .single();

    if (error) {
      console.error('Insert error:', error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      artwork: data,
      message: 'Œuvre créée avec succès'
    }, { status: 201 });

  } catch (error: any) {
    console.error('Create artwork error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'œuvre' },
      { status: 500 }
    );
  }
}

// PUT - Update artwork
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de l\'œuvre manquant' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('artworks')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      artwork: data,
      message: 'Œuvre mise à jour avec succès'
    });

  } catch (error: any) {
    console.error('Update artwork error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'œuvre' },
      { status: 500 }
    );
  }
}

// DELETE - Delete artwork
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de l\'œuvre manquant' },
        { status: 400 }
      );
    }

    // Get artwork to find media files
    const { data: artwork } = await supabase
      .from('artworks')
      .select('image_url, audio_url_fr, audio_url_en, audio_url_wo, video_url')
      .eq('id', id)
      .single();

    // Delete from database
    const { error } = await supabase
      .from('artworks')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // TODO: Delete associated media files from storage

    return NextResponse.json({
      success: true,
      message: 'Œuvre supprimée avec succès'
    });

  } catch (error: any) {
    console.error('Delete artwork error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'œuvre' },
      { status: 500 }
    );
  }
}