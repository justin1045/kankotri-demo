import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/noto-sans-gujarati';
import '@fontsource-variable/noto-serif-gujarati';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/plus-jakarta-sans';
import './styles.css';
import App from './App.jsx';
import { api } from './copy.js';

function resolveRoute() {
  const path = window.location.pathname;
  const studioMatch = path.match(/^\/studio\/([a-z0-9-]+)\/?$/);
  if (studioMatch) return { route: 'studio', slug: studioMatch[1] };
  const weddingMatch = path.match(/^\/w\/([a-z0-9-]+)\/?$/);
  if (weddingMatch) return { route: 'wedding', slug: weddingMatch[1] };
  if (path === '/') {
    window.history.replaceState(null, '', '/w/ek-j-dori');
    return { route: 'wedding', slug: 'ek-j-dori' };
  }
  return { route: 'wedding', slug: 'ek-j-dori' };
}

function readBoot() {
  const el = document.getElementById('boot');
  if (!el) return null;
  try {
    return JSON.parse(el.textContent);
  } catch {
    return null;
  }
}

function extractFragmentToken() {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return null;
  const raw = hash.slice(1);
  const params = new URLSearchParams(raw);
  const candidate = params.get('token') || (/^[\w-]{43}$/.test(raw) ? raw : null);
  return candidate && /^[\w-]{43}$/.test(candidate) ? candidate : null;
}

function Root() {
  const [{ route, slug }] = useState(resolveRoute);
  const [boot] = useState(readBoot);
  const [data, setData] = useState(() => boot || { wedding: null, story: null, inquiryMode: 'preview' });
  const [loading, setLoading] = useState(() => !boot);
  const [error, setError] = useState('');
  const pendingToken = useRef(null);

  const sync = useCallback(async () => {
    setError('');
    if (!data.wedding) setLoading(true);
    const token = route === 'wedding' ? pendingToken.current || extractFragmentToken() : null;
    if (token) {
      pendingToken.current = token;
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      try {
        await api(`/api/weddings/${slug}/session`, 'POST', { token });
        pendingToken.current = null;
      } catch (err) {
        if (err.code === 'expired' || err.code === 'invite') pendingToken.current = null;
        setError(err.code || 'expired');
      }
    }
    try {
      const fresh = await api(`/api/weddings/${slug}`);
      setData(fresh);
    } catch (err) {
      setError(prev => prev || err.code || 'unavailable');
    } finally {
      setLoading(false);
    }
  }, [route, slug]);

  useEffect(() => {
    if (!boot?.staticDemo) void sync();
  }, [boot, sync]);

  return (
    <App
      initialWedding={data.wedding}
      story={data.story}
      inquiryMode={data.inquiryMode}
      route={route}
      slug={slug}
      loading={loading}
      initError={error}
      authenticated={data.authenticated}
      staticDemo={boot?.staticDemo === true}
      onRetry={sync}
    />
  );
}

createRoot(document.getElementById('root')).render(<Root />);
