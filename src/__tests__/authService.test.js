import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => store.clear(),
    _keys: () => [...store.keys()]
  };
}

describe('authService security', () => {
  let mockSessionStorage;
  let mockLocalStorage;
  let gisConfig;
  let revokeMock;

  beforeEach(() => {
    vi.resetModules();
    mockSessionStorage = createMemoryStorage();
    mockLocalStorage = createMemoryStorage();
    gisConfig = null;
    revokeMock = vi.fn();

    vi.stubGlobal('sessionStorage', mockSessionStorage);
    vi.stubGlobal('localStorage', mockLocalStorage);
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('window', {
      google: {
        accounts: {
          oauth2: {
            initTokenClient: (config) => {
              gisConfig = config;
              return { requestAccessToken: vi.fn() };
            },
            revoke: revokeMock
          }
        }
      }
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('removes legacy postcalendar_tokens_v1 on load and never stores tokens', async () => {
    mockSessionStorage.setItem('postcalendar_tokens_v1', JSON.stringify({ UC1: 'old-token' }));

    const auth = await import('../services/authService.js');
    expect(mockSessionStorage.getItem('postcalendar_tokens_v1')).toBeNull();

    auth.rememberChannelToken('UC1', 'mem-only-token');
    expect(auth.getChannelToken('UC1')).toBe('mem-only-token');
    expect(mockSessionStorage._keys()).toEqual([]);
    expect(mockLocalStorage._keys()).toEqual([]);

    auth.revokeAllTokens();
    expect(auth.getChannelToken('UC1')).toBeNull();
    expect(revokeMock).toHaveBeenCalledWith('mem-only-token', expect.any(Function));
  });

  it('ignores late callbacks after cancelPendingAuth and allows retry', async () => {
    const auth = await import('../services/authService.js');
    const firstOnToken = vi.fn();
    const firstOnError = vi.fn();

    expect(
      auth.requestAccessToken({
        clientId: 'test-client.apps.googleusercontent.com',
        onToken: firstOnToken,
        onError: firstOnError
      })
    ).toBe(true);

    // Simulate popup closing without callback and user returning focus.
    auth.cancelPendingAuth();
    gisConfig.callback({ access_token: 'late-token' });
    gisConfig.error_callback({ type: 'popup_closed' });

    expect(firstOnToken).not.toHaveBeenCalled();
    expect(firstOnError).not.toHaveBeenCalled();

    // Retry must succeed with fresh callbacks.
    const secondOnToken = vi.fn();
    const secondOnError = vi.fn();
    expect(
      auth.requestAccessToken({
        clientId: 'test-client.apps.googleusercontent.com',
        onToken: secondOnToken,
        onError: secondOnError
      })
    ).toBe(true);

    gisConfig.callback({ access_token: 'fresh-token' });
    expect(secondOnToken).toHaveBeenCalledWith('fresh-token');
    expect(secondOnError).not.toHaveBeenCalled();
    expect(mockSessionStorage._keys()).toEqual([]);
    expect(mockLocalStorage._keys()).toEqual([]);
  });

  it('clears forgotten channel token from memory without touching storage', async () => {
    const auth = await import('../services/authService.js');
    auth.rememberChannelToken('UC1', 'tok-1');
    auth.rememberChannelToken('UC2', 'tok-2');

    auth.forgetChannelToken('UC1');
    expect(auth.getChannelToken('UC1')).toBeNull();
    expect(auth.getChannelToken('UC2')).toBe('tok-2');
    expect(mockSessionStorage._keys()).toEqual([]);
    expect(mockLocalStorage._keys()).toEqual([]);
  });
});
