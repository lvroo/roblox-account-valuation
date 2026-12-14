import { jfetch, send, rateLimited, parseUsername, extractUserId, assetThumbs, groupThumbs, universeThumbs, assetDetail, pool, cached } from '../lib/roblox.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁，請稍後再試' });
  const raw = typeof req.query?.username === 'string' ? req.query.username : '';
  const idFromLink = extractUserId(raw);
  const username = idFromLink ? null : parseUsername(raw);
  if (!idFromLink && !/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return send(res, 400, { error: 'username 格式不正確（3–20 字，英數字與底線）' });
  }
  try {
    // 同帳號 60 秒內重查（重試／批次重複／單筆後批次）直接用快取，
    // 與 CDN s-maxage=60 一致；降級結果（庫存未公開／計數缺失）只快取
    // 10 秒，5xx 拋錯不快取（cached 會移除失敗條目），同時查詢去重。
    const key = 'profile:' + (idFromLink ? 'id:' + idFromLink : username.toLowerCase());
    const { status, obj } = await cached(key, 60000, async () => {
      const r = await buildProfile(idFromLink, username);
      if (r.status >= 500) throw new Error('profile upstream ' + r.status);
      return r;
    }, {
      shortTtlMs: 10000,
      shortenIf: r => r.status !== 200 || r.obj.canViewInventory === false ||
        r.obj.counts?.followers == null,
    });
    send(res, status, obj);
  } catch (e) { console.error('[profile]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true }); }
}

async function buildProfile(idFromLink, username) {
  let user = null;
  let detailP = null;
  {
    if (idFromLink) {
      const r = await jfetch(`https://users.roblox.com/v1/users/${idFromLink}`);
      if (r.ok) user = r.body;
      else if (r.status !== 404) return { status: 502, obj: { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true } };
    } else {
      const r = await jfetch('https://users.roblox.com/v1/usernames/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }) });
      // 上游失敗不能誤報查無帳號
      if (!r.ok || !Array.isArray(r.body?.data)) return { status: 502, obj: { error: '暫時查不到這個帳號，請稍後再試一次。', retryable: true } };
      user = r.body.data[0] || null;
      // detail（created/isBanned）與下方 14 路平行抓，不再串行等它
      if (user && Number.isSafeInteger(Number(user.id))) {
        detailP = jfetch(`https://users.roblox.com/v1/users/${user.id}`).catch(() => null);
      }
    }
    if (!user || !Number.isSafeInteger(Number(user.id)) || Number(user.id) <= 0) return { status: 404, obj: { error: '找不到這個帳號，請確認名稱拼字是否正確。' } };
    const id = user.id;
    const [detailR, desc, history, friends, followers, following, groupsR, avatarR, wearingR, outfitsR, gamesR, canViewR, presenceR, headshotR, fullR] = await Promise.all([
      detailP,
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
    if (detailR?.ok && detailR.body) user = { ...user, ...detailR.body };
    const groups = (Array.isArray(groupsR?.body?.data) ? groupsR.body.data : []).filter(g => g?.group && g?.role).map(g => ({ id: g.group.id, name: g.group.name, memberCount: g.group.memberCount, verified: g.group.hasVerifiedBadge, role: g.role.name, rank: g.role.rank, owned: g.role.rank === 255 }));
    const wearingIds = (Array.isArray(wearingR?.body?.assetIds) ? wearingR.body.assetIds : [])
      .filter(x => Number.isSafeInteger(Number(x)) && Number(x) > 0);
    const gamesRaw = Array.isArray(gamesR?.body?.data) ? gamesR.body.data : [];
    let games = gamesRaw.filter(g => g && g.id != null)
      .map(g => ({ id: g.id, name: g.name, visits: g.placeVisits ?? null, created: g.created, updated: g.updated }));
    // 穿戴明細／縮圖／群組圖／遊戲統計／遊戲圖全部平行（原遊戲統計與圖串行）
    const [wearingDetails, wearingThumbs, gThumbs, stats, gt] = await Promise.all([
      pool(wearingIds, 12, x => assetDetail(x)), assetThumbs(wearingIds), groupThumbs(groups.map(g => g.id)),
      games.length ? jfetch(`https://games.roblox.com/v1/games?universeIds=${games.map(g => g.id).join(',')}`).catch(() => null) : null,
      games.length ? universeThumbs(games.map(g => g.id)) : {},
    ]);
    if (games.length) {
      const byId = Object.fromEntries((Array.isArray(stats?.body?.data) ? stats.body.data : [])
        .filter(g => g && g.id != null).map(g => [g.id, g]));
      games = games.map(g => ({ ...g, playing: byId[g.id]?.playing ?? null, favorites: byId[g.id]?.favoritedCount ?? null, visits: byId[g.id]?.visits ?? g.visits, thumb: gt[g.id] || null }));
    }
    groups.forEach(g => g.thumb = gThumbs[g.id] || null);
    return { status: 200, obj: {
      user: { id, name: user.name, displayName: user.displayName, created: user.created, isBanned: !!user.isBanned, hasVerifiedBadge: !!user.hasVerifiedBadge, description: desc?.body?.description ?? null },
      headshot: typeof headshotR?.body?.data?.[0]?.imageUrl === 'string' ? headshotR.body.data[0].imageUrl : null,
      avatarFull: typeof fullR?.body?.data?.[0]?.imageUrl === 'string' ? fullR.body.data[0].imageUrl : null,
      previousNames: (Array.isArray(history?.body?.data) ? history.body.data : [])
        .map(x => x?.name).filter(x => typeof x === 'string'),
      counts: { friends: friends?.body?.count ?? null, followers: followers?.body?.count ?? null, following: following?.body?.count ?? null },
      groups, games,
      avatar: avatarR?.body ? { type: avatarR.body.playerAvatarType, scales: avatarR.body.scales, bodyColors: avatarR.body.bodyColors, emotes: avatarR.body.emotes || [] } : null,
      wearing: wearingIds.map((wid, i) => ({
        ...(wearingDetails[i] && !wearingDetails[i].__error ? wearingDetails[i] : { id: wid }),
        thumb: wearingThumbs[wid] || null,
      })),
      outfits: (Array.isArray(outfitsR?.body?.data) ? outfitsR.body.data : [])
        .filter(o => o && o.id != null).map(o => ({ id: o.id, name: o.name })),
      canViewInventory: canViewR?.body?.canView ?? null,
      presence: presenceR?.body?.userPresences?.[0] ? { type: presenceR.body.userPresences[0].userPresenceType, lastLocation: presenceR.body.userPresences[0].lastLocation } : null,
      fetchedAt: new Date().toISOString(),
    } };
  }
}
