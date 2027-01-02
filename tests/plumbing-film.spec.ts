import { test, expect } from "@playwright/test";

// Issue #257 (follow-up to #250): Alex, 6 Dec 2026 — "the video isn't; I
// think it could be more visible... the video should be more clear that
// this is the video." Before play, the frame shows only a poster, a play
// button and a duration badge (no native controls); pressing play reveals
// controls and hides that overlay. This is the one genuinely behavioral
// piece of this work order (everything else is layout/visual, proven by
// screenshot per the `landing-page` skill) — covered here instead of by a
// screenshot since it is a state transition, not a static look.

const FILMS = [
  { anchor: "#film-orders", track: "plumbing-film-play-orders", poster: "/plumbing/poster-orders.jpg" },
  { anchor: "#film-operations", track: "plumbing-film-play-operations", poster: "/plumbing/poster-operations.jpg" },
];

for (const { anchor, track, poster } of FILMS) {
  test(`${anchor}: shows a play button and duration badge, no controls, until pressed`, async ({
    page,
  }) => {
    await page.goto("/plumbing");
    const block = page.locator(anchor);
    const video = block.locator("video");
    const playButton = block.locator(`[data-track="${track}"]`);

    await expect(playButton).toBeVisible();
    await expect(block.locator(".sp-len")).toBeVisible();
    await expect(video).toHaveAttribute("poster", poster);
    // No native control bar before the first press.
    expect(await video.evaluate((el: HTMLVideoElement) => el.controls)).toBe(false);
  });

  test(`${anchor}: tapping the picture starts the (muted) video and reveals native controls`, async ({
    page,
  }) => {
    await page.goto("/plumbing");
    const block = page.locator(anchor);
    const video = block.locator("video");
    const playButton = block.locator(`[data-track="${track}"]`);

    // A tap on the corner of the picture, not only on the play mark.
    await playButton.click({ position: { x: 20, y: 20 } });

    await expect(video).toHaveJSProperty("controls", true);
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveJSProperty("paused", false);
    // The idle overlay (play button + badge) is gone once playback starts.
    await expect(playButton).toBeHidden();
  });
}
