<p align="center">
  <a href="https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Windows.zip">
    <img alt="Download for Windows" src="https://img.shields.io/badge/%E2%AC%87%20%20DOWNLOAD%20FOR%20WINDOWS-0078D4?style=for-the-badge&logoColor=white" height="60">
  </a>
  &nbsp;
  <a href="https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Mac-Source.zip">
    <img alt="Download for Mac" src="https://img.shields.io/badge/%E2%AC%87%20%20DOWNLOAD%20FOR%20MAC-2ea44f?style=for-the-badge&logoColor=white" height="60">
  </a>
</p>

# Ad & Tracker Blocker (Safari Web Extension)

A personal-use Safari Web Extension for macOS that blocks ads, trackers, and
malware/phishing sites via `declarativeNetRequest`, with eight independently
toggleable categories (Ads, Trackers, Malware/Phishing, Annoyances,
Anti-Adblock, Custom rules, Pop-ups/Redirects, Referrer Privacy), real
cosmetic filtering (not just network blocking) plus a point-and-click element
picker for hiding anything else yourself, YouTube ad mitigation, a per-site
"pause" whitelist, settings export/import,
and a popup UI for managing it all. Built for local use through Xcode with a
free Apple ID — no paid Developer Program, no App Store.

## Downloads

You don't need the command line. Click the button for your system above, or
use the table below (always the latest release):

