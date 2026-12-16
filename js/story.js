/* =====================================================================
   STORY DATA — edit this file to change videos, text, scores and jobs.
   No coding knowledge needed beyond keeping the commas and quotes intact.
   ===================================================================== */

/* ---------------------------------------------------------------------
   FIELDS — shown on the first screen. Set `available: true` to unlock.
   images – background shown while hovering over this career.
            One image = a still background, two or more = a slideshow.
            Put the files in /images. Missing files are simply skipped.
   --------------------------------------------------------------------- */
const FIELDS = [
  { id: "photography", name: "Photography", icon: "📷", available: true,
    tagline: "Capture the speed, the people and the story of race day.",
    images: ["images/photography-1.jpg", "images/photography-2.jpg", "images/photography-3.jpg"] },
  { id: "marketing", name: "Marketing", icon: "📈", available: false,
    tagline: "Coming soon",
    images: ["images/marketing-1.jpg", "images/marketing-2.jpg", "images/marketing-3.jpg"] },
  { id: "pr", name: "PR", icon: "🎙️", available: false,
    tagline: "Coming soon",
    images: ["images/pr-1.jpg", "images/pr-2.jpg", "images/pr-3.jpg"] },
  { id: "events", name: "Event Management", icon: "🏁", available: false,
    tagline: "Coming soon",
    images: ["images/events-1.jpg", "images/events-2.jpg", "images/events-3.jpg"] },
];

// Seconds each slideshow image stays on screen
const SLIDESHOW_SECONDS = 2;

// Before each video plays, its first frame shows in black and white and fades into colour.
// This is how many seconds the fade takes (0 = start videos straight away).
const VIDEO_INTRO_SECONDS = 1.2;

/* ---------------------------------------------------------------------
   TRAITS — the personality dimensions that choices add points to.
   --------------------------------------------------------------------- */
const TRAITS = {
  people:       { label: "People & Storytelling" },
  action:       { label: "Action & Speed" },
  technical:    { label: "Technical Skill" },
  professional: { label: "Client Focus" },
  creative:     { label: "Creativity & Initiative" },
};

/* ---------------------------------------------------------------------
   PHOTOGRAPHY ADVENTURE
   Each scene:
     id       – unique key (matches the codes on the flowchart)
     code     – label from the flowchart (shown small in the corner)
     video    – path to the video file (put files in /videos)
     image    – show a photo instead of a video (put files in /images);
                imageSeconds sets how long it stays on screen (default 5)
     prompt   – the question shown when the video ends (optional)
     step     – short name for the decision, shown in the journey on the results page
     choices  – buttons; each has `next`, `points`, `traits` and `why`
                (`why` explains the points in the journey on the results page)
     next     – where to go automatically if there are no choices
     ending   – marks an end scene (see ENDINGS below)
   --------------------------------------------------------------------- */
