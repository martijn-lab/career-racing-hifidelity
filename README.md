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
- **Unlock Your Lane** is a new section directly under the hero (plus a "NEW" link in the menu
  and in the footer). Clicking **Photography** opens the adventure full-screen over the page;
  ✕, Esc, "Back to Motorsport Jobs" and quitting at the checkpoint return to the section.
- The adventure and results use the site's green (#08A300), Roboto and Oswald (`fonts/`, both
  under the Open Font License). The styling is in `css/styles.css`.
- The vacancies on the results page (`JOBS` in `js/story.js`) are **made-up examples** with
  fictional employers, linking to motorsportjobs.com. Replace them with real listings if the
  partnership goes ahead.
- Keep this mock-up private (don't publish it on a public site), because it imitates a real company's website.

## Run it

No build step is needed. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Because the page imitates motorsportjobs.com, share it privately (local server, the desktop app, or screen recordings) rather than on a public website.

## Desktop app (Mac and Windows)

The app is also available as a desktop program that works offline, with no terminal needed.

### Download and open it
1. On GitHub, go to **Releases** (right-hand side of the repository page) and open the newest one.
2. Download the zip for your computer:
   - **Mac with Apple Silicon (M1/M2/M3/M4):** `Unlock-Your-Lane-mac-arm64.zip`
   - **Mac with Intel:** `Unlock-Your-Lane-mac-x64.zip` (Apple menu → About This Mac shows which you have)
   - **Windows:** `Unlock-Your-Lane-win-x64.zip`
3. Unzip it and open **Unlock Your Lane**.

The app isn't signed with a paid Apple/Microsoft certificate, so the first launch shows a warning:
- **Mac:** right-click (or Control-click) the app → **Open** → **Open**. If macOS says the app
  "is damaged" or still won't open, go to **System Settings → Privacy & Security**, scroll down
  and click **Open Anyway**. As a last resort, run this in Terminal (drag the app onto the window
  to fill in its path):

  ```bash
  xattr -cr "/Applications/Unlock Your Lane.app"
  ```
- **Windows:** if "Windows protected your PC" appears, click **More info** → **Run anyway**.
  Unzip the whole folder first; the `.exe` needs the files next to it.

### Build a new version
After changing the app, go to the **Actions** tab → **Build desktop app** → **Run workflow**, enter a
new version number (e.g. `1.0.1`) and run it. After about 10 minutes a new release with all three
downloads appears under **Releases**.

To try the desktop version locally: `npm install`, then `npm start`.



Put the video files in `videos/` using these names (or change the paths in `js/story.js`).
Until a file is present, the app shows a placeholder card with a **Continue** button, so you can test the flow without videos.

| Code | File | Plays after |
|------|------|-------------|
| 1    | `1-intro.mp4` | Start. Question: where to go first |
| 2A   | `2A-paddock.mp4` | Ends with the camera settings question (3) |
| 2B   | `2B-along-the-track.mp4` | Ends with the camera settings question (3) |
| 4A   | `4A-paddock-change-iso.mp4` | Paddock route, changed ISO → 5 |
| 4B   | `4B-paddock-change-shutter-speed.mp4` | Paddock route, changed shutter speed → 5 |
| 4A   | `4A-track-change-iso.mp4` | Track route, changed ISO → 5 |
| 4B   | `4B-track-change-shutter-speed.mp4` | Track route, changed shutter speed → 5 |
| 5    | `5-sponsor-shot-request.mp4` | Question: sponsor shot (checkpoint) |
| 6A   | `6A-explore.mp4` | → 6A1 checkpoint, back to 5 |
| 6B   | `6B-observing-commotion.mp4` | → Split 1 question |
| 6B1B | *(photo)* `images/6C1A-podium-photo.jpg` | Shows the same photo as 6C1A for 5 seconds → 7B |
| 6C   | `6C-get-shot.mp4` | → Split 2 question |
| 6C1A | *(photo)* `images/6C1A-podium-photo.jpg` | Shows a photo for 5 seconds → 7D |
| 7A   | `7A-no-shot-went-home.mp4` | Results: no driver shot, went home (plays straight after "go home" in Split 1) |
| 7B   | `7B-no-shot-stayed.mp4` | Results: no driver shot, stayed for a spontaneous shot |
| 7C   | `7C-shot-went-home.mp4` | Results: driver shot, went home (plays straight after "go home" in Split 2) |
| 7D   | `7D-shot-stayed.mp4` | Results: driver shot, stayed after too |

Use MP4 (H.264 + AAC) so the videos play on every browser and phone. Keep each file small
(720p, roughly 2–4 Mbps) so they load quickly on mobile data.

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
- `ENDINGS`: the headline for each ending.
- `PERSONALITIES`: the profile shown for whichever trait scores highest.
- `JOBS`: job links. These are currently job-board *searches*; swap in real listings.

To add another field later, copy the `PHOTOGRAPHY` object (for example as `MARKETING`) and
register it in `ADVENTURES` at the top of `js/app.js`.

## Browser caching

`index.html` loads the CSS and JS with a version number (for example `styles.css?v=4`). When you change
any file in `css/` or `js/`, raise that number in `index.html` so browsers
load the new file. If a page ever looks unstyled or out of date, hard-refresh with
**Cmd + Shift + R** (Mac) or **Ctrl + F5** (Windows).
