// Keep the two public demo forms on one intake endpoint. Never forward cookies.
const endpoint = 'https://irg-security.koomen-ted.chatgpt.site/api/inquiries'
export default async function receive(request) {
  if (request.method !== 'POST') return new Response('Demo inquiries require POST.', { status: 405, headers: { Allow: 'POST' } })
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return new Response(null, {status: 403})
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return new Response(null, {status: 415})
  if (Number(request.headers.get('content-length')) > 4096) return new Response(null, {status: 413})
  const data = await request.json().catch(() => null)
  if (!data || data.website !== '' || !['name','email','location','property'].every(k => typeof data[k] === 'string' && data[k].trim() && data[k].length <= 180)) return new Response(null, {status: 400})
  const {name, email, location, property} = data
  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({name, email, location, property, website:''}),
      signal: AbortSignal.timeout(8000)
    })
    if (result.status === 201 && (await result.json()).recorded === true) return Response.json({recorded: true}, {status: 201})
    return new Response(null, {status: result.status === 400 ? 400 : 502})
  } catch {
    return new Response(null, {status: 502})
  }
}