const PHOTOGRAPHY = {
  start: "1",
  scenes: {
    "1": {
      code: "1", title: "Intro",
      video: "videos/1-intro.mp4",
      step: "Race day starts",
      prompt: "It's race day. Where do you go first?",
      choices: [
        { label: "Head to the paddock", next: "2A", points: 10, traits: { people: 2 },
          why: "A good start either way. The paddock puts you close to the teams, drivers and mechanics: that's where the human stories are." },
        { label: "Go along the track",  next: "2B", points: 10, traits: { action: 2 },
          why: "A good start either way. Along the track you're close to the cars at full speed, ideal for action shots." },
      ],
    },

    // 2A and 2B end with the same question (3 – camera settings).
    // Question 3 is listed twice so the ISO / shutter speed videos match where you went.
    "2A": {
      code: "2A", title: "The Paddock",
      video: "videos/2A-paddock.mp4",
      next: "3-paddock",
    },
    "2B": {
      code: "2B", title: "Along the Track",
      video: "videos/2B-along-the-track.mp4",
      next: "3-track",
    },

    // 3 – camera settings, after the paddock (2A)
    "3-paddock": {
      code: "3", title: "Camera Settings",
      video: null, // question only (asked at the end of 2A)
      step: "The light is dropping",
      prompt: "There are clouds forming, making everything darker and darker by the minute. Which setting do you change?",
      choices: [
        { label: "Change the ISO",           next: "4A-paddock", points: 15, traits: { technical: 3 },
          why: "The right call. A higher ISO makes the sensor more sensitive to light, so you keep a fast shutter speed and sharp shots of moving cars while it gets darker." },
        { label: "Change the shutter speed", next: "4B-paddock", points: 5,  traits: { technical: 1 },
          why: "It works, but at a cost. A slower shutter lets in more light, but fast cars and moving people start to blur. Raising the ISO would have kept your shots sharp." },
      ],
    },
    // 3 – camera settings, along the track (2B)
    "3-track": {
      code: "3", title: "Camera Settings",
      video: null, // question only (asked at the end of 2B)
      step: "The light is dropping",
      prompt: "There are clouds forming, making everything darker and darker by the minute. Which setting do you change?",
      choices: [
        { label: "Change the ISO",           next: "4A-track", points: 15, traits: { technical: 3 },
          why: "The right call. A higher ISO makes the sensor more sensitive to light, so you keep a fast shutter speed and sharp shots of moving cars while it gets darker." },
        { label: "Change the shutter speed", next: "4B-track", points: 5,  traits: { technical: 1 },
          why: "It works, but at a cost. A slower shutter lets in more light, but fast cars and moving people start to blur. Raising the ISO would have kept your shots sharp." },
      ],
    },

    "4A-paddock": { code: "4A", title: "Changing the ISO (Paddock)",           video: "videos/4A-paddock-change-iso.mp4",           next: "5" },
    "4B-paddock": { code: "4B", title: "Changing the Shutter Speed (Paddock)", video: "videos/4B-paddock-change-shutter-speed.mp4", next: "5" },
    "4A-track":   { code: "4A", title: "Changing the ISO (Track)",             video: "videos/4A-track-change-iso.mp4",             next: "5" },
    "4B-track":   { code: "4B", title: "Changing the Shutter Speed (Track)",   video: "videos/4B-track-change-shutter-speed.mp4",   next: "5" },

    "5": {
      code: "5", title: "Sponsor Shot Request",
      video: "videos/5-sponsor-shot-request.mp4",
      checkpoint: true, // the 6A1 ending sends players back here
      step: "The sponsor's request",
      prompt: "A sponsor has asked you for a high quality shot of their driver, but you hear some nearby commotion. Where do you go?",
      choices: [
        { label: "Keep exploring the track and see if an opportunity presents itself",       next: "6A", points: -10,  traits: { professional: 0 },
          why: "The sponsor is your client. Wandering off meant missing the moment they asked for, which cost you points and sent you back to the checkpoint." },
        { label: "Observe the nearby commotion",                                             next: "6B", points: 5,  traits: { professional: 1 },
          why: "The commotion gave you a newsworthy shot, but the sponsor's brief should have come first, and you missed it." },
        { label: "Stay focused and head to the garage",                                      next: "6C", points: 20, traits: { professional: 3 },
          why: "The best choice. You put the client's brief first and delivered the shot the sponsor asked for. Being reliable is what gets photographers hired again." },
      ],
    },

    // 6A – explored too much → checkpoint ending → back to 5
    "6A": {
      code: "6A", title: "Explore",
      video: "videos/6A-explore.mp4",
      next: "6A1",
    },
    "6A1": {
      code: "6A1", title: "Checkpoint",
      ending: "checkpoint",
    },

    // 6B – observing commotion → split 1
    "6B": {
      code: "6B", title: "Observing commotion",
      video: "videos/6B-observing-commotion.mp4",
      next: "6B1",
    },
    "6B1": {
      code: "6B1", title: "Split 1: Commotion Shot",
      video: null,
      step: "After the crash",
      prompt: "You missed the sponsor shot but got a good shot of the crash. What do you do now?",
      choices: [
        { label: "Call it a day, go home, and perfect the edits",          next: "7A",   points: 5,  traits: { technical: 1 },
          why: "Careful editing improves the shots you have, but leaving early gave you no chance to make up for the missed sponsor shot." },
        { label: "Stay and look for a spontaneous photo",                  next: "6B1B", points: 15, traits: { creative: 3 },
          why: "Staying on showed initiative. You turned a difficult day around with a spontaneous shot nobody else got." },
      ],
    },
    // 6B1B shows the same podium photo as 6C1A
    "6B1B": { code: "6B1B", title: "Staying + Spontaneous Photo", image: "images/6C1A-podium-photo.jpg", imageSeconds: 5, next: "7B" },

    // 6C – got the shot → split 2
    "6C": {
      code: "6C", title: "Getting the shot",
      video: "videos/6C-get-shot.mp4",
      next: "6C1",
    },
    "6C1": {
      code: "6C1", title: "Split 2",
      video: null,
      step: "After the race",
      prompt: "You got the sponsor shot. The race is over, what next?",
      choices: [
        { label: "Stay and look for a spontaneous photo",                      next: "6C1A", points: 15, traits: { creative: 3, people: 1 },
          why: "With the brief done, staying gave you time for a creative shot of the celebrations: the kind of photo that makes a portfolio stand out." },
        { label: "Call it a day, go home, and perfect the edits",              next: "7C",   points: 5,  traits: { technical: 1 },
          why: "Polishing your edits is professional, but the moments after a race are often the most emotional. Staying could have earned you an extra shot." },
      ],
    },
    // 6C1A shows a photo instead of a video. imageSeconds = how long it stays on screen.
    "6C1A": { code: "6C1A", title: "Staying + Spontaneous Photo", image: "images/6C1A-podium-photo.jpg", imageSeconds: 5, next: "7D" },

    // Endings — one for each combination of "got the driver shot?" and "stayed after?"
    "7A": { code: "7A", title: "Ending: No Driver Shot, Went Home",   video: "videos/7A-no-shot-went-home.mp4", ending: "noShotHome" },
    "7B": { code: "7B", title: "Ending: No Driver Shot, Stayed",      video: "videos/7B-no-shot-stayed.mp4",    ending: "noShotStayed" },
    "7C": { code: "7C", title: "Ending: Driver Shot, Went Home",      video: "videos/7C-shot-went-home.mp4",    ending: "shotHome" },
    "7D": { code: "7D", title: "Ending: Driver Shot, Stayed After",   video: "videos/7D-shot-stayed.mp4",       ending: "shotStayed" },
  },
};

