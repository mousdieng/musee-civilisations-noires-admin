# Mus\u00e9e des Civilisations Noires - Application Admin

Application d'administration pour le Mus\u00e9e des Civilisations Noires. Cette application permet de g\u00e9rer les \u0153uvres d'art, g\u00e9n\u00e9rer des codes QR, et administrer le contenu du mus\u00e9e.

## Caract\u00e9ristiques

- \ud83d\udd10 Authentification admin s\u00e9curis\u00e9e
- \ud83c\udfa8 Gestion des \u0153uvres d'art (CRUD)
- \ud83d\udcf1 G\u00e9n\u00e9ration et gestion des codes QR
- \ud83c\udf0d Support multilingue (Fran\u00e7ais, Anglais, Wolof)
- \ud83d\udcca Tableau de bord avec statistiques

## Pr\u00e9requis

- Node.js 18+
- npm ou yarn
- Acc\u00e8s \u00e0 Supabase

## Installation

```bash
# Installer les d\u00e9pendances
npm install

# Copier le fichier d'environnement
cp .env.example .env.local

# Configurer les variables d'environnement dans .env.local
# NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
# NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_supabase
# ADMIN_PASSWORD=votre_mot_de_passe_admin
```

## D\u00e9marrage

```bash
# Mode d\u00e9veloppement (port 3001)
npm run dev

# Build de production
npm run build

# D\u00e9marrage en production (port 3001)
npm start
```

L'application admin sera accessible sur `http://localhost:3001`

## Structure du projet

```
musee-civilisations-noires-admin/
\u251c\u2500\u2500 app/
\u2502   \u251c\u2500\u2500 [locale]/           # Pages localis\u00e9es
\u2502   \u2502   \u251c\u2500\u2500 login/         # Page de connexion
\u2502   \u2502   \u251c\u2500\u2500 dashboard/     # Tableau de bord
\u2502   \u2502   \u251c\u2500\u2500 artworks/      # Gestion des \u0153uvres
\u2502   \u2502   \u2514\u2500\u2500 qr-codes/      # Gestion des QR codes
\u2502   \u2514\u2500\u2500 api/               # Routes API
\u251c\u2500\u2500 components/
\u2502   \u2514\u2500\u2500 admin/           # Composants admin
\u251c\u2500\u2500 lib/                 # Utilitaires
\u251c\u2500\u2500 types/               # Types TypeScript
\u2514\u2500\u2500 messages/            # Traductions
```

## D\u00e9ploiement

Cette application est con\u00e7ue pour \u00eatre d\u00e9ploy\u00e9e s\u00e9par\u00e9ment de l'application client.

### Vercel

```bash
vercel --prod
```

### Docker

```bash
docker build -t mcn-admin .
docker run -p 3001:3001 mcn-admin
```

## S\u00e9curit\u00e9

- L'acc\u00e8s admin est prot\u00e9g\u00e9 par mot de passe
- Toutes les routes admin n\u00e9cessitent une authentification
- Les variables sensibles doivent \u00eatre configur\u00e9es dans `.env.local`

## Relation avec l'application client

L'application client est dans le repo `musee-civilisations-noires` et doit \u00eatre d\u00e9ploy\u00e9e s\u00e9par\u00e9ment.

Les deux applications partagent:
- La m\u00eame base de donn\u00e9es Supabase
- Les m\u00eames types TypeScript
- Le m\u00eame syst\u00e8me de traduction

## Support

Pour toute question ou probl\u00e8me, veuillez cr\u00e9er une issue dans le d\u00e9p\u00f4t GitHub.
