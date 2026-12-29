import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.ts';
import { openDatabase } from './db/database.ts';
import { seedDatabase } from './db/seed.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const port = Number(process.env.PORT ?? 3001);
const dbPath = process.env.DB_PATH ?? path.join(rootDir, 'data', 'vida-dupla.db');
const staticDir = path.join(rootDir, 'dist', 'client');

const db = openDatabase(dbPath);
seedDatabase(db, false);

const app = createApp(db, staticDir);

const server = app.listen(port, () => {
  console.log(`\n🛡️  VIDA DUPLA OS — API + SQLite rodando em http://localhost:${port}`);
  console.log(`🗄️  Banco SQLite: ${dbPath}`);
  if (process.env.NODE_ENV === 'production') {
    console.log(`🌐 Frontend estático servido diretamente em http://localhost:${port}\n`);
  }
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
