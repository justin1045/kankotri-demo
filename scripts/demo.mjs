import { build } from 'vite';
import { localDatabase } from './local-mongo.mjs';
import { connect, seedDemo } from '../server/store.mjs';
import { createApp } from '../server/app.mjs';

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';
const origin = process.env.PUBLIC_ORIGIN || `http://localhost:${port}`;
const inquiryMode = process.env.INQUIRY_MODE || 'preview';

console.log('Building client bundle...');
await build();

console.log('Starting local MongoDB...');
const mongo = await localDatabase({ persistent: true });
await connect(mongo.getUri('ek_j_dori'));
await seedDemo();

const app = createApp({
  origin,
  corsOrigins: process.env.CORS_ORIGINS || '',
  inquiryMode,
});

const server = app.listen(port, host, () => {
  console.log(`Invitation: ${origin}/w/ek-j-dori`);
  console.log(`Studio:     ${origin}/studio/ek-j-dori`);
  console.log(`Direct IP:  http://${host}:${port}/w/ek-j-dori`);
});

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  server.close();
  await mongo.stop().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
