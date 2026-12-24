// YouTube ad mitigation -- deliberately NOT network blocking (see README
// for why: YouTube serves ads from the same domains as real video content,
// making domain-based blocking both fragile and likely to break playback).
//
// IMPORTANT, learned the hard way while building this: clicking the "Skip
// Ad" button via skipBtn.click() does NOT work. Verified live against a
// real ad -- 100 synthetic clicks over 24 seconds had zero effect; the ad
// played out its full natural duration regardless. This is a hard browser
// security boundary, not a bug to fix: click()/dispatchEvent() always
// produce isTrusted:false events, and YouTube's handler evidently ignores
// those. No content-script technique can fake a real user click -- this is
// true in every browser, not just the one tested in.
//
// What DOES reliably work, verified live: setting video.playbackRate and
// video.muted. Property assignments aren't Events, so isTrusted doesn't
// apply to them -- confirmed the mute/unmute cycle fires correctly the
// instant the player's "ad-showing" class appears/clears. So the actual
// strategy here is to speed through ads at high playbackRate (a 30s ad
// finishes in under 2s) while muted, restoring normal speed/volume the
// moment real content resumes. The skip-button click is still attempted
// too, in case a future YouTube change ever makes it effective -- it's
// harmless either way -- but it is not what this feature depends on.
//
// Known risk (discussed before this was built): YouTube's player markup
// changes periodically, and the ad-state detection below can silently stop
// working when it does -- no error, it just quietly stops helping. Verified
// against YouTube's live markup as of writing: #movie_player gets classes
// "ad-showing"/"ad-interrupting" while an ad plays.

// Prime Video (primevideo.com, amazon.*/gp/video, amazon.*/*/dp/ video pages)
// uses the same strategy: while the player's ad-time indicator ("Ad 1 of 2")
// is on screen, mute and speed up the video, then restore the moment it is
// gone. There is no network blocking -- Prime stitches ads into the same
// stream as the show. NOT verified against live Prime markup (written
// without access to an Amazon account); selectors are best-effort and may need
// adjusting, same caveat as YouTube above.

