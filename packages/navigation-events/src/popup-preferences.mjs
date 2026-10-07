const KEY = 'ls_event_popup_preference';
export const popupDay = (now = new Date()) => new Date(now.getTime() + 32400000).toISOString().slice(0, 10);
export function eventPopupSuppressed(now = new Date()) {
  try {
    const cookie = document.cookie.split('; ').find(value => value.startsWith(`${KEY}=`));
    const value = cookie ? decodeURIComponent(cookie.slice(KEY.length + 1)) : localStorage.getItem(KEY);
    return value === 'never' || value === popupDay(now);
  } catch { return false; }
}
export function saveEventPopupPreference(mode, now = new Date()) {
  const value = mode === 'never' ? 'never' : mode === 'today' ? popupDay(now) : '';
  try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch { /* Closing still works. */ }
  const domain = /(^|\.)literstella\.co\.kr$/.test(location.hostname) ? '; Domain=.literstella.co.kr' : '';
  try { document.cookie = `${KEY}=${encodeURIComponent(value)}; Path=/; SameSite=Lax; Max-Age=${value ? 34560000 : 0}${domain}${location.protocol === 'https:' ? '; Secure' : ''}`; } catch { /* Storage fallback. */ }
}
