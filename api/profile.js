import { jfetch, send, rateLimited, parseUsername, extractUserId, assetThumbs, groupThumbs, universeThumbs, assetDetail, pool } from '../lib/roblox.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁，請稍後再試' });
  const raw = typeof req.query?.username === 'string' ? req.query.username : '';
  let user = null;
  const idFromLink = extractUserId(raw);
  try {
    if (idFromLink) {
      const r = await jfetch(`https://users.roblox.com/v1/users/${idFromLink}`);
      if (r.ok) user = r.body;
      else if (r.status !== 404) return send(res, 502, { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true });
    } else {
      const username = parseUsername(raw);
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return send(res, 400, { error: 'username 格式不正確（3–20 字，英數字與底線）' });
      const r = await jfetch('https://users.roblox.com/v1/usernames/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }) });
      // 上游失敗不能誤報查無帳號
      if (!r.ok || !Array.isArray(r.body?.data)) return send(res, 502, { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true });
      user = r.body.data[0] || null;
      if (user) { const d = await jfetch(`https://users.roblox.com/v1/users/${user.id}`); if (d.ok) user = { ...user, ...d.body }; }
    }
    if (!user || !Number.isSafeInteger(Number(user.id))) return send(res, 404, { error: '找不到這個帳號，請確認名稱拼字是否正確。' });
    const id = user.id;
    const [desc, history, friends, followers, following, groupsR, avatarR, wearingR, outfitsR, gamesR, canViewR, presenceR, headshotR, fullR] = await Promise.all([
      jfetch(`https://users.roblox.com/v1/users/${id}/description`).catch(() => null),
      jfetch(`https://users.roblox.com/v1/users/${id}/username-history?limit=100&sortOrder=Desc`).catch(() => null),
      jfetch(`https://friends.roblox.com/v1/users/${id}/friends/count`).catch(() => null),
      jfetch(`https://friends.roblox.com/v1/users/${id}/followers/count`).catch(() => null),
      jfetch(`https://friends.roblox.com/v1/users/${id}/followings/count`).catch(() => null),
      jfetch(`https://groups.roblox.com/v2/users/${id}/groups/roles`).catch(() => null),
      jfetch(`https://avatar.roblox.com/v1/users/${id}/avatar`).catch(() => null),
      jfetch(`https://avatar.roblox.com/v1/users/${id}/currently-wearing`).catch(() => null),
      jfetch(`https://avatar.roblox.com/v1/users/${id}/outfits?page=1&itemsPerPage=50`).catch(() => null),
      jfetch(`https://games.roblox.com/v2/users/${id}/games?accessFilter=Public&limit=50&sortOrder=Asc`).catch(() => null),
      jfetch(`https://inventory.roblox.com/v1/users/${id}/can-view-inventory`).catch(() => null),
      jfetch('https://presence.roblox.com/v1/presence/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userIds: [id] }) }).catch(() => null),
      jfetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png`).catch(() => null),
      jfetch(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${id}&size=420x420&format=Png`).catch(() => null),
    ]);
    const groups = (Array.isArray(groupsR?.body?.data) ? groupsR.body.data : []).filter(g => g?.group && g?.role).map(g => ({ id: g.group.id, name: g.group.name, memberCount: g.group.memberCount, verified: g.group.hasVerifiedBadge, role: g.role.name, rank: g.role.rank, owned: g.role.rank === 255 }));
    const wearingIds = Array.isArray(wearingR?.body?.assetIds) ? wearingR.body.assetIds : [];
    const [wearingDetails, wearingThumbs, gThumbs] = await Promise.all([
      pool(wearingIds, 12, x => assetDetail(x)), assetThumbs(wearingIds), groupThumbs(groups.map(g => g.id)),
    ]);
    const gamesRaw = gamesR?.body?.data || [];
    let games = gamesRaw.map(g => ({ id: g.id, name: g.name, visits: g.placeVisits ?? null, created: g.created, updated: g.updated }));
    // enrich game stats
    if (games.length) {
      const stats = await jfetch(`https://games.roblox.com/v1/games?universeIds=${games.map(g => g.id).join(',')}`).catch(() => null);
      const byId = Object.fromEntries((stats?.body?.data || []).map(g => [g.id, g]));
      games = games.map(g => ({ ...g, playing: byId[g.id]?.playing ?? null, favorites: byId[g.id]?.favoritedCount ?? null, visits: byId[g.id]?.visits ?? g.visits }));
      const gt = await universeThumbs(games.map(g => g.id));
      games.forEach(g => g.thumb = gt[g.id] || null);
    }
    groups.forEach(g => g.thumb = gThumbs[g.id] || null);
    send(res, 200, {
      user: { id, name: user.name, displayName: user.displayName, created: user.created, isBanned: !!user.isBanned, hasVerifiedBadge: !!user.hasVerifiedBadge, description: desc?.body?.description ?? null },
      headshot: headshotR?.body?.data?.[0]?.imageUrl || null,
      avatarFull: fullR?.body?.data?.[0]?.imageUrl || null,
      previousNames: (history?.body?.data || []).map(x => x.name),
      counts: { friends: friends?.body?.count ?? null, followers: followers?.body?.count ?? null, following: following?.body?.count ?? null },
      groups, games,
      avatar: avatarR?.body ? { type: avatarR.body.playerAvatarType, scales: avatarR.body.scales, bodyColors: avatarR.body.bodyColors, emotes: avatarR.body.emotes || [] } : null,
      wearing: wearingIds.map((wid, i) => ({ ...(wearingDetails[i] || { id: wid }), thumb: wearingThumbs[wid] || null })),
      outfits: (outfitsR?.body?.data || []).map(o => ({ id: o.id, name: o.name })),
      canViewInventory: canViewR?.body?.canView ?? null,
      presence: presenceR?.body?.userPresences?.[0] ? { type: presenceR.body.userPresences[0].userPresenceType, lastLocation: presenceR.body.userPresences[0].lastLocation } : null,
      fetchedAt: new Date().toISOString(),
    });
  } catch (e) { console.error('[profile]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true }); }
}
