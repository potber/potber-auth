import type { RequestHandler } from './$types';

/** Used to check whether the service is running. */
export const GET: RequestHandler = () => Response.json({ status: 'OK' });
