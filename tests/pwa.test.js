import { describe, it, expect } from 'vitest';
import { isIos, isInstalled, shouldWarnInstall } from '../src/lib/pwa.js';

const iphone = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 };
const ipadAsMac = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 };
const desktopMac = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 };
const windows = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 0 };
const win = (standalone) => ({ matchMedia: () => ({ matches: standalone }) });

describe('isIos', () => {
  it('detects iPhone', () => expect(isIos(iphone)).toBe(true));
  it('detects iPadOS posing as a Mac', () => expect(isIos(ipadAsMac)).toBe(true));
  it('does not flag a real Mac or Windows', () => {
    expect(isIos(desktopMac)).toBe(false);
    expect(isIos(windows)).toBe(false);
  });
});

describe('isInstalled', () => {
  it('uses navigator.standalone on iOS', () => expect(isInstalled({ ...iphone, standalone: true }, win(false))).toBe(true));
  it('uses the display-mode media query elsewhere', () => expect(isInstalled(windows, win(true))).toBe(true));
  it('is false in a normal browser tab', () => expect(isInstalled(iphone, win(false))).toBe(false));
});

describe('shouldWarnInstall', () => {
  it('warns on iPhone Safari tab', () => expect(shouldWarnInstall(iphone, win(false))).toBe(true));
  it('stays quiet once installed', () => expect(shouldWarnInstall({ ...iphone, standalone: true }, win(true))).toBe(false));
  it('stays quiet on desktop', () => expect(shouldWarnInstall(windows, win(false))).toBe(false));
});
