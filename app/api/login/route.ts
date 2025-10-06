import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Create Supabase client with service role for admin operations
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      );
    }

    // Authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      );
    }

    // Check if user is in admins table and is active
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from('admins')
      .select('id, email, name, role, is_active')
      .eq('user_id', authData.user.id)
      .single();

    if (adminError || !adminData) {
      return NextResponse.json(
        { error: 'Accès admin non autorisé' },
        { status: 403 }
      );
    }

    if (!adminData.is_active) {
      return NextResponse.json(
        { error: 'Compte admin désactivé' },
        { status: 403 }
      );
    }

    // Return session data
    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: adminData.email,
        name: adminData.name,
        role: adminData.role,
      },
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_at: authData.session.expires_at,
      },
      message: 'Connexion réussie'
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
