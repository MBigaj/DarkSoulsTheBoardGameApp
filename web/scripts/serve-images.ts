import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import type { Connect, Plugin } from 'vite';

const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4',
};

/**
 * The byte range a `Range` header asks for, as inclusive [start, end]; `null` without a header
 * (send the whole file) and `'invalid'` for a range the file can't satisfy (416). One range only:
 * browsers ask for one, and a multi-range request gets the whole file, which HTTP allows.
 */
export function byteRange(
  header: string | undefined,
  size: number,
): [start: number, end: number] | null | 'invalid' {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const [, from = '', to = ''] = match;
  if (from === '' && to === '') return 'invalid';
  if (from === '') {
    // Suffix range: the last n bytes.
    const length = Number(to);
    if (length === 0 || size === 0) return 'invalid';
    return [Math.max(0, size - length), size - 1];
  }
  const start = Number(from);
  const end = to === '' ? size - 1 : Math.min(Number(to), size - 1);
  if (start >= size || start > end) return 'invalid';
  return [start, end];
}

/**
 * Serves the store's images/ folder at /images in `vite dev` and `vite preview`, as nginx does
 * in the prod image. Card `art` keys resolve against it (VITE_IMAGE_BASE_URL). Honours `Range`,
 * which browsers use to load and seek video (Safari won't play an MP4 without it).
 */
export function serveImages(imagesDir: string): Plugin {
  const root = resolve(imagesDir);
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    const path = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
    const file = resolve(root, `.${path}`);
    const type = TYPES[extname(file).toLowerCase()];
    if (!type || !file.startsWith(root + sep)) {
      next();
      return;
    }
    stat(file).then(
      (info) => {
        if (!info.isFile()) {
          next();
          return;
        }
        res.setHeader('Content-Type', type);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'no-cache');
        const range = byteRange(req.headers.range, info.size);
        if (range === 'invalid') {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${String(info.size)}`);
          res.end();
          return;
        }
        if (range) {
          const [start, end] = range;
          res.statusCode = 206;
          res.setHeader(
            'Content-Range',
            `bytes ${String(start)}-${String(end)}/${String(info.size)}`,
          );
          res.setHeader('Content-Length', end - start + 1);
          if (req.method === 'HEAD') res.end();
          else createReadStream(file, { start, end }).pipe(res);
          return;
        }
        res.setHeader('Content-Length', info.size);
        if (req.method === 'HEAD') res.end();
        else createReadStream(file).pipe(res);
      },
      () => {
        res.statusCode = 404;
        res.end();
      },
    );
  };
  return {
    name: 'bonfire:serve-images',
    configureServer(server) {
      server.middlewares.use('/images', middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/images', middleware);
    },
  };
}
