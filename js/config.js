/* ============================================================
   For Kanishka, With Love — everything you can personalise
   ============================================================

   HOW TO ADD PHOTOS
   -----------------
   Put your image files anywhere inside the project, for example:
       assets/photos/class6.jpg
   Then copy that path into the "src" field below, like:
       { src: "assets/photos/class6.jpg", caption: "…", note: "…" }

   Leave "src" empty ("") to keep the pretty placeholder.

   HOW TO ADD MUSIC
   ----------------
   Put a royalty-free piano track at assets/music/piano.mp3,
   then set music.src = "assets/music/piano.mp3".
   With src left empty, the site plays a soft, generated piano
   melody instead (no file needed) — and it stays silent until
   the visitor presses the music button or opens the envelope.
   ============================================================ */

window.BIRTHDAY_CONFIG = {
  names: {
    to: "Kanishka",
    from: "Abhishek"
  },

  music: {
    enabled: true,
    src: "",              // e.g. "assets/music/piano.mp3"
    volume: 0.32
  },

  /* Photos used in the four story chapters (Class 6 timeline). */
  timelinePhotos: [
    { src: "", alt: "The two of us back in Class 6", note: "Add a school photo in js/config.js" },
    { src: "", alt: "A memory from the years in between", note: "Add a memory in js/config.js" },
    { src: "", alt: "Growing up together", note: "Add a photo in js/config.js" },
    { src: "", alt: "Us, more recently", note: "Add a recent photo in js/config.js" }
  ],

  /* The six gallery polaroids. "note" is what appears on the back. */
  photos: [
    {
      src: "",
      alt: "Where our story began",
      caption: "Where our beautiful story began.",
      note: "One ordinary classroom, one extraordinary beginning."
    },
    {
      src: "",
      alt: "Our favourite kind of chaos",
      caption: "My favourite kind of chaos.",
      note: "The jokes nobody else understood — and the laughing that wouldn't stop."
    },
    {
      src: "",
      alt: "A little everyday moment",
      caption: "Little moments, lifelong memories.",
      note: "Nothing important happened that day. That's exactly why I remember it."
    },
    {
      src: "",
      alt: "A smile worth remembering",
      caption: "A smile worth remembering.",
      note: "Some smiles just stay with you. Yours did."
    },
    {
      src: "",
      alt: "Growing up together",
      caption: "Growing up, but never growing apart.",
      note: "Different classes, different years — same us."
    },
    {
      src: "",
      alt: "A friendship to treasure",
      caption: "A friendship I'll always treasure.",
      note: "And if I could choose again, I'd still choose this."
    }
  ],

  /* The seven heart cards. */
  reasons: [
    "For the way your smile can fix an entire day without even trying.",
    "For being the person I can be completely, unapologetically myself with.",
    "For every silly joke that only the two of us will ever understand.",
    "For caring so deeply about the people you love.",
    "For the way you've grown — and for staying exactly you.",
    "For every memory that starts with \"remember when…\".",
    "For making the ordinary days of my life feel like the good ones."
  ],

  /* Ten notes folded inside the jar. */
  jarNotes: [
    "On the days you feel invisible, remember that someone from a Class 6 classroom still thinks you're extraordinary.",
    "You are allowed to rest. The world can wait for you.",
    "Your smile is still my favourite thing in any room.",
    "If today feels heavy, borrow my belief in you until yours comes back.",
    "You don't have to be okay every day to be loved every day.",
    "Somewhere, a version of us is still laughing in that classroom.",
    "You've survived every hard day so far. That's not luck — that's you.",
    "Whatever you're worried about right now, I hope it turns out kinder than you fear.",
    "You make people feel seen. That's a rare, quiet kind of magic.",
    "Happy birthday. I hope this year is gentle with you — you deserve gentle."
  ],

  /* What's inside the gift box. */
  gift: {
    quotes: [
      "I will always be the boy from Class 6 who is quietly proud of you.",
      "Growing up would have been far less beautiful without you in it."
    ]
  }
};
