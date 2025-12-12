# Hybrid-Analyzer Frontend

## 📋 Vue d'ensemble

Frontend de l'application Hybrid-Analyzer - Une interface web moderne construite avec Next.js permettant aux utilisateurs d'analyser automatiquement des articles de presse via une orchestration d'IA.

## 🎯 Fonctionnalités principales

- **Authentification utilisateur** : Inscription et connexion sécurisées
- **Interface d'analyse** : Saisie et soumission de textes à analyser
- **Affichage des résultats** : Visualisation claire de la catégorie, du résumé et du ton
- **Gestion des états** : Loading, success, erreurs avec feedback visuel
- **Design responsive** : Compatible mobile, tablette et desktop
- **Gestion du token JWT** : Stockage et renouvellement automatique

## 🚀 Technologies

- **Next.js 14** - Framework React avec SSR/SSG
- **React 18** - Bibliothèque UI
- **TypeScript** - Typage statique
- **TailwindCSS** - Framework CSS utility-first
- **Docker** - Containerisation

## 📦 Structure du projet

```
frontend/
├── app/                        # Next.js App Router
│   ├── Analyse/
│   │   └── page.jsx           # Page d'analyse
│   ├── Login/
│   │   └── page.jsx           # Page de connexion
│   └── SignUp/
│       └── page.jsx           # Page d'inscription
├── public/                     # Assets statiques
│   ├── favicon.ico
│   └── images/
├── .env.local                  # Variables d'environnement
├── .gitignore
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── next.config.mjs
├── jsconfig.json
├── eslint.config.mjs
├── Dockerfile
└── README.md
```

## ⚙️ Installation et Configuration

### Prérequis

- Node.js 18+ et npm/yarn
- Backend API en cours d'exécution (http://localhost:8000)

### Variables d'environnement

Créer un fichier `.env.local` à la racine :

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Application
NEXT_PUBLIC_APP_NAME=Hybrid-Analyzer
NEXT_PUBLIC_APP_VERSION=1.0.0

# Environment
NODE_ENV=development
```

### Installation

```bash
# Cloner le repository
git clone https://github.com/Khaoula1025/zero-shot-ai-orchestration-platform-frontend.git

# Installer les dépendances
npm install
# ou
yarn install

# Lancer le serveur de développement
npm run dev
# ou
yarn dev

# L'application sera accessible sur http://localhost:3000
```

### Installation avec Docker

```bash
# Avec docker-compose
docker-compose up -d
```

## 📱 Pages et Fonctionnalités

### 1. Page d'accueil (`/`)

- Landing page avec présentation de l'application
- Liens vers inscription/connexion
- Aperçu des fonctionnalités

### 2. Page d'inscription (`/signup`)

**Fonctionnalités :**
- Formulaire : username, password, confirm password
- Validation en temps réel
- Gestion des erreurs (username déjà pris)
- Redirection vers login après succès


### 3. Page de connexion (`/login`)

**Fonctionnalités :**
- Formulaire : username, password
- Stockage du token JWT après succès
- Redirection vers `/analyse`
- Message d'erreur si credentials invalides

**Interface :**
```jsx
<LoginForm>
  <Input name="username" />
  <Input name="password" type="password" />
  <Button type="submit">Se connecter</Button>
  <Link to="/signup">Pas encore de compte ?</Link>
</LoginForm>
```

### 4. Page d'analyse (`/analyse`)

**Fonctionnalités :**
- Protection par JWT (redirection si non authentifié)
- Textarea pour saisir le texte
- Bouton "Analyser" avec loading spinner
- Affichage des résultats :
  - Catégorie avec badge de couleur
  - Score de confiance (barre de progression)
  - Résumé généré
  - Ton détecté (icône + couleur)
  - Temps de traitement

## 🔐 Gestion de l'authentification

### Service d'authentification (`authService.js`)

```javascript
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const authService = {
  // Inscription
  async register(username, password) {
    const response = await axios.post(`${API_URL}/register`, {
      username,
      password
    });
    return response.data;
  },

  // Connexion
  async login(username, password) {
    const response = await axios.post(`${API_URL}/login`, {
      username,
      password
    });
    
    const { access_token, token_type } = response.data;
    
    // Stocker le token
    localStorage.setItem('token', access_token);
    localStorage.setItem('username', username);
    
    return response.data;
  },

  // Déconnexion
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  },

  // Récupérer le token
  getToken() {
    return localStorage.getItem('token');
  },

  // Vérifier si authentifié
  isAuthenticated() {
    return !!this.getToken();
  }
};
```

### Protection des routes

```javascript
// components/ProtectedRoute.jsx
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';

export default function ProtectedRoute({ children }) {
  const router = useRouter();

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  return authService.isAuthenticated() ? children : null;
}
```

## 📡 Service d'analyse

### analyzeService.js

```javascript
import axios from 'axios';
import { authService } from './authService';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const analyzeService = {
  async analyzeText(text) {
    const token = authService.getToken();
    
    if (!token) {
      throw new Error('Non authentifié');
    }

    try {
      const response = await axios.post(
        `${API_URL}/analyze`,
        { text },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        // Token expiré
        authService.logout();
        throw new Error('Session expirée. Veuillez vous reconnecter.');
      }
      throw error;
    }
  }
};
```
## 🎯 Gestion des états
## 🐳 Docker
### docker-compose.yml

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      - backend
    restart: unless-stopped
```

## 📊 Performance

### Optimisations implémentées

- **Code splitting** : Chargement lazy des composants
- **Image optimization** : Next.js Image component
- **Caching** : Cache des requêtes API
- **Minification** : CSS et JS optimisés

## 🔗 Intégration Backend

L'application communique avec le backend via :

- **Base URL** : `http://localhost:8000`
- **Format** : JSON
- **Authentification** : Bearer token JWT

Assurez-vous que le backend est lancé avant le frontend.

## 📝 Scripts disponibles

```bash
# Développement
npm run dev          # Lancer le serveur de développement

# Production
npm run build        # Build de production
npm start            # Démarrer en production
```



## 📞 Support

- **Issues** : [GitHub Issues](your-repo-url/issues)
- **Documentation Backend** : Voir le README du backend
- **Contact** : khaoula.esioudi@gmail.com

## 📋 Checklist de déploiement

- [ ] Variables d'environnement configurées
- [ ] Backend accessible et fonctionnel
- [ ] Build de production testé
- [ ] HTTPS activé en production
- [ ] CORS configuré correctement
- [ ] Monitoring d'erreurs activé
- [ ] Analytics configuré (optionnel)

---

**Version** : 1.0.0  
**Date de livraison** : 12 décembre 2025  
**License** : MIT