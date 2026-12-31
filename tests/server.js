import { createServer } from 'node:http';
import { server } from './msw/index.js';

// Requests that are not mocked must never reach a real server
server.listen({ onUnhandledFrame: 'error' });

// Loaded this way because the file only exists after a build
const { handler } = await import(new URL('../build/handler.js', import.meta.url).href);

// Node only writes the coverage on a regular exit
process.on('SIGTERM', () => process.exit());

const port = Number(process.env.TEST_PORT ?? 4173);
createServer(handler).listen(port);
console.log(`Test Server is listening on port ${port}.`);
