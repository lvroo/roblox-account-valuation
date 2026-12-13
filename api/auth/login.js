// GET /api/auth/login — start Roblox OAuth (authorization code + PKCE).
import { robloxConfigured, redirectUri, oauthBase, makePending, setCookie } from '../_auth.js';
import { ipHash, rateHit } from '../_records.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    return res.end('method not allowed');
  }
  if (!robloxConfigured()) {
    res.statusCode = 302;
    res.setHeader('location', '/?login=unconfigured');
    return res.end();
  }
  if (rateHit('auth-login:' + ipHash(req), 30, 60000)) {
    res.statusCode = 429;
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.end('請求太頻繁，請稍後再試');
  }
  const pending = makePending();
  setCookie(res, pending.cookie);
  const url = new URL(oauthBase() + '/oauth/v1/authorize');
  url.searchParams.set('client_id', process.env.ROBLOX_CLIENT_ID);
  url.searchParams.set('redirect_uri', redirectUri());
  url.searchParams.set('scope', 'openid profile');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', pending.state);
  url.searchParams.set('nonce', pending.nonce);
  url.searchParams.set('code_challenge', pending.challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  res.statusCode = 302;
  res.setHeader('location', url.toString());
  res.setHeader('cache-control', 'no-store');
  res.end();
}