/* ---------------------------------------------------------------------
   ENDINGS — headline shown on the results page.
   --------------------------------------------------------------------- */
const ENDINGS = {
  // 7A – no driver shot, went home
  noShotHome:   { badge: "🚩 DNF",             text: "No sponsor shot and an early exit. Not every race day goes to plan. The best photographers learn from the shots they miss." },
  // 7B – no driver shot, stayed for a spontaneous shot
  noShotStayed: { badge: "🔁 Recovery drive",  text: "You missed the sponsor's shot, but you didn't give up. Staying on found you something nobody else captured." },
  // 7C – driver shot, went home
  shotHome:     { badge: "🏁 Points finish",   text: "Solid work: you delivered what the sponsor asked for. Staying a little longer could have made your day unforgettable." },
  // 7D – driver shot, stayed after too
  shotStayed:   { badge: "🏆 Podium finish",   text: "You delivered for the sponsor and still found the shot nobody else got. That's what teams hire for." },
  checkpoint: { badge: "⚠️ Checkpoint", text: "You wandered off exploring the track and the sponsor's moment passed without you. Let's go back to the sponsor request and try again." },
};

/* ---------------------------------------------------------------------
   PERSONALITIES — the personality with the highest trait wins.
   --------------------------------------------------------------------- */
const PERSONALITIES = {
  people: {
    name: "The Storyteller",
    text: "You're drawn to the people behind the sport — mechanics, drivers, team bosses. You'd thrive capturing the human side of motorsport for team media and documentaries.",
    roles: ["Team / paddock photographer", "Behind-the-scenes content creator", "Documentary photographer"],
  },
  action: {
    name: "The Action Hunter",
    text: "You live for speed. Trackside, low to the ground, panning at 1/60s — you'd be at home shooting on-track action for agencies and series.",
    roles: ["Trackside photographer", "Sports agency photographer", "Series media photographer"],
  },
  technical: {
    name: "The Technician",
    text: "You understand your gear inside out and solve problems fast. Technical precision makes you valuable in high-pressure, high-volume shoots.",
    roles: ["Sports photographer", "Photo editor / retoucher", "Camera & imaging technician"],
  },
  professional: {
    name: "The Brand Builder",
    text: "You know who you're shooting for. Delivering on sponsor and client briefs makes you a natural fit for commercial and partnership photography.",
    roles: ["Commercial / sponsor photographer", "Partnerships content producer", "Brand photographer"],
  },
  creative: {
    name: "The Creative Eye",
    text: "You stay when others leave and find the shot nobody planned. Your initiative and creativity make your portfolio stand out.",
    roles: ["Freelance motorsport photographer", "Social media content creator", "Creative photographer"],
  },
};

