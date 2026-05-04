const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: f}) => f(...args));

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Stockage en mémoire (repart à zéro si le serveur redémarre)
// Pour persister, remplace par une vraie DB plus tard
const messages = [];

// ──────────────────────────────────────────
// WEBHOOK — Twilio appelle cette route quand un message arrive
// ──────────────────────────────────────────
app.post('/webhook', (req, res) => {
  const { From, To, Body, MediaUrl0, SmsMessageSid, DateSent } = req.body;
  console.log(`📩 Message reçu de ${From}: ${Body}`);

  messages.push({
    sid: SmsMessageSid || Date.now().toString(),
    from: From,
    to: To,
    body: Body || '',
    mediaUrl: MediaUrl0 || null,
    date: DateSent || new Date().toISOString(),
    direction: 'inbound'
  });

  // Twilio attend une réponse TwiML vide (pas d'auto-réponse)
  res.set('Content-Type', 'text/xml');
  res.send('<Response></Response>');
});

// ──────────────────────────────────────────
// API — Récupérer tous les messages
// ──────────────────────────────────────────
app.get('/api/messages', (req, res) => {
  res.json(messages);
});

// ──────────────────────────────────────────
// API — Envoyer un message via Twilio
// ──────────────────────────────────────────
app.post('/api/send', async (req, res) => {
  const { to, body } = req.body;
  const sid = process.env.TWILIO_SID;
  const token = process.env.TWILIO_TOKEN;
  const from = process.env.TWILIO_FROM;

  if (!sid || !token || !from) {
    return res.status(500).json({ error: 'Variables d\'environnement Twilio manquantes' });
  }

  try {
    const params = new URLSearchParams();
    params.append('From', from);
    params.append('To', to);
    params.append('Body', body);

    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params
    });

    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data.message });

    // Ajoute le message envoyé dans le stockage local
    messages.push({
      sid: data.sid,
      from,
      to,
      body,
      mediaUrl: null,
      date: new Date().toISOString(),
      direction: 'outbound'
    });

    res.json({ success: true, sid: data.sid });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ──────────────────────────────────────────
// Health check
// ──────────────────────────────────────────
app.get('/', (req, res) => res.send('WhatsApp Inbox server OK ✅'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
