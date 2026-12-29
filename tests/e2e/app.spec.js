import { expect, test } from '@playwright/test';

function futureIso(hoursFromNow) {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

async function setupMocks(page, scenario) {
  await page.route('https://accounts.google.com/gsi/client', route => {
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `
        window.google = {
          accounts: {
            oauth2: {
              revoke: function(_token, cb) { if (cb) cb(); },
              initTokenClient: function(cfg) {
                return {
                  requestAccessToken: function() {
                    var next = (window.__mockAuthQueue || []).shift();
                    if (!next) return;
                    if (next.type === 'error') {
                      setTimeout(function() { cfg.error_callback({ type: next.code }); }, 10);
                    } else if (next.type === 'token') {
                      setTimeout(function() { cfg.callback({ access_token: next.token }); }, 10);
                    }
                  }
                };
              }
            }
          }
        };
      `
    });
  });

  await page.route('https://www.googleapis.com/youtube/v3/**', async route => {
    const url = new URL(route.request().url());
    const auth = route.request().headers().authorization || '';
    const token = auth.replace(/^Bearer\s+/i, '');
    const result = scenario(url, token);
    await route.fulfill({
      status: result.status ?? 200,
      contentType: 'application/json',
      body: JSON.stringify(result.body)
    });
  });
}

test('sample mode, sign-in, two channels, refresh, quota error, and sign out', async ({ page }) => {
  let failQuota = false;

  await setupMocks(page, (url, token) => {
    if (failQuota) {
      return {
        status: 403,
        body: { error: { errors: [{ reason: 'quotaExceeded' }] } }
      };
    }

    if (url.pathname.endsWith('/channels')) {
      if (token === 'tok-1') {
        return {
          body: {
            items: [
              {
                id: 'UC_ONE',
                snippet: { title: 'Channel One' },
                contentDetails: { relatedPlaylists: { uploads: 'UU_ONE' } }
              }
            ]
          }
        };
      }
      return {
        body: {
          items: [
            {
              id: 'UC_TWO',
              snippet: { title: 'Channel Two' },
              contentDetails: { relatedPlaylists: { uploads: 'UU_TWO' } }
            }
          ]
        }
      };
    }

    if (url.pathname.endsWith('/playlistItems')) {
      const id = url.searchParams.get('playlistId') === 'UU_ONE' ? 'vid1' : 'vid2';
      return { body: { items: [{ contentDetails: { videoId: id } }] } };
    }

    if (url.pathname.endsWith('/videos')) {
      const id = url.searchParams.get('id');
      return {
        body: {
          items: [
            {
              id,
              snippet: {
                title: id === 'vid1' ? 'First Scheduled Video' : 'Second Scheduled Video',
                thumbnails: { medium: { url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` } }
              },
              status: { publishAt: futureIso(id === 'vid1' ? 4 : 6) }
            }
          ]
        }
      };
    }

    return { status: 404, body: {} };
  });

  await page.addInitScript(() => {
    window.__mockAuthQueue = [
      { type: 'token', token: 'tok-1' },
      { type: 'token', token: 'tok-2' }
    ];
  });

  await page.goto('/');
  await page.waitForFunction(() => Boolean(window.google?.accounts?.oauth2?.initTokenClient));
  await expect(page.getByText('Sample data — sign in to see yours.')).toBeVisible();
  await expect(page.getByText(/read-only/i)).toBeVisible();

  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(page.getByText('Loaded Channel One: 1 scheduled')).toBeVisible();
  await expect(page.getByText('First Scheduled Video')).toBeVisible();

  await page.getByRole('button', { name: 'Add another channel' }).click();
  await expect(page.getByText('Loaded Channel Two: 1 scheduled')).toBeVisible();
  await expect(page.getByText('Second Scheduled Video')).toBeVisible();

  // Refresh succeeds
  await page.getByRole('button', { name: 'Refresh scheduled videos' }).click();
  await expect(page.getByText('Refreshed 2 channel(s): 2 scheduled.')).toBeVisible();

  // Quota error stops refresh and preserves loaded videos
  failQuota = true;
  await page.getByRole('button', { name: 'Refresh scheduled videos' }).click();
  await expect(page.getByText('Daily limit reached. Please try again later.')).toBeVisible();
  await expect(page.getByText('First Scheduled Video')).toBeVisible();
  await expect(page.getByText('Second Scheduled Video')).toBeVisible();

  // Sign out clears tokens & real events and returns to sample mode
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByText('Signed out. Showing sample data.')).toBeVisible();
  const tokenKey = await page.evaluate(() => sessionStorage.getItem('postcalendar_tokens_v1'));
  expect(tokenKey).toBeNull();
});

test('error handling and in-app clean-URL navigation', async ({ page }) => {
  await setupMocks(page, () => ({ body: { items: [] } }));
  await page.addInitScript(() => {
    window.__mockAuthQueue = [
      { type: 'error', code: 'popup_closed' },
      { type: 'token', token: 'tok-empty' }
    ];
  });

  await page.goto('/');
  await page.waitForFunction(() => Boolean(window.google?.accounts?.oauth2?.initTokenClient));
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(page.getByText('Sign-in popup was closed before finishing.')).toBeVisible();

  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(page.getByText(/no YouTube channel/i)).toBeVisible();

  await page.getByRole('link', { name: 'Privacy Policy' }).first().click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign-in help' }).click();
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { name: 'Sign-in Help' })).toBeVisible();

  await page.getByRole('link', { name: 'FAQ' }).click();
  await expect(page).toHaveURL(/\/faq$/);
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/help$/);
});
