# Unlock Your Lane — Motorsport Careers Adventure (Photography POC)

A "choose your own adventure" experience built on real filmed video. Players pick a field
(only **Photography** is unlocked), make choices across a race day, and receive a score,
a personality profile and matching vacancies.

## Web integration concept (motorsportjobs.com)

The prototype is shown **inside a mock-up of the motorsportjobs.com homepage**, as a possible
partner feature. It is a concept prototype only: the partnership is not finalised and this is
not an official Motorsport Jobs page (a small "Concept prototype" tag stays on screen).

- The homepage (header, hero, latest jobs, categories, employers, news, footer) is rebuilt from
  screenshots of the real site, desktop and phone layouts. Images are in `images/site/`, the
  layout is in `css/site.css`. Links go nowhere and the search does nothing.
- The homepage (`index.html`) has a new **Unlock Your Lane** section directly under the hero
  with a big **Try now** button (plus a "NEW" link in the menu and in the footer).
- **Try now** opens its own page, `unlock-your-lane.html`, in the same site layout. There you
  pick a field; **Photography** opens the adventure full-screen. ✕, Esc and "Choose another
  field" return to the field selection; the logo and "Home" go back to the homepage.
- The adventure and results use the site's green (#08A300), Roboto and Oswald (`fonts/`, both
  under the Open Font License). The styling is in `css/styles.css`.
- The vacancies on the results page (`JOBS` in `js/story.js`) are **made-up examples** with
  fictional employers, linking to motorsportjobs.com. Replace them with real listings if the
  partnership goes ahead.
- Because it imitates a real company's website, share the link only with your group and teachers. Both pages tell search engines not to list them (`noindex`).

## Run it

No build step is needed. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Share a link (GitHub Pages)

GitHub Pages turns this repository into a website, so group members only need a link.

1. On GitHub, open the repository → **Settings** → **Pages** (left menu).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and
   **/ (root)**, then **Save**.
3. After a minute or two the page shows the link:
   - Homepage with the Try now button: https://martijn-lab.github.io/career-racing-hifidelity/
   - Straight to the experience: https://martijn-lab.github.io/career-racing-hifidelity/unlock-your-lane.html

Every push to `main` updates the site automatically (give it a minute, then refresh).

Good to know:
- For a **private** repository, Pages needs GitHub Pro, which is free for students with the
  GitHub Student Developer Pack (education.github.com). Otherwise the option is greyed out.
- The **website is visible to anyone who has the link**, even though the code stays private.
  It isn't listed in search engines, but don't post the link publicly.

## Add hover backgrounds (selection screen)

Hovering over a career on the first screen shows a background image behind the lanes.
Put images in `images/` with these names, or change the list for each career under
`FIELDS` in `js/story.js`:

| Career | Files |
|--------|-------|
| Photography | `photography-1.jpg`, `photography-2.jpg`, `photography-3.jpg` (slideshow) |
| Marketing | `marketing-1.jpg` |
| PR | `pr-1.jpg` |
| Event Management | `events-1.jpg` |

One image gives a still background; two or more play as a slideshow (change the timing with
`SLIDESHOW_SECONDS`). Missing files are skipped. Landscape images of about 1920×1080 work best;
keep each under about 500 KB so the page loads quickly. This is a hover effect, so it shows on
computers and not on phones.

## Editing content

All story content lives in **`js/story.js`**:

- `FIELDS`: the field cards. Set `available: true` to unlock Marketing, PR or Event Management later.
- `PHOTOGRAPHY.scenes`: each scene's video, question text, choices, points and trait points.
  Decisions also have a `step` (the short name shown in the journey) and each choice a `why`
  (the explanation shown when you tap it in the journey).
- `ENDINGS`: the headline for each ending.
- `PERSONALITIES`: the profile shown for whichever trait scores highest.
- `JOBS`: the example vacancies. The results page shows the 6 whose `traits` best match the
  skill points the player earned. Swap in real listings.

### The results page
1. **Score**: the ring fills up, then the ending title and its description appear.
2. **Journey**: a top-to-bottom flow chart of every decision the player made, with their choice
   highlighted, the points per choice and a running total. Tapping any option (also the ones
   not chosen) explains its points and skill points. A checkpoint detour is shown in red. It ends
   with the result and the photographer personality.
3. **Vacancies**: the six best-matching vacancies in a 2 × 3 grid.

To add another field later, copy the `PHOTOGRAPHY` object (for example as `MARKETING`) and
register it in `ADVENTURES` at the top of `js/app.js`.

Photo scenes (scenes with an `image`) show a camera flash and play `sounds/camera-click.mp3`.
Replace that file to change the shutter sound.

## Browser caching

`index.html` loads the CSS and JS with a version number (for example `styles.css?v=4`). When you change
any file in `css/` or `js/`, raise that number in `index.html` so browsers
load the new file. If a page ever looks unstyled or out of date, hard-refresh with
**Cmd + Shift + R** (Mac) or **Ctrl + F5** (Windows).
