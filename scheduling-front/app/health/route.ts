export function GET() {
  return Response.json({ status: 'ok', service: process.env.APP_NAME, version: process.env.APP_VERSION });
}