| System | Download | What it is |
| --- | --- | --- |
| Windows (Edge/Chrome) | [AdTrackerBlocker-Windows.zip](https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Windows.zip) | The extension, ready to load. No build step — see [`WindowsExtension/README-WINDOWS.md`](WindowsExtension/README-WINDOWS.md). |
| Mac (Safari) | [AdTrackerBlocker-Mac-Source.zip](https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Mac-Source.zip) | Xcode project + scripts + README. Build it yourself via Xcode (free, ~5 minutes, no paid account). See **Quick start (Mac / Safari)** below. |
| I want everything | [Whole repo (ZIP)](https://github.com/ygb4520-cmd/safariadblocker/archive/refs/heads/main.zip) | The full source of both versions. |

Unzip it somewhere permanent (not `Downloads`) and follow the Quick start for your system below.

_Maintainers: the download links above resolve to the newest GitHub Release. A release (with both zips attached) is built automatically when a tag named `v<version>` matching `WindowsExtension/manifest.json` is pushed, e.g. `v1.0.4`. Tags without the leading `v` (such as `1.00`) do not trigger the build, so they produce no downloadable files._

## Quick start (Windows — Edge or Chrome)

No Xcode, no signing, no build step. The Windows version is the same
extension, loaded straight into the browser.

1. Download [AdTrackerBlocker-Windows.zip](https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Windows.zip)
   (or use the **DOWNLOAD FOR WINDOWS** button at the top).
2. Right-click the zip > **Extract All...** and extract it somewhere permanent,
   e.g. `Documents\AdTrackerBlocker`. Not `Downloads` or a temp folder: the
   browser loads the extension from that folder, so if it is moved or deleted
   the extension stops working. The folder you load must be the one that
   contains `manifest.json`.
3. Open the extensions page:
   - **Edge:** go to `edge://extensions` and turn on **Developer mode**
     (bottom-left toggle).
   - **Chrome:** go to `chrome://extensions` and turn on **Developer mode**
     (top-right toggle).
4. Click **Load unpacked** and select the extracted folder. "Ad & Tracker
   Blocker" appears, already enabled.
5. Optional: click the puzzle-piece icon in the toolbar and pin the extension.
6. Click the toolbar icon, then open an ad-heavy site to confirm ads and
   trackers are blocked. Reload tabs that were already open.

Optional: a Task Scheduler job can refresh the filter rules daily (needs
Python 3). Details, troubleshooting, and the "This site is broken?" notes are
in [`WindowsExtension/README-WINDOWS.md`](WindowsExtension/README-WINDOWS.md).

## Quick start (Mac / Safari)

1. Open `Ad Tracker Blocker/Ad Tracker Blocker.xcodeproj` in Xcode, sign both
   targets with your free Apple ID ("Personal Team"), and build/run (**Cmd+R**).
2. In Safari, turn on **Settings > Advanced > Show features for web
   developers**, then **Develop > Allow Unsigned Extensions**.
3. Enable the extension in **Safari > Settings > Extensions**.
4. Click the toolbar icon and confirm ads/trackers are blocked on a test page.

Full details, troubleshooting, and how it all works internally are below.

## Known limitations (v1, by design)

- No iCloud sync of toggle/whitelist/custom-pattern state — it's local to
  this Mac via `chrome.storage.local`.
- No automatic filter-list updates by default — refreshing is a manual
  re-run of `convert_filterlists.py` followed by a rebuild, unless you opt
  into the daily `launchd` job described below.
- YouTube ad handling is speed-up + mute, not a true skip — see the
  **YouTube ad mitigation** section for why, and the real limitation that
  comes with it (YouTube's player markup can change and silently break it).

## Project layout

```
safariadblocker/
├── ExtensionSource/              # canonical extension source (edit these)
│   ├── manifest.json
│   ├── background.js             # service worker: all declarativeNetRequest logic
│   ├── content.js                 # cosmetic filtering, pop-up/redirect protection
│   ├── main-world.js              # page-world window.open guard (no inline script, CSP-safe)
│   ├── youtube-skip.js            # YouTube-only: ad speed-up/mute (see README section)
│   ├── popup.html / popup.css / popup.js
│   ├── elements.html / elements.js  # the hidden-elements manager view
│   ├── stats.html / stats.js      # the "How we're doing" view opened from the popup
│   ├── diagnose.html / diagnose.js / diagnose-core.js  # the "This site is broken?" diagnoser (core = pure, unit-tested logic)
│   ├── icons/                    # toolbar icons
│   └── rules/
│       ├── ads.json               # EasyList + Peter Lowe's list
│       ├── trackers.json          # EasyPrivacy
│       ├── malware.json           # URLhaus + phishing-filter
│       ├── annoyances.json        # uBlock Origin's cookie-notice + other-annoyances lists
│       ├── antiadblock.json       # EasyList's Adblock Warning Removal List
│       ├── fmhy.json              # FMHY "Unsafe sites" filterlist (own toggle)
│       ├── cosmetic.json          # ##/#@# element-hiding rules from all of the above
│       └── meta.json              # per-file "last updated" timestamps, for the popup's health line
├── Ad Tracker Blocker/            # the Xcode project (open this in Xcode)
│   ├── Ad Tracker Blocker.xcodeproj
│   ├── Ad Tracker Blocker/                  # SwiftUI container app
│   └── Ad Tracker Blocker Extension/        # Safari Web Extension target
│       └── Resources/             # COPY of ExtensionSource — see note below
├── WindowsExtension/               # COPY of ExtensionSource for Chrome/Edge, no build step
│   └── updater/                    # optional Windows Task Scheduler auto-update (PowerShell + a copy of the converter)
└── scripts/
    ├── convert_filterlists.py       # regenerates rules/*.json from all upstream sources
    ├── test_convert_filterlists.py  # automated tests for the parser functions above
    ├── test_diagnose_core.js        # Node tests for the diagnoser's rule matcher / ranking / guided test
    ├── test_background_rules.js     # Node tests: real background.js vs a fake browser API (referrer rule, exceptions, overlay)
    ├── check_xcode_resources.py     # fails if a Resources/ file isn't wired into the Xcode project
    └── generate_icons.py            # regenerates the toolbar icon PNGs
```

**Important:** the Xcode project was generated with Apple's
`safari-web-extension-converter --copy-resources`, which *copies*
`ExtensionSource/` into `Ad Tracker Blocker Extension/Resources/` rather than
referencing it in place, and `WindowsExtension/` is a separate copy too. If
you edit `ExtensionSource/` by hand later, copy your changes into both (or
just re-run `convert_filterlists.py` for the `rules/*.json` files, which
writes to all three locations automatically — see below; hand-edited `.js`
files still need a manual copy).

## Setup & Usage

### 1. Open the project in Xcode

```bash
open "Ad Tracker Blocker/Ad Tracker Blocker.xcodeproj"
```

#### Sign the app with your free Apple ID (no paid Developer Program needed)

1. In Xcode, go to **Xcode > Settings > Accounts**, click **+**, and add your
   Apple ID if it isn't there already. This creates a free "Personal Team".
2. Select the project in the navigator, then for **both** targets
   ("Ad Tracker Blocker" and "Ad Tracker Blocker Extension"):
   - Open the **Signing & Capabilities** tab.
   - Check **Automatically manage signing**.
   - Set **Team** to your personal team (your name, "(Personal Team)").
3. Build and run with **Cmd+R**. The first time, Xcode will prompt to
   register your device/team — accept it. The container app window opens;
   you can quit it once the extension is installed (the extension itself
   runs inside Safari, not inside this app).

A free personal team can only sign apps that run locally for development —
which is exactly what you want here.

#### Where the built app lives

Every build (Cmd+B or Cmd+R) also copies the finished, signed app into
`~/Applications` automatically — this is a Build post-action baked into the
Xcode scheme (see `Ad Tracker Blocker.xcodeproj/xcshareddata/xcschemes/`),
not something you need to set up. `~/Applications` is a stable folder Xcode
never touches; the raw output of a build normally lives under
`~/Library/Developer/Xcode/DerivedData/...`, which is scratch space Xcode
can delete or relocate at any time, and Safari can lose track of the
extension ("shows as not loaded") if it's still pointed there. Point Safari
at the `~/Applications` copy (step 3 below) and it'll always be the current
build, no manual copying needed.

If you ever end up with the extension showing twice in **Safari > Settings
> Extensions** with no way to tell which is which, it means an old copy of
the app is still sitting around somewhere (most often in DerivedData from
before this scheme existed) alongside the `~/Applications` one — Safari
lists a row per physical copy it's found, not per extension. Delete the
extra copy and relaunch Safari to clear the duplicate row.

### 2. Enable unsigned extensions in Safari

Personal-team (free) signed extensions aren't notarized, so Safari won't
load them unless you explicitly allow local/unsigned extensions:

1. Open **Safari > Settings > Advanced**, and turn on
   **"Show features for web developers"** (this reveals a Developer menu).
2. Open the new **Developer** menu in Safari's menu bar, and enable
   **"Allow Unsigned Extensions"**. (You'll need to redo this each time you
   relaunch Safari — it's a per-launch developer setting.)

### 3. Enable the extension in Safari

1. With the app built and run once from Xcode (step 1), open
   **Safari > Settings > Extensions**.
2. Check the box next to **"Ad & Tracker Blocker"** to enable it.
3. Safari will ask you to confirm — click **Turn On**.
4. Optionally pin its icon to the toolbar via the toolbar customization menu
   or the extensions puzzle-piece icon.

The container app's window (SwiftUI) has an **"Open Safari Extensions
Preferences…"** button that jumps straight to this screen if you'd rather
launch it from there.

### 4. Test that it's working

- Click the toolbar icon to open the popup. You should see nine toggles
  (**Ads**, **Trackers**, **Malware/Phishing**, **Annoyances**,
  **Anti-Adblock**, **Custom rules**, **Pop-ups/Redirects**, **YouTube Ad
  Skip**, **Referrer Privacy**), a **Pause on this site** toggle, a text box
  for custom patterns with a pattern counter underneath, and **Export
  settings** / **Import settings** buttons at the bottom.
- Turn on **Pause on this site**: the toolbar icon itself should switch to
  a grayed-out version; switch to a different, non-paused tab and confirm
  the icon goes back to normal.
- Click **Export settings**, confirm a `.json` file downloads, then click
  **Import settings** and pick that same file back — the popup should
  refresh with everything unchanged (a no-op round trip is the easiest way
  to confirm import/export both work without risking your real settings).
- Visit a page known to be full of ads/trackers (e.g. a news site) with all
  toggles on, then open Safari's **Develop > Show Web Inspector >
  Network** tab and reload — you should see many fewer third-party requests
  (doubleclick.net, google-analytics.com, etc.) compared to toggling Ads and
  Trackers off and reloading again.
- Turn **Trackers** off, reload, and confirm analytics requests reappear in
  the Network tab (crude but effective way to confirm the toggle does
  something).
- Add a custom pattern (e.g. `example.com`) in the popup, reload a page on
  that domain, and confirm it's blocked; remove it and confirm it loads
  again.
- Click **Pick element to hide**, hover over something on the page (you
  should see a red outline follow your cursor), click it (it should
  disappear immediately and a "Hide this element on this site?" bar should
  appear at the bottom), then click **Hide it**. Reload the page and
  confirm it's still hidden; open **Manage hidden elements**, find it in the list and click **Remove** to confirm it comes back.
- Turn on **Pause on this site** on a site you use daily and confirm nothing
  breaks that the blocker was previously interfering with (see the icon
  and badge check above for what "paused" looks like). Turn pause back off
  when done.

If nothing seems blocked at all, double check "Allow Unsigned Extensions" is
still on (Safari resets it on relaunch) and that the extension toggle in
Safari's Extensions settings is on.

## How it works / Architecture

### How the categories work

- **Ads** / **Trackers** / **Malware/Phishing** / **Annoyances** /
  **Anti-Adblock**: static `declarativeNetRequest` rulesets bundled at build
  time (`rules/ads.json` / `rules/trackers.json` / `rules/malware.json` /
  `rules/annoyances.json` / `rules/antiadblock.json`), toggled on/off via
  `chrome.declarativeNetRequest.updateEnabledRulesets`. Malware/Phishing is
  its own category (not folded into Ads) since it's a different kind of
  decision — sourced from [URLhaus](https://urlhaus.abuse.ch/) and
  [phishing-filter](https://gitlab.com/malware-filter/phishing-filter) via
  the [malware-filter](https://gitlab.com/malware-filter) project, both
  refreshed twice daily upstream. Annoyances (cookie-consent banners,
  newsletter/social overlays, etc.) is sourced from
  [uBlock Origin's own annoyances lists](https://github.com/uBlockOrigin/uAssets/tree/master/filters) —
  see **Adopting uBlock's lists without uBlock's scriptlet engine** below for
   why only some of uBlock's own list content could be used safely.
  Anti-Adblock is sourced from EasyList's own
  [Adblock Warning Removal List](https://github.com/easylist/antiadblockfilters) —
  it hides the *dismissible* "please disable your ad blocker" nags some
  sites show, not full lockouts that refuse to show content until you
  comply (a documented limitation of the upstream list itself, not
  something this extension adds on top).
- **Custom rules**: static rulesets are immutable once packaged into the
  extension — there's no API to append rules to a bundled `.json` file at
  runtime. So custom user patterns are implemented as **dynamic rules**
  (`chrome.declarativeNetRequest.updateDynamicRules`) instead, which the
  extension is free to add, remove, and toggle at any time. Functionally
  this behaves exactly like the third toggleable category the popup exposes
  — it's just implemented differently under the hood than the two static
  ones. See `background.js` for details.
- **Pause on this site**: adds a single high-priority dynamic `allow` rule
  scoped to the current tab's domain, which overrides every block rule
  (static or dynamic) regardless of which categories are enabled.
- **Referrer Privacy**: one more fixed dynamic rule — strips the `Referer`
  header on third-party **images, pings, fonts and stylesheets** only (not
  first-party requests, to avoid breaking same-origin referer checks, and not
  API/media/frame/script requests, which sites often need: the broader
  version of this rule stalled Amazon Music, found with the diagnoser below).
  Add a per-site exemption from the diagnoser if a site still needs it.
  Doesn't come from a downloaded filter list, so it's a plain
  `declarativeNetRequest` `modifyHeaders` rule rather than its own static
  ruleset.

**Custom-rule limit visibility**: the popup shows a live "N / 4999 patterns"
counter next to the custom-pattern list, and warns if you're over the limit
(patterns beyond it are silently dropped when synced to dynamic rules — see
`syncCustomDynamicRules` — previously with no warning anywhere).

**Settings export/import**: the popup's **Export settings** button downloads
your full current state (toggles, custom patterns, paused sites) as a
`.json` file; **Import settings** reads one back in. Import treats the file
as untrusted input — every field is individually type-checked in
`background.js`'s `IMPORT_STATE` handler before being applied, and anything
malformed or unrecognized is silently dropped rather than rejecting the
whole import over one bad field.

### Health visibility

A few things so you can tell the extension is actually working without
digging through logs:

- **Paused-state icon**: the toolbar icon itself switches to a grayed-out
  variant whenever the *current tab's* site is paused, so "did I leave this
  paused?" is answerable at a glance instead of having to open the popup.
  Updates automatically as you switch tabs or navigate. (There is
  deliberately no blocked-count number on the icon: one was tried and
  removed. `background.js` explicitly turns the browser's automatic badge
  count *off* on startup, since that setting persists across restarts and
  would otherwise stay on for installs that had it.)
- **"Rules updated" line in the popup**: shows how long ago the block lists
  were last successfully refreshed (e.g. "Rules updated 3 hrs ago"), read
  from `rules/meta.json` (written by `convert_filterlists.py`, see below).
  It shows the *oldest* of the tracked rule files' timestamps, not the
  newest — so if one category's refresh has been silently failing (see the
  self-healing check below) while the others keep updating fine, this line
  still reflects that and turns orange once it's more than 2 days stale.

### Cosmetic cleanup (closing the blank space left by blocked ads)

Network blocking alone stops an ad's request, but the page's own layout
often still reserves space for it, which shows up as a blank/white box.
There are two layers here now:

1. **Real cosmetic filtering** (`rules/cosmetic.json`): EasyList/EasyPrivacy
   contain `##selector` element-hiding lines alongside their network-block
   lines — the exact same per-site selectors uBlock Origin itself uses,
   authored and maintained by the filter-list authors, not guessed. The
   converter script parses these (including domain-scoped rules like
   `youtube.com##.masthead-ad` and `#@#` exceptions) into a JSON map of
   `{generic: [...], domains: {domain: [...]}, exceptions: {domain: [...]}}`.
   `content.js` fetches it once per page load, resolves it against the
   current hostname (checking the hostname and each of its parent domains,
   so a rule for `example.com` also applies on `sub.example.com`), and
   injects the matching selectors as chunked CSS (~200 selectors per rule,
   so one unsupported/invalid selector can only drop its own chunk, not the
   whole ruleset) scoped behind an `atb-hide-ads` class on `<html>`. Applied
   in the top frame only — ad-hiding rules target the main page, not each
   nested ad iframe, and this avoids redundant fetch/parse work on
   frame-heavy pages.
2. **Heuristic fallback** (`cosmetic.css` + `content.js`), for gaps the real
   filter data doesn't cover: `cosmetic.css` hides common generic ad-container
   patterns (`[id^="div-gpt-ad"]`, `ins.adsbygoogle`, known ad iframe hosts,
   anything with `aria-label="Advertisement"` -- this closes the blank gap a
   blocked ad tile otherwise leaves, e.g. in mlb.com's Popular carousel,
   etc.); `content.js` also collapses any `<img>`/`<iframe>`/`<embed>`/`<video>`
   that actually fails to load (plus its parent, if that parent exists solely
   to wrap it) and runs a periodic sweep that collapses empty containers sized
   like a standard IAB ad unit, and hides elements whose only content is an
   "ADVERTISEMENT"/"Sponsored" disclosure label (climbing to the enclosing
   slot, with guards so it can't swallow real article content).

Both layers are gated behind the same Ads/Trackers/pause state via the
`atb-hide-ads` class — if a page ever looks broken, turning off Ads/Trackers
or using Pause on this site removes it immediately. Neither layer is
perfect (the real filter data still won't cover every site, and the
heuristic layer is a heuristic), but between the two, coverage should be
close to what a mainstream ad blocker achieves for cosmetic hiding.

### "See how we're doing" and "Manage hidden elements" views

Both are links in the popup that swap the popup's own contents for another
page (`stats.html`, `elements.html`) with a **Back** link — not separate
windows. (They started as separate `windows.create` windows and were
changed to in-popup views.) They find out which site you're on by asking
`background.js` (`GET_STATE`'s `activeHostname`), since inside the popup
"the active tab of the current window" is the page you were looking at.

- **How we're doing**: each category's on/off state with its rule count and
  how long ago it was refreshed (from `rules/meta.json` — the popup's
  single "oldest file" line, broken out per file), plus counts of your own
  custom patterns, hidden elements, and paused sites.
- **Manage hidden elements**: your element-picker rules, each with a
  **Remove** button, and a **Show only this site** filter that's on by
  default (uncheck it to see every site's rules; rules match the same way
  `content.js` applies them, so a rule for `example.com` counts as "this
  site" on `sub.example.com` too).

**Why the element-picker button goes through `background.js`:** the popup's
JS context can be torn down by `window.close()` before an in-flight message
reaches the browser's messaging layer, silently dropping it. The button
messages `background.js` (long-lived), waits for its response, and only
then closes.

### Element picker (hide anything yourself, no CSS needed)

For whatever the two layers above don't catch, the popup's **Pick element to
hide** button lets you point-and-click your own hide rule directly on a
page, same idea as uBlock Origin's picker/zapper tool:

1. Click the button in the popup — it sends the page's content script a
   `START_ELEMENT_PICKER` message and closes itself (the popup can't reach
   into the page's DOM directly, and would just be in the way sitting on
   top of it).
2. Move your mouse over the page — content.js highlights whatever's under
   the cursor with a red outline (`document.elementFromPoint`, checked
   fresh on every `mousemove`).
3. Click the thing you want gone — it's hidden immediately (live preview)
   and a small confirm bar appears at the bottom of the page.
4. **Hide it** saves `{hostname, selector}` to `customCosmeticRules` in
   storage (sent to `background.js` as `ADD_CUSTOM_COSMETIC_RULE`) and the
   picker exits. **Cancel** (or Escape) restores the element and exits
   without saving anything.

   You can also press **Enter** to hide or **Escape** to cancel (while a pick
   is in progress these keys go to the picker only -- the page never sees
   them, so Escape won't also exit a site's fullscreen video). The bar's
   clicks are routed by screen coordinates from listeners registered on
   `window` at `document_start`, ahead of any the page adds -- on mlb.com a
   page-level handler swallowed clicks before they reached the buttons, so
   the bar used to be unclickable there (Enter/Escape and this routing are
   the fix).

Rules are per-site (matched against the current hostname and its parent
domains, same `hostnameSuffixes` logic as the real filter data). The popup's
**Manage hidden elements** link opens them in their own view
(`elements.html`) with a **Remove** button each and a **Show only this
site** filter that's on by default (uncheck it to see every site's rules);
they're included in settings export/import like everything else. Top frame
only — an element inside a nested iframe can't be picked directly, same
limitation as the real cosmetic-filter loading above.

**How the selector gets picked**, in priority order: a real `id` on the
clicked element, then real class names, then a short structural
(`tag:nth-of-type`) fallback path. "Real" here specifically excludes
CSS-in-JS/build-tool-generated names (`css-1a2b3c`, `sc-bZQynM`, and
similar patterns) via a heuristic in `looksAutoGenerated()` — those change
across reloads/deploys, so a selector built from one would likely stop
matching by your next visit. The heuristic is necessarily imperfect (there's
no way to know for certain from the string alone), but it catches the
common patterns; if a picked rule ever stops matching, just pick it again.

### "This site is broken?" (self-diagnoser, per-site fixes, undo)

When a site stalls or looks wrong, the popup's **This site is broken?** link
opens a page that explains what the extension did on that page and fixes it
for that one site. Everything it changes is a *site exception* that can be
undone.

**What it shows**
- **Requests that were blocked**: every request that failed to load, traced
  back to the list and rule that (probably) blocked it, grouped by the host
  the page was talking to, and ranked by how much the site looks like it
  *needed* it (same company as the site, a real data/media/script call, not
  telemetry-looking → "possibly needed"). Safari can't report which rule
  blocked a request, so `diagnose-core.js` re-implements declarativeNetRequest
  matching (`||`/`^`/`*` filters, resource types, third-party, initiator
  domains, priorities, allow-beats-block) and labels results **(likely)**.
  The page-side log comes from `content.js`: failed `<img>`/`<script>`/
  `<link>`/media/frame loads (capture-phase `error` events) plus failed
  `fetch`/`XHR` calls, recorded by a small script injected into the page's own
  JS world and read back over DOM events. It is a capped, in-memory list,
  never stored or sent anywhere. (A site whose CSP forbids inline scripts
  leaves the fetch/XHR part out; the page says so.)
- **Things we hid**: element-hiding selectors that currently match something
  (marked "has real content" if the element holds text or media) and what the
  automatic page cleanup collapsed.
- **Referrer and pop-ups**: how many pop-ups were blocked, and whether
  Referrer Privacy is stripping the header.
- **Chrome/Edge (Windows copy only):** the Windows manifest also requests
  `declarativeNetRequestFeedback`, which makes `onRuleMatchedDebug` available
  to an *unpacked* extension. `background.js` then keeps a per-tab log of
  exactly which rule matched each request, so attribution says **(exact)** and
  the Referrer line shows the real number of requests whose header was removed.
  Safari's manifest is deliberately left alone; `check_xcode_resources.py`
  allows exactly that one difference.

**Fixes (all per-site, all undoable)** are stored in `siteExceptions` (and
included in Export/Import settings):
- *Allow this request host on this site* → a priority-200 dynamic **allow**
  rule (`requestDomains` + `initiatorDomains`, IDs 10000-14999) that beats
  every list rule and the pause rule.
- *Keep the referrer on this site* → that site is added to the Referrer
  Privacy rule's `excludedInitiatorDomains`.
- *Allow pop-ups* / *Turn page cleanup off* on this site, and *Show it* for
  one hidden element (removed from the generated hiding CSS, or beaten by a
  later `display: revert` rule when it comes from `cosmetic.css`).

Every fix shows an **Undo** right away; the page also has **Undo last fix**
(removes the newest batch), per-fix **Remove**, and **Remove all fixes for this
site**.

**Guided test.** For problems nothing visibly fails (Referrer Privacy, page
cleanup, pop-up blocking...), **Run the guided test** switches features off in
groups, reloads the page and asks "is it working now?". It first turns
*everything* off (if that doesn't help, it isn't us), then halves the suspects
until one is left, then double-checks it (`nextStep` in `diagnose-core.js`;
about 3-6 questions). Then it offers the matching fix. The test uses an
**overlay**: `background.js` applies the switched-off features on top of the
saved settings (`overlayState`), so the user's real settings are never
modified. The test restores itself on Stop, when it finishes, after 15 minutes
of inactivity (checked on tab updates and messages), and at browser startup.
While one is running, the main popup shows a banner with **Stop & restore**.

**Share a report.** *Copy report* (or *Open a GitHub issue*, which only opens a
pre-filled tab) builds a plain-text report with query strings stripped from
all web addresses. Nothing is ever sent automatically.

Tests: `node scripts/test_diagnose_core.js` (the matcher is checked against
the real bundled rule files) and `node scripts/test_background_rules.js`
(runs the real `background.js` against a fake browser API and checks the rules
it creates: the narrowed referrer rule, per-site exceptions, the guided-test
overlay, snapshot and import validation).

**Report details.** The report lists which hosts and request types had the
referrer removed, and includes a URL-free **snapshot of what was blocked before
the first fix** (kept for an hour per site, so fixing things doesn't erase the
evidence).

### Adopting uBlock's lists without uBlock's scriptlet engine

This extension still only does plain CSS selector hiding — it does not run
uBlock/AdGuard-style "procedural" cosmetic filters (`##+js(...)` scriptlet
injection, `:has-text()`, `:upward()`, `:xpath()`, and similar) or evaluate
arbitrary JavaScript on the page. Building that is a real engine, not a
parser tweak, and was explicitly decided against — see **Known limitations**
in project history for why.

Adding uBlock Origin's own annoyances lists as a source (above) surfaced a
real, concrete version of that gap: uBlock's lists mix plain `##selector`
lines freely with scriptlet/procedural lines, sometimes for the *same site*.
Ingesting them as-is would have silently pushed invalid "selectors" (a
scriptlet directive, or a selector containing a pseudo-class no CSS engine
understands) into `cosmetic.json` — which, per the chunking described above,
would have silently broken the *other* ~199 legitimate selectors sharing
that scriptlet or procedural entry's chunk. `parse_cosmetic_line` now
rejects any selector containing a scriptlet directive (`+js(`) or a known
non-standard procedural pseudo-class (`:has-text(`, `:matches-css(`,
`:upward(`, `:xpath(`, `-abp-contains(`, and others), regardless of which
separator token (`##`, `#@#`) it arrives under — not just the already-
excluded `#?#`/`#$#` lines. This means uBlock's own list *sources* can be
folded in safely for their plain-CSS-compatible majority, without silently
degrading existing coverage — while still not adding any actual support for
the procedural/scriptlet minority those same lists contain.

(Also fixed while investigating this: ABP's `*##selector` / `~a.com,*##selector`
"applies everywhere" wildcard-domain syntax — used by ~19 lines in the
existing sources and pervasively in uBlock's cookie-notices list — was
previously being treated as a literal, never-matching domain named `"*"`
rather than normalized to "no domain restriction.")

### Pop-up and forced-redirect protection

`content.js` also blocks two classic "hijack the tab" ad techniques:

- **Pop-under `window.open()` calls**: ad scripts often call `window.open()`
  from a timer or a generic event rather than a real click, to spawn an
  unwanted tab/window behind the current one. The extension overrides
  `window.open` in the page's own JS context (injected as an inline
  `<script>`, since a content script's isolated world can't touch the
  page's real `window.open`) and blocks calls that aren't backed by genuine
  [user activation](https://developer.mozilla.org/en-US/docs/Web/API/UserActivation).
- **`<meta http-equiv="refresh">` forced redirects**: a low-tech but still
  common scam-page redirect vector; these tags get stripped before they can
  fire.

Not blocked, deliberately:

- **`location.href` / `location.replace()` reassignment** — used by too many
  legitimate flows (OAuth, checkout, SSO redirects) to safely intercept
  without breaking real sites, so this project only targets the two vectors
  above.
- A good chunk of forced-redirect protection also already comes "for free"
  from the Ads/Trackers rulesets, since many redirect scripts are served
  from domains already in `rules/ads.json`.

### Prime Video ad mitigation

`youtube-skip.js` also runs on `primevideo.com` and `amazon.*` pages and applies the same mute + speed-up trick while Prime's "Ad 1 of N" indicator is on screen, restoring normal speed and volume as soon as it disappears. It does no network blocking (Prime stitches ads into the stream). Experimental: the selectors were written without live access to Prime markup and may need adjusting. It shares the "YouTube Ad Skip" toggle.

### YouTube ad mitigation

`youtube-skip.js` runs only on `youtube.com`/`m.youtube.com` and does
**not** attempt network blocking — YouTube serves ads from the same domains
as real video content, so a domain-based block would be both fragile and
likely to break playback. Full ad-stream blocking and the anti-adblock
detection arms race were explicitly considered and ruled out as out of
scope for this project (too fragile, too high-maintenance for a
personal-use tool with no auto-updating filter lists by default).

What it actually does, and why, is worth spelling out precisely because the
obvious approach doesn't work:

- **Clicking the "Skip Ad" button does not work.** This was tried first and
  verified live against a real ad: 100 synthetic `skipBtn.click()` calls
  over 24 seconds had zero effect, and the ad played out its full natural
  duration regardless. This isn't a selector problem — `.click()` /
  `dispatchEvent()` always produce `isTrusted: false` events, and YouTube's
  handler evidently ignores those. No content-script technique can fake a
  real user click; this is a hard browser security boundary, true in every
  browser. The skip-button click is still attempted each tick (harmless,
  free, in case a future YouTube change ever makes it effective) but it is
  not what the feature depends on.
- **What does reliably work, also verified live against a real ad**: setting
  `video.playbackRate` and `video.muted`. Property assignments aren't
  `Event`s, so `isTrusted` doesn't apply to them. The actual mechanism is:
  detect an ad via the `ad-showing`/`ad-interrupting` classes
  `#movie_player` gets while one plays, then set `playbackRate` to 16 and
  mute — a 30-second ad finishes in under 2 seconds, silently. Normal speed
  and volume are restored the instant the ad-showing class clears, with a
  90-second safety-net timeout in case that class ever gets stuck (so a
  markup change can't leave real content muted/sped-up indefinitely).
- **Real, known risk**: YouTube's player markup changes periodically (A/B
  tests, redesigns), and the class-based ad detection above can silently
  stop working when it does — no error, it just quietly stops helping.
  Selectors were verified against YouTube's live markup as of writing.
- Independently toggleable ("YouTube Ad Skip" in the popup) and respects
  Pause on this site, same as everything else.

### Refreshing the seed rule lists

The bundled `rules/{ads,trackers,malware,annoyances,antiadblock,cosmetic}.json`
were generated once from live upstream sources — they are **not**
auto-updated by default. To pull the latest versions and regenerate all of
them:

```bash
python3 scripts/convert_filterlists.py
```

Sources, all fetched fresh each run:
[EasyList](https://easylist.to/easylist/easylist.txt) +
[Peter Lowe's list](https://pgl.yoyo.org/adservers/) → `ads.json`;
[EasyPrivacy](https://easylist.to/easylist/easyprivacy.txt) → `trackers.json`;
[URLhaus](https://urlhaus.abuse.ch/) +
[phishing-filter](https://gitlab.com/malware-filter/phishing-filter) →
`malware.json`;
[uBlock Origin's cookie-notices + other-annoyances lists](https://github.com/uBlockOrigin/uAssets/tree/master/filters) →
`annoyances.json`;
[EasyList's Adblock Warning Removal List](https://github.com/easylist/antiadblockfilters) →
`antiadblock.json`; the `##`/`#@#` element-hiding lines from all of the above
→ `cosmetic.json`. Writes to `ExtensionSource/rules/`, the Xcode project's
copied `Resources/rules/`, and `WindowsExtension/rules/` — so a plain
rebuild in Xcode (Cmd+B) or just reloading the unpacked Chrome/Edge folder
picks up the change.

Self-healing: each output file is sanity-checked before being written. If a
freshly parsed file comes in under a fixed minimum size (e.g. `trackers.json`
needs at least 2,000 rules; `annoyances.json`'s floor is much lower, 50,
since uBlock's annoyances lists are overwhelmingly cosmetic entries and only
yield ~200 real network rules; `antiadblock.json`'s is 200, comfortably
below its real ~2,500), or drops more than 50% from whatever's currently
shipped, the script assumes the upstream fetch failed (a dead server
returning an HTML error page instead of the real list, a truncated download,
a changed URL) and **refuses to overwrite that one file** — the previous
good version stays in place — while still updating whichever other files
did parse normally. If anything gets refused this way, the script exits
with a non-zero status so the daily automated run (below) shows up as
failed in its log instead of silently shipping near-empty rules.

Useful flags:

- `--max-rules N` — cap rules for `ads.json`/`trackers.json` each (default
  `20000`). Important: `declarativeNetRequest`'s `GUARANTEED_MINIMUM_STATIC_RULES`
  (30,000) is a **combined** total across every enabled static ruleset, not
  per-ruleset — with 5 rulesets (ads/trackers/malware/annoyances/antiadblock)
  enabled by default, the real combined total (roughly 20000+20000+10000+
  ~200+~2,500 ≈ 52,700 at the time of writing) already sits well past the
  strictly-guaranteed 30,000 and into the browser's shared "extra" pool —
  this has been true since malware was added and has been tested working in
  practice each time a category was added since; raise `--max-rules` itself
  with that in mind, and check current limits in Apple's WebExtensions
  documentation first.
- `--max-malware-rules N` — cap for `malware.json` (default `10000`,
  deliberately smaller — URLhaus/phishing-filter are current-threats-only
  lists refreshed twice daily upstream, not broad EasyList-scale coverage).
- `--max-annoyances-rules N` — cap for `annoyances.json` (default `10000`,
  same reasoning as `--max-malware-rules`; in practice only ~200 of uBlock's
  annoyances-list entries are network rules, the rest are cosmetic).
- `--max-antiadblock-rules N` — cap for `antiadblock.json` (default `10000`;
  the Adblock Warning Removal List is a few thousand lines total, well under
  this cap in practice).
- `--max-cosmetic-rules N` — cap combined generic + domain-scoped cosmetic
  selectors (default `40000`). Not subject to DNR limits (it's just CSS
  selectors in a JSON file), kept bounded for bundle size and per-page
  injection cost.
- `--offline` — reuse the previously downloaded raw lists in `scripts/raw/`
  instead of re-downloading (useful for iterating on the converter itself).

### Running the tests

`convert_filterlists.py`'s parsing functions are pure (text in, structured
data out — no network or browser needed), so they have an actual automated
test suite instead of relying on catching bugs by eye:

```bash
python3 scripts/test_convert_filterlists.py
```

Includes a regression test for a real bug caught and fixed earlier in this
project's history (a `#@#` exception silently failing to counter a *generic*
selector, the common real-world case) and for the wildcard-domain and
procedural-selector fixes made while adding uBlock's annoyances lists.

The diagnoser's matching, ranking and guided-test logic has Node tests that
run against the real rule files (no dependencies):

```bash
node scripts/test_diagnose_core.js
```

A separate check guards the Xcode project itself. Top-level files in the
extension's `Resources/` folder (unlike the `icons/` and `rules/` folder
references) must be listed in `project.pbxproj` by hand, and forgetting one
makes the build succeed while silently leaving the file out of the app:

```bash
python3 scripts/check_xcode_resources.py
```

It also confirms `ExtensionSource/` and `Resources/` copies are identical.
`scripts/build_and_install.sh` runs it before building.

What the converter does and doesn't translate (network rules):

- Skips regex filters and any filter option it can't safely translate (e.g.
  `$csp`, `$redirect`, `$removeparam`).
- Supports domain/tracker block rules, `@@` exceptions, `$domain=`,
  `$third-party`, and resource-type options (`$script`, `$image`, etc.).

Cosmetic rules (`##`/`#@#`) are parsed separately (see **Cosmetic cleanup**
above) — `#?#`/`#$#` (extended-CSS/snippets) are skipped, since they use
syntax plain CSS can't express safely.

#### Automatic daily refresh (optional)

By default rules only update when you manually run the command above. If
you'd rather not think about it, `scripts/install_weekly_refresh.sh` (name
predates the switch from weekly to daily) installs a `launchd` user agent
(macOS's built-in scheduler) that runs every day at 9:00 AM: it re-downloads
all four sources above, regenerates all four rule files, and rebuilds the
app with `xcodebuild` — all unattended, using the same signing settings
already configured in Xcode.

```bash
scripts/install_weekly_refresh.sh    # installs it
scripts/run_refresh_now.sh           # triggers a run immediately, to test
scripts/uninstall_weekly_refresh.sh  # removes it
```

Logs land in `scripts/logs/` (one file per day it runs, pruned after 90
days) — check there if you want to confirm it's actually running or debug a
failure.

**What this does not do:** quit or relaunch Safari. Doing that unattended
would kill whatever tabs you have open, so the job only refreshes the rules
and rebuilds the app binary. Safari usually notices the updated extension on
its own; if a day goes by and things seem stale, a manual quit-and-reopen
of Safari (see the testing section above) forces it to pick up the rebuilt
version.

### Regenerating icons

The toolbar icons are simple placeholder PNGs (blue "no entry" glyph, plus a
grayed-out `icon-<size>-paused.png` variant used for the paused-state icon
swap described above) generated with pure Python (no ImageMagick/PIL
dependency):

```bash
python3 scripts/generate_icons.py
```

Feel free to replace `ExtensionSource/icons/icon-*.png` (and the copies
under `Ad Tracker Blocker Extension/Resources/icons/` and
`WindowsExtension/icons/`) with your own artwork at 16/32/48/128px — if you
do, make sure to also provide `-paused` variants at each size, or the
paused-state icon swap will silently fail to find them.

## Troubleshooting: popup button does nothing after a rebuild

Rebuilding replaces the extension, but tabs that were already open keep
running the old, disconnected copy of the page script -- so popup actions
like **Pick element to hide** silently do nothing there. **Reload the tab**
after any rebuild/update. If the extension itself is missing from Safari's
Extensions list, run `open ~/Applications/"Ad Tracker Blocker.app"` and wait
up to ~30 seconds for it to re-register.

## Credits

This extension's own code is original, but the blocking data it ships with
is not — the network and cosmetic (element-hiding) rules in `rules/` are
derived from third-party filter lists maintained by their own communities,
free to use under their respective licenses:

- [EasyList](https://easylist.to/) — general ad blocking
- [EasyPrivacy](https://easylist.to/) — tracker blocking
- [Peter Lowe's Ad and tracking server list](https://pgl.yoyo.org/adservers/)
- [URLhaus](https://urlhaus.abuse.ch/) (abuse.ch) — malware URLs
- [phishing-filter](https://gitlab.com/malware-filter/phishing-filter) — phishing URLs
- [uBlock Origin's annoyances lists](https://github.com/uBlockOrigin/uAssets/tree/master/filters) (uAssets) — cookie notices and other annoyances
- [EasyList's Adblock Warning Removal List](https://github.com/easylist/antiadblockfilters) — anti-adblock-detection nags

See each project's own site for its current license terms before
redistributing the generated `rules/*.json` files outside this project.

## Support / Feedback

Found a bug or have a question? Open an issue: https://github.com/ygb4520-cmd/safariadblocker/issues

---

Current extension version: 1.0.9
