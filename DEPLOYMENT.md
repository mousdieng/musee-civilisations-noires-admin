# 🚀 Guide de Déploiement - MCN Admin

## ✅ Checklist Pré-Déploiement

### 1. Build de Production
- [x] Build réussi (`npm run build`)
- [x] Pas d'erreurs TypeScript
- [x] Routes API fonctionnelles
- [x] Traductions i18n complètes (FR, EN, WO)

### 2. Configuration Requise

#### Variables d'Environnement
Configurez ces variables sur votre plateforme de déploiement :

```env
# Supabase (OBLIGATOIRE)
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role

# App (OBLIGATOIRE)
NEXT_PUBLIC_APP_URL=https://admin.votre-domaine.com
```

⚠️ **IMPORTANT** : Ne commitez JAMAIS vos clés Supabase dans Git !

### 3. Base de Données Supabase

Assurez-vous que votre base Supabase a :
- ✅ Table `artworks` avec toutes les colonnes nécessaires
- ✅ Table `admins` pour l'authentification
- ✅ Storage bucket pour les images
- ✅ RLS (Row Level Security) configuré si nécessaire

## 📦 Déploiement sur Vercel

### Étape 1 : Préparer le Repo
```bash
# Assurez-vous que tout est commité
git status
git add .
git commit -m "Ready for deployment"
```

### Étape 2 : Push sur GitHub
```bash
# Créer un nouveau repo GitHub
# Puis :
git remote add origin https://github.com/votre-username/mcn-admin.git
git branch -M main
git push -u origin main
```

### Étape 3 : Déployer sur Vercel
1. Connectez-vous sur [vercel.com](https://vercel.com)
2. Cliquez sur "New Project"
3. Importez votre repo GitHub
4. Configurez les variables d'environnement (voir ci-dessus)
5. Cliquez sur "Deploy"

### Configuration Vercel
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "framework": "nextjs"
}
```

## 🐳 Déploiement avec Docker

### Créer un Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Build app
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3001
ENV PORT 3001

CMD ["node", "server.js"]
```

### Build et Run
```bash
# Build l'image
docker build -t mcn-admin .

# Run le container
docker run -p 3001:3001 \
  -e NEXT_PUBLIC_SUPABASE_URL=votre_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle \
  -e SUPABASE_SERVICE_ROLE_KEY=votre_service_key \
  mcn-admin
```

## 🌐 Autres Plateformes

### Netlify
1. Connectez votre repo GitHub
2. Build command: `npm run build`
3. Publish directory: `.next`
4. Ajoutez les variables d'environnement

### Railway
```bash
railway login
railway init
railway add
# Configurez les variables d'environnement dans le dashboard
railway up
```

## 🔒 Sécurité

### Avant le Déploiement
- [ ] Changez les mots de passe admin par défaut
- [ ] Configurez CORS si nécessaire
- [ ] Activez HTTPS (automatique sur Vercel/Netlify)
- [ ] Limitez les accès avec Supabase RLS
- [ ] Activez la 2FA sur votre compte Supabase

### Après le Déploiement
- [ ] Testez toutes les fonctionnalités
- [ ] Vérifiez les logs d'erreur
- [ ] Configurez les alertes (Vercel Analytics)
- [ ] Testez sur mobile

## 🔄 Mises à Jour

Pour déployer une mise à jour :
```bash
git add .
git commit -m "Update: description"
git push origin main
```

Vercel/Netlify redéploiera automatiquement.

## 📊 Monitoring

### Recommandations
- [Vercel Analytics](https://vercel.com/analytics) - Performance
- [Sentry](https://sentry.io) - Error tracking
- [Supabase Dashboard](https://supabase.com) - Database monitoring

## 🆘 Troubleshooting

### Build Errors
```bash
# Nettoyer le cache
rm -rf .next node_modules
npm install
npm run build
```

### Environment Variables
Vérifiez que toutes les variables sont bien configurées :
```bash
# En local
cat .env.local

# Sur Vercel
vercel env ls
```

### Database Connection
Testez la connexion Supabase :
```bash
curl https://VOTRE_URL.supabase.co/rest/v1/artworks \
  -H "apikey: VOTRE_CLE_ANON"
```

## 📝 Notes Importantes

1. **Port** : L'app admin tourne sur le port **3001** en dev (3000 en production)
2. **Langue par défaut** : Français (`/fr`)
3. **Page d'accueil** :
   - Non authentifié → Redirige vers `/fr/login`
   - Authentifié → Redirige vers `/fr/dashboard`
4. **Routes protégées** : Toutes sauf `/login` nécessitent auth
5. **Relation client** : L'app client et admin partagent la même DB Supabase

## ✅ Application Prête !

Votre application admin MCN est maintenant prête à être déployée ! 🎉

Pour toute question, consultez :
- [Next.js Docs](https://nextjs.org/docs)
- [Vercel Deployment](https://vercel.com/docs)
- [Supabase Docs](https://supabase.com/docs)
