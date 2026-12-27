/**
 * Used by
 * @type {import('./$types').RequestHandler}
 * */
export function GET() {
	return Response.json({ status: 'OK' });
}
