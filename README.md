# WhatsApp Inbox — Guide de déploiement

## Structure du projet
```
whatsapp-inbox/
├── server.js        ← Le serveur Express (webhook + API)
├── package.json
├── railway.toml     ← Config Railway
├── index.html       ← L'interface (ouvrir dans le navigateur)
└── .gitignore
```

---

## Étape 1 — Mettre le code sur GitHub

1. Va sur https://github.com et crée un **nouveau repo** (ex: `whatsapp-inbox`)
2. Sur ton ordi, dans le dossier du projet :
```bash
git init
git add .
git commit -m "init"
git remote add origin https://github.com/TON-USERNAME/whatsapp-inbox.git
git push -u origin main
```

---

## Étape 2 — Déployer sur Railway

1. Va sur https://railway.app et connecte-toi avec GitHub
2. Clique **"New Project"** → **"Deploy from GitHub repo"**
3. Sélectionne ton repo `whatsapp-inbox`
4. Railway détecte automatiquement Node.js et démarre le serveur

### Ajouter les variables d'environnement sur Railway

Dans ton projet Railway → onglet **"Variables"**, ajoute :

| Variable | Description |
|---|---|
| `TWILIO_SID` | Ton Account SID Twilio (commence par AC...) |
| `TWILIO_TOKEN` | Ton Auth Token Twilio |
| `TWILIO_FROM` | Ton numéro WhatsApp (format: whatsapp:+1XXXXXXXXXX) |

5. Railway redémarre automatiquement avec les variables
6. **Copie l'URL** que Railway te donne (ex: `https://whatsapp-inbox-prod.up.railway.app`)

---

## Étape 3 — Configurer le webhook Twilio

1. Console Twilio → **Messaging** → **Senders** → **WhatsApp Senders**
2. Clique sur ton numéro
3. Dans **"Webhook URL for incoming messages"**, entre :
   ```
   https://TON-URL.up.railway.app/webhook
   ```
4. Méthode : **HTTP POST**
5. Sauvegarde

---

## Étape 4 — Ouvrir l'interface

1. Ouvre `index.html` dans ton navigateur
2. Entre l'URL Railway (ex: `https://whatsapp-inbox-prod.up.railway.app`)
3. Clique "Se connecter"

C'est tout ! Les messages entrants apparaissent automatiquement toutes les 10 secondes.

---

## Notes importantes

- **Les messages sont stockés en mémoire** — si Railway redémarre, l'historique repart à zéro.
  Pour persister les messages, il faudra ajouter une base de données (Railway propose PostgreSQL gratuitement).
- **Auth Token** : pense à le régénérer dans la console Twilio si tu l'as partagé.