(function () {
  const api = window.browser || window.chrome;
  const IS_PRIME = /(^|\.)primevideo\.com$/.test(location.hostname) || /(^|\.)amazon\.[a-z.]+$/.test(location.hostname);
  const PRIME_AD_SELECTOR = ".atvwebplayersdk-adtimeindicator-text, .atvwebplayersdk-ad-timer, .atvwebplayersdk-adtimeindicator-container, [class*='adTimeIndicator'], [class*='AdTimeIndicator'], [class*='ad-timer'], [class*='adTimer'], [class*='AdTimer'], [class*='ad-badge'], [class*='adBadge']";
  // Text of the ad indicator, e.g. "Ad 1 of 2", "Ad 0:25", "Ads: 1 of 3".
  const PRIME_AD_TEXT = /^\s*ads?\b[\s:·•\-–]*(\d|$)/i;
  const PRIME_VIDEO_SELECTOR = "video";

  const SKIP_SELECTOR = ".ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern";
  const AD_SHOWING_CLASSES = ["ad-showing", "ad-interrupting"];
  const AD_PLAYBACK_RATE = 16;
  const MAX_ALTERED_MS = 90000; // safety net: never leave real content sped-up/muted because a stale class never cleared

  let enabled = false;
  let altered = false; // true while we've changed rate/mute for an ad
  let alteredAt = 0;
  let previousMuted = false;
  let previousRate = 1;

  const STATE_KEYS = ["youtubeAdSkip", "pausedDomains", "primeAdSpeed"];
  // Prime Video ad speed: 1 = current speed (16x), 2 = double, 3 = triple, 4 = quadruple.
  let primeSpeedMult = 1;

  function computeEnabled(state) {
    const paused = (state.pausedDomains || []).includes(location.hostname);
    return state.youtubeAdSkip !== false && !paused;
  }

  let alteredVideo = null;

  function restore() {
    const video = alteredVideo || document.querySelector("#movie_player video");
    alteredVideo = null;
    if (video) {
      video.muted = previousMuted;
      video.playbackRate = previousRate;
    }
    altered = false;
  }

  function applyState(state) {
    enabled = computeEnabled(state);
    const m = Number(state.primeAdSpeed);
    primeSpeedMult = m >= 1 && m <= 4 ? Math.floor(m) : 1;
    if (!enabled && altered) restore();
  }

  api.storage.local.get(STATE_KEYS).then(applyState);
  api.storage.onChanged.addListener((_changes, area) => {
    if (area !== "local") return;
    api.storage.local.get(STATE_KEYS).then(applyState);
  });

  // offsetParent is null for position:fixed elements (Prime's player overlay
  // uses them), so test real visibility via client rects instead.
  function isShown(el) {
    if (!el || !el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0";
  }

  function primeAdShowing() {
    // Prime shows the countdown (e.g. "1:19") in its own element, separate
    // from the "Ad" label, so check it first.
    for (const n of document.querySelectorAll(".atvwebplayersdk-ad-timer-remaining-time")) {
      const m = (n.textContent || "").trim().match(/^(\d+):(\d{2})$/);
      if (m && (+m[1] > 0 || +m[2] > 0) && isShown(n)) return true;
    }
    const nodes = document.querySelectorAll(PRIME_AD_SELECTOR);
    for (const n of nodes) {
      if (!isShown(n)) continue;
      const t = (n.textContent || "").trim();
      // Class-name hits can be empty containers or unrelated; require ad-like text.
      if (t && t.length < 60 && PRIME_AD_TEXT.test(t)) return true;
    }
    // Fallback: Prime's class names change often, so also look at small leaf
    // elements inside any player SDK container whose text looks like an ad
    // indicator. Throttled because it scans more nodes.
    const now = Date.now();
    if (now - lastScan < 500) return lastScanResult;
    lastScan = now;
    lastScanResult = false;
    const leaves = document.querySelectorAll("[class*='atvwebplayersdk'] span, [class*='atvwebplayersdk'] div, [class*='webPlayer'] span, [class*='webPlayer'] div");
    for (const n of leaves) {
      if (n.children.length) continue;
      const t = (n.textContent || "").trim();
      if (t && t.length < 40 && PRIME_AD_TEXT.test(t) && isShown(n)) { lastScanResult = true; break; }
    }
    return lastScanResult;
  }

  let lastScan = 0;
  let lastScanResult = false;

  // Prime can have several <video> elements; act on the one that is playing
  // and largest, which is the one on screen.
  function primeVideo() {
    let best = null;
    let bestArea = 0;
    for (const v of document.querySelectorAll(PRIME_VIDEO_SELECTOR)) {
      const r = v.getBoundingClientRect();
      const area = r.width * r.height;
      if (area > bestArea) { best = v; bestArea = area; }
    }
    return best;
  }

  function primeTick() {
    const adShowing = primeAdShowing();
    const video = (altered && alteredVideo) || primeVideo();
    if (!video) return;
    if (adShowing) {
      if (!altered) {
        previousMuted = video.muted;
        previousRate = video.playbackRate;
        alteredVideo = video;
        altered = true;
        alteredAt = Date.now();
      } else if (Date.now() - alteredAt > MAX_ALTERED_MS) {
        restore();
        return;
      }
      // Re-assert every tick: Prime's player resets rate/mute on its own.
      video.muted = true;
      // Multiplied rate can exceed the browser limit and throw, so fall back
      // to the base rate if the higher one is rejected.
      try { video.playbackRate = AD_PLAYBACK_RATE * primeSpeedMult; } catch (_e) {
        try { video.playbackRate = AD_PLAYBACK_RATE; } catch (_e2) { /* player may clamp or reject */ }
      }
      // Prime may cap the rate, so also jump a short ad (< 3 min) to its end.
      // The length guard keeps this from ever seeking the real show.
      const d = video.duration;
      if (isFinite(d) && d > 1 && d < 180 && video.currentTime < d - 0.5) {
        try { video.currentTime = d - 0.25; } catch (_e) { /* ignore */ }
      }
    } else if (altered) {
      restore();
    }
  }

  function tick() {
    if (!enabled) return;
    if (IS_PRIME) { primeTick(); return; }

    const player = document.getElementById("movie_player");
    if (!player) return;

    // Best-effort, not load-bearing -- see file header. Kept because it's
    // free and harmless even though it isn't what actually gets you
    // through the ad.
    const skipBtn = player.querySelector(SKIP_SELECTOR);
    if (skipBtn && skipBtn.offsetParent !== null && !skipBtn.disabled) {
      skipBtn.click();
    }

    const video = player.querySelector("video");
    if (!video) return;

    const adShowing = AD_SHOWING_CLASSES.some((c) => player.classList.contains(c));

    if (adShowing) {
      if (!altered) {
        previousMuted = video.muted;
        previousRate = video.playbackRate;
        video.muted = true;
        video.playbackRate = AD_PLAYBACK_RATE;
        altered = true;
        alteredAt = Date.now();
      } else if (Date.now() - alteredAt > MAX_ALTERED_MS) {
        restore(); // stale "ad-showing" class safety net
      }
    } else if (altered) {
      restore();
    }
  }

  // Plain polling rather than MutationObserver: #movie_player persists
  // across YouTube's in-app SPA navigation between videos, so re-querying
  // it fresh each tick (instead of caching a reference) naturally survives
  // navigation too, and a cheap 250ms class-check poll is simpler and more
  // robust than reasoning about which mutations to watch for.
  setInterval(tick, IS_PRIME ? 100 : 250);
})();
