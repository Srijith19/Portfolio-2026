/* Case study: reven-vr. Section blocks: text, images, chips, causes, voices,
   insights, hmw, scamper, stats, table, split, credits. See README.md. */
SITE.caseStudies["reven-vr"] = {
  style: "level",              // sections open like a game's chapter cards
  custom: "reven",
  trailerYt: "rq1FVaIfynw",               // YouTube id of the trailer, e.g. "dQw4w9WgXcQ"; until then the trailer plays from assets/video/reven/
  gameplayYt: "jvN4pIej_OA",              // YouTube id of the gameplay walkthrough
  gameplay: "",                // the gameplay walkthrough, as a web-sized mp4 in assets/video/reven/, plays beside the trailer             // this one has its own game-style page (revenPage in app.js)
  // The story, told as subtitles over a clip from the trailer, one line per scroll step
  storyLines: [
    "Raven lived a quiet life, hiding his past as a deadly assassin.",
    "The night his girlfriend was taken, his old self woke up.",
    "His eyes snapped open, burning red.",
    "The mafia had no idea who they had crossed.",
    "He moved like a ghost, to the abandoned amusement park where they held her."
  ],
  // Which panel of the previs sheet (previz.webp, 4+4+3 frames) plays as the cutscene for each story line
  cutCrops: [
    "width:406%;height:339%;left:-103%;top:-101%",
    "width:407%;height:336%;left:-307%;top:0",
    "width:407%;height:339%;left:-307%;top:-101%",
    "width:393%;height:339%;left:-197%;top:-101%",
    "width:305%;height:247%;left:-205%;top:-147%"
  ],
  // The park, walked location by location; each plays a clip cut from the trailer (assets/video/reven/)
  locations: [
    { name: "The gate", clip: "gate", map: [50, 92], text: "Tungsten lights flicker over the entrance. A “No weapons allowed” sign hints at what's inside." },
    { name: "The plaza", clip: "ferris", map: [50, 56], text: "Food stalls and ticket booths still stand. The Ferris wheel turns over an empty, watchful crowd." },
    { name: "The circus arena", clip: "arena", map: [50, 14], text: "Once full of cheers, now a combat arena: spotlights over empty seats as henchmen rise from the dark." },
    { name: "The midway", clip: "horde", map: [86, 78], text: "Game booths and carnival tents, and the mafia's men waiting between them." }
  ],
  tone: "night",
  headline: "Peace was never meant for men like him.",
  subhead: "A VR combat game built for the adrenaline rush most VR games leave out: hand-tracked katana and axe fights in an amusement park taken over by the mafia.",
  tldr: [
    { label: "Problem", text: "Most VR games are arcade-style: wave shooters, light puzzles, casual swings at targets. Combat with real weight and an adrenaline rush is still rare." },
    { label: "Approach", text: "Bridge that gap: a story-led level where you fight up close, a katana and an axe held in your own hands, enemies that charge and surround you, and haptics on every hit." },
    { label: "Outcome", text: "Chapter 1 is playable, with a cinematic trailer, a gameplay walkthrough, and concept renders of the high-fidelity world it is built toward." }
  ],
  highlights: [
    "Katana and axe, held with your own hands. No controllers.",
    "Enemies circle you and attack in waves.",
    "A “No weapons allowed” sign at the gate hints at what's inside.",
    "The final fight is on a rooftop above the city."
  ],
  sections: [
    { key: "overview-r", kicker: "Overview", title: "Make the player feel powerful.", paras: [
      "Reven VR is designed with one clear purpose: a raw, adrenaline-fuelled combat experience in VR. Most VR games are still arcade-style, built on wave shooters, light puzzles and casual interaction. Reven tries to bridge that gap, putting the player in the middle of intense, cinematic combat with hand-tracked melee weapons: a katana and an axe.",
      "It's set in a story-rich, eerie amusement park overrun by a mafia gang, with fast encounters, rides to interact with, and explosive moments of violence and revenge. It doesn't aim to be subtle. It aims to make the player feel powerful, reactive and fully immersed in a world where every move and every strike matters."
    ], quote: "" },

    { key: "narrative", kicker: "Narrative", title: "The night his girlfriend was taken.", paras: [
      "Raven lived a quiet life, hiding his past as a deadly assassin. The night his girlfriend was taken, the shadows of his old self woke up. In a dim alley, two bald men smirked before dragging her away. Across the city, Raven answered a call. He listened in silence, eyes closed. Then they snapped open, burning red.",
      "The mafia had no idea who they had crossed. He moved like a ghost through the city to the abandoned amusement park where they held her. The neon entrance flickered. The place was empty, but it reeked of danger. In the grand circus hall, the first wave fell before they could react. Deeper in, past the shattered remains of a carousel, he reached the final battleground: the Ferris wheel rooftop.",
      "The boss stood waiting, confident. Confidence meant nothing against Raven's precision. With one final strike the boss fell. As Raven walked away, one truth remained: peace was never meant for men like him."
    ], quote: "",
      blocks: [
        { type: "images", items: [ { src: "assets/img/projects/reven-vr/storyboard.webp", caption: "Storyboard of the story's key beats" } ] },
        { type: "images", items: [ { src: "assets/img/projects/reven-vr/previz.webp", caption: "Pre-visualisation of the cutscenes. These images illustrate moments in the story; they are not in-game graphics." } ] }
      ] },

    { key: "environment", kicker: "Environment design", title: "An amusement park in the mafia's grip.", paras: [
      "The entrance plaza, dimly lit by flickering tungsten lights, looks normal at first, with food stalls and ticket booths intact, but the “No weapons allowed” sign on the gate hints at the violence inside. Further in, the midway is lined with game booths and carnival music, and the eerie silence makes the joy feel artificial.",
      "The circus tent, once full of cheers, is now a combat arena: flickering spotlights throw shadows over empty seats as henchmen rise out of the dark. The roller-coaster tracks still run and become high-speed battlegrounds where enemies shoot from above. The final confrontation is on an unstable rooftop high above the glowing city."
    ], quote: "",
      blocks: [
        { type: "holo", title: "The park", items: [
          { src: "assets/img/projects/reven-vr/env-map.webp", caption: "The park's layout" },
          { src: "assets/img/projects/reven-vr/gate.webp", caption: "The entrance gate" }
        ] }
      ] },

    { key: "ui", kicker: "Game UI", title: "A menu that stays in the dark.", paras: [
      "The start menu and the controls screen stay dark and red, like the rest of the game, so the player is in the world from the first screen."
    ], quote: "", image: { src: "assets/img/projects/reven-vr/ui.webp", caption: "Start menu, and the controls: push back, move, summon the axe, jump, rotate the camera, summon the katana" } },

    { key: "dynamics", kicker: "Game dynamics", title: "Explore, then fight.", paras: [
      "The park is dark and full of broken rides, abandoned stalls and blood trails that tell the story through the environment. The player moves through combat encounters and cutscenes that reveal the plot, with lighting and fog giving it a horror-action feel.",
      "Enemies spot the player from a distance and charge. At close range they throw a flying punch before moving into combos. Their AI surrounds the player, which makes fights more intense. The player's health bar drops with each hit; enemies have health too, and die with a proper animation. Different weapons deal different damage, and haptics follow the intensity of each attack."
    ], quote: "", image: { src: "assets/img/projects/reven-vr/dynamics.webp", caption: "Enemies charge, surround and close in" } },

    { key: "mechanics", show: [
        { type: "video", title: "Gameplay", file: "gameplay.mp4", caption: "Gameplay footage to come: a short muted loop goes in assets/video/." }
      ],
      kicker: "Game mechanics", title: "Street-fight combat, in your hands.", paras: [
      "The player wields a katana and an axe with VR hand tracking instead of controllers. The A and X buttons summon or dismiss weapons, and weapons can switch between hands at any time.",
      "Combat is fast and cinematic, inspired by street fights. Enemies attack in waves with punches and uppercuts. Each weapon has its own power, heavier strikes do more damage, and the controllers vibrate whenever the player takes or deals damage."
    ], quote: "", image: { src: "assets/img/projects/reven-vr/mechanics.webp", caption: "Katana and axe in hand" } }
  ]
};