/* ---------------------------------------------------------------------
   VACANCIES — the results page shows the 6 that best match the player.
   traits – which personality traits the job suits. A job scores the
            player's points in those traits; the highest scores are shown.
   EXAMPLE vacancies for the prototype: the employers are made up.
   Replace with real motorsportjobs.com listings when available.
   --------------------------------------------------------------------- */
const JOBS = [
  { title: "Trackside Motorsport Photographer", company: "Apex Media Agency (example)",
    location: "Zandvoort, Netherlands", date: "14.12.2026",
    tags: "Photography | Trackside | Freelance | Racing",
    url: "https://www.motorsportjobs.com/", traits: ["action", "creative"] },
  { title: "Junior Sports Photographer", company: "Grid Sports Images (example)",
    location: "Silverstone, UK", date: "12.12.2026",
    tags: "Photography | Camera Settings | Lightroom | Entry level",
    url: "https://www.motorsportjobs.com/", traits: ["technical", "action"] },
  { title: "Content Creator – Racing Team", company: "Dutch GT Racing Team (example)",
    location: "Assen, Netherlands", date: "11.12.2026",
    tags: "Social Media | Photo & Video | Storytelling | Racing Team",
    url: "https://www.motorsportjobs.com/", traits: ["people", "creative"] },
  { title: "Partner & Sponsor Photographer", company: "Pitwall Communications (example)",
    location: "Brackley, UK", date: "10.12.2026",
    tags: "Commercial Photography | Sponsorship | Client Briefs",
    url: "https://www.motorsportjobs.com/", traits: ["professional"] },
  { title: "Photo Editor (Race Weekends)", company: "Paddock Press Service (example)",
    location: "Remote / Europe", date: "09.12.2026",
    tags: "Photo Editing | Lightroom | Photoshop | Deadlines",
    url: "https://www.motorsportjobs.com/", traits: ["technical"] },
  { title: "Team Photographer – Paddock & Garage", company: "Northline Motorsport (example)",
    location: "Banbury, UK", date: "09.12.2026",
    tags: "Team Media | Behind the Scenes | Portraits | Travel",
    url: "https://www.motorsportjobs.com/", traits: ["people", "professional"] },
  { title: "Brand Content Photographer", company: "Velocity Partners (example)",
    location: "Amsterdam, Netherlands", date: "08.12.2026",
    tags: "Brand Content | Sponsors | Campaigns | Photo & Video",
    url: "https://www.motorsportjobs.com/", traits: ["professional", "creative"] },
  { title: "Action Photographer – Rally Series", company: "Gravel Stage Media (example)",
    location: "Ypres, Belgium", date: "08.12.2026",
    tags: "Rally | On-stage Action | Panning | Outdoor",
    url: "https://www.motorsportjobs.com/", traits: ["action"] },
  { title: "Camera & Imaging Technician", company: "Lensworks Broadcast (example)",
    location: "Zandvoort, Netherlands", date: "07.12.2026",
    tags: "Camera Systems | Kit Management | Technical Support",
    url: "https://www.motorsportjobs.com/", traits: ["technical"] },
  { title: "Social Media Photographer", company: "Formula Student NL (example)",
    location: "Delft, Netherlands", date: "06.12.2026",
    tags: "Social Media | Reels | Storytelling | Student Team",
    url: "https://www.motorsportjobs.com/", traits: ["people", "creative"] },
];
