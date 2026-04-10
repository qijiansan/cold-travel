export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  
  // Serve static assets directly
  if (url.pathname.startsWith('/assets/') || 
      url.pathname === '/vite.svg' || 
      url.pathname === '/china-map.json') {
    return env.ASSETS.fetch(request);
  }
  
  // Serve index.html for all other routes (SPA)
  return env.ASSETS.fetch(new URL('/index.html', request.url));
}