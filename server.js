import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { intakeHandler, leadHandler, makeRateLimiter } from './src/api/handlers.js';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/plain', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const limit = makeRateLimiter({ limit: 20 });
const server = http.createServer(async (req, res) => {
    const send = (s, b, t = 'application/json') => {
        res.writeHead(s, { 'content-type': t });
        res.end(Buffer.isBuffer(b) || typeof b === 'string' ? b : JSON.stringify(b));
    };
    const url = req.url || '/';
    if (url.startsWith('/api/')) {
        if (req.method !== 'POST')
            return send(405, { error: 'method not allowed' });
        if (!limit(req.socket.remoteAddress || 'unknown'))
            return send(429, { error: 'rate limited' });
        let raw = '';
        for await (const c of req) {
            raw += c;
            if (raw.length > 10000)
                return send(413, { error: 'too large' });
        }
        let body = {};
        try {
            body = JSON.parse(raw || '{}');
        }
        catch {
            return send(400, { error: 'bad json' });
        }
        const r = url === '/api/intake' ? await intakeHandler(body)
            : url === '/api/lead' ? await leadHandler(body)
                : { status: 404, json: { error: 'not found' } };
        return send(r.status, r.json);
    }
    let pathname;
    try {
        pathname = decodeURIComponent(url.split('?')[0]);
    }
    catch {
        return send(400, 'bad request', 'text/plain');
    }
    const file = path.resolve(root, pathname === '/' ? 'index.html' : `.${pathname}`);
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
        return send(404, 'not found', 'text/plain');
    send(200, fs.readFileSync(file), types[path.extname(file)] || 'application/octet-stream');
});
if (import.meta.url === `file://${process.argv[1]}`) {
    const port = process.env.PORT || 3000;
    server.listen(port, () => console.log('Meterline on', port));
}
export default server;
