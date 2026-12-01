import { defineMiddleware } from 'astro:middleware';
import { getVerifiedAdminSession } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminLogin = pathname === '/admin/login' || pathname === '/admin/login/';
  const isAdminApi = pathname.startsWith('/api/admin/');

  if (!isAdminPage && !isAdminApi) {
    return next();
  }

  const session = await getVerifiedAdminSession(context.request, context.cookies);

  if (isAdminLogin) {
    if (session.authenticated && session.isAdmin) {
      return context.redirect('/admin');
    }
    const response = await next();
    response.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
    return response;
  }

  if (!session.authenticated) {
    if (isAdminApi) {
      return new Response(JSON.stringify({ error: 'Authentication required.' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'private, no-store',
        },
      });
    }
    const nextUrl = encodeURIComponent(pathname);
    return context.redirect(`/admin/login?next=${nextUrl}`);
  }

  if (!session.isAdmin) {
    if (isAdminApi) {
      return new Response(JSON.stringify({ error: 'Forbidden: account is not in admin_users.' }), {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'private, no-store',
        },
      });
    }
    return context.redirect('/admin/login?error=unauthorized');
  }

  context.locals.adminUser = session.user;
  context.locals.supabase = session.supabase;

  const response = await next();
  response.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
  return response;
});
