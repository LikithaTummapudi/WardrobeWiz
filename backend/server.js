
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const db = { measurements: {}, wardrobe: {}, diary: {}, products: [] };

app.get('/api/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

function getUserId(req) { return req.header('x-demo-user') || 'demo-user'; }

app.get('/api/measurements', (req, res) => {
  const uid = getUserId(req);
  res.json(db.measurements[uid] || null);
});
app.post('/api/measurements', (req, res) => {
  const uid = getUserId(req);
  db.measurements[uid] = req.body;
  res.json({ ok: true });
});

app.get('/api/wardrobe', (req, res) => {
  const uid = getUserId(req);
  res.json(db.wardrobe[uid] || []);
});
app.post('/api/wardrobe', (req, res) => {
  const uid = getUserId(req);
  const items = db.wardrobe[uid] || [];
  items.push(req.body);
  db.wardrobe[uid] = items;
  res.json({ ok: true });
});
app.delete('/api/wardrobe/:id', (req, res) => {
  const uid = getUserId(req);
  db.wardrobe[uid] = (db.wardrobe[uid] || []).filter(x => x.id !== req.params.id);
  res.json({ ok: true });
});

app.get('/api/diary', (req, res) => {
  const uid = getUserId(req);
  res.json(db.diary[uid] || []);
});
app.post('/api/diary', (req, res) => {
  const uid = getUserId(req);
  const entries = db.diary[uid] || [];
  entries.push(req.body);
  db.diary[uid] = entries;
  res.json({ ok: true });
});

app.get('/api/products', (req, res) => res.json(db.products));
app.post('/api/products', (req, res) => {
  db.products.push(req.body);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
