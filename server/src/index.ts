import { env } from './config/env.ts';
import { connectDb, disconnectDb } from './config/db.ts';
import { createApp } from './app.ts';

await connectDb(env.MONGODB_URI);

const app = createApp({ clientOrigins: env.CLIENT_ORIGIN, trustProxy: env.TRUST_PROXY });
const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Render sends SIGTERM on deploys; finish in-flight requests, then close the DB.
function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await disconnectDb();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
