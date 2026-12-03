// iOS gives an installed Home Screen app its own storage, separate from Safari. A deck built in a
// Safari tab would be invisible to the installed app, so the Planner warns until the app is installed.
export function isIos(nav = navigator) {
  const ua = nav.userAgent || '';
  const iPadOs = nav.platform === 'MacIntel' && nav.maxTouchPoints > 1; // iPadOS reports itself as a Mac
  return /iPhone|iPad|iPod/.test(ua) || iPadOs;
}

export function isInstalled(nav = navigator, win = window) {
  return nav.standalone === true || win.matchMedia?.('(display-mode: standalone)').matches === true;
}

export function shouldWarnInstall(nav = navigator, win = window) {
  return isIos(nav) && !isInstalled(nav, win);
}
