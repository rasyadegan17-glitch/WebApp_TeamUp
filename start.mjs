import { createServer } from 'vite';
import app from './backend/server.mjs';
const host = '127.0.0.1';
const web = await createServer({
  root: 'frontend',
  server: {
    host,
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:3000'
    }
  }
});
app.listen(3000, host, () => console.log('API TeamUp http://127.0.0.1:3000/api/state'));
await web.listen();
web.printUrls();
