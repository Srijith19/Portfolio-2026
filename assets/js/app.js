/* ==========================================================================
   srijithdraj.com: the engine. You shouldn't need to edit this file to change
   what the site says; all words, links and images live in content/.
   No build step and no dependencies apart from Lenis (smooth scrolling).

   Routes (the part after # in the address)
     #home  #work  #archive  #films  #writing  #about  #resume  #colophon
     #p-<project id>      a project page (case study, entry or glimpse)
     #for-<words>         the "ask" results page

   Map of this file
     derived data ........ numbering and ordering projects
     small components .... thumbnails, cards, chips
     shell ............... top bar and footer
     HOME ................ hero, orbit, ask box, areas, flavours, films strip
     WORK, ARCHIVE ....... the two project listings
     ASK ................. keyword matching for "Tell me what you need"
     PROJECT PAGES ....... case studies, entries, glimpses, content blocks
     FILMS ............... the DVD player and its controller
     WRITING, ABOUT, RÉSUMÉ, COLOPHON
     command palette ..... the search box
     motion .............. reveals, smooth scrolling, scroll-linked effects
     router .............. which page to draw for the current address
     Films entrance ...... the TV that switches on and shatters
     global events ....... clicks, typing, keys, address changes
   ========================================================================== */
(function () {
  "use strict";
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("sdr:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sdr:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- derived data ---------- */
  const P = S.projects.slice();
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  // Accession numbers: SDR/<yy>/<nn>, numbered in order within each year. Undated work gets "––".
  (function assignAccession() {
    const chrono = P.slice().sort((a, b) => (a.sortYear || 9999) - (b.sortYear || 9999));
    const seq = {};
    chrono.forEach((p) => {
      const y = p.sortYear ? String(p.sortYear).slice(2) : "––";
      seq[y] = (seq[y] || 0) + 1;
      p.acc = "SDR/" + y + "/" + String(seq[y]).padStart(2, "0");
    });
  })();
  // Hidden projects keep their accession number but stay out of every list.
  for (let i = P.length - 1; i >= 0; i--) if (P[i].hidden) P.splice(i, 1);
  const ordered = P.slice().sort((a, b) => (b.sortYear || 0) - (a.sortYear || 0));
  const href = (p) => "#p-" + p.id;
  const yearLabel = (p) => p.year || "Undated";
  const isCase = (p) => p.depth === "Case Study";

  /* ---------- small components ---------- */
  function cover(p, opts = {}) {
    const src = opts.src === undefined ? p.cover : opts.src;
    const natural = src && opts.natural;
    const cls = "cover" + (opts.sm ? " sm" : "") + (src ? "" : " ph") + (natural ? " natural" : "");
    const style = opts.ratio && !natural ? ` style="aspect-ratio:${opts.ratio}"` : "";
    const pos = opts.focus !== false && p.focus && !natural ? ` style="object-position:${esc(p.focus)}"` : "";
    if (src) return `<div class="${cls}"${style}><img src="${esc(src)}" alt="${esc(opts.alt || p.title + ": " + p.summary)}" loading="lazy"${pos}></div>`;
    const label = opts.label || "Cover image to come";
    return `<div class="${cls}"${style} role="img" aria-label="${esc(p.title)}, ${esc(label.toLowerCase())}">
      <span class="ph-glyph" aria-hidden="true">${esc(p.title.charAt(0))}</span>
      <div class="ph-in"><div class="ph-top"><span>${esc(p.acc)}</span><span>${esc(label)}</span></div>
      <div class="ph-title">${esc(opts.title || p.title)}</div></div></div>`;
  }
  const chips = (p) => `<span class="chip">${esc(p.discipline)}</span>${(p.also || []).map((a) => `<span class="chip">${esc(a)}</span>`).join("")}`;
  const depthChip = (p) => `<span class="chip${isCase(p) ? " blue" : ""}">${esc(p.depth)}</span>`;
  /* Discipline icons, drawn on a 24px grid */
  const DI = {
    UX: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    XR: '<path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v5a2.5 2.5 0 0 1-2.5 2.5h-3.2l-1.8-2.4a1.9 1.9 0 0 0-3 0L8.7 17H5.5A2.5 2.5 0 0 1 3 14.5z"/>',
    Game: '<path d="M7 8h10a4 4 0 0 1 4 4.4l-.5 3.6a2.4 2.4 0 0 1-4.1 1.3L14.8 16H9.2l-1.6 1.3a2.4 2.4 0 0 1-4.1-1.3L3 12.4A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',
    Film: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 10.5l5-3v9l-5-3"/>',
    Visual: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15.5l-5-5L5 20"/>',
    Physical: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01"/>',
    Research: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>'
  };
  const dicon = (k, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DI[k] || ""}</svg>`;

  /* Bento thumbnail: a square made of six cells. The big cell is the cover;
     two small cells show `thumbs` images, or close-up crops of the cover. */
  // A project thumbnail as a bento: the cover, and five small squares of the work itself. No labels.
  /* Project thumbnail as a small bento: the cover, then three typed tiles picked per project in content/site.js
     (a screen shown whole, a telling detail, and a wide look at the process). Where a project has no picture
     for a slot, the tile shows its colours or its name instead of a crop of the cover. */
  // A project thumbnail: the cover, nothing else
  function thumb(p) {
    const img = p.thumb || p.cover || p.hero;
    return `<span class="pthumb${img ? "" : " ph"}" aria-hidden="true">${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" style="object-position:${esc(p.thumb ? "50% 50%" : p.focus || "50% 50%")}">` : `<span class="pt-ph">${esc(p.title)}</span>`}</span>`;
  }

  function card(p) {
    return `<a class="card${p.locked ? " locked" : ""}" href="${href(p)}" data-reveal>${thumb(p)}${p.locked ? `<span class="uc-chip mono">Under construction</span>` : ""}
      <span class="row1"><span class="t">${esc(p.title)}</span><span class="mono muted">${esc(yearLabel(p))}</span></span>
      <span class="s">${esc(p.summary)}</span></a>`;
  }
  const icon = {
    search: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="5.25" stroke="currentColor" stroke-width="1.5"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    theme: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 6h14M2 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    left: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const NAV = [["home", "Home"], ["ux-design", "UX Design"], ["xr-design", "XR Design"], ["archive", "Archive"], ["about", "About"]];

  /* ---------- shell ---------- */
  function shell(route) {
    const top = route.page;
    return `<a class="skip" href="#main" data-skip>Skip to content</a>
    <header class="nav"><div class="wrap">
      <a class="wordmark" href="#home" aria-label="${esc(S.owner.name)}, home"><i aria-hidden="true"></i>${esc(S.owner.name)}</a>
      <nav class="nav-links nav-pill" aria-label="Main">${NAV.map(([k, l]) => `<a href="#${k}"${top === k ? ' aria-current="page"' : ""}>${esc(l).replace(" Design", '<span class="nl-x">&nbsp;Design</span>').replace("Graphics &amp; ", '<span class="nl-x">Graphics &amp;&nbsp;</span>')}</a>`).join("")}<span class="nav-div" aria-hidden="true"></span><a class="nav-films" href="#films"${top === "films" ? ' aria-current="page"' : ""}><i class="rec" aria-hidden="true"></i><span>Films</span></a></nav>
      <div class="nav-tools">
        <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch light or dark">${icon.theme}</button>
        <button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu">${icon.menu}</button>
      </div></div></header>`;
  }
  // A pixel walker for the footer: two frames of a little me, in a blue shirt
  const WALK = [
    ["...####...", "..######..", "..#ssss#..", "..sesses..", "..ssssss..", "...ssss...", "..bbbbbb..", ".sbbbbbbs.", ".sbbbbbbs.", "..bbbbbb..", "..pp..pp..", "..pp..pp..", "..kk..kk.."],
    ["...####...", "..######..", "..#ssss#..", "..sesses..", "..ssssss..", "...ssss...", "..bbbbbb..", ".sbbbbbbs.", "..bbbbbbs.", "..bbbbbb..", "...pppp...", "..pp..pp..", ".kk....kk."]
  ];
  const WALK_C = { "#": "#15110E", s: "#9A6646", e: "#15110E", b: "#1F6FD6", p: "#2B3140", k: "#0B0B0D" };
  const walkerSvg = () => `<svg viewBox="0 0 10 13" shape-rendering="crispEdges" aria-hidden="true">${WALK.map((f, k) => `<g class="wk f${k}">${f.map((row, y) => [...row].map((c, x) => WALK_C[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${WALK_C[c]}"/>` : "").join("")).join("")}</g>`).join("")}</svg>`;
  function footer() {
    const cs = P.filter(isCase);
    const col = (t, links) => `<div><h4>${t}</h4><ul>${links.map(([l, h, a]) => `<li><a href="${h}"${a || ""}>${esc(l)}</a></li>`).join("")}</ul></div>`;
    return `<footer class="footer ft">
      <div class="ft-stage" data-ft>
        <p class="sr">${esc(S.owner.name)}</p>
        <canvas class="ft-name" aria-hidden="true"></canvas>
        <div class="ft-ground" aria-hidden="true"><span class="ft-walker">${walkerSvg()}<i class="ft-bubble mono"></i></span><i class="ft-line"></i></div>
        <p class="ft-hint mono" aria-hidden="true">Move the pointer. Click to jump.</p>
      </div>
      <div class="wrap">
      <div class="dir">
        ${col("Work", [...(S.areas || []).map((x) => [x.label, "#" + x.slug]), ["Archive", "#archive"]])}
        ${col("Archive", [["Everything", "#archive"], ...S.facets.discipline.values.map((d) => [d, "#archive", ` data-facet="discipline" data-value="${d}"`])])}
        ${col("Chapters", S.facets.chapter.values.map((c) => [c, "#archive", ` data-facet="chapter" data-value="${c}"`]))}
        ${col("Films and writing", [["Films", "#films"], ["Writing", "#writing"]])}
        ${col("About", [["Journey", "#about"], ["Résumé", "#resume"], ["Contact", "#about-contact"], ["Colophon", "#colophon"]])}
      </div>
      <div class="base"><span>Copyright © ${S.owner.since}–${new Date().getFullYear()} ${esc(S.owner.name)}. All work shown is my own unless credited.</span>
      <span><span class="ft-clock mono" data-clock>IST</span> · <button type="button" data-theme-toggle class="more" style="color:var(--fg-2)">Switch theme</button>${hapticSupport ? ` · <button type="button" data-haptics class="more" style="color:var(--fg-2)" aria-pressed="${hapticsOn}">Haptics ${hapticsOn ? "on" : "off"}</button>` : ""} · Last updated ${esc(S.owner.updated)}</span></div>
    </div></footer>`;
  }

  /* ---------- HOME ---------- */
  function home() {
    const ux = (S.homeUx || S.uxFeatured).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked);
    const flav = S.flavours.map((f) => Object.assign({}, f, { p: byId[f.id] })).filter((f) => f.p && !f.p.hidden && !f.p.locked);
    const shown = new Set([...ux.map((p) => p.id), ...flav.map((f) => f.id)]);
    const rest = ordered.filter((p) => !shown.has(p.id));
    const mq = S.marquee.map((m) => `<span>${esc(m)}</span><i aria-hidden="true"></i>`).join("");
    return `<main id="main">
    <section class="hero h6"><div class="h6-in">
      <span class="h6-name" aria-hidden="true">SDR</span>
      <div class="h6-stage">${orbitPx()}</div>
      ${heroSprites()}
      <div class="wrap h6-foot">
        <div class="h6-copy"><span class="h6-role">${esc(S.owner.role)}</span>
          <h1>${hlEm(S.owner.headline)}</h1></div>
        <div class="h6-side">${askHero()}</div>
      </div>
    </div></section>

    <div class="marquee" aria-hidden="true"><div class="mq-track">${mq}${mq}</div></div>

    <section class="section" aria-labelledby="hello-h"><div class="wrap hello" data-reveal>
      ${S.owner.portrait ? `<div class="hello-photo"><img src="${esc(S.owner.portrait)}" alt="Portrait of ${esc(S.owner.name)}"></div>` : ""}
      <div class="hello-text"><span class="dot-label">.hello</span><h2 id="hello-h" class="sr">About me</h2><p class="bio">${esc(S.owner.bio)}</p>
        <div class="facts">${S.owner.facts.map((f) => `<div><span class="dot-label">${esc(f.label)}</span><b>${esc(f.value)}</b><span class="muted">${esc(f.sub)}</span></div>`).join("")}</div>
        <a class="more" href="#about">More about me</a></div>
    </div></section>

    ${areasStage()}

    <section class="section" aria-labelledby="ux-h"><div class="wrap">
      <div class="section-head"><div><span class="dot-label">.ux design · case studies</span><h2 id="ux-h">Start with these.</h2></div><a class="more" href="#ux-design">UX Design</a></div>
      <div class="pt-grid">${ux.map((p) => areaTile(p)).join("")}</div>
    </div></section>

    ${flavoursAcc(flav)}

    <section class="section" aria-labelledby="also-h"><div class="wrap">
      <div class="section-head"><div><span class="dot-label">.from the archive</span><h2 id="also-h">Coursework, client work and experiments.</h2></div><a class="more" href="#archive">Browse the archive</a></div>
      <div class="type-index" id="type-index">${rest.slice(0, S.homeIndexMax || 8).map((p) => `<a class="ti" href="${href(p)}" data-id="${p.id}"><span class="ti-t">${esc(p.title)}</span></a>`).join('<span class="ti-sep" aria-hidden="true">/</span>')}<span class="ti-sep" aria-hidden="true">/</span><a class="ti ti-more" href="#archive">and more</a></div>
    </div><div class="hover-preview" id="hp" hidden></div></section>

    ${filmsStrip()}
    ${contactBlock()}
    </main>`;
  }
  /* Areas of work on Home: the Work page's pinned frame. Scroll, and the room changes in place. */
  function areasStage() {
    const A2 = S.areas || [];
    return `<section class="areas ar4" id="sec-areas" aria-label="Areas of work">
      <div class="wk" data-wk style="--n:${A2.length}"><div class="wk-pin">
        <span class="ar4-lab dot-label" aria-hidden="true">.areas of work</span>
        ${A2.map((a, i) => wkPanel(a, i, A2.length)).join("")}
        <span class="wk-hint mono" aria-hidden="true">Scroll</span>
      </div></div>
    </section>`;
  }
  // The last room on Home: everything else, in the archive
  function archPanel(i, n) {
    const ps = ordered.filter((p) => p.cover && !p.hidden && !p.locked).slice(0, 9);
    return `<section class="wk-p wk-arch" data-wk-p="${i}" aria-label="Archive">
        <div class="wk-copy"><span class="wk-no mono">${pad2(i + 1)} / ${pad2(n)}</span><h2><a href="#archive">Archive.</a></h2><p class="lead">Explore everything in the archive: case studies, coursework, client work and experiments since ${S.owner.since}, with filters and search.</p>
          <a class="btn wk-open" href="#archive">Explore the archive</a></div>
        <div class="wk-stage"><a class="wka-grid" href="#archive" aria-label="Open the archive">${ps.map((p, k) => `<span class="wka-c" style="--k:${k}"><img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}"><em class="mono">${esc(p.title)}</em></span>`).join("")}</a></div>
      </section>`;
  }
  /* The current role. Becomes a case-study row once that project is public. */
  function currentSlot() {
    const c = S.current; if (!c) return "";
    const p = c.project && byId[c.project];
    if (p && !p.hidden && !p.locked) return featureRow(p);
    return `<div class="current" data-reveal><span class="cur-dot" aria-hidden="true"></span>
      <div><span class="dot-label">.currently</span><h3>${esc(c.org)}</h3><p class="muted">${esc(c.role)}. ${esc(c.line)}</p></div>
      <span class="chip">Case study coming</span></div>`;
  }
  /* One project from every flavour: an accordion of panels. The open one shows its bento thumbnail. */
  function flavoursAcc(flav) {
    if (!flav.length) return "";
    return `<section class="section flav" aria-labelledby="fl-h"><div class="wrap">
      <div class="section-head"><div><span class="dot-label">.beyond screens</span><h2 id="fl-h">One project from every flavour.</h2></div><a class="more" href="#archive">Everything in the archive</a></div>
      <div class="acc" id="acc">${flav.map((f, i) => `<a class="acc-i${i === 0 ? " on" : ""}" href="${href(f.p)}" data-i="${i}" aria-label="${esc(f.label)}: ${esc(f.p.title)}">
        <span class="acc-bg" aria-hidden="true">${f.p.cover ? `<img src="${esc(f.p.cover)}" alt="" loading="lazy" style="object-position:${esc(f.p.focus || "50% 50%")}">` : ""}</span>
        <span class="acc-tab" aria-hidden="true"><span class="mono">${pad2(i + 1)}</span><b>${esc(f.label)}</b></span>
        <span class="acc-body">${thumb(f.p)}<span class="acc-txt"><span class="mono">${esc(f.name)} · ${esc(yearLabel(f.p))}</span><b>${esc(f.p.title)}</b><span>${esc(f.p.summary)}</span><span class="more">See the project</span></span></span>
        <i class="acc-bar" aria-hidden="true"></i></a>`).join("")}</div>
    </div></section>`;
  }
  /* A small door to the Films page. */
  function filmsStrip() {
    const shots = S.films.places.filter((x) => x.thumb);
    return `<section class="films-tone films-strip" aria-labelledby="fs-h"><div class="wrap"><a class="fs-in" href="#films" data-insert>
      <span class="fs-frame" aria-hidden="true">${shots.map((x, i) => `<img src="${esc(x.thumb)}" alt="" class="${i === 0 ? "on" : ""}" loading="lazy">`).join("")}<i class="fs-bar t"></i><i class="fs-bar b"></i></span>
      <span class="fs-text"><span class="fs-pill"><i class="rec" aria-hidden="true"></i>Films</span><b id="fs-h">Enter the world of films.</b><span>My other side, where I go to places and document them.</span></span>
      <span class="fs-player" aria-hidden="true">
        <span class="fs-load"><span class="fs-disc">${shots[0] ? `<img src="${esc(shots[0].thumb)}" alt="">` : ""}<i></i></span></span>
        <span class="fs-slab"><i class="fs-slit"></i><span class="fs-vfd mono">READY</span><i class="fs-led"></i></span>
        <span class="btn fs-btn">Insert disc</span>
      </span></a></div></section>`;
  }
  /* The hero orbit: a figure with everything I work on circling around it. */
  /* The hero: me, standing, faceless, with everything I work on circling my head. Drawn from my photo:
     swept-up hair, a beard line, a dark polo and backpack straps. Tap him and he waves. */
  function standingMe() {
    return `<svg class="me-fig" viewBox="0 0 240 500" role="img" aria-label="${esc(S.owner.name)}, drawn standing">
      <defs><linearGradient id="mf-shirt" x1="0" x2="1"><stop offset="0" class="mf-s1"/><stop offset="1" class="mf-s2"/></linearGradient>
        <linearGradient id="mf-sil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sil-a"/><stop offset=".55" class="sil-b"/><stop offset="1" class="sil-c"/></linearGradient></defs>
      <ellipse cx="120" cy="486" rx="76" ry="9" class="mf-shadow"/>
      <g class="mf-legs">
        <path d="M78 292 L164 292 L162 326 L156 466 L132 466 L124 344 L116 344 L108 466 L84 466 L78 326 Z" class="mf-jeans"/>
        <path d="M120 296 V340" class="mf-seam"/><path d="M95 330 L95 462 M145 330 L145 462" class="mf-crease"/>
        <path d="M84 462 h26 c9 0 15 7 15 15 H78 c-1-8 1-15 6-15z M130 462 h26 c5 0 8 7 7 15 H116 c0-8 5-15 14-15z" class="mf-shoe"/>
        <path d="M79 477 h46 M116 477 h46" class="mf-sole"/>
      </g>
      <g class="mf-arm mf-arm-l"><path d="M58 198 C52 228 54 258 66 284" class="mf-limb"/><circle cx="68" cy="290" r="10.5" class="mf-skin"/></g>
      <g class="mf-torso">
        <path d="M62 142 C82 128 102 126 120 128 C138 126 158 128 178 142 L192 200 L170 209 L168 298 C142 307 98 307 72 298 L70 209 L48 200 Z" fill="url(#mf-shirt)"/>
        <path d="M70 209 L72 197 M170 209 L168 197" class="mf-hem"/>
        <path d="M101 127 L120 152 L139 127 L132 124 L120 139 L108 124 Z" class="mf-collar"/>
        <path d="M120 152 V186" class="mf-placket"/><circle cx="120" cy="165" r="1.9" class="mf-btn"/><circle cx="120" cy="178" r="1.9" class="mf-btn"/>
        <path d="M90 131 C85 170 85 214 89 254 M150 131 C155 170 155 214 151 254" class="mf-strap"/>
        <rect x="80" y="196" width="16" height="10" rx="2" class="mf-buckle"/><rect x="144" y="196" width="16" height="10" rx="2" class="mf-buckle"/>
      </g>
      <g class="mf-arm mf-arm-r"><path d="M182 198 C188 228 186 258 174 284" class="mf-limb"/><circle cx="172" cy="290" r="10.5" class="mf-skin"/></g>
      <g class="mf-head">
        <path d="M105 104 h30 v28 c-8 5-22 5-30 0z" class="mf-neck"/>
        <ellipse cx="83" cy="84" rx="6.5" ry="11" class="mf-skin"/><ellipse cx="157" cy="84" rx="6.5" ry="11" class="mf-skin"/>
        <ellipse cx="120" cy="78" rx="37" ry="43" class="mf-skin"/>
        <path d="M84 80 C85 108 102 123 120 124 C138 123 155 108 156 80 C152 95 143 104 133 105 C127 99 113 99 107 105 C97 104 88 95 84 80 Z" class="mf-beard"/>
        <path d="M106 98 C113 93 127 93 134 98 C127 100 113 100 106 98 Z" class="mf-beard"/>
        <path d="M80 76 C73 46 88 20 112 15 C121 4 142 3 152 14 C165 18 171 36 166 54 C168 61 164 69 160 75 C158 64 153 56 147 52 C140 58 127 58 119 52 C110 58 98 60 92 64 C87 68 83 72 80 76 Z" class="mf-hair"/>
        <path d="M100 30 C110 21 124 19 136 23 M114 38 C124 31 138 31 150 38 M146 22 C152 24 157 30 158 38" class="mf-tuft"/>
    </svg>`;
  }
  function orbit() {
    const nodes = S.orbit.map((o, i) => {
      const attrs = o.facet ? ` href="#archive" data-facet="${o.facet}" data-value="${esc(o.value)}"` : o.href ? ` href="${o.href}"` : "";
      const tag = attrs ? "a" : "span";
      return `<li><${tag} class="node r${o.ring}${o.icon ? "" : " tool"}"${attrs} data-ring="${o.ring}" data-i="${i}">${o.icon ? `<span class="nd-ic">${pxIcon(o.icon)}</span>` : ""}<span>${esc(o.label)}</span></${tag}></li>`;
    }).join("");
    return `<div class="orbit has-fig" id="orbit">
      <svg class="rings" viewBox="0 0 600 760" aria-hidden="true"><g transform="rotate(-8 300 167)">
        <ellipse cx="300" cy="167" rx="282" ry="62"/><ellipse cx="300" cy="167" rx="208" ry="46"/><ellipse cx="300" cy="167" rx="140" ry="31"/></g></svg>
      <div class="glow" aria-hidden="true"></div><div class="halo" aria-hidden="true"><i></i><i></i><i></i></div>
      <button type="button" class="me-btn" aria-label="Say hello">${standingMe()}</button>
      <span class="me-bub mono" aria-live="polite"></span><span class="orb-hint mono" aria-hidden="true">Tap me · drag the ring</span>
      <ul class="nodes" aria-label="What I work on">${nodes}</ul>
    </div>`;
  }

  // The hero: my photo, redrawn as pixels that fly in and scatter from the pointer, with what I do circling my head
  // Headline with the last two fields set in italic serif: "…, *Games*, and *Visual Media*"
  function hlEm(t) {
    const m = t.match(/^(.*?)(Games)(, and )(Visual Media)(.*)$/);
    return m ? `${esc(m[1])}<em>${m[2]}</em>${esc(m[3])}<em>${m[4]}</em>${esc(m[5])}` : esc(t);
  }
  function orbitPx() {
    const nodes = S.orbit.map((o, i) => {
      const attrs = o.facet ? ` href="#archive" data-facet="${o.facet}" data-value="${esc(o.value)}"` : o.href ? ` href="${o.href}"` : "";
      const tag = attrs ? "a" : "span";
      return `<li><${tag} class="node r${o.ring}${o.icon ? "" : " tool"}"${attrs} data-ring="${o.ring}" data-i="${i}">${o.icon ? `<span class="nd-ic">${pxIcon(o.icon)}</span>` : ""}<span>${esc(o.label)}</span></${tag}></li>`;
    }).join("");
    return `<div class="orbit has-me has-px" id="orbit">
      <svg class="rings" viewBox="0 0 600 600" aria-hidden="true"><g transform="rotate(-8 300 186)">
        <ellipse cx="300" cy="186" rx="282" ry="62"/><ellipse cx="300" cy="186" rx="208" ry="46"/><ellipse cx="300" cy="186" rx="140" ry="31"/></g></svg>
      <div class="glow" aria-hidden="true"></div>
      <div class="holo-beam" aria-hidden="true"></div>
      <canvas class="me pix-me holo" role="img" aria-label="A hologram of ${esc(S.owner.name)}: holding up a phone to shoot, then in a VR headset, then wearing headphones"></canvas>
      <div class="holo-base" aria-hidden="true"><i></i></div>
      <span class="me-bub mono" aria-live="polite"></span><span class="orb-hint mono" aria-hidden="true">Tap me · drag the ring</span>
      <ul class="nodes" aria-label="What I work on">${nodes}</ul>
    </div>`;
  }
  /* The hologram: my photo stays put while the things I care about are projected onto me in turn:
     a phone held up to shoot, a VR headset, then headphones. The gear is drawn here as plain generic shapes. */
  // Each scene is my photo with one thing laid over it, taken from mock-ups lined up to the same photo
  // A scene is a cut-out of me (b) and the gear (o), each 580 × 570 and lined up head to head. crop: the orbit photo is wider.
  function holoScene(im, over, crop) {
    const mk = (src, cr) => { const c = document.createElement("canvas"); c.width = 580; c.height = 570; const g = c.getContext("2d"); if (src) cr ? g.drawImage(src, cr, 0, 580, 570, 0, 0, 580, 570) : g.drawImage(src, 0, 0, 580, 570); return c; };
    return { b: mk(im, crop), o: over ? mk(over) : null };
  }
  function holoField(cv, scenes, o = {}) {
    const ctx = cv.getContext("2d"); if (!ctx) return null;
    const dpr = Math.min(2, devicePixelRatio || 1), isDark = () => (document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    const PAL = { dark: ["#0E3A7A", "#1653A8", "#1F6FD6", "#3B8BF0", "#62A7FF", "#8CC2FF", "#B9DBFF", "#E2F1FF"], light: ["#0B2A66", "#133A85", "#1C4FA6", "#2A66C4", "#3F7DD8", "#5A93E2", "#7FAEEC", "#A9C9F4"] };
    let W = 0, H = 0, cell = 6, parts = [], cur = 0, raf = 0, mx = -9999, my = -9999, live = true, visible = true, burst = 0;
    const build = () => {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return false;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(4, Math.round(W / (W < 420 ? 84 : 100)));
      const cols = Math.floor(W / cell), rows = Math.floor(H / cell), off = document.createElement("canvas"); off.width = cols; off.height = rows;
      const oc = off.getContext("2d", { willReadFrequently: true }), w2 = rows * (580 / 570);
      const grab = (c) => { oc.clearRect(0, 0, cols, rows); oc.drawImage(c, (cols - w2) / 2, 0, w2, rows); return oc.getImageData(0, 0, cols, rows).data; };
      const L = (d, i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      // each scene: me (equalised on its own tone curve, so every photo reads the same) and the gear on top, drawn bright
      const data = scenes.map((sc) => { const b = grab(sc.b), o = sc.o ? grab(sc.o) : null, cdf = new Float32Array(256); let tot = 0;
        for (let i = 0; i < b.length; i += 4) if (b[i + 3] >= 120) { cdf[(L(b, i) * 255) | 0]++; tot++; }
        let a = 0; for (let k = 0; k < 256; k++) { a += cdf[k]; cdf[k] = a / Math.max(1, tot); }
        return { b, o, cdf }; });
      const old = parts; parts = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, ls = data.map(({ b, o, cdf }) => o && o[i + 3] >= 120 ? (L(o, i) < .1 ? -1 : 2 + (L(o, i) < .3 ? .12 : .72 + .28 * L(o, i))) : b[i + 3] < 120 ? -1 : cdf[(L(b, i) * 255) | 0] * .8);
        if (ls.every((v) => v < 0)) continue;
        const hx = x * cell, hy = y * cell;
        parts.push({ hx, hy, ls, x: reduced || old.length ? hx : hx + (Math.random() - .5) * W * .9, y: reduced || old.length ? hy : hy + H * (.3 + Math.random() * .7), vx: 0, vy: 0, s: 0, l: ls[cur], t: performance.now() + (reduced || old.length ? 0 : ((rows - y) / rows) * 700 + Math.random() * 420) });
      }
      kick(); return true;
    };
    const show = (k) => {
      const prev = cur; cur = k; const t0 = performance.now();
      parts.forEach((p) => { if (Math.abs(p.ls[prev] - p.ls[k]) < .02) return; p.t = t0 + (p.hy / H) * 520 + Math.random() * 120; p.sw = true; });
      kick();
    };
    const draw = (now) => {
      raf = 0; if (!cv.isConnected) return;
      const dark = isDark(), P = dark ? PAL.dark : PAL.light, n = P.length, h = cell / 2, R = 64, R2 = R * R; let moving = false;
      // tones of 2 and up are gear laid over the photo; in light mode gear is drawn dark and solid so it reads on white
      const ci = (v) => Math.round(Math.min(1, Math.max(0, v >= 2 ? (dark ? v - 2 : 1 - (v - 2)) : v)) * (n - 1));
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
      const by = P.map(() => []);
      for (const p of parts) {
        if (now < p.t) { moving = true; if (p.s > .04 && !p.sw) by[ci(p.l)].push(p); else if (p.sw && p.s > .04) by[ci(p.l)].push(p); continue; }
        if (p.sw) { p.sw = false; p.l = p.ls[cur]; p.x += (Math.random() - .5) * cell * 3; p.y -= cell * (1 + Math.random() * 2); }
        else if (p.l !== p.ls[cur] && p.s < .05) p.l = p.ls[cur];
        let ax = (p.hx - p.x) * .08, ay = (p.hy - p.y) * .08; const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / R) * 8; ax += (dx / dd) * f; ay += (dy / dd) * f; }
        if (burst) { const bx = p.x - burst.x, by2 = p.y - burst.y, bd = Math.hypot(bx, by2) || 1; if (bd < 240) { const f = (1 - bd / 240) * 26; ax += (bx / bd) * f; ay += (by2 / bd) * f - 6; } }
        p.vx = (p.vx + ax) * .76; p.vy = (p.vy + ay) * .76; p.x += p.vx; p.y += p.vy;
        const L0 = p.ls[cur], goal = L0 < 0 ? 0 : L0 >= 2 ? (dark ? .3 + .66 * (L0 - 2) : .3 + .62 * (L0 - 2)) : dark ? .3 + .66 * L0 : .34 + .58 * (1 - L0); p.s += (goal - p.s) * .14;
        if (Math.abs(p.vx) + Math.abs(p.vy) > .03 || Math.abs(goal - p.s) > .01) moving = true;
        if (p.s < .04) continue;
        by[ci(p.l)].push(p);
      }
      burst = 0;
      by.forEach((arr, c) => { if (!arr.length) return; ctx.fillStyle = P[c]; ctx.beginPath(); for (const p of arr) { const r = h * p.s; ctx.moveTo(p.x + h + r, p.y + h); ctx.arc(p.x + h, p.y + h, r, 0, 6.2832); } ctx.fill(); });
      ctx.globalCompositeOperation = "source-over";
      if ((moving || mx > -999) && visible) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf && live) raf = requestAnimationFrame(draw); };
    const host = o.host || cv, mv = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; kick(); }, lv = () => { mx = my = -9999; kick(); };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerleave", lv);
    let rt; const rs = () => { clearTimeout(rt); rt = setTimeout(() => build(), 160); };
    addEventListener("resize", rs); const th = () => kick(); document.addEventListener("themechange", th);
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }) : null; io && io.observe(cv);
    cleanup.push(() => { live = false; cancelAnimationFrame(raf); removeEventListener("resize", rs); document.removeEventListener("themechange", th); io && io.disconnect(); host.removeEventListener("pointermove", mv); host.removeEventListener("pointerleave", lv); });
    build();
    return { show, burst: (x, y) => { burst = { x, y }; kick(); }, get visible() { return visible; } };
  }
  function pxPortrait() {
    const orb = $("#orbit.has-px"), cv = orb && $(".pix-me", orb); if (!cv || !S.owner.orbitPhoto) return;
    const bub = $(".me-bub", orb), NAMES = ["I shoot videos", "I build in XR", "Audiophile"];
    const load = (src) => new Promise((ok) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const dir = S.owner.orbitPhoto.replace(/[^/]*$/, "");
    // Three scenes, one after another: shooting on a phone, in a VR headset, and in headphones
    Promise.all([dir + "holo-a-shoot.webp", dir + "holo-a-phone.webp", dir + "holo-b-xr.webp", dir + "holo-b-headset.webp", S.owner.orbitPhoto, dir + "holo-headphones.webp"].map(load)).then(([a, ap, b, bh, im, hp]) => {
      if (!cv.isConnected || !im) return;
      const hf = holoField(cv, [holoScene(a || im, ap, a ? 0 : 90), holoScene(b || im, bh, b ? 0 : 90), holoScene(im, hp, 90)], { host: orb });
      if (!hf) return;
      let k = 0;
      const say = (t) => { if (!bub) return; bub.textContent = t; bub.classList.remove("on"); void bub.offsetWidth; bub.classList.add("on"); };
      const next = () => { if (!cv.isConnected) return; if (hf.visible && !document.hidden) { k = (k + 1) % 3; hf.show(k); orb.dataset.holo = k; } tm = setTimeout(next, 3200); };
      let tm = reduced ? 0 : setTimeout(next, 3600); cleanup.push(() => clearTimeout(tm));
      cv.addEventListener("click", (e) => { haptic("tick"); const r = cv.getBoundingClientRect(); hf.burst(e.clientX - r.left, e.clientY - r.top); say(NAMES[k]); });
    });
  }

  // The hero: me, standing in front of a hand of real project covers, one card per kind of work
  function heroDeck() {
    const D = S.heroDeck || [], n = D.length;
    const cards = D.map((d, i) => { const p = d.p ? byId[d.p] : null, img = d.img || (p && (p.cover || p.hero)) || "";
      const k = i - (n - 1) / 2, sg = Math.sign(k), a = Math.abs(k) - .5;
      return `<a class="hd-card" href="${esc(d.href || "#work")}" style="--sx:${(sg * (a + .9)).toFixed(2)};--a:${a};--r:${(sg * (2 + a * 4)).toFixed(1)}deg;--i:${i}" aria-label="${esc(d.label)}">
        <span class="hd-img">${img ? `<img src="${esc(img)}" alt="" loading="eager" decoding="async" style="object-position:${esc(d.focus || (p && p.focus) || "50% 50%")}">` : ""}</span>
        <span class="hd-tag"><span class="nd-ic">${pxIcon(d.icon)}</span><span class="hd-l">${esc(d.label)}</span><span class="hd-s">${esc(d.short || d.label)}</span></span></a>`; }).join("");
    return `<div class="hdeck" id="orbit">
      <div class="glow" aria-hidden="true"></div><div class="hd-floor" aria-hidden="true"></div>
      <div class="hd-fan">${cards}</div>
      <button type="button" class="me-btn" aria-label="Say hello">${standingMe()}</button>
      <span class="me-bub mono" aria-live="polite"></span>
    </div>`;
  }
  function featureRow(p) {
    return `<a class="feature" href="${href(p)}">${thumb(p)}
      <div class="meta"><span class="mono muted">${esc(p.acc)} · ${esc(p.year)} · ${esc(p.context)}</span>
      <h3>${esc(p.title)}</h3><p class="sum">${esc(p.summary)}</p>
      ${p.outcome ? `<p class="out">${esc(p.outcome)}</p>` : ""}
      <div class="tags">${depthChip(p)}${chips(p)}${/^In (progress|development)$/i.test(p.status || "") ? `<span class="chip blue">${esc(p.status)}</span>` : ""}</div>
      <span class="more">${isCase(p) ? "Read the case study" : "See the project"}${p.readMins ? ` · ${p.readMins} min` : ""}</span></div></a>`;
  }

  function contactBlock() {
    return `<section class="section band" id="about-contact" aria-labelledby="ct-h"><div class="wrap" style="display:grid;gap:28px">
      <div class="ct-head"><span class="dot-label">.say hello</span><h2 id="ct-h" class="statement-sm">${esc(S.owner.freelance)}</h2>${S.owner.freelanceSub ? `<p class="lead">${esc(S.owner.freelanceSub)}</p>` : ""}</div>
      ${keyboard()}
    </div></section>`;
  }
  // Contact links as mechanical keycaps on a cutting mat, each with a handwritten note
  function keyboard() {
    const keys = (S.contactKeys || []).map((k) => {
      const href = k.kind === "mail" ? `mailto:${S.owner.email}` : k.kind === "resume" ? (S.owner.resumePdf || "#resume") : ((S.owner.links.find((l) => l.label === k.label) || {}).href || "");
      return href ? Object.assign({}, k, { href }) : null;
    }).filter(Boolean);
    const arrow = `<svg class="ka" viewBox="0 0 40 48" aria-hidden="true"><path d="M21 46c-7-11 6-19-1-40"/><path d="M12 13l8-9 7 10"/></svg>`;
    return `<div class="mat" data-keys>
      <div class="mat-ruler" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<span style="left:${i * 120 + 4}px">${i}</span>`).join("")}</div>
      <span class="mat-angle" aria-hidden="true">45°</span>
      <ul class="keys" role="list">${keys.map((k, i) => {
        const ext = /^https?:/.test(k.href), dl = k.kind === "resume" && S.owner.resumePdf;
        const note = `<p class="kn">${esc(k.note)}${k.kind === "mail" ? `<span class="kn-mail" id="email-addr">${esc(S.owner.email)}</span>` : ""}</p>`;
        return `<li class="kc ${i % 2 ? "up" : "down"}${k.kind === "resume" ? " wide" : ""}" style="--r:${i % 2 ? 2 : -2}deg">
          <div class="knote">${note}${arrow}</div>
          <a class="key t-${esc(k.tone || "light")}" href="${esc(k.href)}" data-key="${esc((k.letter || "").toLowerCase())}"${k.kind === "mail" ? ` data-mail="${esc(S.owner.email)}"` : ""}${ext ? ' target="_blank" rel="noopener"' : ""}${dl ? " download" : ""}><span class="cap">${k.letter ? `<span class="lg" aria-hidden="true">${esc(k.letter)}</span>` : ""}<span class="lb">${esc(k.label)}${k.kind === "resume" ? ' <b aria-hidden="true">↓</b>' : ""}</span></span></a>
        </li>`;
      }).join("")}</ul>
    </div>`;
  }

  /* ---------- AREA PAGES: UX Design, XR Design, Graphics and Games ---------- */
  const areaOf = (slug) => (S.areas || []).find((a) => a.slug === slug);
  const inArea = (a, p) => a.disciplines.includes(p.discipline) || (p.also || []).some((d) => a.disciplines.includes(d));
  // A project on a discipline page: the bento thumbnail made small, with its name and one line beside it
  // A project as a bento: the picture, the problem, how I went about it, two pictures from the work, and where to read it
  function bento(p, i) {
    const b = (S.bento || {})[p.id]; if (!b) return areaTile(p, false);
    const dir = `assets/img/projects/${p.id}/`, pics = (b.pics || []).map((f) => dir + f);
    return `<a class="bn${i % 2 ? " flip" : ""}${pics.length ? "" : " nopics"}" href="${href(p)}" data-reveal aria-label="${esc(p.title)}">
      <span class="bn-main">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : ""}</span>
      <span class="bn-t bn-prob"><em>Problem</em><span>${esc(b.problem)}</span></span>
      <span class="bn-t bn-how"><em>How</em><span>${esc(b.how)}</span></span>
      <span class="bn-t bn-both"><em>Problem</em><span>${esc(b.problem)}</span><em>How</em><span>${esc(b.how)}</span></span>
      ${pics.map((src, k) => `<span class="bn-pic bn-p${k + 1}"><img src="${esc(src)}" alt="" loading="lazy"></span>`).join("")}
      <span class="bn-name"><b>${esc(p.title)}</b><span>${esc(p.outcome || p.summary)}</span><i aria-hidden="true">→</i></span>
    </a>`;
  }
  function areaTile(p, wide) {
    return `<a class="atile${wide ? " wide" : ""}" href="${href(p)}" data-reveal>${thumb(p)}
      <span class="pt-meta"><span class="mono pt-k">${wide ? "Start here · " : ""}${esc(p.discipline)} · ${esc(yearLabel(p))}</span><b class="pt-n">${esc(p.title)}</b><span class="pt-s">${esc(p.summary)}</span>${wide && p.outcome ? `<span class="pt-o">${esc(p.outcome)}</span>` : ""}
      <span class="more">${isCase(p) ? "Read the case study" : "See the project"}</span></span></a>`;
  }
  // The current role as a tile beside the UX projects (becomes the project's own tile once it is public)
  function curTileHtml() {
    const cur = S.current; if (!cur) return "";
    const p = cur.project && byId[cur.project];
    if (p && !p.hidden && !p.locked) return areaTile(p);
    return `<div class="atile pt-cur" data-reveal><span class="pt-curmark" aria-hidden="true"><span class="cur-dot"></span></span><span class="pt-meta"><span class="mono pt-k">Currently</span><b class="pt-n">${esc(cur.org)}</b><span class="pt-s">${esc(cur.role)}. ${esc(cur.line)}</span><span class="chip">Case study coming</span></span></div>`;
  }
  /* UX: a design-tool board. The process as a flow; pick a step (or let the cursor walk it) to see where it happened in my projects. */
  // How I work, as one quiet line under the UX title: five steps; the active one shows what it meant on real projects
  function uxRail(a) {
    const H = a.how;
    return `<div class="uxr" data-uxr aria-label="How I work">
      <ol class="uxr-steps">${H.map((h, i) => `<li><button type="button" class="uxr-s${i ? "" : " on"}" data-uxr-i="${i}" aria-pressed="${!i}"><span class="mono">${pad2(i + 1)}</span>${esc(h.step)}</button></li>`).join("")}<li class="uxr-loop mono" aria-hidden="true">↺ repeat</li></ol>
      ${H.map((h, i) => `<div class="uxr-d${i ? "" : " on"}" data-uxr-d="${i}"><b>${esc(h.line)}</b><span class="uxr-ev">${h.ev.map((e) => { const p = byId[e.p]; return p && !p.hidden && !p.locked ? `<a href="${href(p)}"><em>${esc(p.title)}</em>${esc(e.t)}</a>` : ""; }).join("")}</span></div>`).join("")}
    </div>`;
  }
  function fcpins() {
    $$("[data-fcpin]").forEach((w) => {
      const n = +getComputedStyle(w).getPropertyValue("--n") || $$("[data-fp]", w).length, bs = $$("[data-fp]", w), ts = $$("[data-fpt]", w), ss = $$("[data-fs]", w), bar = $(".fcpin-bar i", w); let cur = -1;
      const set = (k) => { if (k === cur) return; cur = k; bs.forEach((b, i) => b.classList.toggle("on", i === k)); ts.forEach((t, i) => t.classList.toggle("on", i === k)); ss.forEach((t, i) => t.classList.toggle("on", i === k)); haptic("tick"); };
      const on = () => { const r = w.getBoundingClientRect(), total = r.height - innerHeight, p = Math.min(.9999, Math.max(0, -r.top / Math.max(1, total))); bar.style.width = (p * 100) + "%"; set(Math.floor(p * n)); };
      bs.forEach((b, i) => b.addEventListener("click", () => { const r = w.getBoundingClientRect(), total = r.height - innerHeight, y = scrollY + r.top + total * ((i + .5) / n); if (lenis) lenis.scrollTo(y, { duration: 1 }); else scrollTo({ top: y, behavior: "smooth" }); }));
      on(); onScroll(on);
    });
  }
  function uxLab() {
    const L = $("[data-uxlab]"); if (!L) return;
    const bs = $$("[data-uxs]", L), svg = $(".uxlab-svg", L), cap = $(".uxlab-cap", L), taps = $(".ul-taps", L);
    const T = ["Go where the work happens, and listen.", "Name the one problem worth solving.", "Go wide before going deep.", "Make it real enough to argue with.", "Put it in front of people. Tap the screen."];
    let i = 0, t, auto = !reduced;
    const show = (k, user) => { i = k; svg.dataset.s = k; bs.forEach((b, j) => b.setAttribute("aria-selected", j === k)); cap.innerHTML = `<b>${esc(bs[k].textContent.slice(2))}.</b> ${T[k]}`; L.classList.toggle("test", k === 4); if (user) { auto = false; clearTimeout(t); haptic("select"); } };
    bs.forEach((b, j) => b.addEventListener("click", () => show(j, true)));
    const tick = () => { if (!L.isConnected) return; if (auto) show((i + 1) % 5); t = setTimeout(tick, 2600); };
    t = setTimeout(tick, 2600); cleanup.push(() => clearTimeout(t));
    svg.addEventListener("click", (e) => { if (i !== 4) { show(4, true); } const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      if (q.x < 96 || q.x > 264 || q.y < 26 || q.y > 398) return;
      taps.insertAdjacentHTML("beforeend", `<circle class="ul-tap" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="14"/>`); haptic("tap"); if (taps.children.length > 24) taps.firstElementChild.remove(); L.classList.add("tapped"); });
  }
  function uxLedger() {
    const L = $("[data-uxl]"); if (!L) return;
    const fl = $(".uxl-float", L), fi = $("img", fl), rows = $$(".uxl-r", L), bs = $$("[data-uxl-f]", L);
    bs.forEach((b) => b.addEventListener("click", () => { const d = b.dataset.uxlF; bs.forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false"));
      rows.forEach((r) => r.classList.toggle("dim", d !== "All" && r.dataset.dom !== d)); haptic("select"); }));
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false;
    const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; fl.style.transform = `translate(${x}px, ${y}px) rotate(${(tx - x) * .02}deg)`; raf = on || Math.abs(tx - x) > .5 ? requestAnimationFrame(loop) : 0; };
    $$(".uxl-r a", L).forEach((a) => {
      a.addEventListener("pointerenter", () => { if (!a.dataset.cover) return; fi.src = a.dataset.cover; fl.classList.add("on"); on = true; if (!raf) raf = requestAnimationFrame(loop); });
      a.addEventListener("pointerleave", () => { fl.classList.remove("on"); on = false; });
    });
    L.addEventListener("pointermove", (e) => { const r = L.getBoundingClientRect(); tx = e.clientX - r.left + 28; ty = e.clientY - r.top - 120; });
    cleanup.push(() => cancelAnimationFrame(raf));
  }
  function uxRails() {
    const r = $("[data-uxr]"); if (!r) return;
    const bs = $$("[data-uxr-i]", r), ds = $$("[data-uxr-d]", r); let i = 0, t, auto = !reduced;
    const show = (k) => { i = (k + bs.length) % bs.length; bs.forEach((b, j) => { b.classList.toggle("on", j === i); b.classList.toggle("done", j < i); b.setAttribute("aria-pressed", j === i); }); ds.forEach((d, j) => d.classList.toggle("on", j === i)); if (auto) { clearTimeout(t); t = setTimeout(() => show(i + 1), 3600); } };
    bs.forEach((b, k) => b.addEventListener("click", () => { auto = false; clearTimeout(t); show(k); haptic("tick"); }));
    show(0); cleanup.push(() => clearTimeout(t));
  }
  function howBoard(a) {
    const H = a.how, pos = [[13, 15], [32, 56], [51, 13], [70, 56], [88, 15]];
    const node = (h, i) => `<button type="button" class="hb-n${i ? "" : " on"}" data-hb="${i}" style="--x:${pos[i % 5][0]}%;--y:${pos[i % 5][1]}%" aria-pressed="${!i}"><span class="mono">${pad2(i + 1)}</span><b>${esc(h.step)}</b><i class="hb-h tl"></i><i class="hb-h tr"></i><i class="hb-h bl"></i><i class="hb-h br"></i></button>`;
    const ev = (h, i) => `<div class="hb-ev${i ? "" : " on"}" data-hbe="${i}" role="tabpanel"><p class="hb-line">${esc(h.line)}</p><ul>${h.ev.map((e) => { const p = byId[e.p]; return p && !p.hidden && !p.locked ? `<li><a href="${href(p)}"><span class="hb-chip mono">${esc(p.title.replace(" redesign", "").replace(" for Apple Watch", ""))}</span><span>${esc(e.t)}</span></a></li>` : ""; }).join("")}</ul></div>`;
    return `<div class="hb" data-hb-board>
      <div class="hb-bar mono" aria-hidden="true"><span><i></i><i></i><i></i></span><span>how-i-work.fig</span><span class="hb-zoom">100%</span></div>
      <div class="hb-canvas">
        <span class="hb-frame mono" aria-hidden="true">Frame · How I work</span>
        <svg class="hb-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 35 C 21 46, 26 50, 30 56"/><path d="M35 56 C 41 46, 45 40, 49 33"/><path d="M54 33 C 59 42, 63 50, 67 56"/><path d="M73 56 C 78 46, 82 42, 86 35"/><path class="loop" d="M90 36 C 97 96, 34 99, 32 77"/></svg>
        <span class="hb-iter mono" aria-hidden="true">↺ iterate</span>
        ${H.map(node).join("")}
        <span class="hb-cur" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M2 1l11 6.5-5 1.2L5.6 14z"/></svg><em>${esc(S.owner.name.split(" ")[0])}</em></span>
      </div>
      <div class="hb-evs" aria-live="polite">${H.map(ev).join("")}</div>
    </div>`;
  }
  function howBoards() {
    const b = $("[data-hb-board]"); if (!b) return;
    const ns = $$("[data-hb]", b), es = $$("[data-hbe]", b), cur = $(".hb-cur", b), cv = $(".hb-canvas", b);
    let i = 0, auto = !reduced, t;
    const show = (k) => {
      i = (k + ns.length) % ns.length;
      ns.forEach((n, j) => { n.classList.toggle("on", j === i); n.setAttribute("aria-pressed", j === i); n.classList.toggle("done", j < i); });
      es.forEach((e, j) => e.classList.toggle("on", j === i));
      const n = ns[i], r = n.getBoundingClientRect(), c = cv.getBoundingClientRect();
      cur.style.transform = `translate(${(r.left - c.left + r.width * 0.72).toFixed(0)}px, ${(r.top - c.top + r.height * 0.7).toFixed(0)}px)`;
      if (auto) { clearTimeout(t); t = setTimeout(() => show(i + 1), 3400); }
    };
    ns.forEach((n, k) => { n.addEventListener("click", () => { auto = false; clearTimeout(t); show(k); haptic("tick"); }); n.addEventListener("pointerenter", () => { if (matchMedia("(hover: hover)").matches) { auto = false; clearTimeout(t); show(k); } }); });
    b.addEventListener("pointerleave", () => { if (!reduced && !auto) { auto = true; t = setTimeout(() => show(i + 1), 2400); } });
    const rs = () => show(i); addEventListener("resize", rs);
    cleanup.push(() => { clearTimeout(t); removeEventListener("resize", rs); });
    requestAnimationFrame(() => show(0));
  }
  /* XR: a room you stand in. A tracked floor, and the projects hanging around you; the pointer turns your head. */
  function xrRoom(a) {
    const ps = (a.projects || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked).slice(0, 5), n = ps.length;
    return `<div class="xroom" data-xroom style="--n:${n}">
      <div class="xr-sky" aria-hidden="true"><svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path class="r1" d="M0 140 L90 96 L170 122 L260 70 L340 110 L430 60 L520 104 L600 78 L690 118 L780 64 L870 100 L960 74 L1050 112 L1130 88 L1200 104 V200 H0Z"/><path class="r2" d="M0 160 L120 124 L230 150 L330 118 L460 150 L560 128 L700 156 L820 126 L940 152 L1060 130 L1200 150 V200 H0Z"/></svg></div>
      <div class="xr-floor" aria-hidden="true"></div>
      <div class="xr-ring">${ps.map((p, i) => `<a class="xr-pan" href="${href(p)}" style="--i:${i};--a:${((i - (n - 1) / 2) * 30).toFixed(1)}deg">
        <span class="xr-pm">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : ""}</span>
        <span class="xr-pl mono"><b>${esc(p.title)}</b><em>${esc(p.discipline)} · ${esc(yearLabel(p))}</em></span></a>`).join("")}</div>
      <span class="xr-ret" aria-hidden="true"></span>
      <p class="xr-tip mono" aria-hidden="true"><i></i>Look around: move the pointer</p>
    </div>`;
  }
  function xrRooms() {
    const r = $("[data-xroom]"); if (!r || reduced) return;
    const hero = r.closest(".area-hero") || r, ret = $(".xr-ret", r);
    let yaw = 0, pitch = 0, ty = 0, tp = 0, raf = 0, on = true, t0 = performance.now();
    const mv = (e) => { const b = hero.getBoundingClientRect(); ty = ((e.clientX - b.left) / b.width - 0.5) * 34; tp = ((e.clientY - b.top) / b.height - 0.5) * -10; const rb = r.getBoundingClientRect(); ret.style.transform = `translate(${e.clientX - rb.left}px, ${e.clientY - rb.top}px)`; r.classList.add("tracking"); };
    const lv = () => { ty = 0; tp = 0; r.classList.remove("tracking"); };
    hero.addEventListener("pointermove", mv); hero.addEventListener("pointerleave", lv);
    const loop = (now) => { raf = requestAnimationFrame(loop); if (!on) return; const idle = Math.sin((now - t0) / 3200) * 6; yaw += ((r.classList.contains("tracking") ? ty : idle) - yaw) * 0.06; pitch += (tp - pitch) * 0.06; r.style.setProperty("--yaw", yaw.toFixed(2) + "deg"); r.style.setProperty("--pitch", pitch.toFixed(2) + "deg"); };
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { on = en.isIntersecting; }) : null; io && io.observe(r);
    raf = requestAnimationFrame(loop);
    cleanup.push(() => { cancelAnimationFrame(raf); io && io.disconnect(); hero.removeEventListener("pointermove", mv); hero.removeEventListener("pointerleave", lv); });
  }
  /* XR page entrance: the headset wakes. Lenses open, the guardian floor is drawn, tracking locks, and you're in. */
  function xrBoot() {
    if (reduced || $(".xrboot")) return;
    let seen = false; try { seen = sessionStorage.getItem("fx-xr") === "1"; sessionStorage.setItem("fx-xr", "1"); } catch (e) {}
    const k = seen ? 0.5 : 1, el = document.createElement("div"); el.className = "xrboot"; el.style.setProperty("--k", k); el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="xb-mask"></div><div class="xb-floor"></div><div class="xb-hud mono"><span class="xb-s s1">Tracking</span><span class="xb-s s2">Guardian set</span><span class="xb-s s3">Passthrough on</span></div><div class="xb-dot"></div>`;
    document.body.appendChild(el);
    const done = () => { if (!el.isConnected) return; el.classList.add("out"); setTimeout(() => el.remove(), 600); };
    el.addEventListener("click", done); const t = setTimeout(done, 1900 * k);
    cleanup.push(() => { clearTimeout(t); el.remove(); });
  }
  /* XR Design, presented the way headset makers present their platforms: a room of floating windows to open with,
     the ways you talk to a headset, then each project as a window that grows until it fills your view. */
  const XR_INPUTS = [["Look", "Eyes aim. What you look at is what you point at, so targets sit where eyes rest.", "eye"], ["Pinch", "Hands select. Fingers meet to click, so nothing needs a controller.", "hand"], ["Speak", "Voice for the long things: names, notes, search.", "voice"], ["Move", "The body is the camera. Content stays put in the room as you walk.", "move"]];
  const XR_IC = {
    eye: '<svg viewBox="0 0 48 48"><path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/><path d="M24 4v4M24 40v4"/></svg>',
    hand: '<svg viewBox="0 0 48 48"><path d="M16 26V12a3 3 0 0 1 6 0v10M22 20V9a3 3 0 0 1 6 0v12M28 21v-8a3 3 0 0 1 6 0v15c0 8-5 14-12 14s-11-4-14-10l-3-6a3 3 0 0 1 5-3l4 5"/></svg>',
    voice: '<svg viewBox="0 0 48 48"><rect x="18" y="6" width="12" height="22" rx="6"/><path d="M10 24a14 14 0 0 0 28 0M24 38v6"/></svg>',
    move: '<svg viewBox="0 0 48 48"><circle cx="24" cy="8" r="4"/><path d="M24 14v14l-6 14M24 28l6 14M16 22l8-6 8 6"/><ellipse cx="24" cy="44" rx="16" ry="3"/></svg>'
  };
  /* XR page opener: a passthrough room you can look around. The pointer is your head (the room turns with it) and
     your eyes (a soft gaze ring; whatever it rests on lifts toward you). Click to pinch, and the window opens. */
  const XR_SLOTS = [[-33, 2, -220, 16], [-11, 10, -40, 6], [11, 0, -40, -6], [33, 8, -220, -16], [0, -46, -560, 0]];
  // The XR projects on a ring around you: drag it round, or use the arrows; the one in front opens
  function xrSpace(a, ps) {
    const n = ps.length;
    return `<div class="xrr" data-xs style="--n:${n}">
      <div class="xrr-scene"><i class="xrr-floor" aria-hidden="true"></i><div class="xrr-stage" data-xrr-stage>${ps.map((p, i) => { const im = p.cover || p.hero;
        return `<a class="xrr-w" href="${href(p)}" data-xs-w data-i="${i}" style="--a:${(i * 360 / n).toFixed(3)}deg" aria-label="${esc(p.title)}">
          <span class="xrr-face"><span class="xrr-v">${im ? `<img src="${esc(im)}" alt="" loading="lazy" draggable="false" style="object-position:${esc(p.focus || "50% 50%")}">` : `<span class="xs-none mono">Images coming</span>`}</span>
            <span class="xrr-bar"><b>${esc(p.title)}</b><em>${esc(p.discipline === "Film" ? "360° film" : p.discipline === "Game" ? "VR game" : "Mixed reality")}</em></span></span>
          <span class="xrr-back" aria-hidden="true"><b>${esc(p.title)}</b></span></a>`; }).join("")}</div></div>
      <div class="xrr-ctl"><button type="button" class="xrr-btn" data-xrr-prev aria-label="Turn left">‹</button><span class="xrr-hint mono" data-xrr-now>Drag to turn · click to open</span><button type="button" class="xrr-btn" data-xrr-next aria-label="Turn right">›</button></div>
    </div>`;
  }
  function xrSpaceFx() {
    const r = $("[data-xs]"); if (!r) return;
    const st = $("[data-xrr-stage]", r), ws = $$("[data-xs-w]", r), n = ws.length, step = 360 / n, now = $("[data-xrr-now]", r);
    let rot = 0, target = 0, vel = 0, drag = null, moved = 0, raf = 0, on = true, idle = 0, R = 300;
    let Rx = 400, Ry = 70;
    const size = () => { const W = Math.min(innerWidth, 1400), w = ws[0].offsetWidth || 300; Rx = Math.min(W * .32, w * 1.55 + 40); Ry = Math.max(36, Rx * .24); r.style.setProperty("--rx", Rx.toFixed(0) + "px"); r.style.setProperty("--ry", Ry.toFixed(0) + "px"); };
    const front = () => { let best = 0, bd = 999; ws.forEach((w, i) => { const d = Math.abs(((i * step + rot) % 360 + 540) % 360 - 180); if (d < bd) { bd = d; best = i; } }); return best; };
    let lastF = -1;
    // Every window faces you as it travels round the ellipse: smaller, dimmer and higher as it goes to the back
    const paint = () => { ws.forEach((w, i) => { const d = ((i * step + rot) % 360 + 540) % 360 - 180, th = d * Math.PI / 180, c = Math.cos(th), k = (1 + c) / 2;
        const x = Math.sin(th) * Rx, y = -(1 - c) * Ry, s = .5 + .5 * k;
        w.style.transform = `translate(-50%, 0) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`; w.style.zIndex = String(Math.round(k * 100)); w.style.setProperty("--f", k.toFixed(3)); w.classList.toggle("front", Math.abs(d) < step / 2); });
      const f = front(); if (f !== lastF) { lastF = f; const t = ws[f].querySelector(".xrr-bar b"); if (now) now.textContent = (t ? t.textContent : "") + " · click to open"; } };
    const loop = () => { raf = requestAnimationFrame(loop); if (!on) return;
      if (!drag) { if (Math.abs(vel) > .05) { target += vel; vel *= .92; if (Math.abs(vel) <= .05) target = Math.round(target / step) * step; }
        idle++; if (!reduced && idle > 260) { idle = 0; target -= step; } }
      rot += (target - rot) * (drag ? .5 : .085); paint(); };
    const turn = (k) => { idle = 0; vel = 0; target = Math.round(target / step) * step - k * step; haptic("tick"); };
    $("[data-xrr-prev]", r).addEventListener("click", () => turn(-1)); $("[data-xrr-next]", r).addEventListener("click", () => turn(1));
    const scene = $(".xrr-scene", r);
    scene.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, t: target, last: e.clientX, lt: performance.now() }; moved = 0; vel = 0; idle = 0; r.classList.add("dragging"); });
    const pm = (e) => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); target = drag.t + dx * .32; const t = performance.now(); vel = (e.clientX - drag.last) * .32 * 16 / Math.max(8, t - drag.lt); drag.last = e.clientX; drag.lt = t; };
    addEventListener("pointermove", pm);
    const up = () => { if (!drag) return; drag = null; r.classList.remove("dragging"); if (Math.abs(vel) < .4) { vel = 0; target = Math.round(target / step) * step; } };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    ws.forEach((w, i) => { w.addEventListener("click", (e) => { e.preventDefault(); if (moved > 6) return; idle = 0;
      if (!w.classList.contains("front")) { const d = ((i * step + rot) % 360 + 540) % 360 - 180; vel = 0; target = rot - d; target = Math.round(target / step) * step; haptic("tick"); return; }
      const h = w.getAttribute("href"); if (reduced) { location.hash = h; return; } w.classList.add("pinch"); r.classList.add("pinched"); setTimeout(() => { location.hash = h; }, 480); });
      w.addEventListener("dragstart", (e) => e.preventDefault()); });
    r.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") turn(-1); if (e.key === "ArrowRight") turn(1); });
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { on = en.isIntersecting; }) : null; io && io.observe(r);
    size(); paint(); addEventListener("resize", size);
    raf = requestAnimationFrame(loop); requestAnimationFrame(() => r.classList.add("in"));
    cleanup.push(() => { cancelAnimationFrame(raf); io && io.disconnect(); removeEventListener("resize", size); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("pointermove", pm); });
  }
  function xrPage(a, lead) {
    const ch = lead.map((p, i) => { const b = (S.bento || {})[p.id] || {}, im = p.wide || p.cover || p.hero;
      return `<section class="xp-ch" data-xp style="--i:${i}">
        <div class="xp-pin">
          <div class="xp-env" aria-hidden="true">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ""}</div>
          <div class="xp-head"><span class="xp-k mono">${pad2(i + 1)} · ${esc(p.discipline === "Film" ? "360° film" : p.discipline === "Game" ? "VR game" : "XR")} · ${esc(yearLabel(p))}</span><h2>${esc(p.title)}.</h2><p>${esc(p.summary)}</p></div>
          <a class="xp-win" href="${href(p)}" aria-label="Open ${esc(p.title)}">
            <span class="xp-bar"><i></i><b>${esc(p.title)}</b><span class="xp-open">Open</span></span>
            <span class="xp-view">${im ? `<img src="${esc(im)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : `<span class="xp-none mono">Images coming</span>`}</span>
          </a>
          <span class="xp-grab" aria-hidden="true"></span>
        </div>
        <div class="wrap xp-drawers">
          ${b.problem ? `<div class="xp-d"><em>The problem</em><p>${esc(b.problem)}</p></div>` : ""}
          ${b.how ? `<div class="xp-d"><em>What I made</em><p>${esc(b.how)}</p></div>` : ""}
          <div class="xp-d xp-d-go"><em>Made with</em><p>${esc([].concat(p.tools || []).join(", ") || p.discipline)}</p><a class="btn" href="${href(p)}">${isCase(p) ? "Read the case study" : "See the project"} <span aria-hidden="true">→</span></a></div>
        </div>
      </section>`; }).join("");
    const inputs = `<section class="xp-in wrap" data-reveal><div class="xp-in-h"><span class="dot-label">.designing for a headset</span><h2>Four ways people talk to a headset. I design for all of them.</h2></div>
      <div class="xp-in-g">${XR_INPUTS.map(([t, d, k]) => `<div class="xp-in-i"><span class="xp-ic" aria-hidden="true">${XR_IC[k]}</span><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}</div></section>`;
    return `<div class="xp-chs">${ch}</div>`;
  }
  function xrScroll() {
    const cs = $$("[data-xp]"); if (!cs.length) return;
    // Scroll sets a target; the window eases toward it every frame, so the growth glides instead of stepping
    const st = cs.map((c) => ({ c, pin: c.querySelector(".xp-pin"), dr: c.querySelector(".xp-drawers"), t: 0, v: 0 }));
    let raf = 0;
    const read = () => { const vh = innerHeight; st.forEach((o) => { const r = o.c.getBoundingClientRect(), span = Math.max(1, o.c.offsetHeight - o.dr.offsetHeight - vh);
      o.t = Math.max(0, Math.min(1, -r.top / span)); }); };
    const ease = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const loop = () => { raf = requestAnimationFrame(loop); read(); st.forEach((o) => { const d = o.t - o.v; if (Math.abs(d) < .0005) return; o.v += d * .14; o.pin.style.setProperty("--p", ease(o.v).toFixed(4)); }); };
    raf = requestAnimationFrame(loop); cleanup.push(() => cancelAnimationFrame(raf));
  }

  function areaPage(a) {
    const lead = (a.projects || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked);
    const rest = a.more === false ? [] : (a.more || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked);
    const still = a.pagePoster || a.poster;
    const media = a.video ? `<video src="${esc(a.video)}" poster="${esc(still)}" muted loop playsinline autoplay></video>` : still ? `<img src="${esc(still)}" alt="">` : "";
    const head = `<section class="area-hero">${a.key === "xr" ? `<div class="xr-bgv" aria-hidden="true"><video src="assets/video/xr/glimpse.mp4" poster="assets/video/xr/glimpse.webp" muted loop playsinline autoplay preload="auto"></video></div>` : ""}<div class="wrap area-hero-in">
        <div class="area-copy"><span class="dot-label">.${esc(a.label.toLowerCase())}</span><h1>${esc(a.label)}.</h1><p class="lead">${esc(a.line)}</p>
          ${a.process ? `<ol class="area-process">${a.process.map((x, i) => `<li><span class="mono">${pad2(i + 1)}</span>${esc(x)}</li>`).join("")}</ol>` : ""}</div>
        ${a.key === "ux" ? (a.how ? uxRail(a) : "") : a.how ? howBoard(a) : a.key === "xr" ? xrSpace(a, lead.filter((p) => (a.work || []).includes(p.id)).concat(lead.filter((p) => !(a.work || []).includes(p.id)))) : a.key === "gg" ? `<div class="area-hand">${wkGg(a, workList(a))}</div>` : media ? `<div class="area-media" aria-hidden="true">${media}</div>` : ""}
      </div></section>`;
    const curTile = "";
    const cur = S.current, curOld = false
      ? `<div class="atile pt-cur" data-reveal><span class="pt-curmark" aria-hidden="true"><span class="cur-dot"></span></span><span class="pt-meta"><span class="mono pt-k">Currently</span><b class="pt-n">${esc(cur.org)}</b><span class="pt-s">${esc(cur.role)}. ${esc(cur.line)}</span><span class="chip">Case study coming</span></span></div>` : "";
    const wall = `<section class="wrap area-wall" aria-label="${esc(a.label)} work">${lead.map((p, i) => { const im = p.wall || p.cover || p.hero; return `<a class="aw-tile t${i}${im ? "" : " empty"}" href="${href(p)}" data-reveal>
        ${im ? `<img src="${esc(im)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : `<span class="aw-ph mono">Images coming</span>`}
        <span class="aw-cap"><span class="mono">${esc(p.discipline)} · ${esc(yearLabel(p))}</span><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></span></a>`; }).join("")}</section>`;
    const lists = `<section class="wrap area-list" aria-label="${esc(a.label)} projects"><div class="uxg n${lead.length}">${lead.map((p, i) => { const u = UXR[p.id] || [wkKind(p), p.summary]; return `<a class="uxg-c c${i}" href="${href(p)}" data-reveal style="--i:${i}">${thumb(p)}
        <span class="uxg-t"><span class="mono">${esc(u[0])} · ${esc(yearLabel(p))}</span><b>${esc(p.title)}</b><span>${esc(u[1] || p.summary)}</span></span></a>`; }).join("")}</div></section>
`;
    // UX: one ledger of every UX project. Each row is a brief: the problem, the domain, which steps of the process it went
    // through (a five-dot fingerprint), and the title. Filter by domain; the cover follows the pointer on hover.
    if (a.key === "ux") {
      const dom = a.domains || {};
      const ux = (p) => (dom[p.id] || [""])[0], prob = (p) => ((S.bento || {})[p.id] || {}).problem || (dom[p.id] || [])[1] || p.summary;
      const masters = (a.masters || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked);
      const subs = (a.subs || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked);
      const U = "assets/img/ux/";
      const DID = {
        texgenie: ["Owner interviews", "Factory visits", "Competitor analysis", "Wireframes", "Think-aloud testing"],
        shoetime: ["Secondary research", "Survey", "Interviews", "Stakeholder study", "Morphological matrix"],
        dignity: ["AIIMS field visit", "Affinity mapping", "Persona", "SCAMPER", "Prototyping"],
        internshala: ["Literature review", "SWOT", "Benchmarking", "Ideation", "Prototype"]
      };
      // Three of the apps, side by side on phones: ShoeTime, TexGenie in front, Internshala
      const frame = `<div class="uxphones" role="img" aria-label="ShoeTime, TexGenie and Internshala on three phones">
          ${[["assets/img/ux/s-shoetime.webp", "l"], ["assets/img/ux/s-texgenie.webp", "c"], ["assets/img/projects/internshala/n-home.webp", "r"]].map(([s, k]) => `<span class="uxp ${k}"><img src="${s}" alt="" decoding="async"></span>`).join("")}</div>`;
      // The same cards as the home page: the project's own thumbnail, then what it is, the problem, and what I did
      const row = (p, i) => { const k = UXR[p.id] || [ux(p), p.summary]; return `<a class="uxc" href="${href(p)}" data-reveal style="--i:${i}">
          <span class="uxc-im">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : ""}</span>
          <span class="uxc-tx"><span class="uxc-k mono"><b>${pad2(i + 1)}</b>${esc(k[0])} · ${esc(yearLabel(p))}</span>
            <span class="uxc-t">${esc(p.title)}</span><span class="uxc-l">${esc(k[1])}</span>
            <span class="uxc-p">${esc(prob(p))}</span>
            ${DID[p.id] ? `<span class="uxc-did" aria-label="What I did">${DID[p.id].slice(0, 4).map((t) => `<i>${esc(t)}</i>`).join("")}</span>` : ""}
            <span class="uxc-go">Read the case study <i aria-hidden="true">→</i></span></span></a>`; };
      const scard = (p) => `<a class="uxs" href="${href(p)}" data-reveal><span class="uxs-im"><img src="${esc(p.thumb || p.cover)}" alt="" loading="lazy"></span><span class="uxs-tx"><span class="mono">${esc(ux(p))} · ${esc(yearLabel(p))}</span><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></span></a>`;
      const others2 = S.areas.filter((x) => x !== a);
      return `<main id="main" class="area-page area-ux ux-v3">
        <section class="wrap ux3-hero"><div class="ux3-copy"><span class="dot-label">.ux design</span><h1>UX <em>Design.</em></h1><p class="lead">${esc(a.line)}</p>
          <p class="ux3-sub">I start where the problem lives: a factory floor, a hospital ward, a shoe shop, a student's phone. Then I name one problem worth solving, and design something people can use.</p>
          <ol class="ux3-steps" aria-label="How I work">${["Research", "Define", "Ideate", "Prototype", "Test"].map((t, i) => `<li><span class="mono">${pad2(i + 1)}</span>${t}</li>`).join("")}</ol></div>
          ${frame}</section>
        <section class="wrap ux3-cases" aria-labelledby="ux3-h"><div class="ux3-head" data-reveal><span class="dot-label">.case studies</span><h2 id="ux3-h">Four problems, start to finish.</h2></div>
          <div class="uxc-grid">${masters.map(row).join("")}</div></section>
        ${subs.length ? `<section class="wrap ux3-others" aria-labelledby="ux3o-h"><div class="ux3-head" data-reveal><span class="dot-label">.check these out too</span><h2 id="ux3o-h">Other projects.</h2></div><div class="uxs-grid">${subs.map(scard).join("")}</div></section>` : ""}
        <section class="wrap area-next" data-reveal>
          <div><span class="dot-label">.keep exploring</span><h2>Want the whole list?</h2><p class="muted">Every project, newest first, with filters and search.</p></div>
          <div class="area-next-links"><a class="btn" href="#archive">Browse the full archive</a>${others2.map((x) => `<a class="btn ghost" href="#${esc(x.slug)}">${esc(x.label)}</a>`).join("")}<a class="btn ghost" href="#films"><i class="rec" aria-hidden="true"></i>Films</a></div>
        </section></main>`;
    }
    const more = rest.length ? `<section class="wrap area-else" data-reveal><span class="dot-label">.everything else</span><p>${rest.map((p, i) => `<span class="ae-i"><a href="${href(p)}">${esc(p.title)}</a>${i < rest.length - 1 ? '<span aria-hidden="true">/</span>' : ""}</span>`).join(" ")}</p></section>` : "";
    const others = S.areas.filter((x) => x !== a);
    return `<main id="main" class="area-page area-${esc(a.key)}${a.key === "ux" ? " ux-compact" : ""}">
      ${head}
      ${a.key === "gg" ? wall : a.key === "xr" ? xrPage(a, lead) : lists}
      ${more}
      <section class="wrap area-next" data-reveal>
        <div><span class="dot-label">.keep exploring</span><h2>Want the whole list?</h2><p class="muted">Every project, newest first, with filters and search.</p></div>
        <div class="area-next-links"><a class="btn" href="#archive">Browse the full archive</a>${others.map((x) => `<a class="btn ghost" href="#${esc(x.slug)}">${esc(x.label)}</a>`).join("")}<a class="btn ghost" href="#films"><i class="rec" aria-hidden="true"></i>Films</a></div>
      </section>
    </main>`;
  }

  /* ---------- WORK: three rooms, one scroll each. UX on a design canvas, XR in a headset room,
     Graphics and Games as a hand of cards. Four projects in each; the rest live in the archive. ---------- */
  const workList = (a) => (a.work || a.projects || []).map((id) => byId[id]).filter((p) => p && !p.hidden && !p.locked).slice(0, 4);
  function wkKind(p) { return p.kindLabel || { UX: "Case Study", XR: "XR", Game: "Game", Film: "360° Film", Visual: "Graphic Design", Physical: "Board Game" }[p.discipline] || p.discipline; }
  // Short labels for the home UX room: what kind of product, and the one line that says what it does
  const UXR = { texgenie: ["ERP · Home Textiles", "A factory's orders, looms and stock in one place"], dignity: ["Research · Public Health", "Designing for a problem people find hard to say out loud"], shoetime: ["Mobile Commerce", "Shoe shopping that gets the fit right first time"], "gpay-wrist": ["Wearables · Payments", "Paying with UPI from the wrist, no phone needed"] };
  function wkUx(a, ps) {
    return `<div class="wk-ux2"><span class="wux-deco" aria-hidden="true">
        <span class="wux-note">real problems, real people</span>
        <span class="wux-note n2">talk to them<br>before you draw</span>
        <span class="wux-note n3">how might we…?</span>
        <span class="wux-note n4">v2 after testing ✓</span>
        <span class="wux-tag t1">research</span><span class="wux-tag t2">prototype</span><span class="wux-tag t3">test</span>
        <span class="wux-cur"><svg viewBox="0 0 16 16"><path d="M2 1l11 6.5-5 1.2L5.6 14z"/></svg><em>${esc(S.owner.name.split(" ")[0])}</em></span>
      </span>${ps.map((p, i) => { const u = UXR[p.id] || [p.context || "", p.summary]; return `<a class="wux-c c${i}" href="${href(p)}">
        <span class="wux-img">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy">` : ""}</span>
        <span class="wux-cap"><span class="wux-k">${esc(u[0])}</span><b>${esc(p.title)}</b><em>${esc(u[1])}</em></span><span class="wux-go" aria-hidden="true">→</span></a>`; }).join("")}</div>`;
  }
  // XR, presented the way a headset would: floating glass windows in a room, an ornament to switch between them, a dock below
  function wkXr(a, ps) {
    const ROLES = ["main", "left", "right", "back"];
    return `<div class="vx" data-vx>
      <div class="vx-env" aria-hidden="true"><i class="vx-light"></i><i class="vx-floor"></i></div>
      <div class="vx-space">${ps.map((p, i) => `<a class="vx-win" href="${href(p)}" data-role="${ROLES[i] || "back"}" data-i="${i}" aria-label="${esc(p.title)}">
          <span class="vx-glass"><span class="vx-media">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : ""}</span>
            <span class="vx-cap"><span class="vx-k mono">${esc(wkKind(p))} · ${esc(yearLabel(p))}</span><b>${esc(p.title)}</b><span class="vx-s">${esc(p.summary)}</span><span class="vx-open">Open</span></span></span>
          <span class="vx-grab" aria-hidden="true"></span></a>`).join("")}</div>
      <div class="vx-orn" role="tablist" aria-label="XR projects">${ps.map((p, i) => `<button type="button" role="tab" data-vx-go="${i}" aria-selected="${!i}"><span>${esc(p.title)}</span></button>`).join("")}</div>
    </div>`;
  }
  function wkGg(a, ps) {
    const n = ps.length;
    return `<div class="wk-hand" data-wk-hand style="--n:${n}">${ps.map((p, i) => `<a class="wkh-c" href="${href(p)}" style="--i:${i};--o:${(i - (n - 1) / 2).toFixed(1)};--y:${(Math.abs(i - (n - 1) / 2) * 22).toFixed(0)}px">
        <span class="wkh-in"><span class="wkh-img">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : ""}</span>
        <span class="wkh-k mono">${pad2(i + 1)} · ${esc(wkKind(p))}</span><b>${esc(p.title)}</b><span class="wkh-s">${esc(p.summary)}</span><i class="wkh-shine" aria-hidden="true"></i></span></a>`).join("")}</div>`;
  }
  // One area as a room: its name and four projects on the left, its scene on the right. Used on Work and, smaller, on Home.
  function wkPanel(a, i, n) { const ps = workList(a);
      return `<section class="wk-p wk-${esc(a.key)}${i ? "" : " on"}" data-wk-p="${i}" id="wk-${esc(a.slug)}" aria-label="${esc(a.label)}">
        <div class="wk-copy"><span class="wk-no mono">${pad2(i + 1)} / ${pad2(n)}</span><h2><a href="#${esc(a.slug)}">${esc(a.label)}.</a></h2><p class="lead">${esc(a.line)}</p>
          <ul class="wk-list">${ps.map((p) => `<li><a href="${href(p)}"><span>${esc(p.title)}</span><em class="mono">${esc(yearLabel(p))}</em></a></li>`).join("")}</ul>
          <a class="btn wk-open" href="#${esc(a.slug)}">Open ${esc(a.label)}</a></div>
        <div class="wk-stage">${a.key === "ux" ? wkUx(a, ps) : a.key === "xr" ? wkXr(a, ps) : wkGg(a, ps)}</div>
      </section>`; }
  function work(focus) {
    const A3 = S.areas || [];
    const panel = (a, i) => wkPanel(a, i, A3.length);
    return `<main id="main" class="wk-page">
      <div class="wk" data-wk data-focus="${esc(focus || "")}" style="--n:${A3.length}">
        <div class="wk-pin">
          ${A3.map(panel).join("")}
          <span class="wk-hint mono" aria-hidden="true">Scroll</span>
        </div>
      </div>
      <section class="wrap wk-end" data-reveal><div><span class="dot-label">.everything else</span><h2>Want the whole list?</h2><p class="muted">Every project, newest first, with filters and search.</p></div>
        <div class="area-next-links"><a class="btn" href="#archive">Browse the archive</a><a class="btn ghost" href="#films"><i class="rec" aria-hidden="true"></i>Films</a></div></section>
    </main>`;
  }
  /* One scroll, one room. On wide screens the rooms are pinned and the wheel moves a whole room at a time. */
  function workPage() {
    const wk = $("[data-wk]"); if (!wk) return;
    const ps = $$("[data-wk-p]", wk), rail = $$("[data-wk-go]", wk), prog = $(".wk-prog", wk), n = ps.length;
    const pinned = () => matchMedia("(min-height: 560px)").matches && !reduced;
    let cur = 0, locked = false, unl = 0;
    const set = (i) => { if (i === cur && ps[i].classList.contains("on")) return; cur = i;
      ps.forEach((p, k) => { p.classList.toggle("on", k === i); p.classList.toggle("past", k < i); });
      rail.forEach((r, k) => { r.classList.toggle("on", k === i); r.setAttribute("aria-current", k === i ? "true" : "false"); });
      if (prog) prog.style.setProperty("--p", n > 1 ? i / (n - 1) : 0); };
    const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 64;
    const top = () => wk.getBoundingClientRect().top + (lenis ? lenis.scroll : scrollY);
    const target = (i) => top() - navH() + i * innerHeight;
    const go = (i, now) => { i = Math.max(0, Math.min(n - 1, i)); if (pinned()) goTo(target(i), now); else goTo(ps[i], now); set(i); };
    const onS = () => { if (!pinned()) { let k = 0; ps.forEach((p, j) => { if (p.getBoundingClientRect().top < innerHeight * 0.5) k = j; }); set(k); return; }
      const y = navH() - wk.getBoundingClientRect().top; set(Math.max(0, Math.min(n - 1, Math.round(y / innerHeight)))); };
    onScroll(onS);
    const wheel = (e) => { if (!pinned()) return; const r = wk.getBoundingClientRect(); const inside = r.top <= navH() + 2 && r.bottom >= innerHeight - 2; if (!inside) return;
      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0; if (!dir) return;
      const nx = cur + dir; if (!locked && (nx < 0 || nx > n - 1)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      clearTimeout(unl); unl = setTimeout(() => { locked = false; }, locked ? 260 : 950);
      if (locked) return; locked = true; go(nx); };
    addEventListener("wheel", wheel, { passive: false, capture: true });
    const key = (e) => { if (!pinned() || /input|textarea|select/i.test((e.target.tagName || ""))) return; const r = wk.getBoundingClientRect(); if (r.top > navH() + 2 || r.bottom < innerHeight - 2) return;
      const d = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0; if (!d) return; const nx = cur + d; if (nx < 0 || nx > n - 1) return; e.preventDefault(); go(nx); };
    addEventListener("keydown", key);
    rail.forEach((b, i) => b.addEventListener("click", () => { go(i); haptic("tick"); }));
    cleanup.push(() => { removeEventListener("wheel", wheel, { capture: true }); removeEventListener("keydown", key); clearTimeout(unl); });
    const fk = wk.dataset.focus, fi = fk ? (S.areas || []).findIndex((a) => a.key === fk) : -1;
    if (fi > 0) requestAnimationFrame(() => go(fi, true)); else onS();
    wkCanvas(); wkRoom(); wkHand();
  }
  // Home's rooms run on the same engine as the Work page
  function wkMini() { workPage(); }
  // UX canvas: the cursor walks the frames until you take over
  function wkCanvas() {
    const c = $("[data-wk-canvas]"); if (!c) return;
    const fs = $$("[data-wkf]", c), cur = $(".wkc-cur", c), board = $(".wkc-board", c); let i = 0, auto = !reduced, t;
    const sel = (k) => { i = (k + fs.length) % fs.length; fs.forEach((f, j) => f.classList.toggle("sel", j === i));
      const r = fs[i].getBoundingClientRect(), b = board.getBoundingClientRect(); cur.style.transform = `translate(${(r.left - b.left + r.width * 0.62).toFixed(0)}px, ${(r.top - b.top + r.height * 0.55).toFixed(0)}px)`;
      if (auto) { clearTimeout(t); t = setTimeout(() => sel(i + 1), 2600); } };
    fs.forEach((f, k) => { f.addEventListener("pointerenter", () => { auto = false; clearTimeout(t); sel(k); }); f.addEventListener("focus", () => { auto = false; clearTimeout(t); sel(k); }); });
    c.addEventListener("pointerleave", () => { if (!reduced) { auto = true; clearTimeout(t); t = setTimeout(() => sel(i + 1), 1400); } });
    const rs = () => sel(i); addEventListener("resize", rs); cleanup.push(() => { clearTimeout(t); removeEventListener("resize", rs); });
    setTimeout(() => sel(0), 60);
  }
  // XR scene: pick a window (or an ornament tab) and it floats to the front; the room leans with the pointer
  function wkRoom() {
    $$("[data-vx]").forEach((r) => {
      const wins = $$(".vx-win", r), tabs = $$("[data-vx-go]", r), n = wins.length; let cur = 0;
      const order = ["main", "right", "back", "left"];
      const focus = (k) => { cur = (k + n) % n; wins.forEach((w, i) => { w.dataset.role = order[(i - cur + n) % n] || "back"; }); tabs.forEach((t, i) => t.setAttribute("aria-selected", i === cur)); };
      wins.forEach((w, i) => w.addEventListener("click", (e) => { if (w.dataset.role !== "main") { e.preventDefault(); focus(i); haptic("tick"); } }));
      tabs.forEach((t, i) => t.addEventListener("click", () => { focus(i); haptic("tick"); }));
      const cl = $(".vx-clock", r); if (cl) { const d = new Date(); cl.textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
      focus(0);
      // drag the windows sideways to move between projects
      const sp = $(".vx-space", r);
      let dx0 = null, dx = 0, dragged = false;
      sp.style.touchAction = "pan-y";
      sp.addEventListener("pointerdown", (e) => { if (e.button) return; dx0 = e.clientX; dx = 0; dragged = false; });
      addEventListener("pointermove", (e) => { if (dx0 === null) return; dx = e.clientX - dx0; if (Math.abs(dx) > 6) { dragged = true; r.classList.add("dragging"); sp.style.setProperty("--dx", (dx * .35).toFixed(1) + "px"); } });
      const up = () => { if (dx0 === null) return; if (Math.abs(dx) > 50) { focus(cur + (dx < 0 ? 1 : -1)); haptic("tick"); } dx0 = null; r.classList.remove("dragging"); sp.style.setProperty("--dx", "0px"); };
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
      sp.addEventListener("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
      sp.addEventListener("dragstart", (e) => e.preventDefault());
      cleanup.push(() => { removeEventListener("pointerup", up); removeEventListener("pointercancel", up); });
      if (reduced || !matchMedia("(pointer: fine)").matches) return;
      r.addEventListener("pointermove", (e) => { const b = r.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; sp.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); sp.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg"); });
      r.addEventListener("pointerleave", () => { sp.style.setProperty("--ry", "0deg"); sp.style.setProperty("--rx", "0deg"); });
    });
  }
  // A hand of cards: hover one and it lifts; the cards tilt toward the pointer
  function wkHand() {
    const h = $("[data-wk-hand]"); if (!h || reduced || !matchMedia("(pointer: fine)").matches) return;
    $$(".wkh-c", h).forEach((c) => {
      const inn = $(".wkh-in", c);
      c.addEventListener("pointermove", (e) => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        inn.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 14).toFixed(1)}deg)`; inn.style.setProperty("--sx", ((x + 0.5) * 100).toFixed(0) + "%"); inn.style.setProperty("--sy", ((y + 0.5) * 100).toFixed(0) + "%"); });
      c.addEventListener("pointerleave", () => { inn.style.transform = ""; });
    });
  }

  /* ---------- ARCHIVE ---------- */
  const A = Object.assign({ facet: "discipline", value: "All", q: "", sort: "new", view: "list" }, store.get("archive", {}));
  if (A.view !== "grid") A.view = "list";
  function archive() {
    return `<main id="main">
      <div class="wrap page-head"><span class="label">The archive · since ${S.owner.since}</span><h1>Everything I've made.</h1><p class="lead">Case studies, coursework, client work, experiments and unfinished ideas. Sort it any of four ways.</p></div>
      <div class="toolbar"><div class="wrap">
        <div class="tb-row scroll"><span class="label" style="flex:none">Sort by</span><div class="facet-tabs" role="group" aria-label="Organise by">${Object.entries(S.facets).map(([k, f]) => `<button type="button" data-facet-tab="${k}" aria-pressed="${A.facet === k}">${f.label}</button>`).join("")}</div><span class="tb-div" aria-hidden="true"></span><div class="tb-values" id="values"></div></div>
        <div class="tb-row">
          <label class="sr" for="q">Search the archive</label><input class="search" id="q" type="search" placeholder="Search titles, tools, places" value="${esc(A.q)}">
          <label class="sr" for="sort">Order</label><select class="sort" id="sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="az">A to Z</option></select>
          <div class="facet-tabs" role="group" aria-label="View">${[["list", "Index"], ["grid", "Grid"]].map(([k, l]) => `<button type="button" data-view="${k}" aria-pressed="${A.view === k}">${l}</button>`).join("")}</div>
          <span class="count" id="count" aria-live="polite"></span>
        </div>
      </div></div>
      <div class="wrap" style="padding-top:28px"><p class="facet-note" id="facet-note"></p><div id="results"></div></div>
      <div class="hover-preview" id="hp" hidden></div>
    </main>`;
  }
  function archiveFilter() {
    const q = A.q.trim().toLowerCase();
    let list = P.filter((p) => A.value === "All" || p[A.facet] === A.value || (A.facet === "discipline" && (p.also || []).includes(A.value)));
    if (q) list = list.filter((p) => [p.title, p.summary, p.tools, p.context, p.discipline, p.theme, p.year, p.note, p.acc].join(" ").toLowerCase().includes(q));
    const sy = (p) => p.sortYear || 0;
    if (A.sort === "new") list.sort((a, b) => sy(b) - sy(a));
    if (A.sort === "old") list.sort((a, b) => (a.sortYear || 9999) - (b.sortYear || 9999));
    if (A.sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }
  function archiveRender() {
    store.set("archive", A);
    const f = S.facets[A.facet];
    const countFor = (v) => P.filter((p) => p[A.facet] === v || (A.facet === "discipline" && (p.also || []).includes(v))).length;
    $("#values").innerHTML = ["All", ...f.values].map((v) => `<button type="button" class="pill" data-value="${esc(v)}" aria-pressed="${A.value === v}">${esc(v)}</button>`).join("");
    $("#facet-note").textContent = A.value !== "All" && f.notes && f.notes[A.value] ? f.notes[A.value] + "." : "";
    $("#sort").value = A.sort;
    $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === A.view)));
    $$("[data-facet-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.facetTab === A.facet)));
    const list = archiveFilter();
    $("#count").textContent = "";
    const R = $("#results");
    if (!list.length) { R.innerHTML = `<p class="empty">Nothing matches “${esc(A.q)}”. Try a title, a tool like Unity, or a place like Jodhpur.</p>`; return; }
    if (A.view === "grid") { R.innerHTML = `<div class="grid">${list.map(card).join("")}</div>`; return; }
    // Index view, grouped by year when sorted by time
    const head = `<div class="list-row list-head" aria-hidden="true"><span class="lr-no">No.</span><span>Title</span><span class="c3">Context</span><span>Year</span><span class="c5">Discipline</span><span class="c6">Depth</span><span></span></div>`;
    const row = (p) => `<a class="list-row" href="${href(p)}" data-id="${p.id}"><span class="mono muted lr-no">${esc(p.acc)}</span><span class="t"><span class="lr-th" aria-hidden="true">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" style="object-position:${esc(p.focus || "50% 50%")}">` : dicon(p.discipline, 16)}</span><span>${esc(p.title)}</span></span><span class="c3 muted">${esc(p.context)}</span><span class="mono lr-y">${esc(p.year || "—")}</span><span class="c5 muted lr-d">${dicon(p.discipline, 15)}${esc(p.discipline)}</span><span class="c6">${depthChip(p)}</span><span class="lr-go" aria-hidden="true">→</span></a>`;
    if (A.sort === "az") { R.innerHTML = head + list.map(row).join(""); }
    else {
      const groups = [];
      list.forEach((p) => { const g = p.sortYear ? String(p.sortYear) : "Undated"; let last = groups[groups.length - 1]; if (!last || last.g !== g) groups.push(last = { g, items: [] }); last.items.push(p); });
      R.innerHTML = `<div class="year-head"><span></span>${head}</div>` + groups.map((g) => `<section class="year-group"><h2${g.g.length > 4 ? ' class="long"' : ""}>${g.g}</h2><div>${g.items.map(row).join("")}</div></section>`).join("");
    }
    bindPreview(R);
  }
  function bindPreview(R, sel = ".list-row[data-id]") {
    const hp = $("#hp");
    if (!hp || !window.matchMedia("(pointer: fine)").matches) return;
    $$(sel, R).forEach((r) => {
      r.addEventListener("mouseenter", () => { hp.innerHTML = thumb(byId[r.dataset.id]); hp.hidden = false; });
      r.addEventListener("mouseleave", () => { hp.hidden = true; });
      r.addEventListener("mousemove", (e) => { const x = Math.min(e.clientX + 28, innerWidth - 270); hp.style.left = x + "px"; hp.style.top = Math.max(70, Math.min(e.clientY - 120, innerHeight - 270)) + "px"; });
    });
  }

  /* ---------- ASK: type what you need, get the projects that fit ---------- */
  const ASK_EXAMPLES = ["UX design", "VR design", "spatial interfaces", "UX research", "game design", "360° film"];
  const ASK_CHIPS = [["UX", "ux design"], ["VR", "vr"], ["Spatial", "spatial"], ["UX research", "ux research"], ["Games", "game design"], ["Film", "film"]];
  function askBox(value = "", compact = false) {
    return `<form class="ask${compact ? " compact" : ""}" role="search" data-ask>
      <label class="ask-l" for="ask-q"><span class="dot-label">.ask</span><span>${compact ? "Try something else" : `Tell me what you need from ${esc(S.owner.name.split(" ")[0])}`}</span></label>
      <div class="ask-box"><input id="ask-q" name="q" type="text" value="${esc(value)}" placeholder="e.g. ${esc(ASK_EXAMPLES[0])}" autocomplete="off" enterkeyhint="go"><button class="btn" type="submit">Show me</button></div>
      ${compact ? "" : `<div class="ask-chips">${ASK_CHIPS.map(([l, q]) => `<button type="button" class="pill" data-ask-chip="${esc(q)}">${esc(l)}</button>`).join("")}</div>`}
    </form>`;
  }
  // Words people type, mapped to the ways the archive is organised
  const INTENTS = [
    { label: "UX and product design", f: ["discipline", "UX"], page: "ux-design", w: ["ux", "ui", "user experience", "user interface", "app", "apps", "mobile", "web", "website", "product", "interaction", "figma", "prototype", "prototyping", "wireframe", "usability", "dashboard", "saas", "screens", "flows"] },
    { label: "XR and spatial design", f: ["discipline", "XR"], page: "xr-design", w: ["xr", "vr", "ar", "mr", "virtual reality", "augmented", "mixed reality", "spatial", "immersive", "headset", "quest", "vision pro", "metaverse", "3d", "360", "hand tracking"] },
    { label: "Games", f: ["discipline", "Game"], page: "graphics-and-games", w: ["game", "games", "gaming", "gameplay", "level design", "play", "unity", "board game", "combat"] },
    { label: "Film and video", f: ["discipline", "Film"], page: "films", w: ["film", "films", "video", "videos", "edit", "editing", "editor", "cinematography", "documentary", "travel", "youtube", "shoot", "camera", "premiere", "after effects", "vfx", "trailer", "filmmaker", "movie"] },
    { label: "Visual design", f: ["discipline", "Visual"], page: "graphics-and-games", w: ["graphic", "graphics", "branding", "brand", "logo", "poster", "packaging", "visual", "illustration", "social media", "marketing", "campaign", "identity", "concept art", "worldbuilding", "environment", "food", "kitchen"] },
    { label: "Physical and play", f: ["discipline", "Physical"], w: ["physical", "industrial", "hardware", "arduino", "ergonomics", "board", "space", "toy", "kids"] },
    { label: "Healthcare and access", f: ["theme", "Care and Access"], w: ["health", "healthcare", "medical", "hospital", "patient", "patients", "care", "accessibility", "accessible", "inclusive", "colour blind", "color blind", "oncology", "doctor", "wellness", "fitness"] },
    { label: "Systems and Commerce", f: ["theme", "Systems and Commerce"], w: ["ecommerce", "e-commerce", "shopping", "retail", "commerce", "manufacturing", "textile", "supply chain", "inventory", "erp", "b2b", "enterprise", "operations", "fashion", "store", "startup"] },
    { label: "Research", page: "writing", w: ["research", "researcher", "paper", "publication", "academic", "thesis", "study", "interviews", "survey", "insights"] },
    { label: "Hiring", page: "resume", w: ["hire", "hiring", "freelance", "available", "contact", "email", "collaborate", "job", "full time", "full-time", "resume", "cv", "experience"] }
  ];
  const STOP = new Set("a an the for and or of to in on with who can i im me my we our you your need needs want wants looking look someone somebody designer designers design designing project projects work works show some like something do does has have good great at is are be from srijith his him any about that this it as by into".split(" "));
  const askSlug = (q) => q.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  let askQ = "";
  try { askQ = sessionStorage.getItem("ask-q") || ""; } catch (e) { /* private window */ }
  let askIndex = null;
  function askMatch(q) {
    const norm = " " + q.toLowerCase().replace(/[^a-z0-9+°\- ]+/g, " ").replace(/\s+/g, " ") + " ";
    const hit = INTENTS.filter((it) => it.w.some((w) => norm.includes(" " + w + " ") || norm.includes(" " + w + "s ")));
    const terms = norm.trim().split(" ").filter((t) => t.length > 1 && !STOP.has(t));
    if (!askIndex) askIndex = Object.fromEntries(P.map((p) => { const c = S.caseStudies[p.id] || {}; return [p.id, (" " + [p.title, p.summary, p.outcome, p.tools, p.context, p.note, p.role, p.discipline, (p.also || []).join(" "), p.theme, c.headline, c.subhead].join(" ").toLowerCase().replace(/[^a-z0-9+° ]+/g, " ") + " ")]; }));
    // The need mentioned first counts most: "an XR designer for a healthcare app" is about XR first.
    const pos = (it) => Math.min(...it.w.map((w) => { const i = norm.indexOf(" " + w); return i < 0 ? 1e9 : i; }));
    hit.sort((a, b) => pos(a) - pos(b));
    const scored = P.map((p) => {
      let sc = 0, n = 0;
      hit.forEach((it, i) => { if (!it.f) return; const wt = 3 * Math.pow(0.8, i); const [k, v] = it.f; if (p[k] === v) { sc += wt; n++; } else if (k === "discipline" && (p.also || []).includes(v)) { sc += wt / 2; n++; } });
      if (n > 1) sc += n - 1;
      terms.forEach((t) => { if (askIndex[p.id].includes(" " + t)) sc += 1; if (t.length > 3 && p.title.toLowerCase().includes(t)) sc += 1.5; });
      if (sc > 0) sc += isCase(p) ? 0.6 : p.depth === "Entry" ? 0.3 : 0;
      return { p, sc };
    }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc);
    let list = scored.map((x) => x.p);
    // UX, UX research, healthcare or commerce asked first: always lead with TexGenie, then ShoeTime, then Dignity
    const UXISH = /^(UX|Healthcare|Systems and commerce|Research)/;
    if (hit.length && UXISH.test(hit[0].label)) { const lead = ["texgenie", "shoetime", "dignity"].map((id) => byId[id]).filter(Boolean); list = [...lead, ...list.filter((p) => !lead.includes(p))]; }
    return { hit, list };
  }
  function forPage(slug) {
    const q = askQ && askSlug(askQ) === slug ? askQ : slug.replace(/-/g, " ");
    const { hit, list } = askMatch(q);
    const top = list.slice(0, 3), more = list.slice(3, 12);
    const fallback = !list.length ? S.uxFeatured.map((id) => byId[id]).filter(Boolean) : [];
    const pages = [...new Set(hit.map((h) => h.page).filter(Boolean))];
    const PG = { "ux-design": ["UX Design", "Every UX project, case studies first."], "xr-design": ["XR Design", "Products, games and films for headsets."], "graphics-and-games": ["Graphics and Games", "Worlds, games and visual work, image first."], films: ["Films", "Travel films and 360° work, played on a DVD player."], writing: ["Writing", "The ICoRD 2027 paper and research notes."], resume: ["Résumé", "Experience, education and skills on one page."] };
    return `<main id="main">
      <div class="wrap page-head for-head"><span class="dot-label">.matched for you</span>
        <h1>For “${esc(q)}”.</h1>
        <p class="lead">${list.length ? `${list.length} ${list.length === 1 ? "project fits" : "projects fit"}${hit.length ? `, matched on ${hit.map((h) => `<b>${esc(h.label.toLowerCase())}</b>`).join(", ")}` : ""}. The closest first.` : "Nothing in the archive matches those words exactly, so here's where I'd start."}</p>
        ${askBox(q, true)}
      </div>
      <section class="wrap">${(list.length ? top : fallback).map(featureRow).join("")}</section>
      ${more.length ? `<section class="section wrap" aria-labelledby="fm-h" style="padding-bottom:0"><div class="section-head"><h2 id="fm-h">Also relevant.</h2><a class="more" href="#archive">Full archive</a></div><div class="grid">${more.map(card).join("")}</div></section>` : ""}
      ${pages.length ? `<section class="section wrap" style="padding-bottom:0" aria-label="Pages that fit"><div class="for-pages">${pages.map((k) => `<a class="for-page" href="#${k}"><span class="label">${esc(PG[k][0])}</span><span>${esc(PG[k][1])}</span><span class="more">Open</span></a>`).join("")}</div></section>` : ""}
      <div style="margin-top:var(--section)">${contactBlock()}</div>
    </main>`;
  }
  function askHero() {
    return `<form class="ask ask-hero ask-mini" role="search" data-ask>
      <label for="ask-q" class="am-l"><i class="ah-dot" aria-hidden="true"></i>What are you looking for? Name the kind of work.</label>
      <div class="ask-box"><input id="ask-q" name="q" type="text" placeholder="e.g. ${esc(ASK_EXAMPLES[0])}" autocomplete="off" enterkeyhint="go"><button class="btn" type="submit">Show me</button></div>
      <div class="ask-chips">${ASK_CHIPS.map(([l, q]) => `<button type="button" class="pill" data-ask-chip="${esc(q)}">${esc(l)}</button>`).join("")}</div>
    </form>`;
  }
  // The home search, as one quiet bar: same question, same examples
  function askBar() {
    return `<form class="askbar" role="search" data-ask>
      <label for="ask-q" class="ab-l">What are you looking for? Name the kind of work.</label>
      <div class="ab-chips"><span class="ab-try">Try</span>${ASK_CHIPS.map(([l, q]) => `<button type="button" class="ab-chip" data-ask-chip="${esc(q)}">${esc(l)}</button>`).join("")}</div>
      <div class="ab-box"><svg class="ab-ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <input id="ask-q" name="q" type="text" placeholder="e.g. ${esc(ASK_EXAMPLES[0])}" autocomplete="off" enterkeyhint="go"><button class="ab-go" type="submit">Show me <span aria-hidden="true">→</span></button></div>
    </form>`;
  }
  /* ---- Pixel art: little bitmaps drawn as SVG squares ---- */
  const PXI = {
    UX: [".#####.", ".#...#.", ".#...#.", ".#...#.", ".#...#.", ".#...#.", ".#####.", ".##.##.", ".#####."],
    XR: ["###########", "#.........#", "#.###.###.#", "#.###.###.#", "#....#....#", "#####.#####"],
    Game: [".#########.", "##.#####.##", "#...###.#.#", "##.#####.##", "####...####", ".##.....##."],
    Film: ["..##.##....", ".#..#..#...", "########.##", "#......####", "#......####", "#......#.##", "########..."],
    Visual: ["#########", "#.......#", "#.##....#", "#.##..#.#", "#....####", "#..######", "#########"],
    Research: [".####...", "#....#..", "#....#..", "#....#..", ".####...", "....##..", ".....##.", "......##"],
    Star: ["..#..", "..#..", "#####", "..#..", "..#.."],
    Cursor: ["#.....", "##....", "#.#...", "#..#..", "#...#.", "#..###", "#.#...", "##....", "#....."],
    Heart: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."],
    Disc: ["..###..", ".#...#.", "#..#..#", "#.#.#.#", "#..#..#", ".#...#.", "..###.."]
  };
  const pxIcon = (k, cls = "") => { const m = PXI[k] || PXI.Star, w = m[0].length, h = m.length; let r = ""; m.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; })); return `<svg class="px${cls ? " " + cls : ""}" viewBox="0 0 ${w} ${h}" width="${w * 2.4}" height="${h * 2.4}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${r}</svg>`; };
  // Small pixel sprites that drift around the hero and lean with the pointer
  function heroSprites() {
    const s = [["XR", 47, 9, 0], ["Game", 55, 74, 1], ["Star", 51, 44, 2], ["Film", 3, 84, 3], ["Cursor", 59, 22, 4], ["Heart", 40, 93, 5], ["Disc", 93, 62, 6], ["Star", 96, 10, 7]];
    return `<div class="hero-sprites" aria-hidden="true">${s.map(([k, x, y, i]) => `<span class="hs-s" style="--x:${x}%;--y:${y}%;--i:${i}">${pxIcon(k)}</span>`).join("")}</div>`;
  }
  /* ---- Pixel fields: an image or a line of text, drawn as squares that fly in and move away from the pointer ---- */
  const PIX_PAL = { light: ["#071B3A", "#0D3A80", "#1E5FC0", "#3F82E6", "#7FB1F5", "#BFD7F8"], dark: ["#10203A", "#17407A", "#2662B8", "#3E86EE", "#86B9FF", "#DCEBFF"], toneLight: ["#06173A", "#0B2D66", "#134592", "#1E5FC0", "#3A7BDB", "#6A9FEA", "#A3C5F5", "#D8E7FB"], tone: ["#0C2550", "#123A78", "#1A54A8", "#2A6FD0", "#4A8CEB", "#74A9F4", "#A6C9FA", "#D6E7FF"], ink: ["#123a78", "#1F6FD6", "#3E86EE", "#6FAEFF", "#B6D6FF", "#F4F7FB"] };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pixelField(cv, src, o = {}) {
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let parts = [], W = 0, H = 0, cell = 8, raf = 0, t0 = 0, mx = -9999, my = -9999, live = true, visible = true, burst = 0;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const isDark = () => (document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    const pal = () => o.halftone ? (isDark() ? PIX_PAL.tone : PIX_PAL.toneLight) : o.palette ? PIX_PAL[o.palette] : PIX_PAL[(document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark" ? "dark" : "light"];
    const build = () => {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return false;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(3, Math.round(o.cell ? o.cell(W, H) : W / (o.cols || 60)));
      const cols = Math.floor(W / cell), rows = Math.floor(H / cell), off = document.createElement("canvas"); off.width = cols; off.height = rows;
      const oc = off.getContext("2d", { willReadFrequently: true });
      if (src.text) { oc.fillStyle = "#fff"; oc.textBaseline = "middle"; let fs = rows * 0.92; oc.font = `700 ${fs}px ${src.font || "Inter Tight, Inter, sans-serif"}`; const tw = oc.measureText(src.text).width; if (tw > cols * 0.98) { fs *= (cols * 0.98) / tw; oc.font = `700 ${fs}px ${src.font || "Inter Tight, Inter, sans-serif"}`; } oc.fillText(src.text, Math.max(0, (cols - oc.measureText(src.text).width) / 2), rows / 2 + fs * 0.04); }
      else { const c = o.crop || [0, 0, src.naturalWidth, src.naturalHeight], ir = c[2] / c[3], h2 = rows, w2 = h2 * ir; oc.drawImage(src, c[0], c[1], c[2], c[3], (cols - w2) / 2, 0, w2, h2); }
      const d = oc.getImageData(0, 0, cols, rows).data, P = pal(), n = P.length;
      const old = parts; parts = [];
      // spread the picture's tones evenly across the palette (histogram equalisation), so the face reads
      const L = (i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, cdf = new Float32Array(256);
      if (!src.text) { let tot = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 120) { cdf[Math.min(255, (L(i) * 255) | 0)]++; tot++; } let acc = 0; for (let k = 0; k < 256; k++) { acc += cdf[k]; cdf[k] = acc / Math.max(1, tot); } }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4; if (d[i + 3] < 120) continue;
        const lum = src.text ? 0.55 + 0.45 * ((x * 7 + y * 3) % 11) / 10 : cdf[Math.min(255, (L(i) * 255) | 0)];
        const v = lum * (n - 1) + (o.halftone ? 0 : (BAYER[y % 4][x % 4] / 16 - 0.5) * 0.9);
        const c = Math.max(0, Math.min(n - 1, Math.round(v)));
        const hx = x * cell, hy = y * cell;
        parts.push({ s: lum, hx, hy, x: reduced ? hx : hx + (Math.random() - 0.5) * W * 0.9, y: reduced ? hy : hy + H * (0.3 + Math.random() * 0.7), vx: 0, vy: 0, c, d: reduced ? 0 : ((rows - y) / rows) * 700 + Math.random() * 420 });
      }
      if (old.length && o.keep) parts.forEach((p, k) => { const q = old[k]; if (q) { p.x = q.x; p.y = q.y; p.d = 0; } });
      t0 = performance.now(); return true;
    };
    const draw = (now) => {
      raf = 0; if (!cv.isConnected) return;
      const t = now - t0, P = pal(), g = cell > 5 ? 1 : 0.5, R = o.radius || 70, R2 = R * R;
      ctx.clearRect(0, 0, W, H); let moving = false;
      const byC = P.map(() => []);
      for (const p of parts) {
        if (t < p.d) { moving = true; continue; }
        let ax = (p.hx - p.x) * 0.075, ay = (p.hy - p.y) * 0.075;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / R) * (o.force || 9); ax += (dx / dd) * f; ay += (dy / dd) * f; }
        if (burst) { const bx = p.x - burst.x, by = p.y - burst.y, bd = Math.hypot(bx, by) || 1; if (bd < 240) { const f = (1 - bd / 240) * 26; ax += (bx / bd) * f; ay += (by / bd) * f - 6; } }
        p.vx = (p.vx + ax) * 0.78; p.vy = (p.vy + ay) * 0.78; p.x += p.vx; p.y += p.vy;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.02 || Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > 0.3) moving = true;
        byC[p.c].push(p);
      }
      burst = 0;
      if (o.halftone) { const h = cell / 2, inv = !isDark(); byC.forEach((arr, c) => { if (!arr.length) return; ctx.fillStyle = P[c]; ctx.beginPath(); for (const p of arr) { const r = h * (0.34 + 0.62 * (inv ? 1 - p.s : p.s)); ctx.moveTo(p.x + h + r, p.y + h); ctx.arc(p.x + h, p.y + h, r, 0, 6.2832); } ctx.fill(); }); }
      else byC.forEach((arr, c) => { if (!arr.length) return; ctx.fillStyle = P[c]; for (const p of arr) ctx.fillRect(p.x, p.y, cell - g, cell - g); });
      if ((moving || mx > -999) && visible) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf && live) raf = requestAnimationFrame(draw); };
    const host = o.host || cv;
    const mv = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; kick(); };
    const lv = () => { mx = my = -9999; kick(); };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerleave", lv);
    const re = () => { if (build()) kick(); };
    const th = () => kick();
    let rt; const rs = () => { clearTimeout(rt); rt = setTimeout(() => { o.keep = true; re(); }, 160); };
    addEventListener("resize", rs); document.addEventListener("themechange", th);
    const mq = matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener && mq.addEventListener("change", th);
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }) : null; io && io.observe(cv);
    cleanup.push(() => { live = false; cancelAnimationFrame(raf); removeEventListener("resize", rs); document.removeEventListener("themechange", th); mq.removeEventListener && mq.removeEventListener("change", th); io && io.disconnect(); host.removeEventListener("pointermove", mv); host.removeEventListener("pointerleave", lv); });
    re();
    return { burst: (x, y) => { burst = { x, y }; kick(); } };
  }
  // The footer: my name in pixels that scatter from the pointer, a little walker that follows it, and the time in India
  function footerFx() {
    const st = $("[data-ft]"); if (!st) return;
    const cv = $(".ft-name", st), wk = $(".ft-walker", st), bub = $(".ft-bubble", st), clock = $("[data-clock]");
    let pf = null;
    const start = () => { if (!pf && cv.clientWidth) pf = pixelField(cv, { text: S.owner.name.toUpperCase() }, { palette: "ink", cell: (W) => Math.max(5, Math.round(W / 150)), radius: 90, force: 12, host: st }); };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { start(); io.disconnect(); } }, { rootMargin: "200px" }); io.observe(st); cleanup.push(() => io.disconnect()); } else start();
    const tick = () => { if (!clock.isConnected) return; try { clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST"; } catch (e) { clock.textContent = "India"; } };
    tick(); const ct = setInterval(tick, 20000); cleanup.push(() => clearInterval(ct));
    if (reduced) return;
    let x = 40, tx = 40, raf = 0, idle = 0, last = performance.now(), on = false;
    const say = ["hi!", "hello", "↑ that's me", "nice cursor", "boop", "see the films?"];
    const loop = (now) => {
      raf = requestAnimationFrame(loop); const dt = Math.min(50, now - last); last = now; if (!on) return;
      const W = st.clientWidth - 40, d = tx - x;
      if (Math.abs(d) > 2) { x += Math.sign(d) * Math.min(Math.abs(d), dt * 0.16); wk.classList.add("walk"); wk.classList.toggle("left", d < 0); idle = 0; }
      else { wk.classList.remove("walk"); idle += dt; if (idle > 3200) { tx = 20 + Math.random() * (W - 20); idle = 0; } }
      wk.style.transform = `translateX(${Math.max(0, Math.min(W, x)).toFixed(1)}px)`;
    };
    const io2 = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { on = en.isIntersecting; }) : null; io2 ? io2.observe(st) : (on = true);
    st.addEventListener("pointermove", (e) => { const r = st.getBoundingClientRect(); tx = e.clientX - r.left - 16; });
    st.addEventListener("click", (e) => {
      wk.classList.remove("jump"); void wk.offsetWidth; wk.classList.add("jump"); haptic("tap");
      const r = cv.getBoundingClientRect(); if (pf) pf.burst(e.clientX - r.left, e.clientY - r.top);
      bub.textContent = say[(Math.random() * say.length) | 0]; bub.classList.remove("on"); void bub.offsetWidth; bub.classList.add("on");
    });
    raf = requestAnimationFrame(loop);
    cleanup.push(() => { cancelAnimationFrame(raf); io2 && io2.disconnect(); });
  }
  function pixelMe() {
    const orb = $("#orbit"); if (!orb) return;
    const btn = $(".me-btn", orb), fig = $(".me-fig", orb), bub = $(".me-bub", orb);
    const LINES = ["Hello!", "Hi, I'm Srijith", "Pick a card", "UX, XR, games and films", "Thanks for stopping by", "Okay, that tickles"];
    let li = 0, wt;
    btn && btn.addEventListener("click", () => { haptic("tick");
      fig.classList.remove("wave"); void fig.getBoundingClientRect(); fig.classList.add("wave"); clearTimeout(wt); wt = setTimeout(() => fig.classList.remove("wave"), 1600);
      if (bub) { bub.textContent = LINES[li++ % LINES.length]; bub.classList.remove("on"); void bub.offsetWidth; bub.classList.add("on"); } });
    cleanup.push(() => clearTimeout(wt));
    const hero = $(".hero"); if (!hero || reduced || !matchMedia("(pointer: fine)").matches) return;
    // The head turns a little toward the pointer
    const head = $(".mf-head", orb);
    const mv = (e) => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty("--mx", x.toFixed(3)); hero.style.setProperty("--my", y.toFixed(3));
      if (head) head.style.transform = `rotate(${(x * 10).toFixed(2)}deg) translateY(${(y * 3).toFixed(1)}px)`; };
    hero.addEventListener("pointermove", mv);
  }
  function askCycle() {
    const inp = $("#ask-q");
    if (!inp || reduced || inp.value) return;
    let i = 0;
    const t = setInterval(() => { if (document.activeElement === inp || inp.value) return; i = (i + 1) % ASK_EXAMPLES.length; inp.placeholder = "e.g. " + ASK_EXAMPLES[i]; }, 3200);
    cleanup.push(() => clearInterval(t));
  }

  /* ---------- PROJECT PAGES ---------- */
  function neighbours(p) {
    const i = ordered.indexOf(p);
    return [ordered[(i - 1 + ordered.length) % ordered.length], ordered[(i + 1) % ordered.length]];
  }
  // Previous and next stay inside the area a project belongs to (UX, XR, Graphics and Games). At either end, the link
  // offers the neighbouring area instead.
  function areaOfP(p) {
    const A = S.areas || [];
    return A.find((a) => (a.projects || []).concat(a.more || []).includes(p.id) && (a.disciplines || []).includes(p.discipline))
      || A.find((a) => (a.projects || []).concat(a.more || []).includes(p.id)) || A.find((a) => (a.disciplines || []).includes(p.discipline));
  }
  function areaSeq(a) { return [...new Set((a.projects || []).concat(a.more || []))].map((id) => byId[id]).filter((x) => x && !x.hidden && !x.locked); }
  function pager(p) {
    const a = areaOfP(p), A = S.areas || [];
    if (!a) { const [prev, next] = neighbours(p); return `<div class="wrap"><nav class="pager" aria-label="More projects"><a href="${href(prev)}"><span class="label">← Previous</span><b>${esc(prev.title)}</b></a><a href="${href(next)}"><span class="label">Next →</span><b>${esc(next.title)}</b></a></nav></div>`; }
    const seq = areaSeq(a), i = seq.indexOf(p), ai = A.indexOf(a);
    const pa = A[(ai - 1 + A.length) % A.length], na = A[(ai + 1) % A.length];
    const prev = i > 0 ? `<a href="${href(seq[i - 1])}"><span class="label">← Previous in ${esc(a.label)}</span><b>${esc(seq[i - 1].title)}</b></a>` : `<a href="#${esc(pa.slug)}" class="pg-area"><span class="label">← Explore</span><b>${esc(pa.label)} projects</b></a>`;
    const next = i >= 0 && i < seq.length - 1 ? `<a href="${href(seq[i + 1])}"><span class="label">Next in ${esc(a.label)} →</span><b>${esc(seq[i + 1].title)}</b></a>` : `<a href="#${esc(na.slug)}" class="pg-area"><span class="label">You've seen every ${esc(a.label)} project. Next →</span><b>Explore ${esc(na.label)}</b></a>`;
    return `<div class="wrap"><nav class="pager" aria-label="More projects">${prev}${next}</nav></div>`;
  }
  function glanceRows(p, c) {
    const omit = (c && c.glanceOmit) || [];
    return [["Role", p.role], ["Timeline", p.year], ["Duration", p.duration], ["Context", p.context + (p.note && !omit.length ? " · " + p.note : "")], ["Guided by", p.guide], ["Team", p.team], ["Tools", p.tools], ["Status", p.status]]
      .filter(([l, v]) => v && !omit.includes(l)).map(([l, v]) => `<div><span class="label">${l}</span><span class="v">${esc(v)}</span></div>`).join("");
  }
  function project(id) {
    const p = byId[id];
    if (!p || p.hidden) return notFound();
    if (p.locked) return underConstruction(p);
    if (isCase(p) && S.caseStudies[p.id]) return S.caseStudies[p.id].custom === "reven" ? revenPage(p, S.caseStudies[p.id]) : caseStudy(p, S.caseStudies[p.id]);
    if (p.depth === "Glimpse") return glimpse(p);
    return entry(p);
  }
  // A project that isn't ready: it stays in the archive, and its page says so
  function underConstruction(p) {
    return `<main id="main" class="uc-page"><div class="wrap uc">
      <svg class="uc-ill" viewBox="0 0 240 160" aria-hidden="true"><rect x="20" y="118" width="200" height="10" rx="3"/><path class="uc-b" d="M40 118 70 60h100l30 58"/><path class="uc-s" d="M70 60l15 58M100 60l10 58M130 60l5 58M160 60l0 58"/><rect class="uc-sign" x="78" y="20" width="84" height="34" rx="6"/><path class="uc-st" d="M86 54l-6 64M154 54l6 64"/><text x="120" y="42" text-anchor="middle">IN PROGRESS</text></svg>
      <span class="label">${esc(p.discipline)} · ${esc(yearLabel(p))}</span><h1>${esc(p.title)}</h1>
      <p class="lead">This project is under construction. It's being rebuilt with better pictures and the full story, and will open here soon.</p>
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px"><a class="btn" href="#archive">Back to the archive</a><a class="btn ghost" href="#home">Home</a></p></div></main>`;
  }
  function figure(f, p) {
    if (!f) return "";
    const src = typeof f === "object" ? f.src : "";
    const cap = typeof f === "object" ? f.caption : f;
    return `<figure class="figure wide" data-reveal><div class="wrap">${cover(p, { src: src || "", label: "Figure to come", title: cap, alt: cap, natural: !!src })}<figcaption>${esc(cap)}</figcaption></div></figure>`;
  }
  /* Building blocks for long case studies */
  function block(b, p) {
    const img = (f) => `<img src="${esc(f.src)}" alt="${esc(f.caption || p.title)}" loading="lazy">`;
    const fig = (f, cls = "") => `<figure class="bfig${cls}" data-reveal>${f.zoom ? `<a class="zoom" href="${esc(f.zoom)}" target="_blank" rel="noopener">${img(f)}</a>` : img(f)}${f.caption || f.zoom ? `<figcaption>${esc(f.caption || "")}${f.zoom ? ` <a class="more" href="${esc(f.zoom)}" target="_blank" rel="noopener">Open full size</a>` : ""}</figcaption>` : ""}</figure>`;
    const head = b.title ? `<h3 class="blk-h">${esc(b.title)}</h3>` : "";
    if (b.type === "popcube") { const G = "assets/img/projects/graphic-design-days/";
      return `<div class="blk wide pcube-b"><div class="wrap pcube-grid"><div class="pcube-txt" data-reveal><span class="mono">${esc(b.meta || "")}</span><h3 class="blk-h">${esc(b.title)}</h3><p>${esc(b.text || "")}</p><button type="button" class="btn ghost" data-pc-flat aria-pressed="false">Open it flat</button></div>
        <div class="pcube-scene" data-pcube role="img" aria-label="${esc(b.title)}: a cube with six illustrated faces. Drag to turn it."><div class="pcube">${b.faces.map((f, i) => `<i class="pcf pcf${i + 1}" style="background-image:url('${G}cube.webp');background-size:600% 100%;background-position:${i * 20}% 0"></i>`).join("")}</div><i class="pcube-shadow" aria-hidden="true"></i></div></div></div>`; }
    if (b.type === "gdset") return `<div class="blk wide gdset-b"><div class="wrap"><div class="gdset-h" data-reveal><span class="mono">${esc(b.meta || "")}</span><h3 class="blk-h">${esc(b.title)}</h3>${b.text ? `<p>${esc(b.text)}</p>` : ""}</div><div class="gdset ${esc(b.layout || "")}">${b.items.map((x, i) => `<figure data-reveal style="--i:${i}"><img class="lb-able" src="${esc(x.src)}" alt="${esc(b.title)}: ${esc(x.caption || "")}" loading="lazy" decoding="async"><figcaption>${esc(x.caption || "")}</figcaption></figure>`).join("")}</div></div></div>`;
    if (b.type === "mindmaps") { const MM = (m, k) => { const n = m.kids.length, R = 37;
        const pos = m.kids.map((_, i) => { const a = (-90 + 360 * i / n + (k % 2 ? 180 / n : 0)) * Math.PI / 180; return [50 + R * Math.cos(a) * .9, 50 + R * Math.sin(a) * .95]; });
        return `<figure class="mm" data-reveal style="--i:${k}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pos.map(([x, y]) => `<path d="M50 50 Q ${(50 + x) / 2 + (y - 50) * .18} ${(50 + y) / 2 - (x - 50) * .18} ${x} ${y}"/>`).join("")}</svg>
          <b class="mm-root">${esc(m.root)}</b>${m.kids.map((t, i) => `<span class="mm-k" style="left:${pos[i][0].toFixed(1)}%;top:${pos[i][1].toFixed(1)}%">${esc(t)}</span>`).join("")}</figure>`; };
      return `<div class="blk wide"><div class="wrap">${head}<div class="mms">${b.maps.map(MM).join("")}</div></div></div>`; }
    if (b.type === "sketchboard") return `<div class="blk wide"><div class="wrap">${head}<div class="skb">${b.items.map((x, i) => `<figure class="skb-f${x.big ? " big" : ""}" data-reveal style="--i:${i}"><img class="lb-able" src="${esc(x.src)}" alt="${esc(x.caption)}" loading="lazy"><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}
        ${b.notes ? `<div class="skb-n" data-reveal><span class="mono">What it gave us</span><ul>${b.notes.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}</div></div></div>`;
    if (b.type === "palette") return `<div class="blk wide"><div class="wrap">${head}<div class="pal-row" style="--n:${b.items.length}">${b.items.map((x, i) => `<div class="pal-sw" data-reveal style="--c:${esc(x.c)};--i:${i}"><i></i><b>${esc(x.n)}</b>${x.d ? `<span>${esc(x.d)}</span>` : ""}<code class="mono">${esc(x.c)}</code></div>`).join("")}</div></div></div>`;
    if (b.type === "topic") return `<div class="blk wide topic-b"><div class="wrap"><h2 class="topic" data-reveal>${b.n ? `<span>${esc(b.n)}</span>` : ""}${esc(b.text)}</h2>${b.line ? `<p class="topic-l">${esc(b.line)}</p>` : ""}</div></div>`;
    if (b.type === "text") return `<div class="blk blk-text">${head}${b.paras.map((t) => `<p>${esc(t)}</p>`).join("")}</div>`;
    // layout "row": pictures side by side at one shared height (each item gives its width/height as ar)
    if (b.type === "images" && b.layout === "row") return `<div class="blk wide"><div class="wrap"><div class="figs-row">${b.items.map((f) => `<div style="flex:${f.ar || 1} 1 0">${fig(f)}</div>`).join("")}</div></div></div>`;
    if (b.type === "images") return `<div class="blk wide"><div class="wrap"><div class="figs ${["masonry", "phones", "wraps", "six", "small", "natural"].includes(b.layout) ? b.layout : "n" + Math.min(b.items.length, 4)}">${b.items.map((f) => fig(f)).join("")}</div></div></div>`;
    // Objects in a row, each cut out in a circle with its name under it
    // Dignity: the title slide of the project file, as the opener. lines: [{ t, hand }] — hand lines are written in a hand
    if (b.type === "dghook") return `<div class="blk wide dgh-b"><div class="dgh"><div class="wrap"><p class="dgh-k">${esc(b.kicker)}</p><div class="dgh-l">${b.lines.map((l, i) => `<p class="${l.hand ? "hand" : ""}" data-reveal style="--i:${i}">${esc(l.t)}</p>`).join("")}</div><p class="dgh-sub" data-reveal>${esc(b.sub)}</p>${b.meta ? `<dl class="dgh-m">${b.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}</div></div></div>`;
    // Dignity: five causes around the flower of photographs, as in the file
    if (b.type === "dgflower") { const L = b.items.slice(0, Math.ceil(b.items.length / 2)), R = b.items.slice(Math.ceil(b.items.length / 2));
      const col = (xs, o) => `<ol class="dgf-c">${xs.map((x, i) => `<li data-reveal><span class="mono">${pad2(i + o + 1)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></li>`).join("")}</ol>`;
      return `<div class="blk wide"><div class="wrap">${head}<div class="dgf">${col(L, 0)}<img class="dgf-img" src="${esc(b.img)}" alt="${esc(b.alt || "")}" loading="lazy">${col(R, L.length)}</div></div></div>`; }
    // One screen, two themes: tabs pick the screen, drag across the phone to wipe from dark to light
    if (b.type === "themewipe") { const n = b.items.length, pos = (i, r) => `${n > 1 ? (i / (n - 1)) * 100 : 0}% ${r * 100}%`;
      return `<div class="blk wide"><div class="wrap">${head}<div class="tw2" data-tw2 data-n="${n}" style="--cols:${n}">
        <div class="tw2-tabs" role="tablist" aria-label="Screens">${b.items.map((x, i) => `<button type="button" role="tab" aria-selected="${i ? "false" : "true"}" data-tw2-i="${i}" data-d="${esc(x.d)}">${esc(x.label)}</button>`).join("")}</div>
        <div class="tw2-stage"><p class="tw2-side l"><span class="mono">${esc(b.left || "Dark")}</span>${esc(b.leftNote || "")}</p>
          <div class="tw2-ph"><div class="dev dev-phone"><div class="dev-screen"><i class="tw2-a" style="background-image:url('${esc(b.sheet)}');background-position:${pos(0, 0)}"></i><i class="tw2-b" style="background-image:url('${esc(b.sheet)}');background-position:${pos(0, 1)}"></i><span class="tw2-h" aria-hidden="true"><b>‹ ›</b></span></div></div></div>
          <p class="tw2-side r"><span class="mono">${esc(b.right || "Light")}</span>${esc(b.rightNote || "")}</p></div>
        <input class="tw2-range" type="range" min="0" max="100" value="50" aria-label="Wipe between the dark and the light theme">
        <p class="tw2-text" aria-live="polite"><b>${esc(b.items[0].label)}.</b> ${esc(b.items[0].d)}</p>
      </div></div></div>`; }
    if (b.type === "objects") return `<div class="blk wide"><div class="wrap">${head}<div class="objs${b.notes ? " noted" : ""}">${b.items.map((x, i) => `<figure class="obj" data-reveal style="--i:${i}"><span class="obj-im">${pic(x.src, x.t)}</span>${x.d ? `<svg class="obj-ar" viewBox="0 0 40 60" aria-hidden="true"><path d="M20 2 C 30 18, 8 30, 18 54"/><path d="M12 48 L18 55 L25 49"/></svg>` : ""}<figcaption>${x.t ? `<span class="mono">${pad2(i + 1)}</span>${esc(x.t)}` : ""}${x.d ? `<span class="obj-d">${esc(x.d)}</span>` : ""}</figcaption></figure>`).join("")}</div></div></div>`;
    if (b.type === "chips") return b.wide ? `<div class="blk wide"><div class="wrap">${head}<div class="theme-chips">${b.items.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div></div>` : `<div class="blk blk-text">${head}<div class="theme-chips">${b.items.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div>`;
    if (b.type === "causes") return `<div class="blk wide"><div class="wrap">${head}<div class="causes">${b.items.map((x, i) => `<div data-reveal><span class="mono">${pad2(i + 1)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div>`).join("")}</div></div></div>`;
    if (b.type === "voices") return `<div class="blk wide band voices-band"><div class="wrap">${head}<div class="voices">${b.items.map((v) => `<figure data-reveal><blockquote>${esc(v.text)}</blockquote><figcaption>${esc(v.who)}</figcaption></figure>`).join("")}</div></div></div>`;
    if (b.type === "insights") return `<div class="blk wide"><div class="wrap">${head}<ol class="insights">${b.items.map((x, i) => `<li data-reveal><span class="ins-n">${pad2(i + 1)}</span><p>${esc(x)}</p></li>`).join("")}</ol></div></div>`;
    if (b.type === "hmw") return `<div class="blk wide"><div class="wrap hmw">
      <div class="hmw-top"><div><span class="label">Chosen action</span><p>${esc(b.chosen)}</p></div><div><span class="label">Why</span><p>${esc(b.why)}</p></div></div>
      <p class="hmw-st">${b.statement.map((x) => x.hl ? `<mark class="h${x.hl}">${esc(x.t)}</mark>` : esc(x.t)).join("")}</p>
      ${b.image ? fig(b.image, " hmw-img") : ""}</div></div>`;
    if (b.type === "scamper") return `<div class="blk wide"><div class="wrap"><div class="scamper">${b.items.map((x) => `<article class="sc" data-reveal><div class="sc-head"><span class="sc-l">${esc(x.l)}</span><div><h4>${esc(x.w)}</h4><p class="muted">${esc(x.d)}</p></div></div>${x.img ? pic(x.img, `SCAMPER: ${x.w} sketches`) : ""}<p>${esc(x.t)}</p></article>`).join("")}</div></div></div>`;
    // Product screens, one per row, full width: a label, a title and a line, then the screen.
    // states = several versions of one screen behind tabs; panels = a strip of detail panels under it.
    // Workspaces shown the way a pro app's product page shows them: a coloured kicker, a big line, the screen whole, details beside it
    if (b.type === "act") return actBand(b);
    // Workspaces as alternating rows. Click a screen and it opens up large, with every feature numbered on it and explained below; click again and it folds back.
    if (b.type === "fcp" && b.rows) { const HUE = ["#9B7BFF", "#5AA8FF", "#3DD6C6", "#FFB547", "#FF6FA8", "#7DE08A", "#FF7A59", "#B7A6FF"];
      return `<div class="blk wide wsr-b" data-wsr>${b.items.map((x, i) => { const sub = x.states ? x.states.map((st) => ({ src: st.img, cap: st.label })) : x.panels ? [{ src: x.panels.src, cap: x.panels.caption }] : [], f = x.feats || [];
        return `<section class="wsr${i % 2 ? " flip" : ""}" style="--h:${HUE[i % HUE.length]}" data-reveal data-wsr-i="${i}">
          <div class="wrap wsr-g">
            <div class="wsr-t"><span class="fcp-k">${pad2(i + 1)} · ${esc(x.label)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>
              ${f.length ? `<button type="button" class="wsr-go" data-wsr-tog><span class="wsr-go-o">See the ${f.length} features</span><span class="wsr-go-c">Close</span></button>` : ""}</div>
            <figure class="wsr-f"><button type="button" class="wsr-scr" data-wsr-tog aria-expanded="false" aria-label="${esc(x.label)}: show the features">
              <span class="fcp-bez"><img src="${esc(x.img || (x.states && x.states[0].img) || "")}" alt="${esc(x.label)}: ${esc(x.title)}" loading="lazy">
                <span class="wsr-pins" aria-hidden="true">${f.map((d, j) => `<i class="wsr-pin" data-j="${j}" style="left:${d.x}%;top:${d.y}%"><b>${j + 1}</b></i>`).join("")}</span></span>
              <span class="wsr-hint mono" aria-hidden="true"><span class="o">Click to see the features</span><span class="c">Click to close</span></span></button></figure>
          </div>
          <div class="wsr-x" aria-hidden="true"><div class="wrap">
            <ol class="wsr-feats">${f.map((d, j) => `<li data-j="${j}"><b>${j + 1}</b><div><h4>${esc(d.t)}</h4><p>${esc(d.d)}</p></div></li>`).join("")}</ol>
            ${sub.length ? `<div class="wsr-sub n${sub.length}">${sub.map((d) => `<figure><img src="${esc(d.src)}" alt="${esc(d.cap)}" loading="lazy"><figcaption>${esc(d.cap)}</figcaption></figure>`).join("")}</div>` : ""}
          </div></div>
        </section>`; }).join("")}</div>`; }
    if (b.type === "fcp" && b.pin) { const HUE = ["#9B7BFF", "#5AA8FF", "#3DD6C6", "#FFB547", "#FF6FA8", "#7DE08A", "#FF7A59", "#B7A6FF"], n = b.items.length;
      // One frame that stays put while you scroll; the workspace inside it changes
      return `<div class="blk wide fcpin" data-fcpin style="--n:${n}"><div class="fcpin-in"><div class="wrap fcpin-grid">
        <div class="fcpin-l">
          <div class="fcpin-txt">${b.items.map((x, i) => `<div class="fcpin-t${i ? "" : " on"}" data-fpt="${i}" style="--h:${HUE[i % HUE.length]}"><span class="fcp-k">${pad2(i + 1)} · ${esc(x.label)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join("")}</div>
          <span class="fcpin-bar" aria-hidden="true"><i></i></span></div>
        <div class="fcpin-r"><figure class="fcp-scr"><span class="fcp-bez">${b.items.map((x, i) => { const sub = x.states ? x.states.slice(1).map((st) => st.img) : x.panels ? [x.panels.src] : []; return `<span class="fcpin-s${i ? "" : " on"}" data-fs="${i}"><img src="${esc(x.img || (x.states && x.states[0].img) || "")}" alt="${esc(x.label)}: ${esc(x.title)}" loading="${i ? "lazy" : "eager"}">${sub.length ? `<span class="fcpin-sub">${sub.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join("")}</span>` : ""}</span>`; }).join("")}</span></figure>
          <ol class="fcpin-tabs fcpin-dock" aria-label="Workspaces">${b.items.map((x, i) => `<li><button type="button" data-fp="${i}" class="${i ? "" : "on"}" style="--h:${HUE[i % HUE.length]}"><span class="mono">${pad2(i + 1)}</span>${esc(x.label)}</button></li>`).join("")}</ol></div>
      </div></div></div>`; }
    if (b.type === "fcp") { const HUE = ["#9B7BFF", "#5AA8FF", "#3DD6C6", "#FFB547", "#FF6FA8", "#7DE08A", "#FF7A59", "#B7A6FF"];
      return `<div class="blk wide fcp-b">${b.items.map((x, n) => { const det = x.states ? x.states.map((st) => ({ src: st.img, cap: st.label })) : x.panels ? [{ src: x.panels.src, cap: x.panels.caption }] : [];
        return `<section class="fcp" style="--h:${HUE[n % HUE.length]}" data-reveal>
          <div class="wrap fcp-t"><span class="fcp-k">${esc(x.label)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>
          <div class="wrap"><figure class="fcp-scr"><span class="fcp-bez"><img src="${esc(x.img || (x.states && x.states[0].img) || "")}" alt="${esc(x.title)}" loading="lazy"></span></figure></div>
          ${det.length ? `<div class="wrap fcp-det n${det.length}">${det.map((d) => `<figure><img src="${esc(d.src)}" alt="${esc(d.cap)}" loading="lazy"><figcaption><b>${esc(x.label)}.</b> ${esc(d.cap)}</figcaption></figure>`).join("")}</div>` : ""}
        </section>`; }).join("")}</div>`; }
    // A shoe wall: every screen on its own pastel shelf, each with a tag saying what it's for. Nothing to scroll through.
    if (b.type === "shelf" && b.items[0] && b.items[0].img) { const T = ["#F8E6D6", "#E0E8F8", "#E0F0E6", "#F8F0C4", "#EDE3F7", "#F8DCDC", "#DDF1F3", "#EFEFE8"];
      return `<div class="blk wide shelf-b"><div class="wrap">${head}<div class="shelf">${b.items.map((x, i) => `<figure class="sh-i" data-reveal style="--t:${T[i % T.length]};--i:${i}">
        <span class="sh-scr"><img src="${esc(x.img)}" alt="${esc(x.label)}: ${esc(x.title)}" loading="lazy"></span>
        <figcaption><span class="sh-tag">${pad2(i + 1)} · ${esc(x.label)}</span><b>${esc(x.title)}</b>${(x.points || []).length ? `<span class="sh-pts">${x.points.map((t) => `<i>${esc(t)}</i>`).join("")}</span>` : ""}</figcaption></figure>`).join("")}</div></div></div>`; }
    // A Figma file, open on its canvas: every screen a named frame, prototype links between them, Present at the top
    if (b.type === "figcanvas") { const its = b.steps || b.items || [], link = (p.links || [])[0];
      return `<div class="blk wide fgc-b"><div class="wrap">${head}<div class="fgc" data-fgc>
        <div class="fgc-bar"><svg class="fgc-logo" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1v14M11 1v14M1 5h14M1 11h14"/></svg><span class="fgc-file"><em>Drafts /</em> ${esc(p.title)}</span><span class="fgc-mode"><b>Design</b><b class="on">Prototype</b></span><span class="fgc-zoom mono">100%</span>${p.figma ? `<button type="button" class="fgc-play" data-goproto><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg>Present</button>` : link ? `<a class="fgc-play" href="${esc(link.href)}" target="_blank" rel="noopener"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg>Present</a>` : ""}</div>
        <div class="fgc-canvas"><svg class="fgc-wires" aria-hidden="true"></svg>
          <div class="fgc-grid">${its.map((x, i) => `<figure class="fgc-f" data-reveal style="--i:${i}"><figcaption class="fgc-n">${pad2(i + 1)} ${esc(x.label)}</figcaption>
            <span class="fgc-art"><img src="${esc(x.img)}" alt="${esc(x.label)}: ${esc(x.title)}" loading="lazy"><i class="fgc-h tl"></i><i class="fgc-h tr"></i><i class="fgc-h bl"></i><i class="fgc-h br"></i><span class="fgc-dim mono">198 × 242</span>${i < its.length - 1 ? `<i class="fgc-node" aria-hidden="true"></i>` : ""}</span>
            <span class="fgc-cap"><b>${esc(x.title)}</b>${x.text ? `<span>${esc(x.text)}</span>` : ""}</span></figure>`).join("")}</div></div>
      </div></div></div>`; }
    if (b.type === "screens") return `<div class="blk wide"><div class="wrap ws-list">${b.items.map((x, n) => {
      const shots = x.states || [{ label: "", img: x.img }];
      return `<article class="ws" data-reveal>
        <div class="ws-t"><div><span class="ws-l"><b>${String(n + 1).padStart(2, "0")}</b>${esc(x.label)}</span><h4>${esc(x.title)}</h4></div><p>${esc(x.text)}</p></div>
        <div class="ws-frame${x.plain ? " plain" : ""}"${x.states ? " data-states" : ""}>
          ${x.states ? `<div class="ws-tabs" role="tablist" aria-label="${esc(x.label)}: pick one">${shots.map((st, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-state="${i}">${esc(st.label)}</button>`).join("")}</div>` : ""}
          ${x.states || !x.img ? `<div class="ws-media">` : `<a class="ws-media zoom" href="${esc(x.img)}" target="_blank" rel="noopener" title="Open full size">`}${shots.map((st, i) => st.img ? `<img src="${esc(st.img)}" alt="${esc(x.title)}${st.label ? ` (${esc(st.label)} selected)` : ""}" loading="lazy" class="${i === 0 ? "on" : ""}"${i ? ' aria-hidden="true"' : ""}>` : `<span class="ws-ph${i === 0 ? " on" : ""}"><span class="mono">Screen to come</span>${esc(x.title)}</span>`).join("")}${x.states || !x.img ? "</div>" : "</a>"}
        </div>
        ${x.panels ? `<figure class="ws-panels"><img src="${esc(x.panels.src)}" alt="${esc(x.panels.caption)}" loading="lazy"><figcaption>${esc(x.panels.caption)}</figcaption></figure>` : ""}
      </article>`;
    }).join("")}</div></div>`;
    // Cards of bullet points: a SWOT, a competitor comparison
    // Small line icons for illustrated cards (Internshala and others): ic on an item picks one
    const ILI = { student: '<circle cx="24" cy="16" r="7"/><path d="M10 40c2-8 8-12 14-12s12 4 14 12"/><path d="M14 12l10-5 10 5-10 5z"/>', college: '<path d="M6 18L24 8l18 10"/><path d="M10 18v16M18 18v16M30 18v16M38 18v16M6 38h36"/>', company: '<rect x="10" y="10" width="18" height="30" rx="2"/><path d="M28 20h10v20H28M15 16h8M15 22h8M15 28h8"/>', filter: '<path d="M8 10h32l-12 14v12l-8 4V24z"/>', field: '<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="1.5"/>', shield: '<path d="M24 6l14 6v10c0 10-6 17-14 20-8-3-14-10-14-20V12z"/><path d="M18 24l4 4 8-9"/>', bulb: '<path d="M18 34h12M20 40h8M24 8a11 11 0 0 0-7 19c1.5 1.3 2 3 2 5h10c0-2 .5-3.7 2-5A11 11 0 0 0 24 8z"/>', map: '<circle cx="24" cy="24" r="5"/><circle cx="10" cy="12" r="3"/><circle cx="38" cy="12" r="3"/><circle cx="10" cy="38" r="3"/><circle cx="38" cy="38" r="3"/><path d="M20 21l-8-7M28 21l8-7M20 27l-8 8M28 27l8 8"/>', pencil: '<path d="M10 38l4-12 20-20 8 8-20 20z"/><path d="M30 10l8 8"/>', board: '<rect x="8" y="10" width="32" height="24" rx="2"/><path d="M14 18h8M14 24h14M30 16h4v4h-4zM18 40l6-6 6 6"/>', rupee: '<path d="M16 10h18M16 17h18M16 10c10 0 12 14 0 14h-2l14 16"/>' };
    const ili = (k) => `<svg class="ili" viewBox="0 0 48 48" aria-hidden="true">${ILI[k] || ""}</svg>`;
    // Cards with a drawn icon each
    if (b.type === "icards") return `<div class="blk wide"><div class="wrap">${head}<div class="icards n${Math.min(b.items.length, 4)}">${b.items.map((x, i) => `<article class="icard" data-reveal style="--i:${i}"><span class="icard-ic">${ili(x.ic)}</span>${x.k ? `<span class="mono icard-k">${esc(x.k)}</span>` : ""}<h4>${esc(x.title)}</h4><p>${esc(x.text)}</p>${x.points ? `<ul>${x.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</article>`).join("")}</div></div></div>`;
    // Ranked needs as bars, the score written on each
    if (b.type === "rankbars") { const max = Math.max(...b.items.map((x) => x.v));
      return `<div class="blk wide"><div class="wrap">${head}<ol class="rkb">${b.items.map((x, i) => `<li data-reveal style="--i:${i};--w:${(x.v / max) * 100}%"><span class="rkb-n">${i + 1}</span><span class="rkb-l">${esc(x.l)}</span><span class="rkb-b"><i></i></span><b>${esc(String(x.v))}</b></li>`).join("")}</ol>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    // Platforms compared on each measure, as small bar groups
    if (b.type === "cmpbars") return `<div class="blk wide"><div class="wrap">${head}<div class="cmb"><div class="cmb-key">${b.names.map((n, i) => `<span class="k${i}"><i></i>${esc(n)}</span>`).join("")}</div><div class="cmb-g">${b.rows.map((r) => { const max = r.max || Math.max(...r.v); return `<figure data-reveal><figcaption>${esc(r.l)}${r.note ? `<span>${esc(r.note)}</span>` : ""}</figcaption>${r.v.map((v, i) => `<div class="cmb-r k${i}"><span class="cmb-b"><i style="--w:${(r.low ? (max - v + Math.min(...r.v)) / max : v / max) * 100}%"></i></span><b>${esc(String(v))}${esc(r.unit || "")}</b></div>`).join("")}</figure>`; }).join("")}</div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "lists") return `<div class="blk wide"><div class="wrap">${head}<div class="ls-grid n${Math.min(b.items.length, 4)}${b.swot ? " swot" : ""}">${b.items.map((x) => `<section class="ls-card${x.tone ? " " + esc(x.tone) : ""}" data-reveal>${b.swot && x.tag ? `<span class="swot-l" aria-hidden="true">${esc(x.tag)}</span>` : ""}<h4>${x.tag ? `<span class="ls-tag">${esc(x.tag)}</span>` : ""}${esc(x.title)}</h4><ul>${x.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`).join("")}</div></div></div>`;
    // Survey answers as horizontal bars. approx = values read off a chart; multi = more than one answer allowed
    if (b.type === "survey") return `<div class="blk wide"><div class="wrap">${head}${b.note ? `<p class="sv-note">${esc(b.note)}</p>` : ""}<div class="sv-grid">${b.items.map((q) => { const max = Math.max(...q.rows.map((r) => r.v)); return `<figure class="sv-q" data-reveal><figcaption>${esc(q.q)}${q.multi ? ' <span class="sv-multi">more than one answer</span>' : ""}</figcaption><ul>${q.rows.map((r) => `<li class="${r.v === max ? "top" : ""}"><span class="sv-l">${esc(r.l)}</span><span class="sv-bar"><i style="--w:${r.v}%"></i></span><span class="sv-v">${q.approx ? "≈" : ""}${esc(String(r.v))}%</span></li>`).join("")}</ul></figure>`; }).join("")}</div></div></div>`;
    // Persona cards: who they are, in their words, and what they want and hate
    // One persona as a profile: the photo on its own, the name and role in plain text beside it, then her goals, frustrations and what helps
    if (b.type === "personas" && b.layout === "profile") return `<div class="blk wide"><div class="wrap">${head}${b.items.map((x) => { const meta = (x.meta || "").split(" · ").filter((t) => t !== x.role).join(" · ");
      return `<article class="pp" data-reveal>
        ${x.img ? `<figure class="pp-img">${SPR.test(x.img) ? spr(x.img, x.name) : `<img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy">`}</figure>` : ""}
        <div class="pp-body"><span class="pp-k mono">Persona</span><h4 class="pp-name">${esc(x.name)}</h4>${x.role ? `<p class="pp-role">${esc(x.role)}</p>` : ""}${meta ? `<p class="pp-meta mono">${esc(meta)}</p>` : ""}
          ${x.bio ? `<p class="pp-bio">${esc(x.bio)}</p>` : ""}${x.quote ? `<blockquote class="pp-q">“${esc(x.quote)}”</blockquote>` : ""}</div>
        <div class="pp-cols">${(x.groups || []).map((g, i) => `<div class="pp-g g${i}"><span class="pp-h mono">${esc(g.title)}</span><ul>${g.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>
      </article>`; }).join("")}</div></div>`;
    if (b.type === "personas") return `<div class="blk wide"><div class="wrap">${head}<div class="pe-grid${b.items.some((x) => x.img) ? " pe-photo" : ""}${b.layout === "feature" ? " pe-feature" : ""}">${b.items.map((x) => `<article class="pe-card${x.img ? " has-img" : ""}" data-reveal>
        ${x.img ? `<figure class="pe-img">${SPR.test(x.img) ? spr(x.img, x.name) : `<img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy">`}<figcaption><b>${esc(x.name)}</b><span>${esc(x.role || "")}</span></figcaption></figure>` : ""}
        <header>${x.img ? "" : `<span class="pe-av" aria-hidden="true">${esc(x.name.slice(0, 1))}</span>`}<div>${x.img ? "" : `<h4>${esc(x.name)}</h4>`}<p>${esc(x.meta)}</p>${x.bio ? `<p class="pe-bio">${esc(x.bio)}</p>` : ""}</div></header>
        <blockquote>${esc(x.quote)}</blockquote>
        <div class="pe-cols">${(x.groups || []).map((g) => `<div><span class="pe-h">${esc(g.title)}</span><ul>${g.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>
        ${x.skills ? `<div class="pe-skills"><span class="pe-h">Skills</span>${x.skills.map((k) => `<span class="pill">${esc(k)}</span>`).join("")}</div>` : ""}
      </article>`).join("")}</div></div></div>`;
    // Big survey numbers with a line of meaning under each
    if (b.type === "stats") return `<div class="blk wide"><div class="wrap">${head}<div class="stats">${b.items.map((x) => `<div class="stat" data-reveal><span class="st-n">${esc(x.n)}</span><h4>${esc(x.l)}</h4>${x.t ? `<p>${esc(x.t)}</p>` : ""}</div>`).join("")}</div></div></div>`;
    // A plain table, scrolling sideways on narrow screens
    if (b.type === "table") {
      const MK = { "✓": ["ok", "Yes"], "✕": ["no", "No"], "~": ["part", "Partly"] };
      const cell = (c) => MK[c] ? `<span class="mk ${MK[c][0]}" role="img" aria-label="${MK[c][1]}">${c}</span>` : esc(c);
      const hc = (i) => (b.hl === i ? ' class="thl"' : "");
      const marks = b.rows.some((r) => r.some((c) => MK[c]));
      return `<div class="blk wide"><div class="wrap">${head}<div class="tbl-wrap" data-reveal><table class="tbl${marks ? " marks" : ""}"><thead><tr>${b.cols.map((c, i) => `<th scope="col"${hc(i)}>${esc(c)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${hc(i)}>${cell(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${b.note ? `<p class="tbl-note">${esc(b.note)}</p>` : ""}</div></div>`;
    }
    // Image beside text, alternating sides
    if (b.type === "split") return `<div class="blk wide"><div class="wrap pairs">${b.items.map((x) => `<article class="pair" data-reveal><figure>${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy">` : ""}</figure><div class="pair-t"><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div></article>`).join("")}</div></div>`;
    // Geometrica, playable: a clue card, a shape cut into parts, tap the parts to build the answer
    if (b.type === "geoplay") return `<div class="blk wide"><div class="wrap">${head}<div class="geo-play" data-geoplay='${esc(JSON.stringify(b.clues))}'>
        <div class="geo-card"><span class="mono geo-kind">Clue card</span><p class="geo-q"></p><span class="geo-br" aria-hidden="true"></span><div class="geo-acts"><button type="button" class="geo-btn" data-geo="next">Next clue</button><button type="button" class="geo-btn ghost" data-geo="clear">Clear</button></div><p class="geo-say mono" aria-live="polite"></p></div>
        <div class="geo-board"><svg viewBox="-120 -120 240 240" role="group" aria-label="Tap the parts of the shape to fill them"></svg><span class="geo-dots" aria-hidden="true"></span></div>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // Conclusion cards for pages that aren't case studies
    if (b.type === "concl") { const L = b.labels || ["Why it was done", "How it was solved", "How it ended"], rows = [[L[0], b.why], [L[1], b.how], [L[2], b.ended]].filter(([, v]) => v);
      return `<div class="blk wide"><div class="wrap">${b.title === "" ? "" : `<h3 class="blk-h">${esc(b.title || "Conclusion")}</h3>`}<div class="concl">${rows.map(([l, v], j) => `<article class="concl-c" data-reveal style="--i:${j}"><span class="mono">${pad2(j + 1)}</span><h4>${esc(l)}</h4><p>${esc(v)}</p></article>`).join("")}</div>${b.hard ? `<div class="concl-hard" data-reveal><span class="label">What was hard</span><ul>${b.hard.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</div></div>`; }
    // A small collage: sketches, papers or wireframes laid on a coloured board, overlapping. Tap one to see it full size.
    if (b.type === "collage") { const n = b.items.length;
      return `<div class="blk wide"><div class="wrap">${head}<div class="clg clg-${esc(b.bg || "blue")}" data-reveal style="--n:${n}">${b.items.map((x, i) => { const o = n > 1 ? i / (n - 1) : .5;
        return `<figure class="clg-i${x.wide ? " w" : ""}" style="--i:${i};--x:${(6 + o * 70).toFixed(1)}%;--y:${(i % 2 ? 16 : 6) + (i % 3) * 4}%;--r:${((i % 2 ? 1 : -1) * (3 + (i % 3) * 2.5)).toFixed(1)}deg"><img src="${esc(x.src)}" alt="${esc(x.caption || "")}" loading="lazy">${x.caption ? `<figcaption class="mono">${esc(x.caption)}</figcaption>` : ""}</figure>`; }).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    // Device walkthrough: the phone (or laptop, watch, tablet) stays put while each scroll brings the next screen
    if (b.type === "story" && b.layout === "center") {
      // The device sits big in the middle; what you're looking at is named on the left and explained on the right
      const n = b.steps.length, dev = b.device || "phone";
      const rail = `<div class="sb-rail" role="group" aria-label="Steps">${b.steps.map((x, i) => `<button type="button" class="${i ? "" : "on"}" data-sb="${i}" aria-label="Step ${i + 1}: ${esc(x.title)}"><i></i></button>`).join("")}</div>`;
      return `<div class="blk wide pin story-b sb-c sb-${dev}${b.lid ? " sb-lid" : ""}" data-pin="story" style="--n:${n}"><div class="pin-in"><div class="wrap sb-stage">
        <div class="sb-text sb-l">${b.title ? `<span class="label sb-k">${esc(b.title)}</span>` : ""}<div class="sb-steps">${b.steps.map((x, i) => `<div class="sb-step${i ? "" : " on"}" data-i="${i}"><span class="mono">${pad2(i + 1)}${x.label ? ` · ${esc(x.label)}` : ""}</span><h4>${esc(x.title)}</h4>${x.fns && x.text ? `<p class="sb-ld">${esc(x.text)}</p>` : ""}${x.points ? `<ul class="sb-pts">${x.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div></div>
        <div class="sb-devwrap"><div class="dev dev-${dev}"><div class="dev-screen">${b.steps.map((x, i) => `<div class="sb-scr${i ? "" : " on"}" data-i="${i}">${pic(x.img, x.title, "screen")}</div>`).join("")}</div></div>${rail}</div>
        <div class="sb-text sb-r"><div class="sb-steps">${b.steps.map((x, i) => `<div class="sb-step sb-desc${i ? "" : " on"}" data-i="${i}">${x.fns ? `<span class="label sb-fk">What it does</span><ul class="sb-fns">${x.fns.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : x.text ? `<p>${esc(x.text)}</p>` : ""}</div>`).join("")}</div></div>
      </div></div></div>`;
    }
    if (b.type === "story") {
      const n = b.steps.length, dev = b.device || "phone";
      return `<div class="blk wide pin story-b" data-pin="story" style="--n:${n}"><div class="pin-in"><div class="wrap sb-stage">
        <div class="sb-text">${b.title ? `<span class="label sb-k">${esc(b.title)}</span>` : ""}
          <div class="sb-steps">${b.steps.map((x, i) => `<div class="sb-step${i ? "" : " on"}" data-i="${i}"><span class="mono">${pad2(i + 1)}${x.label ? ` · ${esc(x.label)}` : ""}</span><h4>${esc(x.title)}</h4>${x.text ? `<p>${esc(x.text)}</p>` : ""}</div>`).join("")}</div>
          <div class="sb-rail" role="group" aria-label="Steps">${b.steps.map((x, i) => `<button type="button" class="${i ? "" : "on"}" data-sb="${i}" aria-label="Step ${i + 1}: ${esc(x.title)}"><i></i></button>`).join("")}</div></div>
        <div class="sb-devwrap"><div class="dev dev-${dev}"><div class="dev-screen">${b.steps.map((x, i) => `<div class="sb-scr${i ? "" : " on"}" data-i="${i}">${pic(x.img, x.title, "screen")}</div>`).join("")}</div></div></div>
      </div></div></div>`;
    }
    // Cards scroll in and stack up; once they're all down, the title arrives
    if (b.type === "stack") {
      const n = b.items.length;
      return `<div class="blk wide pin stack-b" data-pin="stack" style="--n:${n}"><div class="pin-in"><div class="wrap stk-stage">
        <div class="stk-cards">${b.items.map((x, i) => `<article class="stk-card" style="--i:${i}">${x.img !== undefined ? `<div class="stk-media">${pic(x.img, x.title, x.kind || "visual")}</div>` : ""}<div class="stk-body"><span class="mono">${pad2(i + 1)}${x.tag ? ` · ${esc(x.tag)}` : ""}</span><h4>${esc(x.title)}</h4>${x.text ? `<p>${esc(x.text)}</p>` : ""}</div></article>`).join("")}</div>
        <div class="stk-title">${b.kicker ? `<span class="label">${esc(b.kicker)}</span>` : ""}<h3>${esc(b.title || "")}</h3>${b.text ? `<p>${esc(b.text)}</p>` : ""}</div>
      </div></div></div>`;
    }
    // A statement that lights up word by word as you read down; *starred* words take the accent
    if (b.type === "words") {
      let k = 0;
      const html = esc(b.text).split(/(\*[^*]+\*)/).map((part) => { const hl = /^\*[^*]+\*$/.test(part); return part.replace(/\*/g, "").split(/\s+/).filter(Boolean).map((w) => `<span class="w${hl ? " wa" : ""}" style="--k:${k++}">${w}</span>`).join(" "); }).join(" ");
      return `<div class="blk wide words-b" data-scrub="words"><div class="wrap">${b.kicker ? `<span class="label">${esc(b.kicker)}</span>` : ""}<p class="wd-text" style="--n:${k}">${html}</p>${b.by ? `<span class="wd-by mono">${esc(b.by)}</span>` : ""}</div></div>`;
    }
    if (b.type === "chart") { const list = b.charts || [b]; return `<div class="blk wide"><div class="wrap">${head}<div class="ch-set n${list.length}">${list.map(chart).join("")}</div></div></div>`; }
    // A row of pictures that slides sideways while you scroll down
    // A contact sheet: every frame laid out on a strip of film at once, nothing to scroll sideways
    if (b.type === "contact") return `<div class="blk wide ct-b"><div class="wrap">${head}<div class="ct-sheet">${b.items.map((x, i) => `<a class="ct-f" href="${esc(x.src)}" target="_blank" rel="noopener" data-reveal style="--i:${i}"><span class="ct-n mono">${pad2(i + 1)}A</span><img src="${esc(x.src)}" alt="${esc(x.caption || p.title)}" loading="lazy">${x.caption ? `<span class="ct-c">${esc(x.caption)}</span>` : ""}</a>`).join("")}</div></div></div>`;
    if (b.type === "hscroll") return `<div class="blk wide pin hs-b" data-pin="hscroll"><div class="pin-in"><div class="wrap hs-head">${head || "<span></span>"}<span class="hs-count mono">01</span></div>
      <div class="hs-track">${b.items.map((x, i) => `<figure class="hs-item" style="--ar:${esc(x.ar || "4 / 3")}"><div class="hs-media">${pic(x.src, x.caption || p.title, x.kind || "visual")}</div>${x.caption ? `<figcaption><span class="mono">${pad2(i + 1)}</span>${esc(x.caption)}</figcaption>` : ""}</figure>`).join("")}</div>
      <div class="wrap"><div class="hs-bar"><i></i></div></div></div></div>`;
    // Before and after, with a handle to drag between them
    if (b.type === "compare") {
      const side = (x, cls) => `<div class="${cls}"${x.filter ? ` style="filter:url(#cb-${esc(x.filter)})"` : ""}>${pic(x.src, x.label, x.kind || "visual")}</div>`;
      return `<div class="blk wide"><div class="wrap">${head}<figure class="cmp" data-cmp style="--x:50%;--ar:${esc(b.ar || "16 / 10")}">${side(b.after, "cmp-b")}${side(b.before, "cmp-a")}
        <span class="cmp-l l mono">${esc(b.before.label)}</span><span class="cmp-l r mono">${esc(b.after.label)}</span><span class="cmp-h" aria-hidden="true"><i></i></span>
        <input type="range" class="cmp-r" min="0" max="100" value="50" aria-label="Slide between ${esc(b.before.label)} and ${esc(b.after.label)}"></figure>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    }
    // Capabilities: big visual cards, the first one wide
    if (b.type === "caps") return `<div class="blk wide cpg-b"><div class="wrap">${head}${b.lede ? `<p class="cpg-lede">${esc(b.lede)}</p>` : ""}<div class="cpg">${b.items.map((x, i) => `<article class="cpc${i ? "" : " wide"}" data-reveal style="--i:${i}">
        <div class="cpc-vis">${x.scene ? atelierScene(x.scene) : pic(x.src, x.title)}</div>
        <div class="cpc-t"><span class="cpc-n">${pad2(i + 1)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p>${x.points ? `<ul>${x.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div></article>`).join("")}</div></div></div>`;
    // A storyboard laid out as a comic strip: panels with caption boxes
    if (b.type === "strip") return `<div class="blk wide strip-b"><div class="wrap">${head}<div class="cstrip">${b.items.map((x, i) => `<figure class="cstrip-p" data-reveal style="--i:${i}"><span class="cstrip-n">${i + 1}</span>${pic(x.src, x.alt || x.cap)}<figcaption>${esc(x.cap)}</figcaption></figure>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // A picture the full width of the screen, with labels laid over it
    if (b.type === "bleed") return `<figure class="blk wide bleed${b.tone ? " " + esc(b.tone) : ""}" data-reveal><div class="bleed-in">${pic(b.src, b.alt)}${(b.tags || []).map((t) => `<span class="bleed-tag" style="left:${t.x}%;top:${t.y}%"><i></i>${esc(t.t)}</span>`).join("")}${b.label ? `<span class="bleed-l mono">${esc(b.label)}</span>` : ""}</div>${b.caption ? `<figcaption class="wrap">${esc(b.caption)}</figcaption>` : ""}</figure>`;
    // Hand gestures from one film: tabs above the screen pick a chapter; it plays through and moves on
    if (b.type === "gest") return `<div class="blk wide gs-b"><div class="wrap">${head}<div class="gs" data-gest>
        <div class="gs-tabs" role="tablist" aria-label="Gestures">${b.items.map((x, i) => `<button type="button" role="tab" class="gs-t${i ? "" : " on"}" aria-selected="${!i}" data-i="${i}" data-from="${x.from}" data-to="${x.to}">${GEST_IC[x.g] || ""}<b>${esc(x.label)}</b><i class="gs-p" aria-hidden="true"></i></button>`).join("")}</div>
        <figure class="gs-stage"><video src="${esc(b.src)}#t=0.1" muted playsinline preload="auto" aria-label="Gesture demonstrations from the prototype"></video>
          <figcaption class="gs-cap" aria-live="polite"><span class="mono">01</span><span class="gs-txt">${esc(b.items[0].text)}</span></figcaption></figure>
        <script type="application/json" class="gs-data">${JSON.stringify(b.items.map((x) => x.text)).replace(/</g, "\\u003c")}</script>
      </div></div></div>`;
    // A comic to read on the page: spreads on wide screens, single pages on phones; page buttons sit above the page
    if (b.type === "comic") { const n = b.n, pg = (k) => `<i class="cm-pg" role="img" aria-label="${k ? `Page ${k}` : "Cover"}" style="--k:${k};background-image:url('${esc(b.src)}')"></i>`;
      return `<div class="blk wide cm-b"><div class="wrap">${head}<div class="cm" data-comic data-src="${esc(b.src)}" style="--n:${n};--ar:${esc(b.ar || "5 / 7")}">
        <div class="cm-bar"><div class="cm-dots" role="tablist" aria-label="Pages">${Array.from({ length: n }, (_, k) => `<button type="button" data-p="${k}" aria-label="${k ? `Page ${k}` : "Cover"}">${k ? k : "Cover"}</button>`).join("")}</div>
          <div class="cm-nav"><button type="button" class="cm-go" data-go="-1" aria-label="Previous page">←</button><span class="mono cm-at" aria-live="polite">Cover</span><button type="button" class="cm-go" data-go="1" aria-label="Next page">→</button></div></div>
        <div class="cm-view"><div class="cm-spread">${pg(0)}</div><button type="button" class="cm-hit l" data-go="-1" aria-label="Previous page"></button><button type="button" class="cm-hit r" data-go="1" aria-label="Next page"></button></div>
        ${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div></div>`; }
    // Panels hang on an arc around you, the way they would in a headset; scrolling turns your head
    if (b.type === "holo") {
      const n = b.items.length;
      return `<div class="blk wide pin holo-b" data-pin="holo" style="--n:${n}"><div class="pin-in"><div class="holo-stage">
        <div class="wrap holo-hud mono" aria-hidden="true"><span>${esc(b.title || "Spatial view")}</span><span class="hh-i">01</span><span class="hh-y">YAW +000°</span></div>
        <div class="holo-ring">${b.items.map((x, i) => `<figure class="holo-p${i ? "" : " on"}" style="--i:${i}"><div class="hp-media">${x.draw ? atelierScene(x.draw) : pic(x.src, x.label || x.caption, x.kind || "screen")}</div><figcaption><span class="mono">${pad2(i + 1)}</span><b>${esc(x.label || x.caption || "")}</b>${x.text ? `<span>${esc(x.text)}</span>` : ""}</figcaption></figure>`).join("")}</div>
        <i class="holo-floor" aria-hidden="true"></i></div></div></div>`;
    }
    // Moving image: a muted loop that plays while it's on screen, or a film that opens in the theatre
    // Two full films, side by side, with real controls
    if (b.type === "films2") return `<div class="blk wide"><div class="wrap">${head}<div class="f2">${b.items.map((x, i) => `<figure class="f2-f" data-reveal style="--i:${i}"><div class="f2-v"><video src="${esc(x.src)}"${x.poster ? ` poster="${esc(x.poster)}"` : ""} controls playsinline preload="metadata"></video></div><figcaption><span class="mono">${pad2(i + 1)}${x.len ? ` · ${esc(x.len)}` : ""}</span><b>${esc(x.t)}</b><span>${esc(x.d)}</span></figcaption></figure>`).join("")}</div></div></div>`;
    if (b.type === "video") return `<div class="blk wide"><div class="wrap">${head}<figure class="vid" style="--ar:${esc(b.ar || "16 / 9")}">${b.src ? `<video src="${esc(b.src)}"${b.poster ? ` poster="${esc(b.poster)}"` : ""} muted loop playsinline preload="none" data-autoplay></video>`
      : b.yt ? `<a class="vid-yt" href="https://www.youtube.com/watch?v=${esc(b.yt)}" target="_blank" rel="noopener" data-yt="${esc(b.yt)}" data-title="${esc(b.title || p.title)}" data-thumb="${esc(b.poster || "")}">${pic(b.poster, b.title || p.title)}<span class="vid-play" aria-hidden="true">▶</span><span class="vid-l mono">Play</span></a>`
      : si("video", b.file || b.title || "Video to come")}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure></div></div>`;
    // A process, drawn down the page as you read it
    if (b.type === "timeline") return `<div class="blk wide"><div class="wrap">${head}<ol class="ptl" data-scrub="tl" style="--n:${b.items.length}">${b.items.map((x, i) => `<li style="--i:${i}"><span class="ptl-w mono">${esc(x.when || pad2(i + 1))}</span><div><h4>${esc(x.title)}</h4>${x.text ? `<p>${esc(x.text)}</p>` : ""}</div></li>`).join("")}<i class="ptl-line" aria-hidden="true"></i></ol></div></div>`;
    // See a picture through different kinds of colour vision, through a lens you move or across the whole frame
    if (b.type === "cbsim") return `<div class="blk wide"><div class="wrap">${head}<figure class="cbs" data-cbs style="--ar:${esc(b.ar || "16 / 10")}">
        <div class="cbs-view"><div class="cbs-base">${pic(b.src, b.alt || "Scene", "visual")}</div><div class="cbs-lens" aria-hidden="true">${pic(b.src, "", "visual")}</div><span class="cbs-ring" aria-hidden="true"></span><span class="cbs-tag mono">Deuteranopia</span></div>
        <div class="cbs-ctl" role="radiogroup" aria-label="Kind of colour vision">${CB.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === "deut"}" data-cb="${k}">${l}</button>`).join("")}<button type="button" class="cbs-mode" data-cbmode aria-pressed="false">Whole frame</button></div>
        ${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure></div></div>`;
    // A tin with its label wrapped all the way round; it turns on its own, or drag it
    if (b.type === "tin") { const N = 30; return `<div class="blk wide"><div class="wrap">${head}<figure class="tin-b"><div class="tin-scene" data-tin="${esc(b.src || "")}" role="img" aria-label="${esc(b.alt || "A tin with its label running all the way round. Drag to turn it.")}"><div class="tin" style="--N:${N}">${Array.from({ length: N }, (_, i) => `<i style="--i:${i}"></i>`).join("")}<b class="tin-lid"></b><b class="tin-base"></b></div><i class="tin-shadow"></i></div><figcaption>${esc(b.caption || "Drag to turn the tin.")}</figcaption></figure></div></div>`; }
    // ROI dial: drag where the next shot's region of interest sits; the cut is judged like the editor does
    // A process drawn as a numbered track: steps sit above and below the line, which draws as you scroll
    if (b.type === "process") return `<div class="blk wide"><div class="wrap">${head}<ol class="proc" data-scrub="tl" style="--n:${b.items.length}">${b.items.map((x, i) => `<li class="${i % 2 ? "down" : "up"}" style="--i:${i}"><div class="proc-t"><h4>${esc(x.title)}</h4>${(x.notes || []).map((t) => `<p>${esc(t)}</p>`).join("")}</div><span class="proc-n mono" aria-hidden="true">${i + 1}</span></li>`).join("")}<i class="proc-line" aria-hidden="true"></i></ol>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // A working prototype on a watch: tap through it, press the side button, turn back with the crown
    if (b.type === "watch") return watchProto(b);
    // The double diamond, drawn: four phases, each with its methods, filling in as it arrives
    if (b.type === "ddiamond") return `<div class="blk wide"><div class="wrap">${head}<div class="ddm" data-chart>
        <svg class="ddm-svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><polygon class="t0" points="2,60 100,2 100,118"/><polygon class="t1" points="100,2 198,60 100,118"/><polygon class="t2" points="202,60 300,2 300,118"/><polygon class="t3" points="300,2 398,60 300,118"/></svg>
        ${b.phases.map((ph, i) => `<section class="ddm-p p${i}" style="--i:${i}"><h4>${esc(ph.name)}</h4><ul>${ph.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`).join("")}
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // Notes on a wall, grouped: the first, unstructured clustering
    if (b.type === "clusters") return `<div class="blk wide"><div class="wrap">${head}<div class="clu">${b.groups.map((g, i) => `<section class="clu-g" data-reveal style="--i:${i}"><h4>${esc(g.title)}</h4><div class="clu-n">${g.notes.map((t, k) => `<p style="--r:${((k * 37 + i * 11) % 7) - 3}deg">${esc(t)}</p>`).join("")}</div></section>`).join("")}</div></div></div>`;
    // The action matrix: one row per insight; open a row to see what people want, what stands in the way, and what to do
    if (b.type === "amatrix") return `<div class="blk wide"><div class="wrap">${head}<div class="amx">
        <div class="amx-h mono" aria-hidden="true"><span>Key insight</span><span>Desired experience</span><span>Barriers</span><span>Actions</span></div>
        ${b.rows.map((r, i) => `<details class="amx-r"${i ? "" : " open"}><summary><span class="amx-n mono">${pad2(i + 1)}</span><span class="amx-i">${esc(r.insight)}</span><span class="amx-x" aria-hidden="true"></span></summary>
          <div class="amx-b"><div><span class="label">Desired experience</span><ul>${r.want.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div><span class="label">Barriers</span><ul class="amx-bar">${r.bar.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="amx-a"><span class="label">Actions</span>${r.act.map((t) => `<p${t === b.chosen ? ' class="ch"' : ""}>${esc(t)}</p>`).join("")}</div></div></details>`).join("")}
      </div></div></div>`;
    // Urgent against important, with the chosen action marked
    if (b.type === "priority") { const Q = [["Urgent", "Important"], ["Not urgent", "Important"], ["Urgent", "Not important"], ["Not urgent", "Not important"]];
      return `<div class="blk wide"><div class="wrap">${head}<div class="prio" data-chart><span class="prio-ax x mono" aria-hidden="true"><b>Urgent</b><b>Not urgent</b></span><span class="prio-ax y mono" aria-hidden="true"><b>Important</b><b>Not important</b></span>
        ${b.quads.map((q, i) => `<section class="prio-q q${i}" aria-label="${Q[i][0]} and ${Q[i][1].toLowerCase()}">${q.map((t) => `<p${t === b.chosen ? ' class="ch"' : ""}>${t === b.chosen ? '<span class="mono">Chosen action</span>' : ""}${esc(t)}</p>`).join("")}</section>`).join("")}</div></div></div>`; }
    // See, hear, do, think
    if (b.type === "empathy") { const IC = { see: '<circle cx="12" cy="12" r="3.2"/><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/>', hear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 3.6-3 6.5a2.5 2.5 0 0 1-5 0"/><path d="M10 9.5a2 2 0 0 1 4 0"/>', do: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 6.5-6 6.5-2.6 0-4.4-1.4-5.6-3.6L4.2 13.2a1.6 1.6 0 0 1 2.7-1.6L8 13"/>', think: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>' };
      // With short tags, the map is drawn: her head in the middle, what she sees, hears, does and thinks around it
      // With pictures (the yellow Venn circles of the file), four columns: see, hear, do, think
      if (b.icons) return `<div class="blk wide"><div class="wrap">${head}${b.sub ? `<p class="emv-sub">${esc(b.sub)}</p>` : ""}<div class="emv">${b.cols.map((c, i) => `<section class="emv-c" data-reveal style="--i:${i}"><span class="emv-ic">${pic(b.icons[i], c.title)}</span>${c.groups.map((g) => `<div class="emv-g"><b>${esc(g.t)} –</b> ${esc(g.d)}</div>`).join("")}</section>`).join("")}</div></div></div>`;
      if (b.cols.every((c) => c.tags)) { const pos = { see: "q-tl", hear: "q-tr", do: "q-bl", think: "q-br" };
        return `<div class="blk wide"><div class="wrap">${head}<div class="empf">
          <svg class="empf-head" viewBox="0 0 200 220" aria-hidden="true"><path d="M100 18c-38 0-64 28-64 66 0 22 8 38 20 50v40c0 8 6 14 14 14h20l4 22h40l4-28c18-6 28-24 28-44 6-4 10-10 10-16 0-6-6-8-10-8-4-46-30-96-66-96z"/><path class="empf-in" d="M78 92c6-8 16-8 22 0M112 92c6-8 16-8 22 0M92 132c10 6 22 6 30 0"/><circle class="empf-dot" cx="150" cy="40" r="5"/><circle class="empf-dot" cx="166" cy="22" r="8"/></svg>
          ${b.cols.map((c, i) => `<section class="empf-q ${pos[c.k] || ""}" data-reveal style="--i:${i}"><div class="emp-ic" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 24 24">${IC[c.k] || ""}</svg></div><h4>${esc(c.title)}</h4><ul>${c.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`).join("")}
        </div></div></div>`; }
      return `<div class="blk wide"><div class="wrap">${head}<div class="emp">${b.cols.map((c, i) => `<section class="emp-c" data-reveal style="--i:${i}"><div class="emp-ic" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 24 24">${IC[c.k] || ""}</svg></div><h4>${esc(c.title)}</h4>${c.groups.map((g) => `<div class="emp-g"><span class="label">${esc(g.t)}</span><p>${esc(g.d)}</p></div>`).join("")}</section>`).join("")}</div></div></div>`; }
    // The finalised requirements around a phone: hover one and its spot on the phone lights up
    if (b.type === "reqmap") return `<div class="blk wide"><div class="wrap">${head}<div class="rqm" data-rqm>
        ${b.items.map((x, i) => `<button type="button" class="rqm-c c${i}" data-rq="${i}"><span class="mono">R${esc(x.r || i + 1)}</span><b>${esc(x.title)}</b><span>${esc(x.text)}</span></button>`).join("")}
        <div class="rqm-ph" aria-hidden="true"><svg viewBox="0 0 160 280"><rect x="8" y="8" width="144" height="264" rx="22" class="ph-b"/><path class="aw" d="M2 70 L18 34 H142 L158 70 Z"/><path class="aws" d="M30 34 L22 70 M58 34 L54 70 M86 34 L86 70 M114 34 L118 70 M142 34 L150 70"/><rect x="40" y="16" width="80" height="6" rx="3" class="ph-l"/>
          <g class="hs h0"><rect x="26" y="84" width="108" height="22" rx="11" class="ph-s"/><path d="M38 95l3-6 3 6-6-3.5h6z M56 95l3-6 3 6-6-3.5h6z M74 95l3-6 3 6-6-3.5h6z M92 95l3-6 3 6-6-3.5h6z" class="ph-st"/></g>
          <g class="hs h1"><rect x="22" y="118" width="116" height="44" rx="6" class="ph-s"/><circle cx="42" cy="140" r="11" class="ph-d"/><path d="M62 130h62M62 140h62M62 150h50" class="ph-t"/></g>
          <g class="hs h2"><rect x="22" y="170" width="116" height="44" rx="6" class="ph-s"/><rect x="31" y="180" width="22" height="24" rx="3" class="ph-d"/><path d="M62 182h62M62 192h62M62 202h50" class="ph-t"/></g>
          <g class="hs h3"><path d="M30 228h6l6 18h22l6-14H40" class="ph-t" stroke-width="3"/><circle cx="46" cy="252" r="3" class="ph-d"/><circle cx="62" cy="252" r="3" class="ph-d"/><path d="M84 230h46M84 240h46M84 250h34" class="ph-t"/></g>
        </svg></div>
      </div></div></div>`;
    // An information architecture, drawn as a tree you can read on a phone
    if (b.type === "iatree") return `<div class="blk wide"><div class="wrap">${head}<div class="iat" data-chart><div class="iat-root"><span>${esc(b.root)}</span></div>
        <div class="iat-br" style="--nb:${b.branches.length}">${b.branches.map((br, i) => `<section class="iat-b${br.hl ? " hl" : ""}${br.ai ? " ai" : ""}" style="--i:${i}"><h4>${esc(br.name)}</h4><ul>${br.items.map((it) => typeof it === "string" ? `<li>${esc(it)}</li>` : `<li class="sub"><span>${esc(it.name)}</span><ul>${it.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></li>`).join("")}</ul></section>`).join("")}</div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // A design system board: type scale, colour, buttons and icons
    if (b.type === "dsys") return `<div class="blk wide"><div class="wrap">${head}<div class="dsy" style="--ds-font:${esc(b.font || "inherit")}">
        <section class="dsy-t"><span class="label">Type · ${esc(b.typeface || "")}</span>${b.scale.map(([l, s]) => `<div><span style="font-size:${Math.min(56, Math.max(9, s))}px">${esc(l)}</span><i></i><em class="mono">${s} pt</em></div>`).join("")}</section>
        <section class="dsy-c"><span class="label">Colour</span><div class="dsy-sw">${b.colours.map((c) => `<button type="button" class="sw" style="--c:${esc(c)}" data-copy="${esc(c)}" aria-label="Copy ${esc(c)}"><i></i><span class="mono">${esc(c)}</span></button>`).join("")}</div></section>
        <section class="dsy-b"><span class="label">Buttons</span><div class="dsy-bt"><span class="b1">Apply now</span><span class="b2">Save</span><span class="b3"><i></i>Search internships</span><span class="b4"><i></i><i></i><i></i><i></i></span><span class="b5">Know more</span></div></section>
        <section class="dsy-i"><span class="label">Icons</span><div class="dsy-ic">${["M3 11l9-7 9 7v9h-6v-6H9v6H3z", "M10.5 3a7.5 7.5 0 1 0 4.6 13.4L20 21.3 21.3 20l-4.9-4.9A7.5 7.5 0 0 0 10.5 3z", "M6 3h12v18l-6-4-6 4z", "M18 8a3 3 0 1 0-2.8-4l-6.4 3.6a3 3 0 1 0 0 4.8l6.4 3.6A3 3 0 1 0 16 13.6l-6.4-3.6a3 3 0 0 0 0-.4L16 6a3 3 0 0 0 2 2z", "M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M9 14h6", "M5 5l14 14M19 5L5 19", "M9.5 14.5l5-5M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2", "M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9", "M4 7h16M4 12h11M4 17h16", "M9 5l7 7-7 7"].map((d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`).join("")}</div></section>
      </div></div></div>`;
    // A product's screens in one app window: scrolling changes the workspace, its title and its side notes
    if (b.type === "appframe") { const n = b.items.length;
      return `<div class="blk wide pin af-b${b.wide ? " af-wide" : ""}" data-pin="appframe" style="--n:${n}"><div class="pin-in"><div class="wrap af-stage">
        <div class="af-side"><span class="label">${esc(b.title || "Workspaces")}</span><ol class="af-tabs">${b.items.map((x, i) => `<li><button type="button" data-af="${i}"${i ? "" : ' class="on"'}><span class="mono">${pad2(i + 1)}</span>${esc(x.label)}</button></li>`).join("")}</ol></div>
        <div class="af-win"><div class="af-bar mono" aria-hidden="true"><span><i></i><i></i><i></i></span><span class="af-path">${esc(b.app || p.title)} — <b>${esc(b.items[0].label)}</b></span><span class="af-sp"></span></div>
          <div class="af-scr">${b.items.map((x, i) => { const src = x.img || (x.states && x.states[0].img); return `<div class="af-s${i ? "" : " on"}">${pic(src, x.title, "screen")}</div>`; }).join("")}</div></div>
        <div class="af-txt">${b.items.map((x, i) => `<div class="af-t${i ? "" : " on"}"><span class="mono af-l">${pad2(i + 1)} · ${esc(x.label)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p>${x.panels ? `<img class="af-pn" src="${esc(x.panels.src)}" alt="${esc(x.panels.caption)}" loading="lazy">` : ""}</div>`).join("")}</div>
      </div></div></div>`; }
    // Fredrick Runs, playable: jump the traffic, collect boosters, survive four backdrops
    if (b.type === "fgame") return `<div class="blk wide fg-b"><div class="wrap fg">
        <div class="fg-copy"><span class="label">Play it here</span><h3 class="wp-h">${esc(b.title || "Run, Johnny.")}</h3><p class="wp-p">${esc(b.text || "")}</p>
          <ul class="fg-keys mono"><li><kbd>Space</kbd> / <kbd>↑</kbd> / tap · jump</li><li>Jump twice in the air · double jump</li><li>★ from level 2 · booster</li></ul></div>
        <div class="fg-stage" data-fgame="${esc(b.dir)}" tabindex="0" role="application" aria-label="Fredrick Runs, a small runner game. Press space or tap to jump.">
          <canvas></canvas>
          <div class="fg-hud mono" aria-hidden="true"><span class="fg-lv">LEVEL 1</span><span class="fg-sc">0</span><span class="fg-mx">×1</span><span class="fg-hp">♥♥♥</span></div>
          <div class="fg-over"><img src="${esc(b.dir)}/title.webp" alt=""><button type="button" class="btn fg-go">Start the run</button><p class="mono fg-msg">Space, ↑ or tap to jump</p></div>
        </div></div></div>`;
    // Rasta La Vista, playable on the real board
    if (b.type === "rgame") { const rgHtml = `<div class="rg" data-rgame="${esc(b.dir)}">
        <div class="rg-board"><img class="rg-map" src="${esc(b.dir)}/map.webp" alt="The Rasta La Vista board: hexagonal place tiles linked by roads, railways and rivers"><svg class="rg-svg" viewBox="220 57 1198 1038" aria-hidden="true"><g class="rg-hi"></g><g class="rg-pegs"></g><g class="rg-pawns"></g></svg>
          <div class="rg-card" hidden></div><div class="rg-ribbon" aria-hidden="true"></div><div class="rg-over"></div></div>
        <aside class="rg-side"><div class="rg-rules" hidden><ol>
            <li><b>Tickets unlock as you travel.</b> Bus with your first place, rail with two, ferry with three, plane with five.</li>
            <li><b>One ticket per tile</b>, along the printed roads, railways and rivers. Planes hop between airports.</li>
            <li><b>End on a free place to claim it.</b> Destinations score 3, Hubs 6, Metros 9.</li>
            <li><b>Pass a junction, draw an action card.</b> Hold up to three.</li>
            <li><b>Chai time:</b> stop at a junction to even out your tickets.</li>
            <li><b>Every round draws an event</b> that blocks, speeds up or rewards travel.</li></ol></div><span class="rg-round mono"></span><div class="rg-event"></div><ol class="rg-players"></ol>
          <div class="rg-you"><span class="label">Your tickets</span><div class="rg-modes"></div><span class="label">Your action cards</span><div class="rg-hand"></div><div class="rg-prompt" aria-live="polite"></div><div class="rg-extra"></div></div>
          <span class="label">Travel log</span><ol class="rg-log" aria-live="polite"></ol></aside>
      </div>`;
      return `<div class="blk wide rg-b"><div class="wrap"><div class="rgx" data-rgx>
        <header class="rgx-top"><nav class="rgx-crumb mono" aria-label="Where you are">Arcade <i>/</i> Board games <i>/</i> <b>Rasta La Vista</b></nav>
          <div class="rgx-title"><span class="rgx-icon"><img src="${esc(b.dir)}/render.webp" alt=""></span><div><h3>${esc(b.title || "Rasta La Vista")}</h3><p>By Edwin, Mariya, Nidhin and Srijith</p></div>
          <ul class="rgx-tags">${(b.tags || ["Strategy", "Travel", "Family", "You and up to three computer travellers"]).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></header>
        <div class="rgx-screen">
          <div class="rgx-splash"><img class="rgx-bg" src="${esc(b.dir)}/map-final.webp" alt=""><div class="rgx-sp-in"><img class="rgx-box" src="${esc(b.dir)}/render.webp" alt="The Rasta La Vista box, board and cards">
            <span class="mono rgx-k">Board game · travel India</span><h4>Buy a ticket. Claim the country.</h4>
            <div class="rgx-cta"><button type="button" class="rgx-play" data-rgx-act="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>Play now</button><button type="button" class="rgx-ghost" data-rgx-act="how">How to play</button></div></div></div>
          ${rgHtml}
        </div>
        <div class="rgx-bar"><span class="rgx-live mono"><i></i><span>Ready to play</span></span>
          <div class="rgx-speed" role="group" aria-label="Game speed"><span class="mono">Speed</span>${[[.5, "½×"], [1, "1×"], [2, "2×"], [4, "4×"]].map(([v, l]) => `<button type="button" data-rg-speed="${v}" aria-pressed="${v === 1}" aria-label="Speed ${l}">${l}</button>`).join("")}</div>
          <div class="rgx-btns">
          <button type="button" data-rgx-act="how"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/></svg>How to play</button>
          <button type="button" data-rgx-act="restart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>Restart</button>
          <button type="button" data-rgx-act="full"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Full screen</button></div></div>
        <div class="rgx-info" id="rgx-how">
          <section><span class="label">How to play</span><ol>
            <li><b>Tickets unlock as you travel.</b> Bus with your first place, rail with two, ferry with three, plane with five.</li>
            <li><b>One ticket per tile</b>, along the printed roads, railways and rivers. Planes hop between airports.</li>
            <li><b>End on a free place to claim it.</b> Destinations score 3, Hubs 6, Metros 9.</li>
            <li><b>Pass a junction, draw an action card.</b> Hold up to three.</li>
            <li><b>Chai time:</b> stop at a junction to even out your tickets.</li>
            <li><b>Every round draws an event</b> that blocks, speeds up or rewards travel.</li></ol></section>
          <section><span class="label">Controls</span><ul class="rgx-keys"><li><kbd>Click</kbd> a ticket to choose how you travel</li><li><kbd>Click</kbd> a lit place on the board to go there</li><li><kbd>Click</kbd> an action card to play it</li><li><kbd>Esc</kbd> leaves full screen</li></ul></section>
          <section><span class="label">About this game</span><p>${esc(b.text || "")}</p></section>
        </div>
        <template class="rgx-tpl">${rgHtml}</template>
      </div></div></div>`; }
    // The current pipeline, drawn: stages left to right, the tool each needs, and the loop back when an error shows up
    if (b.type === "pipeline") return `<div class="blk wide"><div class="wrap">${head}<div class="pl" data-pipeline>
        <ol class="pl-row pl2">${b.stages.map((st, i) => `<li class="pl-st" style="--i:${i}"><span class="pl-n mono">${pad2(i + 1)}</span><span class="pl-apps">${st.tools.map((t) => { const T = { "Insta360 Studio": ["360", "#F2C230", "Insta360 Studio"], Premiere: ["Pr", "#9A7BFF", "Adobe Premiere Pro"], Resolve: ["DR", "#F28C38", "DaVinci Resolve"], Photoshop: ["Ps", "#3DA3FF", "Adobe Photoshop"], "After Effects": ["Ae", "#C77DFF", "Adobe After Effects"], Reaper: ["RP", "#E5484D", "REAPER"] }[t] || [t.slice(0, 2), "#8A93A0", t]; return `<span class="pl-app" style="--c:${T[1]}"><b>${esc(T[0])}</b><em>${esc(T[2])}</em></span>`; }).join("")}</span><span class="pl-name">${esc(st.name)}</span><ul class="pl-tasks">${st.tasks.map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ul>${i < b.stages.length - 1 ? `<span class="pl-hand mono" aria-hidden="true">export → import</span>` : ""}</li>`).join("")}</ol>
        <svg class="pl-loop" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M960 6 C960 54 40 54 40 6"/></svg>
        <i class="pl-tok" aria-hidden="true"></i>
        <div class="pl-foot"><button type="button" class="btn ghost pl-err">Find an error in the final mix</button><p class="pl-msg mono" aria-live="polite">${esc(b.idle || "")}</p></div>
        ${b.caption ? `<p class="pl-cap"><b>${esc(b.caption)}</b>${b.sub ? ` ${esc(b.sub)}` : ""}</p>` : ""}
      </div></div></div>`;
    // A user flow, rebuilt: phases left to right; pick a step to read what it holds
    if (b.type === "flowmap") return `<div class="blk wide"><div class="wrap">${head}<div class="fm" data-flowmap>
        <div class="fm-cols" style="--n:${b.cols.length}">${b.cols.map((c, ci) => `<section class="fm-col" style="--i:${ci}"><h4 class="mono">${pad2(ci + 1)} · ${esc(c.title)}</h4>${c.nodes.map((n, ni) => `<button type="button" class="fm-n${n.kind ? " k-" + esc(n.kind) : ""}" data-c="${ci}" data-n="${ni}">${esc(n.t)}</button>`).join("")}</section>`).join("")}</div>
        <div class="fm-detail" aria-live="polite"><span class="mono fm-dk"></span><h4 class="fm-dt"></h4><p class="fm-dd"></p></div>
        <script type="application/json" class="fm-data">${JSON.stringify(b.cols).replace(/</g, "\\u003c")}</script>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // A hand of cards, fanned out: hover lifts one, tap brings it forward to read
    if (b.type === "deck") { const n = b.items.length;
      return `<div class="blk wide"><div class="wrap">${head}<div class="dk${b.kind ? " dk-" + esc(b.kind) : ""}" data-deck style="--n:${n}">
        ${b.items.map((x, i) => `<button type="button" class="dk-c" style="--i:${i};--o:${(i - (n - 1) / 2).toFixed(2)}" aria-label="${esc(x.caption || "Card")}"><img src="${esc(x.src)}" alt="" loading="lazy"></button>`).join("")}
        <p class="dk-cap mono" aria-live="polite">${esc(b.hint || "Tap a card")}</p></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    // Postcards on a rack: the landmark on the front, the place card on the back; hover or tap to flip
    if (b.type === "postcards") return `<div class="blk wide"><div class="wrap">${head}<div class="pcr">${b.items.map((x, i) => `<button type="button" class="pcr-c" style="--i:${i}" aria-label="${esc(x.name)}: flip the postcard"><span class="pcr-in" data-soft><span class="pcr-art pcr-f" style="--h:${(i * 47) % 360}" aria-hidden="true"><em>Greetings from</em><b>${esc(x.name)}</b><i class="pcr-stamp">₹5</i><i class="pcr-mark">RASTA LA VISTA</i></span><span class="pcr-art pcr-b" aria-hidden="true"><em>Claimed</em><b>${esc(x.name)}</b><i class="pcr-lines"></i><i class="pcr-stamp">₹5</i></span><img class="pcr-f" src="${esc(x.front)}" alt="" loading="lazy"><img class="pcr-b" src="${esc(x.back)}" alt="" loading="lazy"></span></button>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // A small graphic designer's folio: grid or index, filter by medium, open any piece
    if (b.type === "gdsite") { const meds = [...new Set(b.works.map((w) => w.m))];
      return `<div class="blk wide gds-b"><div class="wrap"><div class="gds" data-gds>
        <div class="gds-top"><span class="mono gds-mark">Srijith D Raj<i>/</i>Folio<i>/</i>${esc(p.year || "")}</span>
          <div class="gds-ctl"><div class="gds-f" role="group" aria-label="Filter by medium"><button type="button" class="on" data-m="">All</button>${meds.map((m) => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`).join("")}</div>
          <div class="gds-v" role="group" aria-label="View"><button type="button" class="on" data-v="grid">Grid</button><button type="button" data-v="index">Index</button></div></div></div>
        ${b.intro ? `<p class="gds-intro">${esc(b.intro)}</p>` : ""}
        <div class="gds-grid">${b.works.map((w, i) => `<button type="button" class="gds-t" data-w="${i}" data-m="${esc(w.m)}" style="--i:${i}"><span class="gds-im">${w.vid ? `<video src="${esc(w.vid)}#t=2.5" muted loop playsinline autoplay preload="metadata"></video><i class="gds-play" aria-hidden="true">▶</i>` : `<img src="${esc(w.img[0])}" alt="" loading="lazy">`}</span><span class="gds-cap"><b>${esc(w.t)}</b><em class="mono">${esc(w.m)} · ${esc(w.s)}</em></span></button>`).join("")}</div>
        <ol class="gds-index">${b.works.map((w, i) => `<li><button type="button" data-w="${i}" data-m="${esc(w.m)}"><span class="mono">${pad2(i + 1)}</span><b>${esc(w.t)}</b><em>${esc(w.m)}</em><em class="mono">${esc(w.s)}</em></button></li>`).join("")}</ol>
        <img class="gds-peek" alt="" aria-hidden="true">
        <div class="gds-lb" hidden role="dialog" aria-modal="true" aria-label="Work"><div class="gds-lb-in"><div class="gds-lb-ims"></div><aside><span class="mono gds-lb-k"></span><h3></h3><p></p><div class="gds-lb-nav"><button type="button" class="btn ghost" data-go="-1">← Previous</button><button type="button" class="btn ghost" data-go="1">Next →</button></div></aside><button type="button" class="gds-x" aria-label="Close">×</button></div></div>
        <script type="application/json" class="gds-data">${JSON.stringify(b.works).replace(/</g, "\\u003c")}</script>
      </div></div></div>`; }
    // Clue cards in ink and in braille (grade 1): switch what you read; tap a card for its answer
    if (b.type === "braille") { const BR = "⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵";
      const toB = (t) => t.toLowerCase().split("").map((ch) => { const c = ch.charCodeAt(0) - 97; return c >= 0 && c < 26 ? BR[c] : ch === " " ? "⠀" : /[0-9]/.test(ch) ? "⠼" + BR[(+ch + 9) % 10] : ""; }).join("");
      return `<div class="blk wide"><div class="wrap">${head}<div class="brl" data-brl>
        <div class="brl-v" role="group" aria-label="Read the cards in"><button type="button" class="on" data-r="both">Ink and braille</button><button type="button" data-r="ink">Ink</button><button type="button" data-r="dots">Braille</button></div>
        <div class="brl-row">${b.cards.map((c, i) => `<button type="button" class="brl-c" style="--i:${i}" aria-label="${esc(c.kind)} card: ${esc(c.q)}. Tap for the answer."><span class="brl-in"><span class="brl-f"><span class="mono brl-k">Q · ${esc(c.kind)}</span><span class="brl-ink">${esc(c.q)}</span><span class="brl-dots" aria-hidden="true">${toB(c.q)}</span></span><span class="brl-b"><span class="mono brl-k">Answer</span><span class="brl-ink">${esc(c.a)}</span><span class="brl-dots" aria-hidden="true">${toB(c.a)}</span></span></span></button>`).join("")}</div>
      </div></div></div>`; }
    // Rasta La Vista, told the way the project board tells it
    if (b.type === "rlv") {
      const H = head, K = b.kind;
      if (K === "strategy") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-strat">${b.items.map((x, i) => `<article class="rlv-sc c${i}" data-reveal style="--i:${i}"><h4>${esc(x.t)}</h4><p>${esc(x.d)}</p><span>${esc(x.k)}</span></article>`).join("")}</div></div></div>`;
      if (K === "process") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-hex" data-rlv-hex>${b.items.map((x, i) => `<button type="button" class="rlv-hx h${i}${i ? "" : " on"}" data-i="${i}" aria-pressed="${!i}"><span>${esc(x.t)}</span></button>`).join("")}
        <div class="rlv-hx-d" aria-live="polite">${b.items.map((x, i) => `<p data-i="${i}"${i ? " hidden" : ""}><b>${esc(x.t)}.</b> ${esc(x.d)}</p>`).join("")}</div></div></div></div>`;
      if (K === "timeline") { const D = b.days;
        return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-tl" style="--d:${D.length}"><div class="rlv-tl-days mono">${D.map((d) => `<span>${esc(d)}</span>`).join("")}</div>
          <div class="rlv-tl-rows">${b.items.map((x, i) => `<div class="rlv-tl-b c-${esc(x.c)}" style="--s:${x.s};--e:${x.e};--i:${i}" data-reveal><span>${esc(x.t)}</span></div>`).join("")}</div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
      if (K === "cases") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-cases"><i class="rlv-cl" aria-hidden="true"></i>${b.items.map((x, i) => `<article class="rlv-cs c${i % 4}${i % 2 ? " dn" : ""}" data-reveal style="--i:${i}"><span class="rlv-tag">${esc(x.t)}</span><p>${esc(x.d)}</p><span class="rlv-took mono">We took: ${esc(x.k)}</span></article>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
      if (K === "boards") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-boards">
          <figure class="rlv-bd"><div class="rlv-tiles" data-rlv-tiles><svg viewBox="-230 -220 460 440" role="img" aria-label="A modular board of hexagonal tiles; tap to rearrange it"></svg></div>
            <figcaption><span class="mono">01 · Ideation</span><b>Dots on hex edges</b>Yellow rivers, blue roads, red railways. Tiles connect where colours meet. <button type="button" class="rlv-shuf" data-rlv-shuf>Rearrange the tiles</button></figcaption></figure>
          <figure class="rlv-bd"><div class="rlv-bdimg"><img src="${esc(b.proof)}" alt="The proof-of-concept board: numbered pastel hex tiles with routes drawn across them" loading="lazy"></div><figcaption><span class="mono">02 · Proof of concept</span><b>Routes across numbered tiles</b>The second prototype: each tile numbered so the map could be rebuilt, and the routes drawn through.</figcaption></figure>
          <figure class="rlv-bd"><div class="rlv-bdimg"><img src="${esc(b.final)}" alt="The final printed board: illustrated hex tiles with roads, railways and rivers in a black hexagonal frame" loading="lazy"></div><figcaption><span class="mono">03 · Final board</span><b>Illustrated and framed</b>Printed tiles in a hexagonal frame, with interlocking edges so a tile can't go in the wrong way.</figcaption></figure>
        </div></div></div>`;
      if (K === "feedback") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-fb">${b.good.map((x) => `<p class="ok"><i aria-hidden="true">✓</i><span>${esc(x)}</span></p>`).join("")}${b.bad.map((x) => `<p class="no"><i aria-hidden="true">–</i><span>${esc(x)}</span></p>`).join("")}</div></div></div>`;
      if (K === "iterations") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-it">${b.items.map((x, i) => `<article class="rlv-itc" data-reveal style="--i:${i}">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ""}<div><span class="mono">${pad2(i + 1)}</span><h4>${esc(x.t)}</h4><p>${esc(x.d)}</p></div></article>`).join("")}</div></div></div>`;
      if (K === "passport") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-pp" data-rlv-pp>
          <div class="rlv-pp-st">${b.pages.map((x, i) => `<img src="${esc(x.src)}" alt="${esc(x.cap)}" class="${i ? "" : "on"}" data-i="${i}" loading="lazy">`).join("")}</div>
          <div class="rlv-pp-nav"><button type="button" data-pp="-1" aria-label="Previous page">←</button><span class="mono rlv-pp-cap" aria-live="polite">${esc(b.pages[0].cap)}</span><button type="button" data-pp="1" aria-label="Next page">→</button></div>
          <div class="rlv-pp-dots" aria-hidden="true">${b.pages.map((x, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
      if (K === "learnings") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-learn">${b.items.map((x, i) => `<article class="rlv-ln c${i}" data-reveal style="--i:${i}"><p>${esc(x.d)}</p><b>${esc(x.t)}</b></article>`).join("")}</div></div></div>`;
      if (K === "future") return `<div class="blk wide"><div class="wrap">${H}<div class="rlv-fut">${b.items.map((x, i) => `<article data-reveal style="--i:${i}"><span class="rlv-shape s${i}" aria-hidden="true"></span><h4>${esc(x.t)}</h4><p>${esc(x.d)}</p></article>`).join("")}</div></div></div>`;
      return "";
    }
    // Green Grocer: the business, drawn in code (a course track, the hand-offs, journeys, the route, two loops, voices, money, launch)
    if (b.type === "ggx") {
      const H = head, K = b.kind, W = (inner, cls = "") => `<div class="blk wide gg-b${cls}"><div class="wrap">${H}${inner}${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
      const tog = (opts, def) => `<div class="gg-tog" role="group" aria-label="Switch view">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === def}">${esc(l)}</button>`).join("")}</div>`;
      const ICON = {
        farm: '<path d="M4 20V11l8-6 8 6v9"/><path d="M9 20v-5h6v5"/>', truck: '<path d="M3 16V8a1 1 0 0 1 1-1h10v9"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
        hand: '<path d="M7 11V6a2 2 0 0 1 4 0v5M11 10V4a2 2 0 0 1 4 0v6M15 10V6a2 2 0 0 1 4 0v7a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2-4a2 2 0 0 1 3-2l2 2"/>',
        store: '<path d="M4 9l2-5h12l2 5"/><path d="M4 9h16v11H4z"/><path d="M9 20v-6h6v6"/>', box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
        you: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
        cart: '<path d="M3 4h2l2 11h11l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'
      };
      const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.box}</svg>`;
      if (K === "course") return W(`<div class="gg-course" data-reveal><div class="gg-co-h"><span class="mono">${esc(b.code)}</span><b>${esc(b.name)}</b><p>${esc(b.text)}</p></div>
        <ol class="gg-co-t">${b.steps.map((x, i) => `<li style="--i:${i}"${x.us ? ' class="us"' : ""}><i aria-hidden="true">${pad2(i + 1)}</i><b>${esc(x.t)}</b><span>${esc(x.d)}</span></li>`).join("")}</ol></div>`);
      if (K === "chain") { const row = (m, list) => `<ol class="gg-ch-row" data-m="${m}">${list.map((x, i) => `<li class="${x.mid ? "mid" : ""}${x.end ? " end" : ""}" style="--i:${i}"><span class="gg-ch-n">${ic(x.i)}</span><b>${esc(x.t)}</b>${x.mid ? `<em class="mono">takes a cut</em>` : ""}</li>`).join("")}</ol>`;
        return W(`<div class="gg-ch" data-gg-tog data-mode="now">${tog([["now", b.labels[0]], ["gg", b.labels[1]]], "now")}<div class="gg-ch-stage">${row("now", b.now)}${row("gg", b.gg)}</div>
          <p class="gg-ch-cap" aria-live="polite"><span data-m="now">${esc(b.capNow)}</span><span data-m="gg">${esc(b.capGg)}</span></p></div>`); }
      if (K === "journey") { const lane = (m, list, endCls) => `<ol class="gg-jn-row" data-m="${m}">${list.map((x, i) => `<li class="${i >= b.shared ? "new" : ""}${i === list.length - 1 ? " last " + endCls : ""}" style="--i:${i}"><span class="mono">${pad2(i + 1)}</span>${esc(x)}</li>`).join("")}</ol>`;
        return W(`<div class="gg-jn" data-gg-tog data-mode="before">${tog([["before", b.labels[0]], ["after", b.labels[1]]], "before")}<div class="gg-jn-stage">${lane("before", b.before, "loss")}${lane("after", b.after, "gain")}</div>
          <p class="gg-jn-key mono"><span><i class="k1"></i>The same up to harvest</span><span><i class="k2"></i>Where it changes</span></p></div>`); }
      if (K === "route") { const P = "M70 262 C160 250 200 190 280 160 S420 96 470 84";
        return W(`<div class="gg-rt" data-reveal><svg class="gg-rt-map" viewBox="0 0 640 320" role="img" aria-label="${esc(b.alt)}">
            <rect width="640" height="320" rx="24" class="land"/><circle cx="520" cy="110" r="78" class="city"/><circle cx="90" cy="250" r="44" class="town"/>
            <path d="M0 210 L640 280M300 0 L330 320M0 70 Q200 40 360 90 T640 40" class="road"/>
            <path d="${P}" class="route"/><path d="${P}" class="route-dash"/><path d="M470 84 C500 96 520 124 540 150" class="route-last"/>
            <text x="250" y="200" class="hw" transform="rotate(-24 250 200)">NH44</text>
            <g class="node"><circle cx="70" cy="262" r="8"/><text x="70" y="294" text-anchor="middle">${esc(b.from)}</text></g>
            <g class="node"><circle cx="470" cy="84" r="8"/><text x="470" y="62" text-anchor="middle">${esc(b.to)}</text></g>
            <g class="node end"><circle cx="540" cy="150" r="8"/><text x="600" y="190" text-anchor="end">${esc(b.last)}</text></g>
            <g class="veh"><circle r="17"/><path d="M-8 4v-6a1 1 0 0 1 1-1h7l4 4h2a1 1 0 0 1 1 1v2M-4 6h6" /><circle cx="-5" cy="6" r="2.2"/><circle cx="5" cy="6" r="2.2"/><animateMotion dur="8s" repeatCount="indefinite" rotate="0" path="${P}"/></g>
          </svg><div class="gg-rt-notes">${b.notes.map((x, i) => `<div style="--i:${i}"><span class="mono">${esc(x.k)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div>`).join("")}</div></div>`); }
      if (K === "loops") return W(`<div class="gg-lp">${b.loops.map((L, li) => `<article class="gg-loop l${li}" data-reveal style="--i:${li}"><h4>${esc(L.t)}</h4><div class="gg-ring" style="--n:${L.steps.length}"><i class="gg-ring-o" aria-hidden="true"></i><i class="gg-ring-dot" aria-hidden="true"></i>
          <span class="gg-ring-c"><b>${esc(L.c)}</b><em>${esc(L.cs)}</em></span>${L.steps.map((s, i) => `<span class="gg-ring-s" style="--k:${i}"><i class="mono">${pad2(i + 1)}</i>${esc(s)}</span>`).join("")}</div><p>${esc(L.d)}</p></article>`).join(`<div class="gg-lp-plus" aria-hidden="true"><img src="${esc(b.img)}" alt="" loading="lazy"><span class="mono">One vehicle, both loops</span></div>`)}</div>`);
      if (K === "voices") return W(`<div class="gg-vc" data-gg-tabs><div class="gg-vc-tabs" role="tablist">${b.groups.map((g, i) => `<button type="button" role="tab" aria-selected="${!i}" data-i="${i}">${esc(g.t)}</button>`).join("")}</div>
          ${b.groups.map((g, i) => `<div class="gg-vc-p" role="tabpanel" data-i="${i}"${i ? " hidden" : ""}><div class="gg-vc-who"><span class="mono">Who we asked</span><p>${esc(g.who)}</p></div>
            <ul class="gg-vc-l">${g.heard.map((x, k) => `<li style="--i:${k}">${esc(x)}</li>`).join("")}</ul><div class="gg-vc-so"><span class="mono">So we</span><p>${esc(g.so)}</p></div></div>`).join("")}</div>`);
      if (K === "diff") return W(`<div class="gg-df">${b.cols.map((c, ci) => `<article class="gg-df-c c${ci}" data-reveal style="--i:${ci}"><span class="mono">${esc(c.k)}</span><h4>${esc(c.t)}</h4><ol>${c.steps.map((s, i) => `<li style="--i:${i}">${esc(s)}</li>`).join("")}</ol><p><b>${esc(c.r)}</b></p></article>`).join("")}</div>`);
      if (K === "runway") { const M = b.max;
        return W(`<div class="gg-rw" data-reveal><div class="gg-rw-month"><span class="mono">${esc(b.monthTitle)}</span>${b.month.map((x, i) => `<div class="gg-rw-r c${i}"><span>${esc(x.l)}</span><span class="gg-rw-t"><i style="--a:${x.a / b.monthMax};--b:${x.b / b.monthMax};--i:${i}"></i></span><b>${esc(x.v)}</b></div>`).join("")}<p>${esc(b.monthNote)}</p></div>
          <div class="gg-rw-fund"><span class="mono">${esc(b.fundTitle)}</span><div class="gg-rw-bar"><i class="s" style="--w:${b.startup / M}"><b>${esc(b.startupL)}</b></i><i class="r" style="--w:${(b.fundA - b.startup) / M}"><b>${esc(b.restL)}</b></i><i class="x" style="--w:${(b.fundB - b.fundA) / M}"></i></div>
          <div class="gg-rw-ax mono">${b.ticks.map((t) => `<span style="--t:${t / M}">${t ? "₹" + t + " L" : "0"}</span>`).join("")}</div><p>${esc(b.fundNote)}</p></div></div>`); }
      if (K === "gtm") return W(`<div class="gg-gtm">${b.phases.map((ph, pi) => `<div class="gg-gtm-ph p${pi}"><span class="mono">${esc(ph.t)}</span><ol>${ph.steps.map((s, i) => `<li style="--k:${pi * 3 + i}"><i class="mono">${pad2(pi * 3 + i + 1)}</i>${esc(s)}</li>`).join("")}</ol></div>`).join("")}</div>`);
      if (K === "team") return W(`<ul class="gg-team">${b.names.map((n, i) => `<li data-reveal style="--i:${i}"${n === "Srijith D Raj" ? ' class="me"' : ""}><span class="gg-av" aria-hidden="true">${esc(n.split(" ").map((w) => w[0]).slice(0, 2).join(""))}</span>${esc(n)}</li>`).join("")}</ul>`);
      return "";
    }
    // An edit bay: a big viewer, the inspector beside it, and a timeline of clips underneath. Pick a clip to load it.
    if (b.type === "bay") { const tot = b.items.reduce((a, x) => a + (x.len || 1), 0);
      return `<div class="blk wide bay-b"><div class="wrap">${head}<div class="bay" data-bay>
        <div class="bay-top"><div class="bay-view"><div class="bay-scr">${b.items.map((x, i) => `<figure class="${i ? "" : "on"}">${pic(x.img, x.title, "screen")}</figure>`).join("")}<div class="bay-card" aria-hidden="true"><span class="mono">Trick <b class="bay-cn">01</b> / ${pad2(b.items.length)}</span><strong class="bay-ct">${esc(b.items[0].short || b.items[0].title)}</strong></div></div>
            <button type="button" class="bay-play" data-bay-play aria-label="Pause playback"><i></i></button>
            <div class="bay-tc mono" aria-hidden="true"><span class="bay-tcv">${esc(b.items[0].short || b.items[0].title)}</span><span>${esc(b.label || "Sequence 04")}</span></div></div>
          <div class="bay-insp"><span class="bay-k mono">Inspector</span>${b.items.map((x, i) => `<div class="bay-t${i ? "" : " on"}"><span class="mono bay-n">${pad2(i + 1)} / ${pad2(b.items.length)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div>`).join("")}
            <div class="bay-nav"><button type="button" data-bay-step="-1" aria-label="Previous clip">‹</button><button type="button" data-bay-step="1" aria-label="Next clip">›</button></div></div></div>
        <div class="bay-tl" role="tablist" aria-label="Clips"><i class="bay-ph" aria-hidden="true"></i>${b.items.map((x, i) => `<button type="button" role="tab" class="bay-c c${i % 3}" data-bay-go="${i}" data-tc="${esc(x.short || x.title)}" aria-selected="${!i}" style="flex-grow:${x.len || 1}" aria-label="${esc(x.title)}"><span class="bay-strip" style="background-image:url('${esc(x.img)}')"></span><b>${esc(x.short || x.title)}</b></button>`).join("")}</div>
      </div></div></div>`; }
    // How a home textile is made: an illustrated flow, a thread running through it, and photos from the floor pinned to their steps
    if (b.type === "tgprocess") return `<div class="blk wide  tgf-b"><div class="wrap">${head}<div class="tgf" data-reveal>
        <svg class="tgf-thread" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C 40 2, 85 38, 125 20 S 210 2, 250 20 S 335 38, 375 20 S 460 2, 500 20 S 585 38, 625 20 S 710 2, 750 20 S 835 38, 875 20 S 960 2, 1000 20"/></svg>
        <ol class="tgf-row">${b.items.map((x, i) => `<li class="tgf-s${(b.photos || []).some((f) => f.step === i + 1) ? " has-ph" : ""}" style="--i:${i}"><span class="tgf-ic">${tgi(x.ic)}</span><span class="mono  tgf-n">${pad2(i + 1)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></li>`).join("")}</ol></div>
        ${b.photos ? `<div class="tgf-ph">${b.photos.map((f) => `<figure><span class="tgf-tag mono">${pad2(f.step)} · ${esc(b.items[f.step - 1].t)}</span>${pic(f.src, f.caption, "photo")}<figcaption>${esc(f.caption)}</figcaption></figure>`).join("")}</div>` : ""}
        ${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // What holds the sector back: the factory in the middle, the pressures on it grouped around it
    // What holds the sector back: the factory across the top, three equal columns of pressure pushing up into it
    if (b.type === "tgpress") return `<div class="blk wide tgq-b"><div class="wrap">${head}<div class="tgq2" data-reveal>
        <div class="tgq2-core"><span class="tgq2-fac" aria-hidden="true"><svg viewBox="0 0 200 140"><path class="fl" d="M20 120V60l40-24v24l40-24v24l40-24v84z"/><rect x="150" y="20" width="16" height="100"/><path d="M14 120h172"/><rect x="40" y="86" width="14" height="14"/><rect x="72" y="86" width="14" height="14"/><rect x="104" y="86" width="14" height="14"/></svg></span><div><span class="label">At the centre</span><b>${esc(b.core)}</b><span>Pressed from three sides at once.</span></div></div>
        <div class="tgq2-cols">${b.groups.map((g, gi) => `<section class="tgq2-g g${gi}" style="--i:${gi}"><i class="tgq2-ar" aria-hidden="true"></i><h4><span class="mono">${esc(g.k)}</span>${esc(g.t)}</h4><ul>${g.items.map((x) => `<li><span class="tgq-ic">${tgi(x.ic)}</span><b>${esc(x.t)}</b><span>${esc(x.d)}</span></li>`).join("")}</ul></section>`).join("")}</div>
      </div></div></div>`;
    // ===== ShoeTime (v54): an illustrated store. Every shoe on the page is drawn in code from one set (STSHOE).
    if (b.type === "stvenn") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-venn" data-reveal>
        <svg viewBox="0 0 420 380" class="shz-vsvg" role="img" aria-label="${esc(b.items.map((x) => x.k).join(", "))}, with ${esc(b.core)} where they overlap">
          <circle cx="150" cy="140" r="112" class="v0"/><circle cx="270" cy="140" r="112" class="v1"/><circle cx="210" cy="244" r="112" class="v2"/>
          <text x="104" y="108" text-anchor="middle" class="vt">${esc(b.items[0].k)}</text><text x="316" y="108" text-anchor="middle" class="vt">${esc(b.items[1].k)}</text><text x="210" y="320" text-anchor="middle" class="vt">${esc(b.items[2].k)}</text>
          <g transform="translate(158 178) scale(.44) rotate(-8 120 60)">${STSHOE.shoe("runner", STSHOE.CW.blaze)}</g>
          <text x="210" y="170" text-anchor="middle" class="vc">${esc(b.core)}</text></svg>
        <ol class="shz-vl">${b.items.map((x, i) => `<li class="v${i}"><span class="shz-k">${esc(x.k)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></li>`).join("")}</ol></div></div></div>`;
    if (b.type === "stlace") { const n = b.items.length, W = n * 100;
      const zig = Array.from({ length: n - 1 }, (_, i) => { const x0 = i * 100 + 50, x1 = x0 + 100; return `M${x0} 14 L${x1} 46 M${x0} 46 L${x1} 14`; }).join(" ");
      return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-lace" data-reveal style="--n:${n}">
        <svg class="shz-lsvg" viewBox="0 0 ${W} 60" preserveAspectRatio="none" aria-hidden="true"><path d="${zig}" class="lc"/>${b.items.map((_, i) => `<circle cx="${i * 100 + 50}" cy="14" r="6" class="ey"/><circle cx="${i * 100 + 50}" cy="46" r="6" class="ey"/>`).join("")}</svg>
        <ol>${b.items.map((x, i) => `<li><span class="shz-num">${pad2(i + 1)}</span><b>${esc(x.title)}</b><span>${esc((x.notes || []).join(" · "))}</span></li>`).join("")}</ol></div></div></div>`; }
    if (b.type === "stmarket") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-mk" data-reveal>
        <div class="shz-big">${b.big.map((x) => `<div><b>${esc(x.n)}</b><span>${esc(x.l)}</span></div>`).join("")}</div>
        <div class="shz-shelf"><span class="label">${esc(b.shelf)}</span><ul>${b.players.map((x, i) => `<li style="--c:${x.c}"><span class="shz-box" aria-hidden="true"><i></i></span><b>${esc(x.n)}</b><em>${esc(x.k)}</em><span>${esc(x.d)}</span></li>`).join("")}</ul><i class="shz-plank" aria-hidden="true"></i></div>
        <div class="shz-trends"><span class="label">${esc(b.trendsLabel)}</span><div>${b.trends.map((x) => `<article style="--c:${x.bg}"><div class="shz-ti">${stS(x.shoe, x.cw)}${x.k === "custom" ? `<span class="shz-sw">${["#FF5A1F", "#2B59C3", "#1E7A4C", "#FFC53D"].map((c) => `<i style="background:${c}"></i>`).join("")}</span>` : x.k === "social" ? `<span class="shz-like">${STI("heart")}12.4k</span>` : `<span class="shz-spd" aria-hidden="true"><i></i><i></i><i></i></span>`}</div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></article>`).join("")}</div></div>
      </div></div></div>`;
    if (b.type === "stsurvey") { const by = (k) => b.cards.find((c) => c.k === k) || {};
      const buy = by("buy"), often = by("often"), spend = by("spend"), where = by("where"), photos = by("photos"), bulk = by("bulk");
      return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-sv" data-reveal>
        <section class="c-buy"><span class="label">${esc(buy.t)}</span><ul>${buy.rows.map(([l, v, t, c]) => `<li><span class="shz-ico">${stS(t, c)}</span><span class="shz-l">${esc(l)}</span><span class="shz-bar"><i style="--v:${v}"></i></span><b>${v}%</b></li>`).join("")}</ul><p class="shz-src">${esc(buy.note)}</p></section>
        <section class="c-often"><span class="label">${esc(often.t)}</span><b class="shz-n">${esc(often.n)}</b><p>${esc(often.l)}</p><div class="shz-cal" aria-hidden="true">${["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => `<span class="${i === 9 ? "on" : ""}">${m}</span>`).join("")}</div></section>
        <section class="c-spend"><span class="label">${esc(spend.t)}</span><div class="shz-tags">${spend.rows.map(([l, v], i) => `<span class="shz-tag" style="--v:${v};--i:${i}"><i></i><b>${v}%</b><em>${esc(l)}</em></span>`).join("")}</div></section>
        <section class="c-where"><span class="label">${esc(where.t)}</span><div class="shz-split">${where.rows.map(([l, v, ic], i) => `<span class="s${i}" style="flex:${v}"><b>${v}%</b><em>${STI(ic)}${esc(l)}</em></span>`).join("")}</div><p>${esc(where.l)}</p></section>
        <section class="c-photos"><span class="label">${esc(photos.t)}</span><div class="shz-pv" aria-hidden="true"><span class="ph1">${stS("runner", "blaze")}<em>Listing</em></span><span class="eq">≠?</span><span class="ph2">${stS("runner", "festive")}<em>Delivered</em></span></div><div class="shz-split sm">${photos.rows.map(([l, v], i) => `<span class="s${i}" style="flex:${v}"><b>${v}%</b><em>${esc(l)}</em></span>`).join("")}</div></section>
        <section class="c-bulk"><span class="label">${esc(bulk.t)}</span><div class="shz-bulk" aria-hidden="true"><span class="one"><i></i></span><span class="many"><i></i><i></i><i></i></span></div><b class="shz-n">${esc(bulk.n)}</b><p>${esc(bulk.l)}</p></section>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    if (b.type === "stpersona") { const x = b.p;
      return `<div class="blk wide shz-b"><div class="wrap">${head}<article class="shz-pe" data-reveal>
        <figure class="shz-pf"><span class="shz-tape" aria-hidden="true"></span><img src="${esc(x.img)}" alt="${esc(x.alt)}" loading="lazy"><figcaption><b>${esc(x.name)}</b><span>${esc(x.where)}</span></figcaption><span class="shz-stk s1">${esc(x.stickers[0])}</span><span class="shz-stk s2">${esc(x.stickers[1])}</span></figure>
        <div class="shz-pm"><span class="label">${esc(x.meta)}</span><blockquote>“${esc(x.quote)}”</blockquote><p>${esc(x.bio)}</p>
          <div class="shz-wk"><span class="label">${esc(x.weekLabel)}</span><ul>${x.week.map((w) => `<li><span>${stS(w.shoe, w.cw)}</span><b>${esc(w.t)}</b><em>${esc(w.d)}</em></li>`).join("")}</ul></div></div>
        <div class="shz-pg">${x.groups.map((g, i) => `<section class="g${i}"><h4>${STI(i ? "alert" : "target")}${esc(g.title)}</h4><ul>${g.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`).join("")}</div>
      </article></div></div>`; }
    if (b.type === "sttrio") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-trio" data-reveal>${b.items.map((x, i) => `<section style="--i:${i}"><div class="shz-scn" aria-hidden="true">${stScene(x.scene)}</div><span class="shz-num">${pad2(i + 1)} · ${esc(x.k)}</span><h4>${esc(x.title)}</h4><ul class="shz-who">${x.who.map((w) => `<li>${esc(w)}</li>`).join("")}</ul><p>${esc(x.text)}</p></section>`).join("")}</div></div></div>`;
    if (b.type === "stinsight") return `<div class="blk wide shz-b"><div class="wrap">${head}<ol class="shz-ins" data-reveal>${b.rows.map(([a, c, ic], i) => `<li style="--i:${i}"><div class="q"><span class="label">Insight</span><b>${esc(a)}</b></div><span class="ar" aria-hidden="true">${STI("arrow")}</span><div class="r"><span class="shz-ri">${STI(ic)}</span><div><span class="label">Requirement</span><b>${esc(c)}</b></div></div></li>`).join("")}</ol></div></div>`;
    if (b.type === "streq") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-rq" data-reveal>${b.items.map((x) => `<article class="${x.chosen ? "on" : ""}"><span class="shz-hole" aria-hidden="true"></span><span class="shz-rid">R${esc(x.r)}</span><span class="shz-ri">${STI(x.ic)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p>${x.chosen ? `<span class="shz-stamp">${esc(b.stamp)}</span>` : ""}</article>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "stds") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-ds" data-reveal>
        <section class="d-wm"><span class="label">Wordmark</span><div class="shz-wm">Shoe<b>Time</b></div><p>${esc(b.wm)}</p></section>
        <section class="d-col"><span class="label">Colour</span><div>${b.colours.map(([c, n, u]) => `<span class="shz-sw2" style="--c:${c}"><i></i><b>${esc(n)}</b><em class="mono">${c}</em><small>${esc(u)}</small></span>`).join("")}</div></section>
        <section class="d-type"><span class="label">Type</span><div class="shz-ty"><b class="bb">Bebas Neue</b><span>Titles, collections and moments: <em class="bb">MONSOON DROP</em></span></div><div class="shz-ty"><b class="pp">Poppins</b><span>Everything you read and tap, from 10 to 21 px.</span></div></section>
        <section class="d-shoes"><span class="label">${esc(b.shoesLabel)}</span><p>${esc(b.shoes)}</p><ul>${b.set.map(([t, c, n]) => `<li><span>${stS(t, c)}</span><em>${esc(n)}</em></li>`).join("")}</ul></section>
        <section class="d-cmp"><span class="label">Components</span><div class="shz-cmp">
          <span class="c-chip on">College</span><span class="c-chip">Office</span><span class="c-ver">${STI("check")}Verified</span><span class="c-fit">${STI("ruler")}UK 8 · your fit</span>
          <span class="c-sz">${["7", "7.5", "8", "8.5", "9"].map((v) => `<i class="${v === "8.5" ? "on" : v === "7" ? "x" : ""}">${v}</i>`).join("")}</span>
          <span class="c-note">${STI("info")}<span><b>Runs a little small.</b> Most people with your fit picked 8.5.</span></span>
          <span class="c-btn">${STI("bag")}Add to bag</span><span class="c-combo">${STI("tag")}Combo · 2 pairs, 10% off</span></div></section>
        <section class="d-tab"><span class="label">Navigation</span><div class="shz-tabbar">${[["home", "Home"], ["grid", "Explore"], ["ruler", "My fit"], ["heart", "Saved"], ["bag", "Bag"]].map(([ic, l], i) => `<span class="${i ? "" : "on"}">${STI(ic)}${l}</span>`).join("")}</div><p>${esc(b.tab)}</p></section>
      </div></div></div>`;
    if (b.type === "stannot") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-an" data-reveal>
        <ol class="shz-an-l">${b.notes.map((n, i) => [n, i]).filter(([n]) => n.side === "l").map(([n, i]) => `<li style="--y:${n.y}"><span class="shz-rid"><i>${i + 1}</i>${esc(n.r)}</span><b>${esc(n.t)}</b><p>${esc(n.d)}</p></li>`).join("")}</ol>
        <div class="shz-an-ph"><div class="dev dev-phone"><div class="dev-screen">${pic(b.img, b.alt)}</div></div>${b.notes.map((n, i) => `<span class="shz-pin ${n.side}" style="--x:${n.x};--y:${n.y}">${i + 1}</span>`).join("")}</div>
        <ol class="shz-an-r">${b.notes.map((n, i) => [n, i]).filter(([n]) => n.side === "r").map(([n, i]) => `<li style="--y:${n.y}"><span class="shz-rid"><i>${i + 1}</i>${esc(n.r)}</span><b>${esc(n.t)}</b><p>${esc(n.d)}</p></li>`).join("")}</ol>
      </div></div></div>`;
    if (b.type === "stflows") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-fl">${b.flows.map((f, fi) => `<section class="shz-flow" data-reveal style="--c:${f.c}"><header><span class="shz-num">${pad2(fi + 1)}</span><h4>${esc(f.t)}</h4><p>${esc(f.d)}</p></header><ol>${f.screens.map((s, i) => `<li><span class="shz-sl"><em>${pad2(i + 1)}</em>${esc(s.l)}</span><div class="dev dev-phone"><div class="dev-screen">${pic(s.img, s.l)}</div></div></li>`).join("")}</ol></section>`).join("")}</div></div></div>`;
    if (b.type === "stwall") return `<div class="blk wide shz-b shz-wall-b"><div class="wrap">${head}</div><div class="shz-wall" aria-label="${esc(b.title || "All screens")}" role="img"><div class="shz-wall-in">${b.items.map((s, i) => `<span class="shz-wt" style="--i:${i}">${pic(s.img, s.l)}</span>`).join("")}</div></div><div class="wrap">${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "sttrace") return `<div class="blk wide shz-b"><div class="wrap">${head}<div class="shz-tr" data-reveal>${b.rows.map((r) => `<div class="shz-trr${r.chosen ? " on" : ""}"><span class="shz-rid">R${esc(r.r)}</span><b>${esc(r.t)}</b><ul>${r.screens.map((k) => { const s = b.screens[k]; return `<li title="${esc(s.l)}"><span class="shz-mini">${pic(s.img, s.l)}</span><em>${esc(s.l)}</em></li>`; }).join("")}</ul></div>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // Stakeholder system: the order's path through the inner ring, the floor under the factory, and the outer ring bearing down on it
    if (b.type === "tgsys") return `<div class="blk wide tgy-b"><div class="wrap">${head}<div class="tgy" data-reveal>
        <div class="tgy-out">${b.outer.map((g, i) => `<section class="tgy-o" style="--i:${i}"><span class="label">${esc(g.k)}</span><ul>${g.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><p>${esc(g.d)}</p></section>`).join("")}</div>
        <div class="tgy-tier mono" aria-hidden="true"><span>Secondary and tertiary</span><i></i><span>bear down on</span><i></i><span>Primary</span></div>
        <div class="tgy-ring"><span class="label tgy-rl">Inner ring · the path of one order</span>
          <ol class="tgy-flow">${b.flow.map((x, i) => `<li class="${x.hub ? "hub" : ""}" style="--i:${i}"><span class="tgy-ic">${tgi(x.ic)}</span><b>${esc(x.t)}</b><span>${esc(x.d)}</span>${x.hub && b.floor ? `<div class="tgy-floor"><span class="tgy-ic">${tgi(b.floor.ic)}</span><b>${esc(b.floor.t)}</b><span>${esc(b.floor.d)}</span></div>` : ""}</li>`).join("")}</ol>
          <i class="tgy-run" aria-hidden="true"><em></em></i>
          <div class="tgy-us"><span class="tgy-us-b" aria-hidden="true"></span><span class="tgy-us-t">${tgIc("spark")}${esc(b.users)}</span></div></div>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // One update, two screens: the phone where it is said, the desktop where it lands
    if (b.type === "tgpair") return `<div class="blk wide tgp2-b"><div class="wrap">${head}<div class="tgp2" data-reveal>
        <figure class="tgp2-ph"><div class="dev dev-phone"><div class="dev-screen">${pic(b.phone.src, b.phone.alt)}</div></div><figcaption><span class="mono">01 · On the floor</span>${esc(b.phone.t)}</figcaption></figure>
        <div class="tgp2-link" aria-hidden="true"><span class="mono">${esc(b.link || "Live")}</span><i><em></em></i></div>
        <figure class="tgp2-dk"><div class="tgp2-win"><div class="tgp2-bar"><i></i><i></i><i></i><span>texgenie.app / orders / 6522</span></div>${pic(b.desk.src, b.desk.alt)}</div><figcaption><span class="mono">02 · In the office</span>${esc(b.desk.t)}</figcaption></figure>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // Old software, on the chart where it sits; open one to see what's wrong with it
    if (b.type === "tgmarket") return `<div class="blk wide tgk-b"><div class="wrap">${head}<div class="tgk" data-reveal>
        <div class="tgk-plot" role="img" aria-label="${esc(b.title)}">
          <i class="tgk-q" aria-hidden="true"></i>
          ${b.items.map((x, i) => `<figure class="tgk-p k-${x.k}" style="--x:${x.x};--y:${x.y};--i:${i}">${x.k === "us" ? `<span class="tgk-us">${tgi("spark")}</span>` : x.img ? `<span class="tgk-sh"><img src="${esc(x.img)}" alt="${esc(x.n)}" loading="lazy"></span>` : `<span class="tgk-dot"></span>`}<figcaption><i></i>${esc(x.n)}</figcaption></figure>`).join("")}
          <span class="tgm-ax x0 mono">${esc(b.x[0])}</span><span class="tgm-ax x1 mono">${esc(b.x[1])} →</span><span class="tgm-ax y0 mono">${esc(b.y[0])}</span><span class="tgm-ax y1 mono">↑ ${esc(b.y[1])}</span></div>
        <ul class="tgm-k mono"><li><i class="sq"></i>Desktop software</li><li><i class="ci"></i>Mobile app</li><li><i class="us"></i>TexGenie</li></ul></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // Namma Metro: four colour wheels, each seen through a different eye (the same filters as the map viewer)
    if (b.type === "cbwheels") return `<div class="blk wide nmw-b"><div class="wrap">${head}<ul class="nmw">${b.items.map((x) => `<li><span class="nmw-w"${x.k ? ` style="filter:url(#cb-${x.k})"` : ""}></span><b>${esc(x.t)}</b><span>${esc(x.d)}</span></li>`).join("")}</ul>${b.text ? `<p class="nmw-t">${esc(b.text)}</p>` : ""}</div></div>`;
    // Namma Metro: the map, old or new, through any eye. Zoom in and drag to read the stations.
    if (b.type === "nmview") return `<div class="blk wide nmv-b"><div class="wrap">${head}<figure class="nmv" data-nmv>
        <div class="nmv-bar">
          <div class="nmv-seg" role="radiogroup" aria-label="Which map">${b.maps.map((m, i) => `<button type="button" role="radio" aria-checked="${i === b.maps.length - 1}" data-nmv-map="${i}">${esc(m.label)}</button>`).join("")}</div>
          <div class="nmv-seg nmv-eye" role="radiogroup" aria-label="Colour vision">${[["", "Normal"], ["deut", "Deuteranopia"], ["prot", "Protanopia"], ["trit", "Tritanopia"], ["achr", "Greyscale"]].map(([k, l], i) => `<button type="button" role="radio" aria-checked="${!i}" data-nmv-eye="${k}">${l}</button>`).join("")}</div>
          <button type="button" class="nmv-zoom" data-nmv-zoom aria-pressed="false">Zoom in</button></div>
        <div class="nmv-stage" style="--ar:${esc(b.ar)}"><div class="nmv-pan">${b.maps.map((m, i) => `<img src="${esc(m.src)}" alt="${esc(m.alt)}" class="${i === b.maps.length - 1 ? "on" : ""}" loading="lazy" draggable="false">`).join("")}</div><span class="nmv-hint mono">Drag to move around</span></div>
        ${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure></div></div>`;
    // Namma Metro: every line's colour, before and after, through each eye
    if (b.type === "nmlines") { const eyes = [["", "Normal"], ["deut", "Deut."], ["prot", "Prot."], ["trit", "Trit."]];
      return `<div class="blk wide nml-b"><div class="wrap">${head}<div class="nml-scroll"><table class="nml"><thead><tr><th scope="col"><span class="label">Line</span></th>${["Before", "After"].map((h) => `<th scope="colgroup" colspan="4" class="nml-g">${h}</th>`).join("")}</tr>
        <tr><th></th>${[0, 1].map(() => eyes.map(([, l]) => `<th scope="col" class="mono">${l}</th>`).join("")).join("")}</tr></thead>
        <tbody>${b.lines.map((l) => `<tr><th scope="row"><b>${esc(l.n)}</b><span>${esc(l.r)}</span></th>${[l.a, l.b].map((c, j) => eyes.map(([k]) => `<td${j ? ' class="aft"' : ""}><i style="background:${esc(c)}${k ? `;filter:url(#cb-${k})` : ""}"></i></td>`).join("")).join("")}</tr>`).join("")}</tbody></table></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    // Namma Metro: each change, shown as a close crop of the same spot on the old and the new map
    if (b.type === "nmchanges") { const crop = (src, c) => `<span class="nmc-crop" style="aspect-ratio:${c[2]} / ${c[3]};background-image:url('${esc(src)}');background-size:${(b.w / c[2] * 100).toFixed(2)}% auto;background-position:${(c[0] / (b.w - c[2]) * 100).toFixed(2)}% ${(c[1] / (b.h - c[3]) * 100).toFixed(2)}%"></span>`;
      return `<div class="blk wide nmc-b"><div class="wrap">${head}<ol class="nmc">${b.items.map((x, i) => `<li><div class="nmc-t"><span class="mono">${pad2(i + 1)}</span><h4>${esc(x.t)}</h4><p>${esc(x.d)}</p></div>
        <div class="nmc-pair"><figure>${crop(b.before, x.c)}<figcaption class="mono">Before</figcaption></figure><figure>${crop(b.after, x.c)}<figcaption class="mono">After</figcaption></figure></div></li>`).join("")}</ol></div></div>`; }
    // A slide from a course document, rebuilt as a page: white sheet, side label, bold title, a grid of pictures and text
    if (b.type === "slide") return `<div class="blk wide sld-b"><div class="wrap"><section class="sld" style="--cols:${esc(b.cols || "1fr 1fr")};--areas:${esc(b.areas)}">
        <span class="sld-side" aria-hidden="true">${esc(b.side || "")}</span>
        <h3 class="sld-h">${esc(b.title)}</h3>
        <div class="sld-g">${b.items.map((x) => x.img ? `<figure class="sld-i" style="grid-area:${x.a}">${pic(x.img, x.alt || b.title, "visual")}</figure>` : `<div class="sld-t${x.big ? " big" : ""}" style="grid-area:${x.a}">${x.k ? `<span class="sld-k">${esc(x.k)}</span>` : ""}${(Array.isArray(x.t) ? x.t : [x.t]).map((t) => `<p>${esc(t)}</p>`).join("")}</div>`).join("")}</div>
      </section></div></div>`;
    // Shape Chase: the chalk court. Call a command and the zones that answer it light up; the catcher waits in the middle.
    if (b.type === "shapechase") {
      const Z = [["rt", "Right-angled triangle", 3, ["right", "acute"]], ["eq", "Equilateral triangle", 3, ["acute"]], ["sq", "Square", 4, ["right"]], ["rh", "Rhombus", 4, ["acute", "obtuse"]], ["pe", "Regular pentagon", 5, ["obtuse"]], ["hx", "Regular hexagon", 6, ["obtuse"]]];
      const poly = (n, r, cx, cy, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
      const shape = (k, cx, cy) => k === "rt" ? `<polygon points="${cx - 22},${cy + 18} ${cx + 22},${cy + 18} ${cx - 22},${cy - 22}"/><path class="mk" d="M${cx - 22} ${cy + 10}h8v8"/>` : k === "eq" ? `<polygon points="${poly(3, 26, cx, cy + 4)}"/>` : k === "sq" ? `<rect x="${cx - 20}" y="${cy - 20}" width="40" height="40"/>` : k === "rh" ? `<polygon points="${cx},${cy - 28} ${cx + 18},${cy} ${cx},${cy + 28} ${cx - 18},${cy}"/>` : k === "pe" ? `<polygon points="${poly(5, 25, cx, cy + 2)}"/>` : `<polygon points="${poly(6, 25, cx, cy, 0)}"/>`;
      const P = Z.map((z, i) => { const a = (-90 + i * 60) * Math.PI / 180; return [300 + 205 * Math.cos(a), 300 + 205 * Math.sin(a)]; });
      return `<div class="blk wide shc-b"><div class="wrap">${head}<div class="shc" data-shc>
        <svg class="shc-court" viewBox="0 0 600 600" role="img" aria-label="The Shape Chase court: a chalk hexagon with a shape zone at each corner and the catcher's circle in the middle">
          <polygon class="shc-hex" points="${poly(6, 205, 300, 300)}"/>
          ${P.map(([x, y]) => `<line class="shc-ln" x1="300" y1="300" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`).join("")}
          <circle class="shc-c" cx="300" cy="300" r="56"/><text class="shc-ct" x="300" y="296" text-anchor="middle">Catcher</text><text class="shc-cs" x="300" y="316" text-anchor="middle">centre circle</text>
          ${Z.map(([k, n], i) => { const [x, y] = P[i]; return `<g class="shc-z" data-z="${k}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="62"/><g class="shc-s">${shape(k, x, y)}</g></g>`; }).join("")}
        </svg>
        <div class="shc-side"><span class="label">The denner calls</span>
          <div class="shc-cmds" role="group" aria-label="Commands">${b.commands.map((c, i) => `<button type="button" data-cmd="${c.k}" aria-pressed="false">${esc(c.t)}</button>`).join("")}</div>
          <p class="shc-out" aria-live="polite">${esc(b.hint || "Pick a command to see where the runners should go.")}</p>
          <ul class="shc-key">${Z.map(([k, n, s]) => `<li data-z="${k}"><b>${esc(n)}</b><span>${s} sides</span></li>`).join("")}</ul></div>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    }
    // One real screen with numbered notes pinned to it, and a strip of other takes underneath
    if (b.type === "annot") return `<div class="blk wide an-b"><div class="wrap">${head}${b.text ? `<p class="wp-p an-lede">${esc(b.text)}</p>` : ""}
        <figure class="an-fig" data-annot><div class="an-img">${pic(b.img, b.alt || b.title, "screen")}${b.pins.map((x, i) => `<button type="button" class="an-pin" style="left:${x.x}%;top:${x.y}%" data-an="${i}" aria-label="Note ${i + 1}: ${esc(x.t)}">${i + 1}</button>`).join("")}</div>
          <ol class="an-notes">${b.pins.map((x, i) => `<li data-an="${i}"><span class="an-n mono">${pad2(i + 1)}</span><b>${esc(x.t)}</b><span>${esc(x.d)}</span></li>`).join("")}</ol>
          ${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>
        ${b.strip ? `<div class="an-strip">${b.strip.map((f) => `<figure>${pic(f.src, f.caption, "screen")}<figcaption>${esc(f.caption)}</figcaption></figure>`).join("")}</div>` : ""}
      </div></div>`;
    // A headset scene the full width of the screen, with the hand gestures that drive it laid over it
    if (b.type === "vrscene") return `<div class="blk wide vrs-b"><div class="vrs" data-vrs>
        <div class="vrs-bg">${pic(b.img, b.alt || b.title, "screen")}</div><i class="vrs-vig" aria-hidden="true"></i>
        <div class="wrap vrs-in"><div class="vrs-copy"><span class="label">${esc(b.kicker || "In the headset")}</span><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p>
          ${b.sync ? `<div class="vrs-sync mono"><span>Desktop</span><i aria-hidden="true"></i><span>Headset</span><em>${esc(b.sync)}</em></div>` : ""}</div>
          <ul class="vrs-g">${b.gestures.map((g, i) => `<li style="--i:${i}"><span class="vrs-ic" aria-hidden="true">${GEST[g.k] || ""}</span><b>${esc(g.t)}</b><span>${esc(g.d)}</span></li>`).join("")}</ul></div></div></div>`;
    // TexGenie research figures, built in code
    if (b.type === "tgchain") return `<div class="blk wide"><div class="wrap">${head}<ol class="tgc">${b.items.map((x, i) => `<li data-reveal style="--i:${i}"><span class="mono">${pad2(i + 1)}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></li>`).join("")}</ol>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "tgrings") {
      const ring = (list, r, cls) => list.map((t, i) => { const a = (i / list.length) * Math.PI * 2 - Math.PI / 2, x = 300 + Math.cos(a) * r, y = 300 + Math.sin(a) * r, w = t.split(" "); const half = Math.ceil(w.length / 2); const lines = w.length > 1 && t.length > 12 ? [w.slice(0, half).join(" "), w.slice(half).join(" ")] : [t]; return `<text class="${cls}" x="${x.toFixed(1)}" y="${(y - (lines.length - 1) * 9).toFixed(1)}" text-anchor="middle">${lines.map((l, k) => `<tspan x="${x.toFixed(1)}" dy="${k ? 19 : 5}">${esc(l)}</tspan>`).join("")}</text>`; }).join("");
      const cw = b.core.split(" ");
      return `<div class="blk wide${b.side ? " tgrg-side" : ""}"><div class="wrap">${head}<div class="tgrg" data-reveal><svg viewBox="0 0 600 600" role="img" aria-label="${esc(b.title || "Stakeholder map")}: ${esc([...b.inner, ...b.outer].join(", "))}">
        <circle cx="300" cy="300" r="292" class="r3"/><circle cx="300" cy="300" r="212" class="r2"/><circle cx="300" cy="300" r="88" class="r1"/>
        <text class="tgr-tc" x="300" y="${300 - (cw.length - 1) * 11}" text-anchor="middle">${cw.map((l, k) => `<tspan x="300" dy="${k ? 22 : 6}">${esc(l)}</tspan>`).join("")}</text>
        ${ring(b.inner, 150, "tgr-ti")}${ring(b.outer, 248, "tgr-to")}</svg>
        <ul class="tgrg-k"><li><i class="k1"></i>Primary</li><li><i class="k2"></i>Secondary and tertiary</li></ul><div class="tgrg-list"><div><b>Primary</b><ul>${b.inner.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div><div><b>Secondary and tertiary</b><ul>${b.outer.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    }
    if (b.type === "tgmap") return `<div class="blk wide"><div class="wrap">${head}<div class="tgm" data-reveal>
        <div class="tgm-plot" role="img" aria-label="${esc(b.title)}">${b.items.map((p, i) => `<span class="tgm-p k-${p.k}" style="--x:${p.x};--y:${p.y};--i:${i}"><i></i><b>${esc(p.n)}</b></span>`).join("")}
          <span class="tgm-ax x0 mono">${esc(b.x[0])}</span><span class="tgm-ax x1 mono">${esc(b.x[1])} →</span><span class="tgm-ax y0 mono">${esc(b.y[0])}</span><span class="tgm-ax y1 mono">↑ ${esc(b.y[1])}</span></div>
        <ul class="tgm-k mono"><li><i class="sq"></i>Desktop software</li><li><i class="ci"></i>Mobile app</li><li><i class="us"></i>TexGenie</li></ul></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "tgswot") return `<div class="blk wide"><div class="wrap">${head}<div class="tgs">${b.items.map((q, i) => `<section class="tgs-q q${i}" data-reveal style="--i:${i}"><div class="tgs-h"><span>${esc(q.k)}</span><b>${esc(q.n)}</b></div><ul>${q.l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}</div></div></div>`;
    if (b.type === "tgmatrix") return `<div class="blk wide"><div class="wrap">${head}<div class="tgx" data-reveal><div class="tgx-scroll"><table class="tgx-t"><thead><tr><th scope="col"><span class="label">Pain point</span></th>${b.cols.map((c) => `<th scope="col" class="mono">${esc(c)}</th>`).join("")}<th scope="col"><span class="label">How widely</span></th></tr></thead>
        <tbody>${b.rows.map((r) => { const n = r.d.filter(Boolean).length; return `<tr class="${r.hl ? "tgx-hl" : ""}"><th scope="row">${esc(r.t)}</th>${r.d.map((v, i) => `<td><i class="${v ? "on" : ""}" role="img" aria-label="Interviewee ${esc(b.cols[i])}: ${v ? "mentioned" : "not mentioned"}"></i></td>`).join("")}<td><span class="tgx-bar" style="--v:${n / b.cols.length}"><i></i></span></td></tr>`; }).join("")}</tbody></table></div>
        <p class="tgx-n"><i class="hlk"></i>Highlighted rows are about information moving between people. ${esc(b.note || "")}</p>
        ${b.questions ? `<details class="tgx-q"><summary>The questions I asked</summary><ol>${b.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></details>` : ""}</div></div></div>`;
    if (b.type === "tgmind") return `<div class="blk wide"><div class="wrap">${head}<div class="tgmd" data-reveal>
        <div class="tgmd-map"><svg class="tgmd-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[[17, 17], [83, 17], [17, 50], [83, 50], [50, 84]].slice(0, b.branches.length).map(([x, y]) => `<path d="M50 42 L${x} ${y}" vector-effect="non-scaling-stroke"/>`).join("")}</svg><div class="tgmd-c"><span>${esc(b.center)}</span></div>${b.branches.map((br, i) => `<section class="tgmd-b b${i}" style="--i:${i}"><h4>${esc(br.n)}</h4><ul>${br.l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}</div>
        <div class="tgmd-arrow mono" aria-hidden="true">became</div>
        <div class="tgmd-out"><span class="label">Functions of the app</span><ul>${b.out.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div></div></div>`;
    if (b.type === "tgeval") return `<div class="blk wide"><div class="wrap">${head}<div class="tge" data-reveal><div class="tgx-scroll"><table class="tge-t"><thead><tr><th scope="col"><span class="label">Function</span></th>${b.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${b.rows.map((r) => `<tr><th scope="row">${esc(r.t)}</th>${r.v.map((v, i) => `<td><span class="tge-d" role="img" aria-label="${esc(b.cols[i])}: ${v} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= v ? "on" : ""}"></i>`).join("")}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "tgai") return `<div class="blk wide"><div class="wrap">${head}<div class="tga">${b.items.map((x, i) => `<article class="tga-c" data-reveal style="--i:${i}"><span class="tga-i">${tgIc(x.ic)}</span><h4>${esc(x.t)}</h4><p>${esc(x.d)}</p><span class="tga-w mono">${esc(x.w)}</span></article>`).join("")}</div>
        <div class="tga-rule"><span class="tga-i">${tgIc("check")}</span><p><b>The rule Genie follows.</b> Every suggestion shows where it came from, and nothing is saved, sent or paid until a person confirms it.</p></div></div></div>`;
    // The TexGenie design system: colour, type, components and icons, drawn with the same styles as the screens
    if (b.type === "tgds") {
      const sw = (c, n, u, dark) => `<button type="button" class="tds-sw${dark ? " dk" : ""}" style="--c:${c}" data-copy="${c}" aria-label="Copy ${n} ${c}"><i></i><b>${n}</b><span class="mono">${c}</span><em>${u}</em></button>`;
      const chipX = (t) => `<span class="tds-chip c-${t.toLowerCase()}">${t}</span>`;
      return `<div class="blk wide"><div class="wrap">${head}<div class="tds" data-reveal>
        <header class="tds-top"><div><span class="tds-k">TexGenie</span><h4>Design system</h4></div><span class="tds-v mono">Plus Jakarta Sans · #004796</span></header>
        <section class="tds-sec"><span class="tds-l">Colour</span>
          <div class="tds-pri">${sw("#004796", "TexGenie blue", "Actions, navigation, titles", 1)}${sw("#000000", "Ink", "Running cards, text", 1)}${sw("#FFFFFF", "White", "Surfaces")}</div>
          <div class="tds-sup">${sw("#C9DFF8", "Tile", "Tappable tiles")}${sw("#E6F0FC", "Wash", "Genie, hovers")}${sw("#A61B1B", "Urgent", "Act now", 1)}${sw("#F08A24", "Priority", "Act today", 1)}${sw("#2E9B47", "Done", "Completed, review", 1)}</div></section>
        <section class="tds-sec tds-type"><span class="tds-l">Typography</span>
          <div class="tds-aa"><b>Aa</b><span>Plus Jakarta Sans</span><em>Open shapes that stay legible at small sizes, on cheap screens and in bright light.</em></div>
          <ul class="tds-scale">${[["Display", 34, 800, "TexGenie"], ["Heading 1", 24, 800, "Welcome back Sangeetha!"], ["Heading 2", 19, 700, "Issues to be resolved"], ["Heading 3", 15, 700, "Running PO #6522"], ["Body", 13.5, 500, "Loom four stopped this morning."], ["Caption", 11.5, 600, "Nov 24 · 15:05"]].map(([n, s, w, t]) => `<li><span class="mono">${n} · ${s}/${w}</span><b style="font-size:${s}px;font-weight:${w}${n === "Display" || n === "Heading 1" ? ";color:#004796" : ""}">${t}</b></li>`).join("")}</ul></section>
        <section class="tds-sec"><span class="tds-l">Components</span><div class="tds-grid">
          <div class="tds-cell w2"><span class="tds-cl">App header</span><div class="tds-hd v2"><b><i>DS</i>DesignStyle</b><span class="n">${tgIc("bell")}</span><span class="av">SG</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Buttons</span><div class="tds-row"><span class="tds-btn">Login</span><span class="tds-btn o">${tgIc("doc")}Summary</span><span class="tds-btn p">Edit</span><span class="tds-btn s">View</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Status</span><div class="tds-row">${["Urgent", "Priority", "Review", "Completed", "Ongoing", "Delayed"].map(chipX).join("")}</div></div>
          <div class="tds-cell w2"><span class="tds-cl">Search</span><div class="tds-search">Search anything ${tgIc("search")}</div></div>
          <div class="tds-cell w2"><span class="tds-cl">Toggle</span><div class="tds-seg"><span class="on">Product</span><span>Office</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Add and edit</span><div class="tds-row nw"><span class="tds-add"><i>${tgIc("plus")}</i></span><span class="tds-btn p">Edit</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Tiles</span><div class="tds-tiles"><span>Yarn Stock</span><span>Fabric Stock</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Running card</span><div class="tds-run"><div><em>Running PO</em><b>#6522</b><span>XMas Gloves</span></div><svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#fff"/><circle cx="30" cy="30" r="25" fill="none" stroke="#004796" stroke-width="5" stroke-dasharray="70.7 157" transform="rotate(-90 30 30)" stroke-linecap="round"/><text x="30" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#004796">45%</text></svg><span class="tds-iss">7</span></div></div>
          <div class="tds-cell w2"><span class="tds-cl">Genie suggestion</span><div class="tds-gn"><i>${tgIc("spark")}</i><p><b>Trims are running low</b>Reorder zippers for PO 6522 before stitching starts?</p></div></div>
          <div class="tds-cell w6"><span class="tds-cl">Navigation: a tab bar along the bottom, Genie in the middle</span><div class="tds-nav">${[["Home", "home"], ["Orders", "box"], ["Genie", "spark"], ["Finance", "wallet"], ["Stock", "inv"]].map(([l, ic], i) => `<span class="${i ? "" : "on"}${i === 2 ? " gx" : ""}">${tgIc(ic)}<em>${l}</em></span>`).join("")}</div></div>
        </div></section>
        <section class="tds-sec tds-foot"><div><span class="tds-l">Icons</span><div class="tds-ics">${["home", "box", "inv", "doc", "wallet", "spark", "mic", "bell", "search", "call", "chat", "alert", "clock", "cam", "check", "plus"].map(tgIc).join("")}</div></div>
          <div><span class="tds-l">Radius</span><div class="tds-rad">${[["6", "Status"], ["12", "Tiles, fields"], ["18", "Cards"], ["22", "Header, nav"], ["999", "Pills"]].map(([r, l]) => `<span><i style="border-top-left-radius:${Math.min(+r, 28)}px"></i><b class="mono">${r === "999" ? "Pill" : r}</b><em>${l}</em></span>`).join("")}</div></div></section>
      </div></div></div>`;
    }
    // TexGenie: who uses it, grouped by where they work and the screen they use
    if (b.type === "tgroles") return `<div class="blk wide"><div class="wrap">${head}<div class="tgr">${b.groups.map((g) => `<section class="tgr-g tgr-${esc(g.device)}" data-reveal><div class="tgr-h"><span class="tgr-ic" aria-hidden="true">${tgIc(g.device)}</span><div><span class="label">${esc(g.where)}</span><h4>${esc(g.label)}</h4></div></div><ul>${g.roles.map((r) => `<li><b>${esc(r.name)}</b><span>${esc(r.need)}</span></li>`).join("")}</ul></section>`).join("")}</div></div></div>`;
    // TexGenie, built in code: the desktop, the phone app, or both sharing one live order
    if (b.type === "tgsuite") return `<div class="blk wide tg-b"><div class="wrap">${head}<div class="tg tg-${esc(b.mode)}" data-tg="${esc(b.mode)}" role="group" aria-label="${esc(b.title || "TexGenie prototype")}"></div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    // An animal's sound in type: the o's drop in one by one and keep bouncing
    if (b.type === "moo") { const w = b.word || "Moooo";
      return `<div class="blk wide moo-b"><div class="wrap moo">
        <div class="moo-copy"><span class="label">Motion</span><h3 class="wp-h">${esc(b.title || "")}</h3><p class="wp-p">${esc(b.text || "")}</p>
          ${(b.stills || []).length ? `<div class="moo-stills">${b.stills.map((x) => `<figure><img src="${esc(x.src)}" alt="${esc(x.caption || "")}" loading="lazy"><figcaption class="mono">${esc(x.caption || "")}</figcaption></figure>`).join("")}</div>` : ""}</div>
        <button type="button" class="moo-stage" data-moo aria-label="Play the animation of the word ${esc(w)}"><span class="moo-w" aria-hidden="true"><b class="moo-m">${esc(w[0])}</b>${w.slice(1).split("").map((_, i) => `<b class="moo-o" style="--i:${i}"></b>`).join("")}</span><span class="moo-hint mono">Tap to moo</span></button>
      </div></div>`; }
    // A Geometrica clue card you can solve: drag shape frames together on a textured board
    if (b.type === "buildit") return `<div class="blk wide bi-b"><div class="wrap bi">
        <div class="bi-copy"><span class="label">Play a card</span><h3 class="wp-h">${esc(b.title || "")}</h3><p class="wp-p">${esc(b.text || "")}</p>
          <div class="bi-card"><span class="mono bi-q">Q.</span><p class="bi-clue"></p><p class="bi-ans mono" aria-live="polite"></p></div>
          <div class="bi-ctl"><button type="button" class="btn ghost bi-next">Next card</button><span class="mono bi-time">0.0 s</span></div></div>
        <div class="bi-board" data-buildit role="application" aria-label="A game board with shape frames to drag."><svg viewBox="0 0 600 400"><defs><pattern id="bi-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2.2"/></pattern></defs><rect class="bi-bg" width="600" height="400" rx="18"/><rect class="bi-dot" width="600" height="400" rx="18" fill="url(#bi-dots)"/><g class="bi-pieces"></g></svg></div>
      </div></div>`;
    // The range on a real box: pick a product and its label goes on the front; drag to turn it
    if (b.type === "boxshelf") { const d = b.dir;
      return `<div class="blk wide"><div class="wrap">${head}<div class="shelf-b box-b">
        <div class="bx-scene" data-box role="img" aria-label="A rectangular box wearing the selected label. Drag to turn it."><div class="bx" style="--ar:${esc(b.items[0].ar || "1.61")}">
          <i class="bx-f bx-front" style="background-image:url('${esc(b.items[0].src)}')"></i>${b.plain ? `<i class="bx-f bx-back bx-plain"></i><i class="bx-f bx-left bx-plain"></i><i class="bx-f bx-right bx-plain"></i>` : `<i class="bx-f bx-back" style="background-image:url('${esc(d)}/box-back.webp')"></i>
          <i class="bx-f bx-left" style="background-image:url('${esc(d)}/box-side.webp')"></i><i class="bx-f bx-right" style="background-image:url('${esc(d)}/box-side.webp')"></i>`}
          <i class="bx-f bx-top" style="background-image:url('${esc(b.lid || d + "/lid.webp")}')"></i><i class="bx-f bx-bottom"></i></div><i class="bx-shadow"></i></div>
        <div class="shelf"><span class="label">${esc(b.pick || "Pick a label")}</span><div class="shelf-row">${b.items.map((x, i) => `<button type="button" class="sh-i${i ? "" : " on"}" data-label="${esc(x.src)}" data-ar="${esc(x.ar || "1.61")}" aria-pressed="${!i}"><img src="${esc(x.src)}" alt="" loading="lazy"><span>${esc(x.name)}</span></button>`).join("")}</div></div>
      </div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`; }
    // A shelf of the range: pick a product and its label wraps the tin
    if (b.type === "shelf") { const N = 30;
      return `<div class="blk wide"><div class="wrap">${head}<div class="shelf-b">
        <div class="tin-scene jar-scene" data-tin="${esc(b.items[0].src)}" data-ar="${esc(b.items[0].ar || "1.6")}" role="img" aria-label="A clear jar of masala cashews wearing the selected label. Drag in any direction to turn it."><div class="tin jar" style="--N:${N};--ar:${esc(b.items[0].ar || "1.6")};--jfill:url('${new URL(b.items[0].fill || "assets/img/projects/packaging/cashews.webp", document.baseURI).href}')">${Array.from({ length: N }, (_, i) => `<i style="--i:${i}"></i>`).join("")}<span class="jar-cap">${Array.from({ length: N }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</span><b class="tin-lid"></b><b class="tin-base"></b></div><i class="jar-gloss" aria-hidden="true"></i><i class="tin-shadow"></i></div>
        <div class="shelf"><span class="label">${esc(b.pick || "Pick a label")}</span><div class="shelf-row">${b.items.map((x, i) => `<button type="button" class="sh-i${i ? "" : " on"}" data-label="${esc(x.src)}" data-ar="${esc(x.ar || "1.6")}" data-fill="${esc(x.fill || "assets/img/projects/packaging/cashews.webp")}" aria-pressed="${!i}"><img src="${esc(x.src)}" alt="" loading="lazy"><span>${esc(x.name)}</span></button>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div>
      </div></div></div>`; }
    // A note from the write-up, placed between pictures so the story and the visuals arrive together
    if (b.type === "note") { const e = ((S.entries || {})[p.id] || [])[b.entry]; if (!e) return "";
      return `<div class="blk wide note-b${b.side === "right" ? " r" : ""}"><div class="wrap note-in" data-reveal><span class="label note-k">${esc(e.title)}</span><p>${esc(e.text)}</p></div></div>`; }
    if (b.type === "roi") {
      const pt = (a, r) => [(r * Math.sin(a * Math.PI / 180)).toFixed(2), (-r * Math.cos(a * Math.PI / 180)).toFixed(2)];
      const wedge = (a0, a1, r, cls) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `<path class="${cls}" d="M0 0L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z"/>`; };
      return `<div class="blk wide"><div class="wrap">${head}<div class="roi" data-roi data-reveal>
        <div class="roi-dial" role="slider" tabindex="0" aria-label="Where the next shot's region of interest sits, in degrees from the viewer's gaze" aria-valuemin="-180" aria-valuemax="180" aria-valuenow="64">
          <svg viewBox="-112 -112 224 224" aria-hidden="true">${wedge(90, 270, 96, "z-red")}${wedge(30, 90, 96, "z-amb")}${wedge(-90, -30, 96, "z-amb")}${wedge(-30, 30, 96, "z-ok")}
            <circle r="96" class="z-ring"/><circle r="62" class="z-in"/>
            <g class="roi-gaze"><path d="M0 0L0 -78"/><circle r="10"/><text y="4" text-anchor="middle">YOU</text></g>
            <g class="roi-pt"><path class="roi-arc" d=""/><g class="roi-m"><circle cy="-80" r="12"/><text y="-76" text-anchor="middle">ROI</text></g></g>
          </svg></div>
        <div class="roi-side"><span class="mono roi-k">Next shot's region of interest</span><b class="roi-n">64°</b><span class="roi-s">Needs a review</span>
          <p>${esc(b.text || "Drag the ROI around the viewer. Under 30° the cut is comfortable, 30–90° needs a review, and past 90° the viewer has to turn too far.")}</p>
          <span class="roi-btns"><button type="button" class="btn" data-roi="align">Auto align</button><button type="button" class="btn ghost" data-roi="cut">Try another cut</button></span></div>
      </div></div></div>`;
    }
    // A 360° frame you can look around, with the zones the film was blocked in
    // Several 360° frames at once, each one you can look around
    if (b.type === "panos") return `<div class="blk wide"><div class="wrap">${head}<div class="panos n${b.items.length}">${b.items.map((x) => `<figure class="pano" data-reveal><div class="pano-view sph" data-pano="140" data-sphere="${esc(x.src)}" tabindex="0" role="slider" aria-label="Look around: ${esc(x.caption)}" aria-valuemin="-180" aria-valuemax="180" aria-valuenow="0" style="background-image:url('${esc(x.src)}')">
          <span class="pano-hint mono">Drag to look around</span><span class="pano-zone mono">Content zone · 0°</span>
          <svg class="pano-dial" viewBox="-32 -32 64 64" aria-hidden="true"><circle r="28" class="pd-ring"/><path class="pd-z per" d="M0 0L26.3 -9.6A28 28 0 0 1 27 7.2Z"/><path class="pd-z per" d="M0 0L-26.3 -9.6A28 28 0 0 0 -27 7.2Z"/><path class="pd-z cur" d="M0 0L27 7.2A28 28 0 0 1 -27 7.2Z"/><path class="pd-view" d="M0 0L-20 -20A28 28 0 0 1 20 -20Z"/></svg>
        </div><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}</div>${b.caption ? `<p class="blk-cap">${esc(b.caption)}</p>` : ""}</div></div>`;
    if (b.type === "pano") return `<div class="blk wide"><div class="wrap">${head}<figure class="pano" data-reveal>
        <div class="pano-view${b.sphere ? " sph" : ""}" data-pano="${esc(b.fov || 140)}"${b.sphere ? ` data-sphere="${esc(b.src)}"` : ""} tabindex="0" role="slider" aria-label="Look around the 360° frame" aria-valuemin="-180" aria-valuemax="180" aria-valuenow="0" style="background-image:url('${esc(b.src)}')">
          <span class="pano-hint mono">Drag to look around</span><span class="pano-zone mono">Content zone · 0°</span>
          <svg class="pano-dial" viewBox="-32 -32 64 64" aria-hidden="true"><circle r="28" class="pd-ring"/><path class="pd-z per" d="M0 0L26.3 -9.6A28 28 0 0 1 27 7.2Z"/><path class="pd-z per" d="M0 0L-26.3 -9.6A28 28 0 0 0 -27 7.2Z"/><path class="pd-z cur" d="M0 0L27 7.2A28 28 0 0 1 -27 7.2Z"/><path class="pd-view" d="M0 0L-20 -20A28 28 0 0 1 20 -20Z"/></svg>
        </div>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure></div></div>`;
    // Label and value pairs
    if (b.type === "credits") return `<div class="blk blk-text">${head}<dl class="credits">${b.items.map((x) => `<div><dt>${esc(x.l)}</dt><dd>${esc(x.v)}</dd></div>`).join("")}</dl></div>`;
    return "";
  }
  // Prototype links, documents and videos for a project, as buttons
  function actions(p) {
    const vids = (p.videos || []).map((v) => `<a class="btn" href="${esc(v.href || ytHref(v))}" target="_blank" rel="noopener"${v.id ? ` data-yt="${esc(v.id)}" data-title="${esc(p.title + ": " + v.label)}"` : ""}><i class="rec" aria-hidden="true"></i>${esc(v.label)}${v.runtime ? ` · ${esc(v.runtime)}` : ""}</a>`);
    const links = (p.links || []).map((l, i) => `<a class="btn${i ? " ghost" : ""}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`);
    return vids.length || links.length ? `<p class="vid-links">${links.join("")}${vids.join("")}</p>` : "";
  }
  // A picture that isn't made yet: a designed stand-in that names the file to add. Drop the file in and it replaces itself.
  const si = (kind, label) => `<span class="stand-in si-${kind}" role="img" aria-label="${esc(label || "Image to come")}"><span class="si-ui" aria-hidden="true">${kind === "screen" ? "<i></i><i></i><i></i><i></i><i></i><i></i>" : kind === "video" ? "<i></i>" : ""}</span><span class="si-l mono">Stand-in${label ? " · " + esc(label) : ""}</span></span>`;
  // Several pictures can share one sheet: "sheet.webp#s=x,y,w,h,W,H" shows the w×h piece at x,y of a W×H sheet
  const SPR = /#s=(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$/;
  const spr = (src, alt, cls = "") => { const m = SPR.exec(src); if (!m) return ""; const [x, y, w, h, W, H] = m.slice(1).map(Number), url = src.replace(SPR, "");
    return `<span class="spr ${cls}" role="img" aria-label="${esc(alt || "")}" style="aspect-ratio:${w}/${h};background-image:url('${esc(url)}');background-size:${(W / w * 100).toFixed(3)}% ${(H / h * 100).toFixed(3)}%;background-position:${W === w ? 0 : (x / (W - w) * 100).toFixed(3)}% ${H === h ? 0 : (y / (H - h) * 100).toFixed(3)}%"></span>`; };
  const pic = (src, alt, kind = "visual") => src ? (SPR.test(src) ? spr(src, alt) : `<img src="${esc(src)}" alt="${esc(alt || "")}" loading="lazy" data-ph="${kind}">`) : si(kind, alt);
  const niceMax = (m) => { if (m <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(m))), f = m / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  // Charts drawn from the case study's own numbers, with the sample and source under them
  function chart(b) {
    const d = b.data, u = b.unit || "", max = b.max || niceMax(Math.max(...d.map((x) => x.v)));
    const foot = [b.n ? `n = ${b.n}` : "", b.source || "", b.note || ""].filter(Boolean).map(esc).join(" · ");
    let body = "";
    if (b.kind === "donut") {
      const tot = d.reduce((t, x) => t + x.v, 0), C = 2 * Math.PI * 42; let acc = 0;
      body = `<div class="ch-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="ch-track"/>${d.map((x, i) => { const len = (x.v / tot) * C, seg = `<circle cx="50" cy="50" r="42" class="ch-seg s${i % 5}" style="--len:${len.toFixed(2)};--off:${(-acc).toFixed(2)};--C:${C.toFixed(2)};--i:${i}"/>`; acc += len; return seg; }).join("")}</svg>
        <div class="ch-mid"><b>${esc(b.center || "")}</b><span>${esc(b.centerLabel || "")}</span></div></div>
        <ul class="ch-legend">${d.map((x, i) => `<li><i class="s${i % 5}"></i><span>${esc(x.l)}</span><b>${x.v}${esc(u)}</b></li>`).join("")}</ul>`;
    } else if (b.kind === "bar") {
      body = `<div class="ch-bars" style="--n:${d.length}"><div class="ch-grid" aria-hidden="true">${[0, 0.25, 0.5, 0.75, 1].map((t) => `<span style="--t:${t}"><em>${+(max * t).toFixed(1)}${esc(u)}</em></span>`).join("")}</div>
        ${d.map((x, i) => `<div class="ch-col${x.hl ? " ck" : ""}" style="--v:${(x.v / max).toFixed(4)};--i:${i}"><b>${x.v}${esc(u)}</b><i></i><span>${esc(x.l)}</span></div>`).join("")}</div>`;
    } else {
      body = `<div class="ch-hbars">${d.map((x, i) => `<div class="ch-row${x.hl ? " ck" : ""}" style="--v:${(x.v / max).toFixed(4)};--i:${i}"><span class="ch-l">${esc(x.l)}</span><span class="ch-t"><i></i></span><b>${x.v}${esc(u)}</b></div>`).join("")}</div>`;
    }
    return `<figure class="chart ch-${b.kind || "hbar"}" data-chart>${b.title ? `<figcaption class="ch-h"><b>${esc(b.title)}</b>${b.sub ? `<span>${esc(b.sub)}</span>` : ""}</figcaption>` : ""}<div class="ch-body">${body}</div>${foot ? `<p class="ch-foot mono">${foot}</p>` : ""}</figure>`;
  }
  // A section opens like a slide: its number, its kicker and its title, revealed by scrolling
  function chap(s, i, n, p) {
    let k = 0; const kind = kindOf(p);
    const words = esc(s.title).split(/\s+/).map((w) => `<span class="cw" style="--k:${k++}">${w}</span>`).join(" ");
    const im = kind === "visual" ? ((s.blocks || []).flatMap((b) => b.items || (b.src ? [b] : [])).find((x) => x && x.src) || {}).src : "";
    return `<header class="chap" id="sec-${s.key}" data-scrub="chap" style="--nw:${k}">${im ? `<div class="chap-bg" aria-hidden="true"><img src="${esc(im)}" alt="" loading="lazy"></div>` : ""}
      <div class="wrap chap-in"><span class="chap-n" aria-hidden="true">${pad2(i + 1)}</span><div class="chap-t"><p class="label kicker">${kind === "xr" ? "// " : ""}${esc(s.kicker)}</p><h2>${words}</h2></div></div></header>`;
  }
  // How a project's page behaves: ux (calm, screens tilt into place), xr (spatial: HUD, gaze, things to play with), visual (pictures first, full bleed)
  const kindOf = (p) => (p.discipline === "XR" || (p.also || []).includes("XR")) ? "xr" : ["Game", "Visual", "Physical"].includes(p.discipline) ? "visual" : "ux";
  // A live Figma prototype, loaded only when asked for (it's heavy), and only where embedding is allowed
  function protoBlock(p) {
    // Live prototypes stay only on GPay for Apple Watch among the UX projects
    if (p.discipline === "UX" && p.id !== "gpay-wrist") return "";
    if (!p.figma && p.protoFirst && (p.links || [])[0]) { const l = p.links[0];
      return `<section class="section wrap proto" id="sec-prototype" aria-labelledby="pr-h"><div class="section-head" data-reveal><div><span class="label">Prototype</span><h2 id="pr-h">Try it yourself.</h2></div></div>
        <a class="proto-frame proto-out" href="${esc(l.href)}" target="_blank" rel="noopener"><div class="proto-cover">${p.hero || p.cover ? `<img src="${esc(p.hero || p.cover)}" alt="" loading="lazy">` : ""}<span class="proto-cta"><span class="btn">Open the prototype ↗</span><span class="mono">Opens in Figma</span></span></div></a></section>`; }
    if (!p.figma) return "";
    const f = typeof p.figma === "string" ? { url: p.figma } : p.figma;
    return `<section class="section wrap proto" id="sec-prototype" aria-labelledby="pr-h"><div class="section-head" data-reveal><div><span class="label">Live prototype</span><h2 id="pr-h">${esc(f.title || "Try it yourself.")}</h2></div><a class="more" href="${esc(f.open || f.url)}" target="_blank" rel="noopener">Open in Figma ↗</a></div>
      <div class="proto-frame${f.ratio === "phone" ? " phone" : ""}" data-figma="${esc(f.url)}"${f.open ? ` data-open="${esc(f.open)}"` : ""}><div class="proto-cover">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy">` : ""}
        <span class="proto-cta"><button type="button" class="btn" data-proto>Load the live prototype</button><span class="mono">Runs from Figma · takes a few seconds</span></span></div></div></section>`;
  }
  const titleOf = (p, style = "") => p.wordmark ? `<h1 class="wm-h"${style}><img src="${esc(p.wordmark)}" alt="${esc(p.title)}"></h1>` : `<h1${style}>${esc(p.title)}</h1>`;
  /* Every case study opens its sections in its own way. `style` on the case study picks one:
     rail (title stays beside the text), diamond (a double diamond shows the phase), steps (a stepper across the top),
     panel (each section opens on a card), timeline (an editor's ruler and clip), level (a game chapter card),
     slate (a clapperboard), holo (the XR slide). Left out, UX work gets rail and XR work gets holo. */
  const styleOf = (p, c) => c.style || (kindOf(p) === "ux" ? "rail" : "holo");
  const PHASES = ["Discover", "Define", "Ideate", "Design"];
  function phaseMark(c, ph, st) {
    const names = c.phases || PHASES, at = typeof ph === "number" ? ph : -1;
    const cls = (i) => at < 0 ? "all" : i < at ? "done" : i === at ? "now" : "";
    if (st === "diamond") {
      const tri = ["0,36 60,4 60,68", "60,4 120,36 60,68", "120,36 180,4 180,68", "180,4 240,36 180,68"];
      return `<div class="sx-track" role="img" aria-label="${at < 0 ? "The double diamond: " + names.join(", ") : "Phase: " + names[at]}"><svg class="dd" viewBox="-2 0 244 72" aria-hidden="true">${tri.map((t, i) => `<polygon points="${t}" class="${cls(i)}"/>`).join("")}</svg><ol class="dd-l mono" aria-hidden="true">${names.map((x, i) => `<li class="${cls(i)}">${esc(x)}</li>`).join("")}</ol></div>`;
    }
    return `<ol class="stp mono" aria-label="${at < 0 ? "Process" : "Phase: " + names[at]}">${names.map((x, i) => `<li class="${cls(i)}"${i === at ? ' aria-current="step"' : ""}><i aria-hidden="true"></i>${esc(x)}</li>`).join("")}</ol>`;
  }
  // The picture a section opens on (its figure, or its first image)
  const secImg = (s) => { const src = (s.image && s.image.src) || ((((s.blocks || []).find((b) => b.type === "images" && b.items && b.items[0] && b.items[0].src) || {}).items || [])[0] || {}).src; return src ? { src } : null; };
  // Film-making props beside a slate: a lamp, a 360° camera, a waveform, a viewfinder, a script page
  const PROPS = {
    light: '<svg viewBox="0 0 200 200" class="pr-light"><defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#F5CF57" stop-opacity=".75"/><stop offset="1" stop-color="#F5CF57" stop-opacity="0"/></linearGradient></defs><path class="beam" d="M86 70 L200 20 L200 150 L86 104 Z" fill="url(#beam)"/><rect x="34" y="62" width="56" height="50" rx="8" class="body"/><circle cx="90" cy="87" r="20" class="lens"/><path d="M50 112 L42 176 M74 112 L82 176 M62 112 V176 M34 176 H94" class="stand"/><path d="M40 62 V50 H84 V62" class="body"/></svg>',
    cam360: '<svg viewBox="0 0 200 200" class="pr-cam"><rect x="80" y="40" width="40" height="110" rx="14" class="body"/><circle cx="100" cy="72" r="14" class="lens"/><circle cx="100" cy="72" r="6" class="glint"/><rect x="96" y="104" width="8" height="4" rx="2" class="rec"/><path d="M100 150 V184 M80 184 H120" class="stand"/><ellipse cx="100" cy="72" rx="60" ry="18" class="orbit"/></svg>',
    wave: '<svg viewBox="0 0 200 120" class="pr-wave">' + Array.from({ length: 28 }, (_, i) => `<rect x="${6 + i * 6.8}" y="40" width="4" height="40" rx="2" style="--i:${i}"/>`).join("") + "</svg>",
    viewfinder: '<svg viewBox="0 0 200 140" class="pr-vf"><path d="M10 34 V10 H34 M166 10 H190 V34 M190 106 V130 H166 M34 130 H10 V106" class="vf"/><circle cx="100" cy="70" r="6" class="glint"/><path d="M90 70 H70 M110 70 H130 M100 60 V44 M100 80 V96" class="vf"/><text x="16" y="28" class="t">REC</text><circle cx="52" cy="23" r="4" class="rec"/></svg>',
    script: '<svg viewBox="0 0 200 200" class="pr-script"><rect x="46" y="20" width="108" height="150" rx="4" class="body"/><path d="M62 46 H130 M62 58 H120 M80 78 H120 M70 90 H138 M70 100 H128 M80 120 H120 M70 132 H134 M70 142 H120" class="t"/><path d="M128 150 l26 -40 l8 6 l-26 40 z" class="pen"/></svg>',
    poster: '<svg viewBox="0 0 200 200" class="pr-poster"><rect x="50" y="16" width="100" height="150" class="body"/><path d="M62 140 L82 120 L82 100 L102 100 L102 80 L122 80 L122 60 L138 60" class="t"/><path d="M100 166 V186 M80 186 H120" class="stand"/></svg>'
  };
  function secHead(s, i, n, p, c) {
    const st = styleOf(p, c);
    if (st === "holo" || st === "slide") return `${chap(s, i, n, p)}<section class="story-sec">${(s.paras || []).map((t) => `<p>${esc(t)}</p>`).join("")}${s.quote ? `<blockquote class="quote">${esc(s.quote)}</blockquote>` : ""}</section>`;
    let k = 0; const no = pad2(i + 1);
    const words = esc(s.title).split(/\s+/).map((w) => `<span class="tw"><span style="--k:${k++}">${w}</span></span>`).join(" ");
    const kt = `<p class="label kicker"><span class="sx-no mono">${no}</span>${esc(s.kicker)}</p><h2>${words}</h2>`;
    const body = `${(s.paras || []).map((t) => `<p>${esc(t)}</p>`).join("")}${s.quote ? `<blockquote class="quote">${esc(s.quote)}</blockquote>` : ""}`;
    let head = kt;
    if (st === "diamond" || st === "steps") head = `${phaseMark(c, s.phase, st)}<div class="sx-t">${kt}</div>`;
    else if (st === "panel") head = `<span class="sx-big" aria-hidden="true">${no}</span><div class="sx-t"><p class="label kicker">${esc(s.kicker)}</p><h2>${words}</h2></div>`;
    else if (st === "timeline") head = `<div class="tlr" aria-hidden="true" style="--i:${i};--n:${n}"><span class="tlr-tc mono">00:${no}:00</span><i class="tlr-clip mono">${esc(s.kicker)}</i><i class="tlr-head"></i></div><div class="sx-t"><p class="label kicker"><span class="sx-no mono">${no}</span>${esc(s.kicker)}</p><h2>${words}</h2></div>`;
    else if (st === "level") { const im = secImg(s);
      head = `<span class="lv-n" aria-hidden="true">${no}</span><p class="lv-k mono"><i aria-hidden="true"></i>Chapter ${no} · ${esc(s.kicker)}</p><h2>${words}</h2><i class="lv-slash" aria-hidden="true"></i>`;
      if (im) return `<section class="sx sx-level lv-split wide${i % 2 ? " odd" : ""}" id="sec-${s.key}" data-scrub="chap" data-no="${no}" data-k="${esc(s.kicker)}"><div class="lv-art" aria-hidden="true"><img src="${esc(im.src)}" alt="" loading="lazy"></div><div class="wrap sx-in"><header class="sx-h">${head}</header>${body ? `<div class="sx-b">${body}</div>` : ""}</div></section>`; }
    else if (st === "slate" && i > 0) head = `<p class="slate-mini mono" aria-hidden="true"><i></i><b>Sc. ${no}</b><span>${esc(s.kicker)}</span></p>${s.prop && PROPS[s.prop] ? `<div class="prop prop-${esc(s.prop)}" aria-hidden="true">${PROPS[s.prop]}</div>` : ""}<div class="sx-t"><p class="label kicker sr">${esc(s.kicker)}</p><h2>${words}</h2></div>`;
    else if (st === "slate") head = `<div class="slate" aria-hidden="true"><i class="sl-clap"></i><div class="sl-row mono"><span><em>Scene</em><b>${no}</b></span><span><em>Reel</em><b>${esc(s.kicker)}</b></span><span><em>Prod.</em><b>${esc(p.title)}</b></span></div></div>${s.prop && PROPS[s.prop] ? `<div class="prop prop-${esc(s.prop)}" aria-hidden="true">${PROPS[s.prop]}</div>` : ""}<div class="sx-t"><p class="label kicker sr">${esc(s.kicker)}</p><h2>${words}</h2></div>`;
    else if (st === "search") head = `<div class="srch" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span class="srch-q" style="--n:${s.kicker.length}">${esc(s.kicker)}</span><i class="srch-c"></i><span class="srch-f mono">${esc((c.phases || [])[s.phase] || "")}</span></div><div class="sx-t"><p class="label kicker"><span class="sx-no mono">${no}</span>Result</p><h2>${words}</h2></div>`;
    return `<section class="sx sx-${st} wide${i % 2 ? " odd" : ""}${body ? "" : " no-body"}${s.emph ? " sx-emph" : ""}" id="sec-${s.key}" data-scrub="chap" data-no="${no}" data-k="${esc(s.kicker)}"><div class="wrap sx-in"><header class="sx-h">${head}</header>${body ? `<div class="sx-b">${body}</div>` : ""}</div></section>`;
  }
  // A film gets a film's front page: the frame, the title, the tagline, laurels, then synopsis and crew
  function filmHero(p, c) {
    const f = c.film || {}, bg = f.still || p.cover || p.hero;
    return `<section class="film-hero fh-drama" id="sec-overview" data-fh>
        <div class="fh-leader" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="70"/><path d="M100 0V200M0 100H200"/><path class="fh-sweep" d="M100 100 L100 -40 A140 140 0 0 1 100 -40 Z"/></svg><b class="fh-num">3</b><i class="fh-scratch"></i></div>
        <div class="fh-bg" aria-hidden="true">${bg ? `<img src="${esc(bg)}" alt="" style="object-position:${esc(f.focus || p.focus || "50% 50%")}">` : ""}</div>
        <i class="fh-bar t" aria-hidden="true"></i><i class="fh-bar b" aria-hidden="true"></i>
        <div class="wrap fh-in">
          ${f.presents ? `<p class="fh-pres mono">${esc(f.presents)}</p>` : ""}
          <h1 class="fh-title">${esc(p.title)}</h1>
          <p class="fh-tag">${esc(c.headline)}</p>
          ${f.meta ? `<p class="fh-meta mono">${f.meta.map((x) => `<span>${esc(x)}</span>`).join("")}</p>` : ""}
          ${actions(p)}
        </div>
        ${f.laurels ? `<ul class="fh-laurels wrap" role="list">${f.laurels.map((l) => `<li><svg viewBox="0 0 40 64" aria-hidden="true"><path d="M30 60C12 52 6 36 12 8M12 8c4 4 6 9 5 14M10 20c5 2 8 6 9 11M10 32c5 1 9 4 11 9M13 43c5 0 9 3 12 7"/></svg><span><b>${esc(l.t)}</b><em>${esc(l.s)}</em></span><svg class="r" viewBox="0 0 40 64" aria-hidden="true"><path d="M30 60C12 52 6 36 12 8M12 8c4 4 6 9 5 14M10 20c5 2 8 6 9 11M10 32c5 1 9 4 11 9M13 43c5 0 9 3 12 7"/></svg></li>`).join("")}</ul>` : ""}
      </section>
      <section class="wrap film-syn" aria-label="Synopsis and crew">
        <div class="fs-syn"><span class="label">Synopsis</span><p class="fs-lead">${esc(c.subhead)}</p>${c.tldr.map((t) => `<p><b>${esc(t.label)}.</b> ${esc(t.text)}</p>`).join("")}</div>
        <dl class="fs-crew">${[["Directed, shot and cut by", p.team], ["My part", p.role], ["Guided by", p.guide], ["Made at", p.context + (p.note ? " · " + p.note : "")], ["Shot in", p.duration], ["Tools", p.tools]].filter(([, v]) => v).map(([l, v]) => `<div><dt class="mono">${l}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      </section>`;
  }
  // Every case study ends the same way: why it was done, how it was solved, how it ended (and what was hard, if the case study says)
  const autoConcl = (c) => !c.sections.some((s) => s.key === "conclusion") && (c.conclusion || (c.tldr && c.tldr.length >= 3));
  function conclusionBlock(p, c, i, n) {
    const t = c.tldr || [], k = c.conclusion || {};
    const rows = [["Why it was done", k.why || (t[0] || {}).text], ["How it was solved", k.how || (t[1] || {}).text], ["How it ended", k.ended || (t[2] || {}).text]].filter(([, v]) => v);
    return `${secHead({ key: "conclusion", kicker: "Conclusion", title: k.title || "Why, how, and how it ended.", paras: [] }, i, n, p, c)}
      <div class="blk wide"><div class="wrap"><div class="concl">${rows.map(([l, v], j) => `<article class="concl-c" data-reveal style="--i:${j}"><span class="mono">${pad2(j + 1)}</span><h4>${esc(l)}</h4><p>${esc(v)}</p></article>`).join("")}</div>
        ${k.hard ? `<div class="concl-hard" data-reveal><span class="label">What was hard</span><ul>${k.hard.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</div></div>`;
  }
  // A laptop, front and centre, running the prototype. The lid opens on arrival; the workspace names underneath switch the screen.
  function mbp(items, p) {
    return `<div class="mbp" data-mbp>
      <div class="mbp-glow" aria-hidden="true"></div>
      <div class="mbp-seg" role="tablist" aria-label="Workspaces">${items.map((x, i) => `<button type="button" role="tab" data-mbp-go="${i}" aria-selected="${!i}">${esc(x.label)}</button>`).join("")}</div>
      <div class="mbp-lid"><div class="mbp-scr"><i class="mbp-notch" aria-hidden="true"></i>${items.map((x, i) => `<img class="${i ? "" : "on"}" src="${esc(x.img)}" alt="${esc(p.title)}: ${esc(x.label)}"${i ? ' loading="lazy"' : ""}>`).join("")}</div></div>
      <div class="mbp-base" aria-hidden="true"><i></i></div>
    </div>`;
  }
  function mbps() {
    $$("[data-mbp]").forEach((m) => {
      const ims = $$(".mbp-scr img", m), bs = $$("[data-mbp-go]", m), n = ims.length; let cur = 0, t;
      const show = (k) => { cur = (k + n) % n; ims.forEach((im, i) => im.classList.toggle("on", i === cur)); bs.forEach((b, i) => b.setAttribute("aria-selected", i === cur)); };
      const loop = () => { clearTimeout(t); if (!reduced) t = setTimeout(() => { if (!m.isConnected) return; show(cur + 1); loop(); }, 3600); };
      bs.forEach((b, i) => b.addEventListener("click", () => { show(i); haptic("tick"); clearTimeout(t); t = setTimeout(loop, 9000); }));
      requestAnimationFrame(() => setTimeout(() => m.classList.add("open"), reduced ? 0 : 250));
      loop(); cleanup.push(() => clearTimeout(t));
    });
  }
  /* ---------- REVEN VR: a game's front end, not a case study template. The gates open, the weapons come to you,
     then the park is walked location by location. Clips are cut from the trailer. ---------- */
  const RV = "assets/video/reven/", RVI = "assets/img/projects/reven-vr/";
  // The weapons are the game's own: a katana and an axe, as images with transparent backgrounds
  const rvKatana = `<img class="rv-katana" src="assets/img/projects/reven-vr/katana.webp" alt="" decoding="async">`;
  const rvAxe = `<img class="rv-axe" src="assets/img/projects/reven-vr/axe.webp" alt="" decoding="async">`;
  function rvVid(name, cls = "") { return `<video class="rv-v ${cls}" data-src="${RV}${name}.mp4" poster="${RV}${name}.webp" muted loop playsinline preload="none"></video>`; }
  function revenPage(p, c) {
    const lines = c.storyLines || [];
    const locs = c.locations || [];
    return `<main id="main" class="rv" data-rv>
      <section class="rv-gate" data-rv-gate aria-label="${esc(p.title)}">
        <div class="rv-bg">${`<video class="rv-v on" src="${RV}gate.mp4" poster="${RV}gate.webp" muted loop playsinline autoplay></video>`}<video class="rv-v rv-tv" data-rv-tv data-tsrc="${RV}trailer.mp4" muted playsinline preload="none"></video></div>
        <div class="rv-fog" aria-hidden="true"></div>
        <div class="rv-leaves" aria-hidden="true"><span class="rv-leaf l"><i class="rv-sign">No weapons<br>allowed</i></span><span class="rv-leaf r"></span></div>
        <div class="rv-arms" aria-hidden="true"><span class="rv-arm rk">${rvKatana}</span><span class="rv-arm ra">${rvAxe}</span></div>
        <div class="rv-title">
          <span class="rv-k">SDR Studios presents · Chapter 1</span>
          <h1 class="rv-logo"><span><img src="${RVI}logo.webp" alt="Reven" decoding="async"></span></h1>
          <p class="rv-tag">${esc(c.headline)}</p>
        </div>
        <button type="button" class="rv-replay" data-rv-replay>Open the gates again</button>
        <a class="rv-down" href="#p-${p.id}" data-rv-down>Enter the park<i aria-hidden="true"></i></a>
        <div class="rv-tctl" data-rv-tctl><span class="rv-tnow"><i aria-hidden="true"></i>Now playing · Official trailer</span><button type="button" class="rv-trl" data-rv-sound aria-pressed="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><path class="w" d="M11.5 5.5a3.5 3.5 0 0 1 0 5M13.5 3.5a6.5 6.5 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span>Sound on</span></button><button type="button" class="rv-skip" data-rv-skip>Skip</button><span class="rv-tbar" aria-hidden="true"><i></i></span></div>
        <div class="rv-flash" aria-hidden="true"></div>
      </section>

      <a class="rv-glimpse" href="https://www.youtube.com/watch?v=${esc(c.gameplayYt || "")}" target="_blank" rel="noopener" data-reveal>
        <span class="rv-g-rec" aria-hidden="true"></span><span class="rv-g-k">Gameplay glimpse</span><b>See it played, in the headset.</b><span class="rv-g-go">Watch on YouTube<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5"/></svg></span>
      </a>

      <section class="rv-brief wrap" aria-label="Mission">
        <div class="rv-hud"><span class="rv-hud-k">Mission briefing</span>${c.tldr.map((t, i) => `<div class="rv-obj" data-reveal style="--i:${i}"><b>${esc(["The problem", "The plan", "Cleared"][i] || t.label)}</b><p>${esc(t.text)}</p></div>`).join("")}</div>
      </section>

      <section class="rv-story" data-rv-story style="--n:${lines.length}" aria-label="The story">
        <div class="rv-pin">${rvVid("boss", "rv-full")}<div class="rv-shade"></div>
          <span class="rv-chip">The story</span>
          <div class="rv-cuts" aria-hidden="true">${lines.map((l, i) => `<figure class="rv-cut" data-i="${i}"><img src="${RVI}previz.webp" alt="" loading="lazy" style="${(c.cutCrops || [])[i] || ""}"><figcaption>Cutscene ${pad2(i + 1)}</figcaption><i class="rv-cut-rec"></i></figure>`).join("")}</div>
          <div class="rv-subs">${lines.map((l, i) => `<p class="rv-sub" data-i="${i}"><span>${esc(l)}</span></p>`).join("")}</div>
          <div class="rv-bar" aria-hidden="true"><i></i></div>
        </div>
      </section>

      <section class="rv-files wrap" aria-label="Storyboard and previs">
        <div class="rv-h"><span class="rv-slash">Before a single model</span><h2>Every beat drawn first.</h2><p>${esc((c.sections.find((s) => s.key === "narrative") || {}).blocks ? "The story was boarded shot by shot, then pre-visualised, before anything was built in Unity." : "")}</p></div>
        <div class="rv-pins">
          <figure class="rv-file f1" data-reveal><img src="${RVI}storyboard.webp" alt="Storyboard of the story's key beats" loading="lazy"><figcaption>Storyboard · key beats</figcaption></figure>
          <figure class="rv-file f2" data-reveal><img src="${RVI}previz.webp" alt="Pre-visualisation of the cutscenes" loading="lazy"><figcaption>Previs · cutscenes</figcaption></figure>
        </div>
      </section>

      <section class="rv-park" data-rv-park style="--n:${locs.length}" aria-label="The park">
        <div class="rv-pin rv-park-in">
          <div class="rv-screen">${locs.map((l, i) => `<div class="rv-loc-v${i ? "" : " on"}" data-i="${i}">${rvVid(l.clip)}</div>`).join("")}<span class="rv-rec" aria-hidden="true"></span>
            <div class="rv-mini" aria-hidden="true"><img src="${RVI}env-map.webp" alt="">${locs.map((l, i) => `<i class="rv-pin-dot${i ? "" : " on"}" data-i="${i}" style="left:${(l.map || [50, 50])[0]}%;top:${(l.map || [50, 50])[1]}%"></i>`).join("")}<span>Map</span></div></div>
          <div class="rv-park-copy"><span class="rv-chip">The park</span><h2>An amusement park in the mafia's grip.</h2>
            <ol class="rv-locs">${locs.map((l, i) => `<li class="${i ? "" : "on"}" data-i="${i}"><span class="rv-n">${pad2(i + 1)}</span><div><b>${esc(l.name)}</b><p>${esc(l.text)}</p></div></li>`).join("")}</ol>
          </div>
        </div>
      </section>

      <section class="rv-vision wrap" aria-label="The high-fidelity vision">
        <div class="rv-h"><span class="rv-slash">The vision</span><h2>Built in Unity. Imagined in Unreal.</h2><p>The playable chapter is built in Unity. These are AI concept renders of the same world at the fidelity a full production would aim for: wet asphalt, neon, and the mafia's men everywhere you look.</p></div>
        <div class="rv-vgrid">${[["render-park", "The park at night", "Rides, tents and the circus arena, held by the mafia"], ["render-plaza", "The plaza", "Where the first wave closes in"], ["render-street", "The midway strip", "Bars and cafés, every doorway watched"], ["render-lair", "The boss's tower", "The last stop, and the boss's men at the door"]].map(([f, t, d], i) => `<figure class="rv-vr v${i}" data-reveal style="--i:${i}"><img src="${RVI}${f}.webp" alt="AI concept render: ${esc(t)}" loading="lazy"><figcaption><span class="rv-vr-tag">AI concept render</span><b>${esc(t)}</b><span>${esc(d)}</span></figcaption></figure>`).join("")}</div>
      </section>

      <section class="rv-arsenal" aria-label="Weapons">
        <div class="rv-bg">${rvVid("weapons", "rv-full")}</div><div class="rv-shade"></div>
        <div class="wrap rv-ars-head"><div class="rv-h"><span class="rv-slash">Summon</span><h2>Press X for the axe. A for the katana.</h2><p>${esc(((c.sections.find((s) => s.key === "mechanics") || {}).paras || [""])[0])}</p></div></div>
        <div class="rv-hands2" data-rv-hands role="button" tabindex="0" aria-pressed="false" aria-label="Your hands, holding Quest controllers. Press to summon the axe and the katana.">
          ${[["l", 39.4, 71.4, "Axe", "heavy · slow · hits harder"], ["r", 67, 78.5, "Katana", "light · fast · reaches further"]].map(([k, gx, gy, w, d]) => `<div class="rv-h2 ${k}" style="--gx:${gx}%;--gy:${gy}%">
            <img class="rv-l-blade" src="${RVI}hold-${k}-blade.webp" alt="" loading="lazy" decoding="async"><img class="rv-l-arm" src="${RVI}hold-${k}-arm.webp" alt="" loading="lazy" decoding="async"><img class="rv-l-ctl" src="${RVI}hold-${k}-ctl.webp" alt="" loading="lazy" decoding="async">
            <span class="rv-h2-tag"><b>${w}</b>${d}</span></div>`).join("")}
          <span class="rv-h2-cue" aria-hidden="true"><span class="o"><i>X</i><i>A</i>Tap to summon</span><span class="c">Tap to put them away</span></span>
        </div>
        <div class="wrap rv-ars-foot"><figure class="rv-inhand" data-reveal><img src="${RVI}mechanics.webp" alt="Katana and axe in hand" loading="lazy"><figcaption>In hand, in the headset</figcaption></figure></div>
      </section>

      <section class="rv-horde" aria-label="Enemies">
        <div class="rv-bg">${rvVid("horde", "rv-full")}</div><div class="rv-shade"></div>
        <div class="wrap rv-horde-in"><h2 class="rv-big" data-reveal><span>They see you.</span><span>They charge.</span><span>They surround you.</span></h2>
          <p data-reveal>${esc(((c.sections.find((s) => s.key === "dynamics") || {}).paras || ["", ""])[1])}</p>
          <figure class="rv-file f3" data-reveal><img src="${RVI}dynamics.webp" alt="Enemies charge, surround and close in" loading="lazy"><figcaption>Enemy AI · charge, surround, close in</figcaption></figure></div>
      </section>

      <section class="rv-ui wrap" aria-label="Game UI">
        <div class="rv-h"><span class="rv-slash">Game UI</span><h2>A menu that stays in the dark.</h2><p>${esc(((c.sections.find((s) => s.key === "ui") || {}).paras || [""])[0])}</p></div>
        <div class="rv-monitor" data-reveal><img src="${RVI}ui.webp" alt="Start menu and the controls screen" loading="lazy"></div>
      </section>

      <section class="rv-cine" id="rv-watch" aria-label="Trailer and gameplay" data-rv-cine>
        <div class="rv-bg">${rvVid("arena", "rv-full")}</div><div class="rv-shade"></div>
        <div class="rv-cine-in wrap">
          <div class="rv-cmenu" data-reveal>
            <span class="rv-slash">The films</span><h2>Press play.</h2>
            <ol class="rv-clist" role="list">${[["Official trailer", c.trailerYt, "0:57", "Watch"], ["Gameplay walkthrough", c.gameplayYt, "", "Play"]].filter(([, yt]) => yt).map(([label, yt, len, verb], i) => `
              <li><button type="button" class="rv-ci${i ? "" : " on"}" data-cine="${esc(yt)}" data-label="${esc(label)}" aria-pressed="${!i}"><span class="rv-cn">${pad2(i + 1)}</span><span class="rv-ct"><b>${esc(label)}</b><em>${verb}${len ? " · " + len : ""}</em></span><i aria-hidden="true">▶</i></button></li>`).join("")}</ol>
            <p class="rv-chint mono">Pick a film · press play on the screen</p>
          </div>
          <div class="rv-cscreen" data-reveal><i class="rv-ccorner tl"></i><i class="rv-ccorner tr"></i><i class="rv-ccorner bl"></i><i class="rv-ccorner br"></i>
            <div class="rv-screen" data-cine-screen><button type="button" class="rv-yt" data-rv-yt="${esc(c.trailerYt)}" aria-label="Play Official trailer"><img src="https://i.ytimg.com/vi/${esc(c.trailerYt)}/maxresdefault.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='${RV}trailer.webp'"><span class="rv-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></button></div>
            <div class="rv-cbar"><span class="rv-crec"><i></i>REC</span><b data-cine-title>Official trailer</b><span class="mono">REVEN VR · 2025</span></div></div>
        </div>
      </section>


      <section class="rv-end" aria-label="Credits">
        <div class="rv-bg">${rvVid("title", "rv-full")}</div><div class="rv-shade"></div>
        <div class="rv-end-in wrap">
          <div class="rv-clear" data-reveal>
            <span class="rv-stamp">Chapter 1<b>Cleared</b></span>
            <h2>Thanks for playing.</h2>
            <p>${esc(c.headline)}</p>
            <div class="rv-acts"><button type="button" class="btn rv-again" data-rv-again>Play the intro again</button></div>
          </div>
          <div class="rv-credits" data-reveal aria-label="Credits">
            <div class="rv-cr-h"><img src="${RVI}logo.webp" alt="Reven" loading="lazy"><span>SDR Studios</span></div>
            <dl class="rv-cr-list">${[["Made by", S.owner.name], ["Role", p.role], ["Team", p.team], ["Made at", p.context], ["Year", p.year], ["Built with", p.tools], ["Status", p.status]].filter(([, v]) => v).map(([k, v]) => `<div class="rv-cr"><dt>${esc(k)}</dt><i aria-hidden="true"></i><dd>${esc(v)}</dd></div>`).join("")}</dl>
          </div>
        </div>
      </section>
      <div style="margin-top:0">${pager(p)}</div>
    </main>`;
  }
  function revenFx() {
    const root = $("[data-rv]"); if (!root) return;
    const gate = $("[data-rv-gate]", root);
    // After the gate intro, the trailer takes over the hero: muted until asked, with a skip and a progress line
    const tv = $("[data-rv-tv]", gate), snd = $("[data-rv-sound]", gate), tbar = $(".rv-tbar i", gate); let tvT = 0, gateSeen = true;
    const stopTv = () => { clearTimeout(tvT); gate.classList.remove("trl-on"); if (tv) tv.pause(); };
    const startTv = () => { if (!tv || reduced) return; if (!tv.src) tv.src = tv.dataset.tsrc; try { tv.currentTime = 0; } catch (e) {} gate.classList.add("trl-on"); if (gateSeen) tv.play().catch(() => gate.classList.remove("trl-on")); };
    if (tv) {
      tv.addEventListener("timeupdate", () => { if (tbar && tv.duration) tbar.style.width = (tv.currentTime / tv.duration * 100) + "%"; });
      tv.addEventListener("ended", () => { stopTv(); tv.muted = true; snd && (snd.setAttribute("aria-pressed", "false"), $("span", snd).textContent = "Sound on"); });
      snd && snd.addEventListener("click", () => { tv.muted = !tv.muted; snd.setAttribute("aria-pressed", String(!tv.muted)); $("span", snd).textContent = tv.muted ? "Sound on" : "Mute"; if (tv.paused) tv.play().catch(() => {}); haptic("tick"); });
      const sk = $("[data-rv-skip]", gate); sk && sk.addEventListener("click", () => { stopTv(); haptic("tick"); });
      if ("IntersectionObserver" in window) { const gio = new IntersectionObserver(([e]) => { gateSeen = e.isIntersecting; if (!gate.classList.contains("trl-on")) return; if (gateSeen) tv.play().catch(() => {}); else tv.pause(); }, { threshold: .25 }); gio.observe(gate); cleanup.push(() => gio.disconnect()); }
      cleanup.push(() => { clearTimeout(tvT); tv.pause(); tv.removeAttribute("src"); });
    }
    const play = () => { stopTv(); gate.classList.remove("open"); void gate.offsetWidth; requestAnimationFrame(() => gate.classList.add("open")); tvT = setTimeout(startTv, 3900); };
    if (reduced) gate.classList.add("open", "still"); else setTimeout(play, 250);
    const rp = $("[data-rv-replay]", root); rp && rp.addEventListener("click", () => { haptic("tick"); play(); });
    const ag = $("[data-rv-again]", root); ag && ag.addEventListener("click", () => { goTo(0); setTimeout(play, 700); });
    const dn = $("[data-rv-down]", root); dn && dn.addEventListener("click", (e) => { e.preventDefault(); goTo($(".rv-brief", root)); });
    // clips load and play only while on screen
    const vs = $$("video[data-src]", root);
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => { const v = en.target;
      if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduced) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: "200px 0px" }) : null;
    vs.forEach((v) => io ? io.observe(v) : (v.src = v.dataset.src));
    // pinned scenes: progress through subtitles and park locations
    // Each film plays in its own screen: a YouTube embed where the host allows it, YouTube itself where it doesn't
    const playYt = (b) => { const id = b.dataset.rvYt; if (EMBED_OK) b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(b.getAttribute("aria-label") || "Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; else window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"); haptic("press"); };
    const bindYt = () => $$("[data-rv-yt]", root).forEach((b) => { if (!b._b) { b._b = 1; b.addEventListener("click", () => playYt(b)); } });
    bindYt();
    // The films: a game-style menu beside one big screen
    { const cine = $("[data-rv-cine]", root); if (cine) { const scr = $("[data-cine-screen]", cine), tt = $("[data-cine-title]", cine), items = $$("[data-cine]", cine);
      const load = (b) => { items.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); const id = b.dataset.cine; tt.textContent = b.dataset.label;
        scr.innerHTML = `<button type="button" class="rv-yt" data-rv-yt="${esc(id)}" aria-label="Play ${esc(b.dataset.label)}"><img src="https://i.ytimg.com/vi/${esc(id)}/maxresdefault.jpg" alt="" onload="if(this.naturalWidth<200&&!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg'}"><span class="rv-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></button>`; bindYt(); };
      items.forEach((b) => { b.addEventListener("click", () => { if (b.classList.contains("on")) { const y = $("[data-rv-yt]", scr); if (y) playYt(y); } else { load(b); haptic("tick"); } }); b.addEventListener("mouseenter", () => { if (!$("iframe", scr)) load(b); }); }); } }
    const hands = $("[data-rv-hands]", root);
    if (hands) {
      // The hands come up holding the controllers; press, and the controllers give way to the axe and the katana
      const flip = () => { const on = !hands.classList.contains("armed"); hands.classList.toggle("armed", on); hands.setAttribute("aria-pressed", on ? "true" : "false"); haptic(on ? "heavy" : "tick"); };
      hands.addEventListener("click", flip);
      hands.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
      if ("IntersectionObserver" in window) { const hio = new IntersectionObserver(([e]) => { if (e.isIntersecting) hands.classList.add("up"); }, { threshold: .3 }); hio.observe(hands); cleanup.push(() => hio.disconnect()); } else hands.classList.add("up");
    }
    const story = $("[data-rv-story]", root), park = $("[data-rv-park]", root);
    const prog = (el) => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(.999, -r.top / Math.max(1, el.offsetHeight - innerHeight))); };
    const upd = () => {
      if (story) { const t = prog(story), subs = $$(".rv-sub", story), k = Math.floor(t * subs.length); subs.forEach((s, i) => { s.classList.toggle("on", i === k); s.classList.toggle("past", i < k); }); $$(".rv-cut", story).forEach((f, i) => f.classList.toggle("on", i === k)); story.style.setProperty("--t", t.toFixed(3)); }
      if (park) { const t = prog(park), li = $$(".rv-locs li", park), k = Math.floor(t * li.length);
        li.forEach((l, i) => l.classList.toggle("on", i === k)); $$(".rv-pin-dot", park).forEach((d, i) => d.classList.toggle("on", i === k));
        $$(".rv-loc-v", park).forEach((v, i) => { const on = i === k; if (v.classList.contains("on") !== on) { v.classList.toggle("on", on); const vid = $("video", v); if (vid) { if (on) { if (!vid.src) vid.src = vid.dataset.src; vid.currentTime = 0; vid.play().catch(() => {}); } else vid.pause(); } } }); }
    };
    onScroll(upd); addEventListener("resize", upd); cleanup.push(() => { io && io.disconnect(); removeEventListener("resize", upd); }); upd();
    $$(".rv-locs li", root).forEach((l) => l.addEventListener("click", () => { if (!park) return; const i = +l.dataset.i, n = $$(".rv-locs li", park).length; goTo(park.getBoundingClientRect().top + (lenis ? lenis.scroll : scrollY) + (i + .5) / n * (park.offsetHeight - innerHeight)); }));
  }
  /* Act changes. A full-width band that marks the moment a story turns: research ends and the problem is named,
     or the problem is set and the answer begins. kind picks the colour: research, problem, solution, outcome. */
  const ACT_IC = {
    research: '<svg viewBox="0 0 48 48"><circle cx="21" cy="21" r="13"/><path d="M31 31l11 11"/></svg>',
    problem: '<svg viewBox="0 0 48 48"><path d="M24 5L45 42H3z"/><path d="M24 19v11M24 35v1"/></svg>',
    solution: '<svg viewBox="0 0 48 48"><path d="M24 4l5 14 15 1-12 9 4 15-12-8-12 8 4-15-12-9 15-1z"/></svg>',
    outcome: '<svg viewBox="0 0 48 48"><path d="M8 25l10 10L40 13"/></svg>',
    film: '<svg viewBox="0 0 48 48"><rect x="5" y="12" width="38" height="26" rx="3"/><path d="M5 20h38M13 12l-4 8M23 12l-4 8M33 12l-4 8"/></svg>'
  };
  function actBand(a) { if (!a) return ""; const k = a.kind || "problem";
    return `<section class="act act-${k}" data-act aria-label="${esc(a.word)}"><div class="act-in wrap">
      <span class="act-n" aria-hidden="true">${esc(a.n || "")}</span>
      <div class="act-t"><span class="act-k"><span class="act-ic" aria-hidden="true">${ACT_IC[k] || ACT_IC.problem}</span>${esc(a.label || ({ research: "Research", problem: "The turn", solution: "The answer", outcome: "The outcome", film: "Act" })[k])}</span>
        <h2 class="act-w">${esc(a.word)}</h2>${a.line ? `<p class="act-l">${esc(a.line)}</p>` : ""}</div>
      ${a.from ? `<p class="act-from"><span>${esc(a.from)}</span><i aria-hidden="true"></i><b>${esc(a.word.replace(/\.$/, ""))}</b></p>` : ""}
    </div><span class="act-sweep" aria-hidden="true"></span></section>`; }
  /* Atelier XR flow, drawn until the headset screens exist: one room (a window, a sofa, a lamp) in the project's
     peach and violet, with what each step adds on top of it. */
  // Line icons for the four hand gestures
  const GEST_IC = {
    palm: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 17V9.5a1.6 1.6 0 0 1 3.2 0V15M12.2 15V7a1.6 1.6 0 0 1 3.2 0v8M15.4 15V8a1.6 1.6 0 0 1 3.2 0v8M18.6 16v-5a1.6 1.6 0 0 1 3.2 0v8.5c0 4.6-3 7.5-7 7.5-3 0-4.6-1.4-6.2-4L5.6 19a1.6 1.6 0 0 1 2.6-1.8L9 18"/><circle cx="16" cy="3.5" r="1.4"/></svg>`,
    swipe: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 20v-9a1.6 1.6 0 0 1 3.2 0v6M16.2 17v-2a1.6 1.6 0 0 1 3.2 0v2.4M19.4 17.4v-1a1.6 1.6 0 0 1 3.2 0v4.1c0 4-2.6 6.5-6.2 6.5-2.6 0-4-1.2-5.4-3.5L9 20.3a1.5 1.5 0 0 1 2.4-1.7L13 20"/><path d="M4 7h9M7 4 4 7l3 3M28 7h-9M25 4l3 3-3 3"/></svg>`,
    grab: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 18.5c0-2 1.4-3 3-3h6.5a2 2 0 0 1 0 4H14M11 15.5V13a2 2 0 0 1 4 0v2.5M15 15.5V12.5a2 2 0 0 1 4 0v3.8M19 16.3V14a2 2 0 0 1 4 0v5.5c0 4.2-2.8 7-6.8 7H14c-3.4 0-6-2.6-6-6"/><path d="M3 6h7v5H3zM22 4h7v5h-7z"/><path d="M11 8.5h7.5M16 6l2.5 2.5L16 11"/></svg>`,
    frame: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 12V5h7M29 20v7h-7"/><path d="M5 5.5 9.5 10M27 26.5 22.5 22"/><rect x="9" y="10" width="14" height="12" rx="1.5"/><circle cx="16" cy="16" r="2.6"/></svg>`
  };
  // A film at the top of a case study, with sound and its own controls
  function heroFilm(f, p) {
    return `<figure class="cs-film" data-hfilm><video src="${esc(f.src)}"${f.poster || p.cover ? ` poster="${esc(f.poster || p.cover)}"` : ""} playsinline preload="metadata" aria-label="${esc(f.label || p.title + " film")}"></video>
      <button type="button" class="cf-play" aria-label="${esc(f.label || "Play the film")}"><span class="cf-ic" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span><b>${esc(f.label || "Play the film")}</b><span class="mono cf-d">${esc(f.length || "")}</span></button>
      ${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ""}</figure>`;
  }
  function heroFilms() {
    $$("[data-hfilm]").forEach((fg) => { const v = $("video", fg), b = $(".cf-play", fg);
      const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;
      v.addEventListener("loadedmetadata", () => { const d = $(".cf-d", fg); if (d && !d.textContent && isFinite(v.duration)) d.textContent = fmt(v.duration); });
      b.addEventListener("click", () => { fg.classList.add("on"); v.controls = true; v.currentTime = 0; v.muted = false; const pr = v.play(); pr && pr.catch(() => {}); });
      v.addEventListener("ended", () => { fg.classList.remove("on"); v.controls = false; });
    });
  }
  // Comic reader
  function comics() {
    $$("[data-comic]").forEach((c) => {
      const n = +getComputedStyle(c).getPropertyValue("--n") || 1, sp = $(".cm-spread", c), at = $(".cm-at", c), dots = $$(".cm-dots button", c);
      const wide = () => c.clientWidth >= 760;
      const views = () => { if (!wide()) return Array.from({ length: n }, (_, k) => [k]); const v = [[0]]; for (let k = 1; k < n; k += 2) v.push(k + 1 < n ? [k, k + 1] : [k]); return v; };
      let page = 0, dir = 1;
      const draw = () => { const V = views(), vi = V.findIndex((v) => v.includes(page)), v = V[vi];
        sp.className = "cm-spread" + (v.length > 1 ? " two" : "") + (dir > 0 ? " fwd" : " back");
        sp.innerHTML = v.map((k) => `<i class="cm-pg" role="img" aria-label="${k ? "Page " + k : "Cover"}" style="--k:${k};background-image:url('${esc(c.dataset.src)}')"></i>`).join("");
        at.textContent = v.map((k) => (k ? k : "Cover")).join("–") + (v[0] ? ` / ${n - 1}` : "");
        dots.forEach((d) => { const on = v.includes(+d.dataset.p); d.classList.toggle("on", on); d.setAttribute("aria-selected", on); });
        $$(".cm-go, .cm-hit", c).forEach((b) => { b.disabled = (+b.dataset.go < 0 && vi === 0) || (+b.dataset.go > 0 && vi === V.length - 1); }); };
      const go = (d) => { const V = views(), vi = V.findIndex((v) => v.includes(page)), ni = Math.max(0, Math.min(V.length - 1, vi + d)); if (ni === vi) return; dir = d; page = V[ni][0]; draw(); haptic("tick"); };
      let swiped = false;
      c.addEventListener("click", (e) => { if (swiped) { swiped = false; return; } const g = e.target.closest("[data-go]"); if (g) { go(+g.dataset.go); return; } const d = e.target.closest("[data-p]"); if (d) { dir = +d.dataset.p >= page ? 1 : -1; page = +d.dataset.p; draw(); } });
      let x0 = null; const view = $(".cm-view", c);
      view.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); view.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { swiped = true; go(e.clientX < x0 ? 1 : -1); setTimeout(() => { swiped = false; }, 400); } x0 = null; });
      c.tabIndex = 0; c.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
      let w0 = wide(); const ro = new ResizeObserver(() => { if (wide() !== w0) { w0 = wide(); draw(); } }); ro.observe(c); cleanup.push(() => ro.disconnect());
      draw();
    });
  }
  // The gesture deck: one video, played chapter by chapter; tabs show progress and jump
  function gestures() {
    $$("[data-gest]").forEach((g) => {
      const v = $("video", g), tabs = $$(".gs-t", g), txt = $(".gs-txt", g), num = $(".gs-cap .mono", g);
      let texts = []; try { texts = JSON.parse($(".gs-data", g).textContent); } catch (e) {}
      let cur = 0, seen = false;
      const rng = (i) => [+tabs[i].dataset.from, +tabs[i].dataset.to];
      const set = (i, seek) => { cur = i; tabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", k === i); if (k !== i) t.style.setProperty("--p", k < i ? 1 : 0); });
        txt.textContent = texts[i] || ""; num.textContent = pad2(i + 1); if (seek) { try { v.currentTime = rng(i)[0] + 0.02; } catch (e) {} } };
      const play = () => { const pr = v.play(); pr && pr.catch(() => {}); };
      v.addEventListener("timeupdate", () => { const [a, z] = rng(cur), t = v.currentTime;
        if (t < a - 0.3 || t > z + 0.3) { let k = tabs.findIndex((_, i) => { const [x, y] = rng(i); return t >= x && t < y; }); if (k >= 0 && k !== cur) set(k); return; }
        tabs[cur].style.setProperty("--p", Math.min(1, Math.max(0, (t - a) / (z - a))));
        if (t >= z - 0.05) { const n = (cur + 1) % tabs.length; set(n, n === 0); } });
      v.addEventListener("ended", () => { set(0, true); if (seen) play(); });
      g.addEventListener("click", (e) => { const t = e.target.closest(".gs-t"); if (!t) return; set(+t.dataset.i, true); play(); haptic("tick"); });
      const io = new IntersectionObserver((es) => es.forEach((en) => { seen = en.isIntersecting; if (seen && !matchMedia("(prefers-reduced-motion: reduce)").matches) play(); else v.pause(); }), { threshold: 0.35 });
      io.observe(v);
    });
  }
  function atelierScene(step) {
    const curtain = (fill) => `<g class="as-curt">${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${118 + k * 22} 58 q 6 90 -4 170 h 22 q 10 -80 4 -170 z" fill="${fill}" opacity="${.85 - (k % 2) * .18}"/>`).join("")}<rect x="112" y="52" width="150" height="7" rx="3" fill="#7A5A8C"/></g>`;
    const room = `<rect width="480" height="300" fill="url(#asWall)"/><rect y="228" width="480" height="72" fill="url(#asFloor)"/>
      <rect x="120" y="60" width="136" height="150" rx="4" fill="url(#asSky)" stroke="#fff" stroke-width="6"/><path d="M188 60v150M120 135h136" stroke="#fff" stroke-width="5"/>
      <rect x="292" y="168" width="150" height="56" rx="16" fill="#E9DDF2"/><rect x="300" y="150" width="134" height="34" rx="14" fill="#F3EAF8"/><rect x="302" y="222" width="8" height="12" fill="#C8B6D6"/><rect x="424" y="222" width="8" height="12" fill="#C8B6D6"/>
      <path d="M66 90v138" stroke="#C7B39A" stroke-width="3"/><path d="M46 86h40l-8-20H54z" fill="#F7D9B5"/><ellipse cx="66" cy="230" rx="22" ry="4" fill="#E2D1C0"/>`;
    const defs = `<defs><linearGradient id="asWall" x2="0" y2="1"><stop offset="0" stop-color="#FBEFE6"/><stop offset="1" stop-color="#F2E2EC"/></linearGradient><linearGradient id="asFloor" x2="0" y2="1"><stop offset="0" stop-color="#E9D7C6"/><stop offset="1" stop-color="#DCC6B4"/></linearGradient>
      <linearGradient id="asSky" x2="0" y2="1"><stop offset="0" stop-color="#CFE3F7"/><stop offset="1" stop-color="#F7E6D2"/></linearGradient><linearGradient id="asNight" x2="0" y2="1"><stop offset="0" stop-color="#2B2950"/><stop offset="1" stop-color="#5B4A7A"/></linearGradient>
      <pattern id="asPat" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#E07A4F"/><circle cx="7" cy="7" r="3" fill="#F6C1A0"/></pattern></defs>`;
    const glass = (x, y, w, h, inner) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="rgba(255,255,255,.72)" stroke="#fff"/>${inner}</g>`;
    const sw = ["#E07A4F", "#7A5A8C", "#4F7FD0", "#E8B04B", "#5FA88A", "#C9536B", "#9CA3AF", "#F2C6A0"];
    let over = "";
    if (step === "scan") over = `<g class="as-mesh" stroke="#4F7FD0" stroke-width="1" fill="none" opacity=".85">${Array.from({ length: 12 }, (_, k) => `<path d="M0 ${228 + k * 6} H480"/>`).join("")}${Array.from({ length: 13 }, (_, k) => `<path d="M${240 + (k - 6) * 22} 228 L${240 + (k - 6) * 60} 300"/>`).join("")}</g>
      <rect x="114" y="54" width="148" height="162" rx="6" fill="rgba(79,127,208,.12)" stroke="#4F7FD0" stroke-width="2" stroke-dasharray="6 4"/><rect x="286" y="146" width="162" height="84" rx="14" fill="rgba(79,127,208,.10)" stroke="#4F7FD0" stroke-width="2" stroke-dasharray="6 4"/>
      <g font-family="Inter, sans-serif" font-size="10" font-weight="600"><rect x="140" y="38" width="94" height="18" rx="9" fill="#4F7FD0"/><text x="187" y="51" fill="#fff" text-anchor="middle">Window · 1.8 m</text><rect x="326" y="130" width="70" height="18" rx="9" fill="#4F7FD0"/><text x="361" y="143" fill="#fff" text-anchor="middle">Sofa</text></g>
      <rect class="as-sweep" x="0" y="0" width="480" height="3" fill="#4F7FD0" opacity=".9"/>`;
    if (step === "pick") over = glass(250, 40, 200, 150, `<text x="266" y="62" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#3B2B4A">Fabrics</text>${sw.map((c, k) => `<circle cx="${276 + (k % 4) * 40}" cy="${86 + Math.floor(k / 4) * 38}" r="14" fill="${c}"${k === 0 ? ' stroke="#3B2B4A" stroke-width="3"' : ""}/>`).join("")}<rect x="266" y="158" width="168" height="20" rx="10" fill="#E07A4F"/><text x="350" y="172" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#fff" text-anchor="middle">Terracotta linen · Apply</text>`) + `<circle class="as-hand" cx="276" cy="86" r="20" fill="none" stroke="#fff" stroke-width="2"/>`;
    if (step === "hang") over = curtain("url(#asPat)") + `<g font-family="Inter, sans-serif" font-size="10" font-weight="600"><rect x="276" y="70" width="128" height="40" rx="10" fill="rgba(255,255,255,.8)"/><text x="288" y="87" fill="#3B2B4A">Terracotta linen</text><text x="288" y="101" fill="#7A6A86" font-weight="500">1.8 × 2.2 m · true scale</text></g>`;
    if (step === "compare") over = `<g>${curtain("url(#asPat)")}</g><g clip-path="url(#asHalf)"><rect width="480" height="300" fill="rgba(30,26,70,.55)"/><rect x="120" y="60" width="136" height="150" fill="url(#asNight)" opacity=".85"/>${curtain("#4F7FD0")}<circle cx="66" cy="80" r="40" fill="rgba(247,217,181,.35)"/></g><clipPath id="asHalf"><rect x="240" width="240" height="300"/></clipPath>
      <path d="M240 0v300" stroke="#fff" stroke-width="3"/><circle cx="240" cy="150" r="14" fill="#fff"/><path d="M234 150h12M236 146l-4 4 4 4M244 146l4 4-4 4" stroke="#3B2B4A" stroke-width="1.6" fill="none"/>
      <g font-family="Inter, sans-serif" font-size="10" font-weight="700"><rect x="14" y="14" width="68" height="20" rx="10" fill="#fff"/><text x="48" y="28" fill="#3B2B4A" text-anchor="middle">Day · A</text><rect x="398" y="14" width="68" height="20" rx="10" fill="#3B2B4A"/><text x="432" y="28" fill="#fff" text-anchor="middle">Night · B</text></g>`;
    if (step === "save") over = curtain("url(#asPat)") + glass(150, 236, 180, 44, `<circle cx="174" cy="258" r="12" fill="#5FA88A"/><path d="M168 258l4 4 8-8" stroke="#fff" stroke-width="2.4" fill="none"/><text x="194" y="255" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#3B2B4A">Saved: Living room</text><text x="194" y="269" font-family="Inter, sans-serif" font-size="9.5" fill="#7A6A86">Share, or order the fabric</text>`);
    return `<svg class="as-scene as-${step}" viewBox="0 0 480 300" role="img" aria-label="Illustration: ${esc(step)}">${defs}${room}${over}</svg>`;
  }
  function caseStudy(p, c) {
    const st = styleOf(p, c), kind = c.kind || (st === "slate" ? "film" : kindOf(p)), nS = c.sections.length;
    const secs = [["overview", c.sections.some((s) => (s.nav || s.kicker) === "Overview") ? "Intro" : "Overview"], ...c.sections.map((s) => [s.key, s.nav || s.kicker]), ...(autoConcl(c) ? [["conclusion", "Conclusion"]] : []), ...(c.iterations ? [["iterations", "Iterations"]] : []), ...(c.finale ? [["final", "Outcome"]] : []), ...(c.steps ? [["walkthrough", "Walkthrough"]] : []), ...(c.specs && c.specsTitle ? [["specs", "Credits"]] : [])];
    if (p.figma) secs.splice(1, 0, ["prototype", "Prototype"]);
    const mode = store.get("mode", "read");
    const opener = (o) => o ? (Array.isArray(o) ? o : [o]).map((b) => block(b, p)).join("") : "";
    return `<main id="main" data-mode="${mode}" data-kind="${kind}" data-style="${st}">
      <div class="local-nav"><div class="wrap">
        <span class="name">${esc(p.title)}</span>
        <nav class="secs" aria-label="Sections">${secs.map(([k, l]) => `<a href="#p-${p.id}" data-jump="${k}">${esc(l)}</a>`).join("")}</nav>
        <div class="mode" role="group" aria-label="Reading mode"><button type="button" data-mode="skim" aria-pressed="${mode === "skim"}">Skim</button><button type="button" data-mode="read" aria-pressed="${mode === "read"}">Read</button></div>
        <button type="button" class="ln-top" data-top aria-label="Back to the top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
        <span class="progress" id="progress"></span>
      </div></div>

      ${c.slideHero ? `<section class="cs-slide" id="sec-overview"><div class="cs-sl-bg" aria-hidden="true"><img src="${esc(c.slideHero.img)}" alt="" decoding="async"></div>
        <div class="wrap cs-sl-in"><div class="cs-sl-txt">
          <div class="eyebrow"><span class="mono">${esc(p.discipline)}</span><span class="mono">${esc(p.acc)}</span>${p.readMins ? `<span class="mono">${p.readMins} min read</span>` : ""}</div>
          ${titleOf(p)}
          <p class="lead">${esc(c.subhead)}</p>${c.heroMeta ? `<p class="cs-hero-meta mono">${esc(c.heroMeta)}</p>` : ""}
          ${actions(p)}</div></div></section>
      <section class="wrap" aria-label="At a glance"><div class="glance">${glanceRows(p, c)}</div>
        <div class="tldr">${c.tldr.map((t) => `<div><span class="label">${esc(t.label)}</span><p>${esc(t.text)}</p></div>`).join("")}</div></section>` : st === "slate" ? filmHero(p, c) : `<section class="wrap cs-hero${c.laptop ? " cs-mbp" : ""}" id="sec-overview">
        <div class="eyebrow"><span class="mono" style="color:var(--blue-ink)">${esc(p.discipline)}</span><span class="mono muted">${esc(p.acc)}</span>${p.readMins ? `<span class="mono muted">${p.readMins} min read</span>` : ""}${/^In (progress|development)$/i.test(p.status || "") ? `<span class="chip blue">${esc(p.status)}</span>` : ""}</div>
        ${titleOf(p)}
        <p class="lead">${esc(c.subhead)}</p>${c.heroMeta ? `<p class="cs-hero-meta mono">${esc(c.heroMeta)}</p>` : ""}
        ${actions(p)}
        ${c.heroFilm ? heroFilm(c.heroFilm, p) : c.heroCut ? `<div class="cs-hero-cut"><img src="${esc(c.heroCut)}" alt="${esc(p.title)} on a phone" decoding="async"></div>` : c.laptop ? mbp(c.laptop, p) : `<div class="cs-hero-media">${cover(p, { src: p.hero || p.cover, label: "Hero image to come", natural: true })}</div>`}
      </section>

      <section class="wrap" aria-label="At a glance">
        <div class="glance">${glanceRows(p, c)}</div>
        <div class="tldr">${c.tldr.map((t) => `<div><span class="label">${esc(t.label)}</span><p>${esc(t.text)}</p></div>`).join("")}</div>
      </section>`}
      ${c.numbers ? `<section class="wrap" aria-label="In numbers"><div class="numbers">${c.numbers.map((n) => `<div data-reveal><span class="num" data-to="${esc(n.n)}">${esc(n.n)}</span><span class="muted">${esc(n.l)}</span></div>`).join("")}</div>
        ${p.confidential ? `<p class="notice" style="margin-top:24px">This is current client work. Screens appear only where they're cleared for public use; ask me for a walkthrough.</p>` : ""}</section>` : ""}
      ${c.protoEnd ? "" : protoBlock(p)}

      ${c.hlFlow ? `<section class="wrap hlf-sec" aria-labelledby="hl-h"><h2 id="hl-h" class="label">Highlights</h2>
        <ol class="hlf">${c.hlFlow.map((h, i) => `<li class="hlf-n" data-reveal style="--i:${i}"><span class="hlf-ic">${tgi(h.ic)}</span><span class="mono hlf-k">${pad2(i + 1)} · ${esc(h.k)}</span><p>${esc(h.t)}</p></li>`).join("")}</ol>
      </section>` : c.highlights && c.highlights.length ? `<section class="wrap hl-sec" aria-labelledby="hl-h">
        <h2 id="hl-h" class="label">Highlights</h2>
        <ol class="highlights">${c.highlights.map((h, i) => `<li class="hl-c" data-reveal style="--i:${i}"><span class="mono">${pad2(i + 1)}</span><p>${esc(h)}</p></li>`).join("")}</ol>
      </section>` : ""}
      ${c.opener ? `<div class="story opener">${opener(c.opener)}</div>` : ""}

      <div class="story">
        ${c.sections.map((s, si) => { const used = st === "level" && secImg(s); const blocks = (s.blocks || []).filter((b, k) => !(used && !s.image && k === (s.blocks || []).findIndex((x) => x.type === "images") && b.items.length === 1));
          const inner = `${secHead(s, si, nS, p, c)}${(s.show || []).map((b) => block(b, p)).join("")}${used && s.image ? "" : figure(s.image || s.figure, p)}${blocks.map((b) => block(b, p)).join("")}${s.still ? `<figure class="still wide" data-reveal><img src="${esc(s.still.src)}" alt="${esc(s.still.caption || "")}" loading="lazy"><figcaption class="mono">${esc(s.still.caption || "")}</figcaption></figure>` : ""}`;
          // A section can sit on its own coloured band (s.band), like the pages of the original project file
          return `${actBand(s.act)}${s.band ? `<div class="sxg story" data-band="${esc(s.band)}">${inner}</div>` : inner}`; }).join("")}
        ${!c.sections.length ? `<section class="story-sec"><p class="notice">The full write-up for ${esc(p.title)} is on its way.</p></section>` : ""}
        ${c.protoEnd ? protoBlock(p) : ""}
        ${autoConcl(c) ? conclusionBlock(p, c, nS, nS + 1) : ""}
        ${c.iterations ? secHead({ key: "iterations", kicker: "Iterations", title: c.iterationsTitle || "What each version taught us.", paras: [], phase: c.iterationsPhase }, nS, nS + 1, p, c) : ""}
      </div>

      ${c.iterations ? `<section class="section wrap iters-sec" aria-label="Iterations">
        ${((items) => { const one = (it, i) => `<li class="iter" data-reveal style="--col:${i % 2 + 1}">${it.img ? `<div class="iter-img"><img src="${esc(it.img)}" alt="${esc(it.title)}" loading="lazy">${(it.more || []).map((m) => `<img src="${esc(m)}" alt="" loading="lazy">`).join("")}</div>` : ""}<div class="iter-txt"><span class="mono" style="color:var(--blue-ink)">${String(i + 1).padStart(2, "0")}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>
          <div class="pc"><div><span class="label">Worked</span><ul>${it.pros.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><span class="label">Didn't</span><ul>${it.cons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div></div></li>`;
          return c.iterations.some((it) => it.img) ? `<div class="iters with-img cols2"><ol class="iter-col" start="1">${items.map((it, i) => i % 2 ? "" : one(it, i)).join("")}</ol><ol class="iter-col">${items.map((it, i) => i % 2 ? one(it, i) : "").join("")}</ol></div>` : `<ol class="iters">${items.map(one).join("")}</ol>`; })(c.iterations)}
      </section>` : ""}

      ${c.finale ? `<section class="section wrap finale" id="sec-final" aria-labelledby="fn-h"><span class="label">Outcome</span><h2 id="fn-h">${esc(c.finale.title)}${c.finale.sub ? "" : "."}</h2>${c.finale.sub ? `<p class="fn-sub">${esc(c.finale.sub)}</p>` : ""}${c.finale.image ? `<img src="${esc(c.finale.image)}" alt="Sketches of the final concept" loading="lazy">` : ""}<p class="lead">${esc(c.finale.text).replace(/~~(.+?)~~/g, "<s>$1</s>").replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>${c.finale.paper ? `<aside class="fn-paper"><span class="label">${esc(c.finale.paper.label)}</span><div class="fn-pp-doc" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div><h3>${esc(c.finale.paper.title)}</h3><p class="fn-pp-venue mono">${esc(c.finale.paper.venue)}</p><p>${esc(c.finale.paper.text)}</p></div></aside>` : ""}</section>` : ""}

      ${c.steps ? `<section class="section" id="sec-walkthrough" aria-labelledby="wt-h"><div class="wrap"><div class="section-head"><div><span class="label">Walkthrough</span><h2 id="wt-h">${esc(c.stepsTitle || "One update, step by step.")}</h2></div></div></div>
        ${block({ type: "story", device: c.device || "phone", steps: c.steps.map((x) => ({ title: x.title, text: x.caption, img: x.img || "" })) }, p)}</section>` : ""}

      ${c.specs && c.specsTitle ? `<section class="section wrap" id="sec-specs" aria-labelledby="sp-h"><div class="section-head"><div><span class="label">${c.specsTitle ? "Credits" : "Specs"}</span><h2 id="sp-h">${esc(c.specsTitle || "What's in it.")}</h2></div></div>
        <div class="specs">${c.specs.map((g) => `<div class="spec-group"><h3>${esc(g.group)}</h3><div>${g.rows.map((r) => `<div class="spec-row"><span class="muted">${esc(r.label)}</span><span>${esc(r.detail)}</span></div>`).join("")}</div></div>`).join("")}</div>
      </section>` : ""}

      ${galleryBlock(p)}
      <section class="section wrap skim-hide" style="padding-bottom:0" aria-labelledby="more-h"><div class="section-head"><h2 id="more-h">Explore more.</h2><a class="more" href="#archive">Archive</a></div>
        <div class="grid">${ordered.filter((x) => x !== p && isCase(x)).slice(0, 3).map(card).join("")}</div></section>
      <div style="margin-top:64px">${pager(p)}</div>
    </main>`;
  }
  function galleryBlock(p) {
    if (!p.gallery || !p.gallery.length) return "";
    return `<section class="section wrap" aria-label="Gallery" style="padding-top:24px"><div class="gallery">${p.gallery.map((g) => `<figure data-reveal${g.full ? ' class="full"' : g.natural ? ' class="nat"' : ""}><img src="${esc(g.src)}" alt="${esc(g.caption || p.title)}" loading="lazy"><figcaption>${esc(g.caption || "")}</figcaption></figure>`).join("")}</div></section>`;
  }
  /* Akai Tsuki no Miyako: one visual piece. The trailer and the walkthrough run behind it (YouTube, muted, where the
     host allows embeds; slow-moving renders elsewhere), the tale plays line by line, then the paintings, then the city. */
  const AK = "assets/img/projects/akai-tsuki/";
  function akBg(id, start, img) { return `<div class="ak-bg" data-ak-bg data-yt="${esc(id || "")}" data-start="${start || 0}"><img class="ak-kb" src="${AK}${img}.webp" alt="" loading="lazy" decoding="async"></div>`; }
  function akaiPage(p) {
    const a = p.ak || {}, ent = S.entries[p.id] || [], E = (t) => (ent.find((x) => x.title === t) || {}).text || "";
    const [trl, walk] = (p.videos || []).map((v) => v.id);
    const shot = (x, cls = "") => `<figure class="ak-shot ${cls}" data-reveal><img class="lb-able" src="${AK}${x[0]}.webp" alt="${esc(x[1])}" loading="lazy" decoding="async"><figcaption>${esc(x[1])}</figcaption></figure>`;
    return `<main id="main" class="ak" data-ak>
      <section class="ak-hero" aria-label="${esc(p.title)}">
        ${akBg(trl, 0, "shot-20")}<div class="ak-veil"></div><i class="ak-moon" aria-hidden="true"></i>
        <span class="ak-tate" aria-hidden="true">赤月の都</span>
        <div class="ak-hero-in">
          <span class="ak-k">${esc(p.kindLabel || "Environment Design")} · ${esc(p.year)} · ${esc(p.context)}</span>
          <h1 class="ak-mark"><img src="${esc(p.wordmark)}" alt="${esc(p.title)}"></h1>
          <p class="ak-sub">${esc(p.summary)}</p>
          <div class="ak-cta"><button type="button" class="ak-btn" data-ak-go="trailer"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg>Watch the trailer</button><button type="button" class="ak-btn ghost" data-ak-go="walk">Walk the city · 3:42</button></div>
        </div>
        <span class="ak-cue" aria-hidden="true"><i></i></span>
      </section>

      <section class="ak-tale" data-ak-tale style="--n:${(a.tale || []).length}" aria-label="The tale">
        <div class="ak-pin">${akBg(walk, 20, "shot-01")}<div class="ak-veil dark"></div>
          <span class="ak-chip">The tale</span>
          <div class="ak-lines">${(a.tale || []).map((l, i) => `<p class="ak-line${i ? "" : " on"}" data-i="${i}"><span class="ak-ln">${["壱", "弐", "参", "肆", "伍", "陸"][i] || i + 1}</span>${esc(l)}</p>`).join("")}</div>
          <div class="ak-prog" aria-hidden="true"><i></i></div>
        </div>
      </section>

      <section class="ak-paint wrap" aria-label="Concept art">
        <div class="ak-h" data-reveal><span class="ak-k">Concept art</span><h2>The moon was painted before anything was built.</h2><p>${esc(a.paintText || "")}</p></div>
        <div class="ak-wide2">${(a.conceptsWide || []).map((x) => shot(x, "paint")).join("")}</div>
        <div class="ak-row5">${(a.concepts || []).map((x) => shot(x, "paint sq")).join("")}</div>
      </section>

      <section class="ak-rules" aria-label="The world's rules">
        ${akBg(walk, 95, "render-palace")}<div class="ak-veil dark"></div>
        <div class="wrap ak-rules-in">
          <div class="ak-h" data-reveal><span class="ak-k">The world's rules</span><h2>Four rules the city keeps.</h2></div>
          <div class="ak-rule-grid">${[["Architecture", "Architectural style", '<path d="M4 20h16M6 20V11M18 20V11M3 11h18M5 11l2-4h10l2 4M8 7l1-3h6l1 3"/>'], ["Materials", "Environmental materials", '<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>'], ["Light and colour", "Visual tone", '<circle cx="12" cy="12" r="5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'], ["Sound", "Sound and atmosphere", '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>']].map(([t, k, ic], i) => `<article class="ak-rule" data-reveal style="--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><h3>${esc(t)}</h3><p>${esc(E(k))}</p></article>`).join("")}</div>
          <div class="ak-cmp" data-reveal>${block({ type: "compare", title: "The same street, painted, then built.", ar: "1276 / 694", before: { src: AK + "concept-street.webp", label: "Painting" }, after: { src: AK + "render-street.webp", label: "Render" } }, p)}</div>
        </div>
      </section>

      <section class="ak-city" aria-label="The city, built">
        <div class="wrap"><div class="ak-h" data-reveal><span class="ak-k">Final renders</span><h2>Then it was built, and lit by the moon.</h2><p>${esc(a.cityText || "")}</p></div></div>
        <div class="ak-reel wrap">${(a.renders || []).map((row) => `<div class="ak-rrow n${row.length}">${row.map((x) => shot(x, "render")).join("")}</div>`).join("")}</div>
      </section>

      <section class="ak-films wrap" aria-label="Films" id="ak-films">
        <div class="ak-h" data-reveal><span class="ak-k">The films</span><h2>See it move.</h2></div>
        <div class="ak-fgrid">${(p.videos || []).map((v, i) => `<figure class="ak-film" data-reveal id="ak-f-${i ? "walk" : "trailer"}"><div class="ak-screen"><button type="button" class="rv-yt" data-ak-yt="${esc(v.id)}" aria-label="Play: ${esc(v.label)}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/maxresdefault.jpg" alt="" loading="lazy" onload="if(this.naturalWidth<200&&!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg'}" onerror="if(!this.dataset.e){this.dataset.e=1;this.src='${AK}${i ? "shot-14" : "shot-20"}.webp'}"><span class="rv-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></button></div><figcaption><b>${esc(i ? "Environment walkthrough" : "Cinematic trailer")}</b><span>${esc(v.runtime)}</span></figcaption></figure>`).join("")}</div>
      </section>
      ${pager(p)}
    </main>`;
  }
  function akaiFx() {
    const root = $("[data-ak]"); if (!root) return;
    // background films: a muted, looping YouTube embed where the host allows it, inserted only near the viewport
    const yt = (id, st) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(id)}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&start=${st}`;
    const bgs = $$("[data-ak-bg]", root);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((en) => { const b = en.target, f = $("iframe", b);
        if (en.isIntersecting) { b.classList.add("kb"); if (EMBED_OK && !reduced && b.dataset.yt && !f) { const fr = document.createElement("iframe"); fr.src = yt(b.dataset.yt, +b.dataset.start || 0); fr.title = ""; fr.tabIndex = -1; fr.setAttribute("aria-hidden", "true"); fr.allow = "autoplay; encrypted-media"; fr.addEventListener("load", () => setTimeout(() => b.classList.add("live"), 1600)); b.appendChild(fr); } }
        else { b.classList.remove("kb"); if (f) { f.remove(); b.classList.remove("live"); } } }), { rootMargin: "120px 0px" });
      bgs.forEach((b) => io.observe(b)); cleanup.push(() => io.disconnect());
    } else bgs.forEach((b) => b.classList.add("kb"));
    // the tale: one line per scroll step
    const tale = $("[data-ak-tale]", root), lines = tale ? $$(".ak-line", tale) : [], bar = tale && $(".ak-prog i", tale);
    const upd = () => { if (!tale) return; const r = tale.getBoundingClientRect(), t = Math.max(0, Math.min(.999, -r.top / Math.max(1, tale.offsetHeight - innerHeight))), k = Math.floor(t * lines.length);
      lines.forEach((l, i) => { l.classList.toggle("on", i === k); l.classList.toggle("past", i < k); }); if (bar) bar.style.height = (t * 100) + "%"; };
    onScroll(upd); upd();
    const play = (b) => { const id = b.dataset.akYt; if (EMBED_OK) b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(b.getAttribute("aria-label") || "Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; else window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"); haptic("press"); };
    $$("[data-ak-yt]", root).forEach((b) => b.addEventListener("click", () => play(b)));
    $$("[data-ak-go]", root).forEach((g) => g.addEventListener("click", () => { const f = $("#ak-f-" + g.dataset.akGo, root); if (!f) return; goTo(f); setTimeout(() => { const b = $("[data-ak-yt]", f); b && play(b); }, 800); }));
  }
  function entry(p) {
    if (p.layout === "akai") return akaiPage(p);
    // A short project: a centred title, the prototype straight away, then only the blocks it lists
    if (p.layout === "compact") return `<main id="main" data-kind="${kindOf(p)}" class="cmp-page">
      <section class="wrap cmp-hero"><div class="eyebrow"><span class="mono" style="color:var(--blue-ink)">${esc(p.discipline)}</span><span class="mono muted">${esc(yearLabel(p))}</span></div>
        ${titleOf(p)}<p class="lead">${esc(p.summary)}</p>${p.intro ? `<p class="cmp-intro">${esc(p.intro)}</p>` : ""}</section>
      ${p.cmpHero ? `<div class="wrap cmp-media">${cover(p, { src: p.hero || p.cover, natural: true })}</div>` : ""}
      ${protoBlock(p)}
      <div class="showcase">${((S.showcase || {})[p.id] || []).map((b) => block(b, p)).join("")}</div>
      ${pager(p)}
    </main>`;
    const used = new Set(((S.showcase || {})[p.id] || []).filter((b) => b.type === "note").map((b) => b.entry));
    const secs = (S.entries[p.id] || []).filter((_, i) => !used.has(i)), kind = kindOf(p);
    return `<main id="main" data-kind="${kind}">
      <section class="wrap cs-hero"><div class="eyebrow"><span class="mono" style="color:var(--blue-ink)">${esc(p.discipline)}</span><span class="mono muted">${esc(p.acc)}</span>${depthChip(p)}</div>
        ${titleOf(p, ' style="max-width:16ch"')}<p class="lead">${esc(p.summary)}</p>
        ${actions(p)}
        <div class="cs-hero-media">${cover(p, { src: p.hero || p.cover, label: p.video ? "Video" : "Image to come", natural: true })}</div>
      </section>
      ${p.protoFirst ? protoBlock(p) : ""}
      ${kind === "visual" ? `<div class="showcase">${((S.showcase || {})[p.id] || []).map((b) => block(b, p)).join("")}</div>` + galleryBlock(p) : ""}
      <div class="wrap entry-grid">
        <aside class="side">${glanceRows(p)}</aside>
        <div class="body">${secs.length ? secs.map((s) => `<section><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`).join("") : used.size ? "" : `<p class="muted">Notes on this project are on their way.</p>`}</div>
      </div>
      ${kind === "visual" ? "" : `<div class="showcase">${((S.showcase || {})[p.id] || []).map((b) => block(b, p)).join("")}</div>`}
      ${p.protoFirst ? "" : protoBlock(p)}
      ${kind === "visual" ? "" : galleryBlock(p)}
      ${pager(p)}
    </main>`;
  }
  function glimpse(p) {
    return `<main id="main" data-kind="${kindOf(p)}">
      <div class="wrap" style="padding-top:clamp(32px,4vw,56px)">${cover(p, { src: p.hero || p.cover, ratio: "16 / 9", label: "Image to come", natural: true })}</div>
      <div class="wrap entry-grid" style="padding-bottom:40px">
        <div class="side"><span class="mono" style="color:var(--blue-ink)">${esc(p.acc)}</span><h1 style="font-size:var(--t-h2)">${esc(p.title)}</h1></div>
        <div class="body"><p>${esc(p.summary)}</p>${actions(p)}<div class="glance" style="padding:0">${glanceRows(p)}</div></div>
      </div>
      <div class="showcase">${((S.showcase || {})[p.id] || []).map((b) => block(b, p)).join("")}</div>
      ${galleryBlock(p)}
      ${pager(p)}
    </main>`;
  }

  /* ---------- FILMS: a different side, played like a DVD ---------- */
  const pad2 = (n) => String(n).padStart(2, "0");
  // A video's link: its YouTube id, else a search on my channel (q), else a YouTube search (search).
  const ytHref = (v) => v.id || v.film ? "https://www.youtube.com/watch?v=" + (v.id || v.film)
    : v.search ? "https://www.youtube.com/results?search_query=" + encodeURIComponent(v.search)
    : v.q ? S.films.channel + "/search?query=" + encodeURIComponent(v.q) : S.films.channel;
  // From the projects, as a cinema programme: number, still, title and what it is, runtime, the project
  // From the projects, as a headset's world-select screen: a perspective grid floor, HUD brackets, a level number on each
  function worldSelect(list) {
    return `<div class="wsel"><div class="wsl-floor" aria-hidden="true"></div><div class="wsl-hud mono" aria-hidden="true"><span>● Select a world</span><span>${pad2(list.length)} worlds · Ⓐ play · Ⓑ project</span></div>
      <div class="wsl-grid">${list.map((f, i) => { const proj = f.project && byId[f.project], id = f.id || f.film || "";
        return `<article class="wsl-t${i ? "" : " big"}" data-reveal style="--i:${i}"><a class="wsl-a" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""}>
          <span class="wsl-im">${f.thumb ? `<img src="${esc(f.thumb)}" alt="" loading="lazy">` : ""}<i class="wsl-br tl"></i><i class="wsl-br tr"></i><i class="wsl-br bl"></i><i class="wsl-br br"></i><span class="wsl-lv mono">LV ${pad2(i + 1)}</span>${f.runtime ? `<span class="wsl-rt mono">${esc(f.runtime)}</span>` : ""}<span class="wsl-pl" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></span>
          <span class="wsl-k mono">${esc((f.kind || "").split(" · ")[0])}</span><b class="wsl-n">${esc(f.title)}</b><span class="wsl-s">${esc((f.kind || "").split(" · ").slice(1).join(" · "))}${f.year ? " · " + esc(f.year) : ""}</span></a>
          ${proj ? `<a class="wsl-p mono" href="${href(proj)}">Ⓑ The project</a>` : ""}</article>`; }).join("")}</div></div>`;
  }
  // The ones I keep going back to, as cinema tickets: a still in the window, a tear-off stub with the runtime
  function ticket(f, i) {
    const id = f.id || f.film || "";
    return `<a class="tk" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""} data-reveal style="--i:${i}">
      <span class="tk-main"><span class="tk-top mono"><span>SDR Pictures</span><span>Admit one</span></span>
        <span class="tk-im">${f.thumb ? `<img src="${esc(f.thumb)}" alt="" loading="lazy">` : ""}<span class="tk-pl" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></span>
        <b class="tk-t">${esc(f.title)}</b><span class="tk-k mono">${esc(f.kind || "")}</span></span>
      <span class="tk-stub"><span class="mono">No.</span><b>${pad2(i + 2)}</b><span class="mono">${esc(f.year || "")}</span><span class="mono">${esc(f.runtime || "—")}</span></span></a>`;
  }
  function progRow(f, i) {
    const proj = f.project && byId[f.project], id = f.id || f.film || "";
    return `<li class="prog-r" data-reveal style="--i:${i}"><a class="prog-a" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""}>
      <span class="prog-n mono">${pad2(i + 1)}</span><span class="prog-im">${f.thumb ? `<img src="${esc(f.thumb)}" alt="" loading="lazy">` : ""}<span class="prog-pl" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></span>
      <span class="prog-t"><b>${esc(f.title)}</b><span class="mono">${esc([f.kind, f.year].filter(Boolean).join(" · "))}</span></span>
      <span class="prog-rt mono">${esc(f.runtime || "")}</span></a>${proj ? `<a class="more prog-p" href="${href(proj)}">The project</a>` : `<span></span>`}</li>`;
  }
  // The design-school films sit on a drawing board: grid paper, a colour wheel, a type specimen, Bauhaus shapes, a golden spiral
  function designDeco() {
    return `<div class="dc-deco" aria-hidden="true">
      <svg class="dc-wheel" viewBox="-50 -50 100 100">${Array.from({ length: 12 }, (_, k) => `<path d="M0 0L${(46 * Math.cos((k * 30 - 90) * Math.PI / 180)).toFixed(2)} ${(46 * Math.sin((k * 30 - 90) * Math.PI / 180)).toFixed(2)}A46 46 0 0 1 ${(46 * Math.cos(((k + 1) * 30 - 90) * Math.PI / 180)).toFixed(2)} ${(46 * Math.sin(((k + 1) * 30 - 90) * Math.PI / 180)).toFixed(2)}Z" fill="hsl(${k * 30} 72% 56%)"/>`).join("")}<circle r="16" fill="var(--bg)"/></svg>
      <span class="dc-aa">Aa</span>
      <svg class="dc-shapes" viewBox="0 0 150 50"><circle cx="22" cy="25" r="20" fill="#E5322D"/><rect x="54" y="5" width="40" height="40" fill="#2B44C8"/><path d="M106 45L127 5L148 45Z" fill="#F2B544"/></svg>
      <svg class="dc-spiral" viewBox="0 0 233 144"><path d="M0 0h233v144H0z M144 0v144 M144 89h89 M199 89v55 M144 123h55 M144 123q0-34 34-34 M178 89q55 0 55 55" fill="none"/><path d="M144 144A144 144 0 0 1 0 0" fill="none"/><path d="M144 0a89 89 0 0 1 89 89" fill="none"/><path d="M233 89a55 55 0 0 1-34 55" fill="none"/></svg>
      <span class="dc-kern mono">A V A · kerning</span><span class="dc-rule mono">1 · 1.618</span>
    </div>`;
  }
  function courseCard(f, i) {
    const id = f.id || f.film || "", c = f.course || [f.title, ""];
    return `<a class="dcard" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""} data-reveal style="--i:${i}">
      <span class="dcard-tab mono">Course ${pad2(i + 1)}</span>
      <span class="dcard-im">${f.thumb ? `<img src="${esc(f.thumb)}" alt="" loading="lazy">` : ""}<span class="fc-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span>${f.runtime ? `<span class="fc-rt mono">${esc(f.runtime)}</span>` : ""}</span>
      <span class="dcard-c">${esc(c[0])}</span><b class="dcard-t">${esc(f.title)}</b><span class="dcard-s">${esc(c[1])}</span></a>`;
  }
  // The farewell: one film, centred, on its own
  function heartFilm(f) {
    if (!f) return "";
    const id = f.id || f.film || "";
    return `<figure class="heart" data-reveal><span class="heart-k mono">♥ Closest to my heart</span>
      <a class="heart-a" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""}><img src="${esc(f.thumb)}" alt="" loading="lazy"><span class="heart-pl" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></a>
      <figcaption><b>${esc(f.title)}</b><span>${esc(f.feature)}</span><span class="mono">${esc([f.kind, f.year, f.runtime, f.music && "Set to " + f.music].filter(Boolean).join(" · "))}</span></figcaption></figure>`;
  }
  function filmCard(f) {
    const proj = f.project && byId[f.project];
    const id = f.id || f.film || "";
    return `<div class="fcard" data-reveal><a class="fc-link" href="${ytHref(f)}" target="_blank" rel="noopener"${id ? ` data-yt="${esc(id)}" data-title="${esc(f.title)}" data-thumb="${esc(f.thumb || "")}"` : ""}>
      <span class="fc-thumb">${f.thumb ? `<img src="${esc(f.thumb)}" alt="" loading="lazy">` : ""}<i class="fc-sprk" aria-hidden="true"></i>${f.runtime ? `<span class="fc-rt mono">${esc(f.runtime)}</span>` : ""}<span class="fc-kind mono">${esc((f.kind || f.where || "").split(" · ")[0])}</span><span class="fc-play" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg></span></span>
      <span class="fc-t">${esc(f.title)}</span></a>
      <span class="fc-sub mono">${esc([f.kind || f.where, f.year].filter(Boolean).join(" · "))}</span>
      ${proj ? `<a class="more fc-proj" href="${href(proj)}">The project</a>` : ""}</div>`;
  }
  /* Every collection of films is a disc. Each film on a disc is a chapter. */
  function discs() {
    const F = S.films;
    const norm = (x) => ({ name: x.name || x.title, sub: x.alt || x.kind || x.where || "", region: x.region || "", year: x.year || "", runtime: x.runtime || "",
      music: x.music || "", thumb: x.thumb || "", clip: x.clip || "", yt: x.film || x.id || "", href: (x.film || x.id || x.q || x.search) ? ytHref(x) : "", wip: !!(x.status && x.status !== "Documented") });
    return [
      { id: "rajasthan", title: F.series.title, kind: "Series " + F.series.number, section: "series", items: F.places.map(norm) },
      { id: "trailers", title: "Trailers & teasers", kind: "From the projects", section: "trailers", items: (F.trailers || []).map(norm) },
      { id: "coursework", title: "Coursework", kind: "Course summaries", section: "coursework", items: F.coursework.map(norm) },
      { id: "others", title: "Other films", kind: "Farewells, stop motion, an ad", section: "more-films", items: (F.extra || []).map(norm) }
    ].filter((d) => d.items.length).map((d, i) => Object.assign(d, { no: pad2(i + 1) }));
  }
  // Rajasthan's title card: dusk sky, a fort on its hill, dunes, and postcards from the places
  // Rajasthan ornaments, drawn here: hot-air balloons over the fort, two kathputli puppets on their strings,
  // a cusped jharokha arch around the name and painted vine borders down the sides, after Pichwai and miniature painting
  function rajDecor() {
    const balloon = (c1, c2, c3) => `<svg viewBox="0 0 40 60"><defs><clipPath id="rb${c1.slice(1)}"><path d="M20 2C9 2 2 10 2 20c0 10 9 18 13 24h10c4-6 13-14 13-24C38 10 31 2 20 2Z"/></clipPath></defs>
      <g clip-path="url(#rb${c1.slice(1)})"><rect width="40" height="48" fill="${c1}"/><path d="M8 0h7v48H8zM25 0h7v48h-7z" fill="${c2}"/><path d="M0 20h40v4H0z" fill="${c3}"/><path d="M0 30h40v2H0z" fill="${c3}" opacity=".7"/></g>
      <path d="M15 44l1 7M25 44l-1 7" stroke="#2A140C" stroke-width=".8"/><rect x="15" y="51" width="10" height="7" rx="1" fill="#6B3A1E"/></svg>`;
    const puppet = (him) => `<svg viewBox="0 0 120 300" class="rp-svg">
      <path d="M60 0V64M30 0V140M90 0V140" stroke="#E9C77A" stroke-width=".9" opacity=".8"/>
      <g class="rp-body">
        ${him ? `<path d="M42 70q18-22 36 0q2 10-6 12H48q-8-2-6-12Z" fill="#C8341F"/><path d="M44 70q16-10 32 0" stroke="#F2B544" stroke-width="2.4" fill="none"/>` : `<path d="M36 84q24-46 48 0v40H36Z" fill="#B8261E" opacity=".95"/><path d="M36 84q24-46 48 0" stroke="#F2B544" stroke-width="2" fill="none"/>`}
        <ellipse cx="60" cy="90" rx="13" ry="15" fill="#F4E3C3"/><path d="M53 88h3M64 88h3" stroke="#2A140C" stroke-width="1.6" stroke-linecap="round"/><circle cx="60" cy="86" r="1.6" fill="#C8341F"/>
        ${him ? `<path d="M48 97q6 5 12 0q6 5 12 0q-2 6-12 3q-10 3-12-3Z" fill="#2A140C"/>` : `<circle cx="60" cy="99" r="1.6" fill="#C8341F"/>`}
        <path d="M46 108h28l6 30H40Z" fill="${him ? "#E9A23B" : "#D8452F"}"/><path d="M46 108h28" stroke="#2A140C" stroke-width="1"/>
        <path d="M40 118l-10 22M80 118l10 22" stroke="${him ? "#E9A23B" : "#D8452F"}" stroke-width="7" stroke-linecap="round"/>
        <path d="M40 136Q60 128 80 136L104 236Q60 252 16 236Z" fill="${him ? "#F2C14E" : "#E3A13A"}"/>
        <path d="M30 186Q60 196 90 186M22 220Q60 234 98 220" stroke="#B8261E" stroke-width="5" fill="none"/>
        ${[[34, 168], [60, 172], [86, 168], [28, 204], [52, 210], [76, 210], [96, 204]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#B8261E" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="#2A140C"/>`).join("")}
        <path d="M16 236Q60 252 104 236" stroke="#2A140C" stroke-width="3" fill="none"/>
      </g></svg>`;
    return `<div class="ri-deco" aria-hidden="true">
      <span class="ri-bal b1">${balloon("#C8341F", "#F2B544", "#26306B")}</span><span class="ri-bal b2">${balloon("#E9862E", "#7A1E2A", "#F2D58A")}</span><span class="ri-bal b3">${balloon("#26306B", "#D9A441", "#C8341F")}</span>
      <span class="ri-pup l">${puppet(true)}</span><span class="ri-pup r">${puppet(false)}</span>
      <svg class="ri-arch" viewBox="0 0 600 420" preserveAspectRatio="none"><path d="M20 420V170Q20 120 60 110Q70 70 110 64Q130 22 180 20Q215 2 250 10Q280 -6 300 4Q320 -6 350 10Q385 2 420 20Q470 22 490 64Q530 70 540 110Q580 120 580 170V420" fill="none" stroke="#D9A441" stroke-width="2.4" vector-effect="non-scaling-stroke"/><path d="M36 420V176Q36 134 70 124Q80 86 116 80Q136 40 184 36Q216 20 250 26Q280 12 300 20Q320 12 350 26Q384 20 416 36Q464 40 484 80Q520 86 530 124Q564 134 564 176V420" fill="none" stroke="#D9A441" stroke-width="1" opacity=".6" vector-effect="non-scaling-stroke"/></svg>
      <i class="ri-vine l"></i><i class="ri-vine r"></i></div>`;
  }
  function rajIntro() {
    const crenel = (x0, x1, y) => { let d = `M${x0} 300V${y}`; for (let x = x0; x < x1; x += 24) d += `H${x + 12}V${y - 10}H${Math.min(x1, x + 24)}V${y}`; return d + "V300Z"; };
    const chh = (x, y, k) => `M${x - 22 * k} ${y}h${44 * k}v${-4 * k}h${-44 * k}Z M${x - 18 * k} ${y - 4 * k}v${-20 * k}h${4 * k}v${20 * k}Z M${x + 14 * k} ${y - 4 * k}v${-20 * k}h${4 * k}v${20 * k}Z M${x - 24 * k} ${y - 24 * k}h${48 * k}v${-4 * k}h${-48 * k}Z M${x - 19 * k} ${y - 28 * k}a${19 * k} ${21 * k} 0 0 1 ${38 * k} 0Z M${x - 1.5 * k} ${y - 49 * k}h${3 * k}v${-9 * k}h${-3 * k}Z`;
    let wall = crenel(360, 880, 132);
    [[328, 64, 150], [512, 58, 108], [716, 66, 100], [884, 60, 142]].forEach(([x, w, y]) => { wall += `M${x} 300V${y}a${w / 2} 16 0 0 1 ${w} 0V300Z`; });
    wall += "M566 300V74H694V300Z" + chh(604, 74, 1) + chh(656, 74, 1) + chh(360, 150, 0.8) + chh(914, 142, 0.8) + chh(541, 108, 0.7) + chh(749, 100, 0.7);
    let win = ""; [104, 140, 176, 212].forEach((y) => { for (let x = 578; x < 684; x += 26) win += `M${x} ${y}v14h12v-14q-6-10-12 0Z`; });
    const cards = S.films.places.filter((x) => x.thumb).slice(0, 4);
    const camel = (x, k) => `<g transform="translate(${x} ${44 - 44 * k}) scale(${k})"><path d="M5 43V27q-1-7 5-9 3-9 9-9 6 0 8 9 4 2 8-1 2-11 8-15l7-2q4 1 2 5l-5 2q-3 6-4 14-1 8-6 8v15h-3V30H15v13h-3V30q-4 2-4 13Z"/></g>`;
    const letters = "Rajasthan".split("").map((ch, i) => `<span class="rjl" aria-hidden="true"><i style="--i:${i}">${ch}</i></span>`).join("");
    return `<section class="raj-intro pin" data-pin="rajintro" aria-labelledby="ri-h"><div class="pin-in"><div class="ri-card">
      <div class="ri-sky" aria-hidden="true"><i class="ri-night"></i><i class="ri-stars"></i><i class="ri-sun"></i>
        <svg class="ri-birds" viewBox="0 0 160 50"><path d="M4 22q6-8 11 0 5-8 11 0M40 10q5-7 9 0 4-7 9 0M70 30q5-7 9 0 4-7 9 0M104 14q4-6 8 0 4-6 8 0M128 36q4-6 8 0 4-6 8 0"/></svg>
        <span class="ri-kite k1"><i></i></span><span class="ri-kite k2"><i></i></span><span class="ri-kite k3"><i></i></span></div>
      <div class="ri-t"><span class="mono">Series 01 · A travel documentary</span><h2 id="ri-h" aria-label="Rajasthan">${letters}</h2><p class="mono ri-places">${S.films.places.map((x) => `<span>${esc(x.name)}</span>`).join("")}</p></div>
      <svg class="ri-far" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V150Q90 110 180 128T380 96Q470 70 560 104T780 84Q900 58 1010 100T1200 92V200Z"/></svg>
      <svg class="ri-fort" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="ri-hill" d="M0 300V214Q160 176 320 196T640 178T960 196T1200 206V300Z"/><path class="ri-wall" d="${wall}"/><path class="ri-win" d="${win}"/></svg>
      <svg class="ri-dune d1" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V96Q220 30 470 92T930 70T1200 88V200Z"/></svg>
      <div class="ri-caravan" aria-hidden="true"><svg viewBox="0 0 250 46">${camel(0, 0.8)}${camel(62, 1)}${camel(128, 0.9)}${camel(192, 0.74)}</svg></div>
      <svg class="ri-dune d2" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V132Q300 74 620 128T1200 112V200Z"/></svg>
      <svg class="ri-dune d3" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V168Q340 126 700 164T1200 150V200Z"/></svg>
      ${rajDecor()}
      <div class="ri-posts" aria-hidden="true">${cards.map((x, i) => `<figure class="ri-post p${i}" style="--i:${i}"><img src="${esc(x.thumb)}" alt="" loading="lazy"><figcaption>${esc(x.name)}</figcaption></figure>`).join("")}</div>
      <i class="raj-border ri-b top" aria-hidden="true"></i><i class="raj-border ri-b bottom" aria-hidden="true"></i>
    </div></div></section>`;
  }
  function films() {
    const F = S.films, eps = F.places, D = discs();
    const yt = (id) => "https://www.youtube.com/watch?v=" + id;
    // Map: the outline of Rajasthan (DataMeet boundaries, simplified) and the places on it, by real coordinates
    const M = F.map, W = M.W, H = M.H;
    const X = (lon) => M.pad + (lon - M.lon0) * M.k * M.sx, Y = (lat) => M.pad + (M.lat1 - lat) * M.sx;
    const route = eps.map((x, i) => `${i ? "L" : "M"}${X(x.lon).toFixed(1)} ${Y(x.lat).toFixed(1)}`).join(" ");
    const grid = `<path class="raj" d="${M.path}"/><path class="route" d="${route}"/>
      <g class="compass" transform="translate(${W - 58} 70)"><circle r="26"/><path d="M0 -22 L5 0 L0 22 L-5 0Z"/><text y="-30" text-anchor="middle">N</text></g>
      <text class="raj-name" x="${X(69.45).toFixed(1)}" y="${Y(23.55).toFixed(1)}">RAJASTHAN</text>`;
    const LABEL = { tr: [12, -10, "start"], l: [-12, 6, "end"], bl: [-10, 24, "end"], br: [10, 24, "start"] }; // where a place's name sits: films.js → label
    const pts = eps.map((x, i) => `<g class="pt ${x.status === "Documented" ? "done" : "wip"}" data-i="${i}" style="--d:${i * 0.35}s" transform="translate(${X(x.lon).toFixed(1)} ${Y(x.lat).toFixed(1)})"><circle class="pulse" r="7"/><circle class="dotp" r="6"/>${((l) => `<text x="${l[0]}" y="${l[1]}" text-anchor="${l[2]}">${esc(x.name)}</text>`)(LABEL[x.label] || LABEL.tr)}<title>${esc(x.name)}, ${esc(x.status)}</title></g>`).join("");
    const docd = eps.filter((x) => x.status === "Documented").length;
    const btn = (act, label) => `<li><button type="button" class="nav-i" data-act="${act}">${label}</button></li>`;
    const d0 = D[0];
    const R = F.road, RD = "assets/img/films/road/";
    // The landing: half a screen of the road, photos drifting up and down in columns, the title in the middle
    const allRoad = R ? R.cols.flat() : [];
    const roadCols = R ? Array.from({ length: 7 }, (_, c) => allRoad.filter((_, k) => (k + c * 2) % 7 < 3).concat(allRoad.slice(c, c + 2))) : [];
    const roadHero = R ? `<section class="fl-hero fl-half" aria-labelledby="fl-h">
        <div class="fl-cols" aria-hidden="true">${roadCols.map((col, ci) => `<div class="fl-col c${ci % 3}" style="--d:${(ci * 7) % 11}s"><div class="fl-track">${[...col, ...col].map(([f, place]) => `<figure><img src="${RD + esc(f)}.webp" alt="" loading="${ci < 4 ? "eager" : "lazy"}"><figcaption class="mono">${esc(place)}</figcaption></figure>`).join("")}</div></div>`).join("")}</div>
        <div class="fl-in"><h1 id="fl-h">${esc(R.title)}</h1></div>
      </section>` : "";
    return `<main id="main" class="films-page${fxIntro ? " fx-enter" : ""}">
      <div class="fl-stage">${roadHero}
      <section class="dvd" aria-label="Films, played on a DVD player"><div class="wrap">
        <div class="dvd-head"><span class="dot-label"><i class="rec" aria-hidden="true"></i> .films · reel 01</span></div>

        <div class="tv" id="tv" tabindex="0" aria-describedby="dvd-hint">
          <div class="tv-bg" id="tv-bg" aria-hidden="true"></div>
          <div class="scr" data-scr="menu">
            <div class="scr-top mono"><span id="m-disc">SDR FILMS · DISC ${d0.no}</span><span id="m-count">CHAPTERS</span></div>
            <div class="menu-body"><span class="mono dvd-kind" id="m-kind">${esc(d0.kind)}</span><h1 class="dvd-title" id="m-title">${esc(F.headline)}</h1>
              <ul class="dvd-menu">${btn("playall", "Play all")}${btn("scenes", "Scene selection")}${btn("about", "About this disc")}${btn("eject", "Eject")}</ul></div>
          </div>
          <div class="scr" data-scr="scenes" hidden>
            <div class="scr-top mono"><span>SCENE SELECTION</span><span id="s-disc"></span></div>
            <div class="scenes" id="scenes"></div>
          </div>
          <div class="scr" data-scr="play" hidden>
            <div class="play-media" id="play-media"></div>
            <div class="osd osd-tl mono"><i class="rec" aria-hidden="true"></i><span id="osd-mode">PREVIEW</span></div>
            <div class="osd osd-tr mono" id="osd-ch">CH 01</div>
            <div class="play-cap"><span class="mono" id="play-sub"></span><b id="play-name"></b></div>
            <div class="play-bar"><span class="mono" id="tc">00:00:00:00</span><span class="bar"><i id="bar"></i></span>
              <span class="ctl"><button type="button" class="nav-i" data-act="prev" aria-label="Previous chapter">⏮</button><button type="button" class="nav-i" data-act="pause" aria-label="Pause or play" id="pp">❚❚</button><button type="button" class="nav-i" data-act="next" aria-label="Next chapter">⏭</button><button type="button" class="nav-i mono" data-act="menu">MENU</button><a class="watch nav-i" id="watch" href="${esc(F.channel)}" target="_blank" rel="noopener">Watch the film ↗</a></span></div>
          </div>
          <div class="scr scr-load" data-scr="load" hidden><span class="mono" id="load-msg">LOADING</span></div>
          <div class="osd-flash mono" id="osd-flash" aria-hidden="true"></div>
          <div class="saver" id="saver" hidden aria-hidden="true"><span id="saver-logo">SDR</span></div>
        </div>

        <div class="deck-wrap"><div class="deck" id="deck">
          <span class="deck-brand"><b>SDR</b><span class="mono">DVD · VIDEO</span></span>
          <span class="slot"><span class="tray" id="tray"><span class="disc"><img id="disc-img" src="${esc(d0.items[0].thumb)}" alt=""></span></span></span>
          <span class="vfd mono"><i class="vfd-disc" aria-hidden="true"></i><span id="vfd" aria-live="polite">DISC ${d0.no}</span></span>
          <span class="deck-btns">
            <button type="button" data-act="eject" aria-label="Open or close the tray">⏏</button>
            <button type="button" data-act="prev" aria-label="Previous chapter">⏮</button>
            <button type="button" data-act="playpause" aria-label="Play or pause" class="pp">▶</button>
            <button type="button" data-act="next" aria-label="Next chapter">⏭</button>
            <button type="button" data-act="stop" aria-label="Stop and go to the menu">■</button>
          </span>
          <i class="led" id="led" aria-hidden="true"></i>
        </div></div>
        <p id="dvd-hint" class="mono muted dvd-hint">Drag a disc into the player, or tap one · arrow keys move · Enter selects · M for menu · E to eject</p>

        <div class="cases" role="list" aria-label="Disc collection">${D.map((d, i) => `<div role="listitem" style="--i:${i}"><button type="button" class="case${i === 0 ? " in" : ""}" data-disc="${i}" aria-label="Load disc ${d.no}: ${esc(d.title)}">
          <span class="case-disc" aria-hidden="true"><img src="${esc(d.items[0].thumb)}" alt=""></span>
          <span class="case-cover">${d.items[0].thumb ? `<img src="${esc(d.items[0].thumb)}" alt="">` : ""}<span class="case-top mono">SDR FILMS · DISC ${d.no}</span><span class="case-t"><span class="mono">${esc(d.kind)}</span><b>${esc(d.title)}</b></span></span>
          <span class="case-tag mono">In the player</span></button></div>`).join("")}</div>
      </div></section></div>

      <div class="scene-raj" data-scene="rajasthan">${rajIntro()}
      <section class="section wrap series-card" id="series" data-reveal>
        <span class="mono">Series ${esc(F.series.number)}</span><h2>${esc(F.series.title)}</h2><button type="button" class="more load-disc" data-load-disc="rajasthan">Play this disc</button>
        <p class="lead">${esc(F.intro)}</p>
      </section>

      <section class="wrap" id="route" aria-labelledby="rt-h">
        <h2 id="rt-h" class="sr">The route</h2>
        <div class="places-grid">
          <figure class="map" data-reveal><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the places I have filmed in Rajasthan"><g class="grid">${grid}</g>${pts}</svg>
            <figcaption><span><i class="k done"></i>Documented</span><span><i class="k wip"></i>In progress</span><span class="map-src">Outline: DataMeet</span></figcaption></figure>
          <ol class="places">${eps.map((x, i) => `<li data-reveal>${x.film ? `<a class="place" data-i="${i}" href="${yt(x.film)}" target="_blank" rel="noopener" data-yt="${esc(x.film)}" data-title="${esc(x.name)}" data-thumb="${esc(x.thumb || "")}">` : `<div class="place" data-i="${i}">`}
            <span class="pf">${x.thumb ? `<img src="${esc(x.thumb)}" alt="" loading="lazy">` : `<span class="pf-ph">In the edit</span>`}</span>
            <span class="pt-t"><span class="mono muted">CH ${pad2(i + 1)} · ${esc(x.region)}${x.year ? " · " + esc(x.year) : ""}${x.runtime ? " · " + esc(x.runtime) : ""}</span><b>${esc(x.name)}</b>${x.alt ? `<span class="muted">${esc(x.alt)}</span>` : ""}</span>
            <span class="chip${x.status === "Documented" ? "" : " blue"}">${esc(x.status)}</span>${x.film ? `<span class="play" aria-hidden="true">▶</span>` : ""}
            ${x.film ? "</a>" : "</div>"}</li>`).join("")}</ol>
        </div>
      </section>

      <section class="section" id="stills" aria-labelledby="st-h"><div class="wrap"><div class="section-head" data-reveal><div><span class="dot-label">.stills</span><h2 id="st-h">Frames from the road.</h2></div></div></div>
        <div class="strip rstrip" data-dstrip aria-label="Stills from Rajasthan. Drag sideways to move through them."><div class="strip-track">${((fr) => fr + fr)([...(F.road ? F.road.cols.flat().map(([f, place]) => ({ src: `assets/img/films/road/${f}.webp`, name: place })) : []), ...eps.filter((x) => x.thumb).map((x) => ({ src: x.thumb, name: x.name }))].map((x, i) => `<figure class="frame"><img src="${esc(x.src)}" alt="${esc(x.name)}" loading="lazy" draggable="false"><figcaption class="mono">${pad2(i + 1)}A · ${esc(x.name.toUpperCase())}</figcaption></figure>`).join(""))}</div></div>
      </section>

      <i class="raj-border bottom" aria-hidden="true"></i></div>



      ${F.coursework.length ? `<section class="section wrap" id="coursework" aria-labelledby="cw-h" style="padding-top:0"><div class="section-head" data-reveal><div><span class="dot-label">.coursework documentation</span><h2 id="cw-h">Design school, on film.</h2></div><button type="button" class="more load-disc" data-load-disc="coursework">Play this disc</button></div>
        <p class="lead" style="margin:-16px 0 32px">Short films summing up courses at the School of Design, IIT Jodhpur.</p>
        <div class="dcourse">${designDeco()}<div class="dc-grid">${F.coursework.map((f, i) => courseCard(f, i)).join("")}</div></div></section>` : ""}

      ${(F.extra || []).length ? `<section class="section wrap" id="more-films" aria-labelledby="mf-h" style="padding-top:0"><div class="section-head" data-reveal><div><span class="dot-label">.other films</span><h2 id="mf-h">The ones I keep going back to.</h2></div><button type="button" class="more load-disc" data-load-disc="others">Play this disc</button></div>
        ${heartFilm(F.extra.find((x) => x.feature))}<div class="tix">${F.extra.filter((x) => !x.feature).map((f, i) => ticket(f, i)).join("")}</div></section>` : ""}

      ${(F.trailers || []).length ? `<section class="section wrap" id="trailers" aria-labelledby="tr-h"><div class="section-head" data-reveal><div><span class="dot-label">.from the projects</span><h2 id="tr-h">From the projects.</h2></div></div>
        ${worldSelect(F.trailers)}</section>` : ""}

      <section class="section wrap next-stops" id="next" data-reveal><span class="dot-label">.next stops</span><h2>More places soon.</h2>
        <p class="lead">${F.planned.length ? "Planned: " + F.planned.map((x) => esc(x.name)).join(", ") + "." : "This page grows with every trip."}</p></section>
    </main>`;
  }

  /* ---------- WRITING ---------- */
  function papers() {
    return S.writing.map((w) => { const b = byId[w.basedOn]; return `<article class="paper"><span class="mono muted">${esc(w.venue)}</span>
        <div style="display:grid;gap:12px"><h2>${esc(w.title)}</h2><p class="muted">${esc(w.abstract || "Abstract to be added once the camera-ready version is final.")}</p>${b ? `<a class="more" href="${href(b)}">Based on ${esc(b.title)}</a>` : ""}</div>
        <div style="display:grid;gap:10px;justify-items:start"><span class="chip blue">${esc(w.status)}</span>${w.href ? `<a class="btn" href="${esc(w.href)}" target="_blank" rel="noopener">Read the paper</a>` : ""}</div></article>`; }).join("");
  }
  function writing() {
    return `<main id="main">
      <div class="wrap page-head"><span class="label">Writing</span><h1>Papers and notes.</h1><p class="lead">Research that grew out of the work.</p></div>
      <div class="wrap">${papers()}</div>
    </main>`;
  }

  /* ---------- ABOUT ---------- */
  function about() {
    return `<main id="main">
      <div class="wrap page-head about-top">
        <div><span class="label">About</span><h1>A designer building uncommon ideas.</h1>
        <p class="lead" style="max-width:44ch">I'm ${esc(S.owner.name)}, an interaction designer. I trained in interaction design at PES University and in XR design at IIT Jodhpur. Today I design AI-supported tools for oncologists at i3 Digital Health.</p>
        <p style="margin-top:20px;max-width:52ch">${esc(S.owner.bio)}</p></div>
        <div class="portrait">${S.owner.portrait ? `<img src="${esc(S.owner.portrait)}" alt="Portrait of ${esc(S.owner.name)}">` : `<span class="label">Portrait to come</span>`}</div>
      </div>
      ${S.owner.workSetup ? `<figure class="wrap setup">${S.owner.workSetupVideo ? `<video src="${esc(S.owner.workSetupVideo)}" poster="${esc(S.owner.workSetup)}" muted loop playsinline autoplay preload="metadata" aria-label="My desk: a laptop and a monitor running video-editing software, lit green"></video>` : `<img src="${esc(S.owner.workSetup)}" alt="My desk: a laptop and a monitor running video-editing software, lit green" loading="lazy">`}<figcaption>Just my work setup.</figcaption></figure>` : ""}
      <section class="wrap section" style="padding-top:24px" aria-labelledby="j-h"><div class="section-head"><div><span class="label">Journey</span><h2 id="j-h">How I got here.</h2></div><a class="more" href="#resume">Résumé</a></div>
        <div class="timeline">${S.journey.map((j) => `<div class="tl"><span class="yr">${esc(j.years)}</span><span class="rail" aria-hidden="true"></span><div class="body"><h3>${esc(j.place)}</h3><p class="muted">${esc(j.line)}</p></div></div>`).join("")}</div>
      </section>
      ${(S.writing || []).length ? `<section class="wrap section" id="sec-writing" aria-labelledby="w-h"><div class="section-head"><div><span class="label">Writing</span><h2 id="w-h">Papers and notes.</h2></div></div>${papers()}</section>` : ""}
      ${contactBlock()}
    </main>`;
  }

  /* ---------- RÉSUMÉ ---------- */
  function resume() {
    // A web copy of the PDF résumé (owner.resumePdf), laid out like the sheet itself
    const R = S.resume, pdf = S.owner.resumePdf, li = (S.owner.links.find((l) => /linkedin/i.test(l.label)) || {}).href || "";
    const H = (t) => `<h2 class="rs-h">${esc(t)}</h2>`;
    return `<main id="main">
      <div class="wrap page-head rs-head"><span class="label">Résumé</span><h1>${esc(S.owner.name)}</h1><p class="lead">${esc(R.headline)}</p>
        <div class="rs-acts">${pdf ? `<a class="btn" href="${esc(pdf)}" download="Srijith-D-Raj-Resume.pdf">Download the PDF</a><a class="btn ghost" href="${esc(pdf)}" target="_blank" rel="noopener">Open in a new tab</a>` : ""}<button class="btn ghost" type="button" data-copy="${esc(S.owner.email)}">Copy email</button></div></div>
      <div class="wrap"><article class="rs-sheet" aria-label="Résumé of ${esc(S.owner.name)}">
        <header class="rs-top"><div><p class="rs-name">${esc(S.owner.name)}</p><p class="rs-role">${esc(R.headline)}</p></div>
          <p class="rs-contact"><span>${esc(R.phone)}</span><span class="sel">${esc(S.owner.email)}</span><span><a href="#home">Portfolio</a>${li ? ` · <a href="${esc(li)}" target="_blank" rel="noopener">LinkedIn</a>` : ""}</span></p></header>
        <p class="rs-sum">${esc(R.summary)}</p>
        <section>${H("Education")}<div class="rs-tw"><table class="rs-t"><thead><tr><th scope="col">Degree</th><th scope="col">Institute</th><th scope="col">CGPA</th><th scope="col">Year</th></tr></thead><tbody>${R.education.map((x) => `<tr><td>${esc(x.degree)}</td><td>${esc(x.inst)}</td><td>${esc(x.cgpa)}</td><td>${esc(x.years)}</td></tr>`).join("")}</tbody></table></div></section>
        <section>${H("Experience")}${R.experience.map((x) => `<div class="rs-e"><div class="rs-r"><p><b>${esc(x.org)}</b> — ${esc(x.role)}</p><span>${esc(x.years)}</span></div><div class="rs-r rs-i"><p>${esc(x.area)}</p><span>${esc(x.place)}</span></div><ul>${x.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</section>
        <section>${H("Selected projects")}${R.projects.map((x) => { const p = P.find((q) => q.id === x.id); return `<div class="rs-e"><div class="rs-r"><p>${p ? `<a href="${href(p)}"><b>${esc(x.title)}</b></a>` : `<b>${esc(x.title)}</b>`} — ${esc(x.sub)}</p><span>${esc(x.date)}</span></div><div class="rs-r rs-i"><p>${esc(x.line)}</p></div><ul>${[["Challenge", x.challenge], ["Solution", x.solution], ["Outcome", x.outcome]].map(([k, t]) => `<li><b>${k}:</b> ${esc(t)}</li>`).join("")}</ul></div>`; }).join("")}</section>
        <section>${H("Skills & tools")}<dl class="rs-sk">${R.skills.map((g) => `<div><dt>${esc(g.group)}:</dt><dd>${g.items.map(esc).join(" · ")}</dd></div>`).join("")}</dl></section>
      </article></div>
    </main>`;
  }

  /* ---------- COLOPHON ---------- */
  function colophon() {
    return `<main id="main"><div class="wrap page-head"><span class="label">Colophon</span><h1>About this archive.</h1></div>
      <div class="wrap" style="max-width:calc(var(--text) + 32px);margin-left:max(0px, calc((100vw - var(--max)) / 2));display:grid;gap:22px;font-size:19px">
        <p>This site is my design archive. It keeps the finished work, the coursework and the experiments, so it still makes sense to someone reading it years from now.</p>
        <p><b>How it's built.</b> Plain HTML, CSS and JavaScript, with every project held in one data file. There is no framework, no build step and no subscription: the files are mine, and the only cost is the domain.</p>
        <p><b>How it's organised.</b> Every project has an accession number, like SDR/26/01: the year it was made, then its order within that year. You can sort the archive by discipline, by chapter of my life, by theme, or by depth, from full case studies to single images.</p>
        <p><b>Type.</b> Inter Tight for headings, Inter for text and JetBrains Mono for numbers. The one colour is the blue from TexGenie, my B.Des thesis.</p>
        <p><b>Last updated</b> ${esc(S.owner.updated)}. Contact: <span style="user-select:all">${esc(S.owner.email)}</span></p>
      </div></main>`;
  }
  function notFound() {
    return `<main id="main"><div class="wrap page-head"><span class="label">Not found</span><h1>That page isn't in the archive.</h1><p class="lead">It may have moved. Search for it, or start from the archive.</p><p style="margin-top:28px"><a class="btn" href="#archive">Open the archive</a></p></div></main>`;
  }

  /* ---------- command palette ---------- */
  function palette() {
    const pages = [["Home", "#home"], ...(S.areas || []).map((x) => [x.label, "#" + x.slug]), ["Archive", "#archive"], ["Films", "#films"], ["Writing", "#writing"], ["About", "#about"], ["Résumé", "#resume"], ["Colophon", "#colophon"]];
    const actions = [["Copy email address", "copy"], ["Switch light or dark", "theme"], ["Open a random project", "random"]];
    const bg = document.createElement("div");
    bg.className = "palette-bg";
    bg.innerHTML = `<div class="palette" role="dialog" aria-modal="true" aria-label="Search"><label class="sr" for="pal-q">Search projects and pages</label><input id="pal-q" type="text" placeholder="Search projects, pages and actions" autocomplete="off"><ul id="pal-list" role="listbox" data-lenis-prevent></ul><div class="foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div></div>`;
    document.body.appendChild(bg);
    const input = $("#pal-q", bg), ul = $("#pal-list", bg);
    let sel = 0, items = [];
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const m = (s) => !q || s.toLowerCase().includes(q);
      const pr = P.filter((p) => m([p.title, p.summary, p.discipline, p.context, p.tools, p.year].join(" ")));
      const pg = pages.filter(([l]) => m(l)), ac = actions.filter(([l]) => m(l));
      items = [];
      let html = "";
      const grp = (title, arr, fn) => { if (!arr.length) return; html += `<li class="grp label" role="presentation">${title}</li>`; arr.forEach((x) => { const [label, h, sub, act] = fn(x); const i = items.length; items.push({ h, act }); html += `<li role="option"><a href="${h || "#"}" data-i="${i}"${act ? ` data-act="${act}"` : ""}><span>${esc(label)}</span><span class="mono muted">${esc(sub || "")}</span></a></li>`; }); };
      grp("Projects", pr, (p) => [p.title, href(p), p.discipline + " · " + yearLabel(p)]);
      grp("Pages", pg, ([l, h]) => [l, h, ""]);
      grp("Actions", ac, ([l, a]) => [l, "", "", a]);
      ul.innerHTML = html || `<li class="grp muted">No matches.</li>`;
      sel = Math.min(sel, Math.max(items.length - 1, 0));
      mark();
    };
    const mark = () => $$("a[data-i]", ul).forEach((a) => { const on = +a.dataset.i === sel; a.classList.toggle("sel", on); a.setAttribute("aria-selected", on); if (on) a.scrollIntoView({ block: "nearest" }); });
    const close = () => { bg.remove(); document.removeEventListener("keydown", key, true); };
    const run = (i) => { const it = items[i]; if (!it) return; close(); if (it.act) doAction(it.act); else location.hash = it.h; };
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % items.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; mark(); }
      else if (e.key === "Enter") { e.preventDefault(); run(sel); }
    };
    document.addEventListener("keydown", key, true);
    input.addEventListener("input", () => { sel = 0; draw(); });
    ul.addEventListener("click", (e) => { const a = e.target.closest("a[data-i]"); if (a) { e.preventDefault(); run(+a.dataset.i); } });
    bg.addEventListener("click", (e) => { if (e.target === bg) close(); });
    draw(); input.focus();
  }
  function doAction(a) {
    if (a === "copy") copy(S.owner.email);
    if (a === "theme") toggleTheme();
    if (a === "random") location.hash = href(P[Math.floor(Math.random() * P.length)]);
  }

  /* ---------- utilities ---------- */
  document.addEventListener("error", (e) => {
    const t = e.target; if (!t || !/^(IMG|VIDEO)$/.test(t.tagName) || t.closest(".rf-fr, .disc-ghost, .fs-frame, .tvfx")) return;
    if (t.closest("[data-soft]")) { t.remove(); return; }   // a designed fallback sits underneath; just let it show
    const file = (t.getAttribute("src") || "").split("/").pop(), kind = t.tagName === "VIDEO" ? "video" : t.dataset.ph || (t.closest(".dev, .ws-media, .figs.phones, .hp-media") ? "screen" : "visual");
    const w = document.createElement("span"); w.innerHTML = si(kind, file); const n = w.firstChild; t.classList.forEach((c) => n.classList.add(c)); t.replaceWith(n);
  }, true);
  // Colour-vision filters (Machado, Oliveira and Fernandes, 2009, full severity), used by the simulator blocks
  document.body.insertAdjacentHTML("beforeend", `<svg class="sr" aria-hidden="true" focusable="false"><defs>${[["prot", "0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0"], ["deut", "0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0"], ["trit", "1.255528 -0.076749 -0.178779 0 0 -0.078411 0.930809 0.147602 0 0 0.004733 0.691367 0.303900 0 0"], ["achr", "0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0"]].map(([k, m]) => `<filter id="cb-${k}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${m} 0 0 0 1 0"/></filter>`).join("")}</defs></svg>`);
  // YouTube and Figma can be embedded on the real site; previews elsewhere link out instead
  const EMBED_OK = (() => { try { const h = location.hostname; return location.protocol === "file:" || /(^|\.)srijithdraj\.com$|\.pages\.dev$|^localhost$|^127\.0\.0\.1$/.test(h) || (S.owner.embedHosts || []).some((x) => h === x || h.endsWith("." + x)); } catch (e) { return false; } })();
  function theatre(id, title, thumb) {
    const back = document.activeElement, yt = "https://www.youtube.com/watch?v=" + id;
    const el = document.createElement("div");
    el.className = "theatre"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", title || "Film"); el.setAttribute("data-lenis-prevent", "");
    el.innerHTML = `<div class="th-in"><div class="th-top"><span class="mono"><i class="rec" aria-hidden="true"></i>${esc(title || "Now playing")}</span><button type="button" class="th-x" aria-label="Close">✕</button></div>
      <div class="th-screen">${EMBED_OK ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(title || "Film")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
        : `${thumb ? `<img src="${esc(thumb)}" alt="">` : ""}<p>Films play right here on the live site. In this preview, open it on YouTube.</p>`}</div>
      <div class="th-bot"><a class="btn${EMBED_OK ? " ghost" : ""}" href="${yt}" target="_blank" rel="noopener">Watch on YouTube ↗</a></div></div>`;
    document.body.appendChild(el); if (lenis) lenis.stop();
    requestAnimationFrame(() => el.classList.add("on"));
    const close = () => { el.classList.remove("on"); removeEventListener("keydown", key); if (lenis) lenis.start(); setTimeout(() => el.remove(), 260); if (back && back.focus) back.focus({ preventScroll: true }); };
    const key = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key);
    el.addEventListener("click", (e) => { if (e.target === el || e.target.closest(".th-x")) close(); });
    $(".th-x", el).focus();
  }

  function showState(fr, i) {
    $$("[data-state]", fr).forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
    $$(".ws-media img", fr).forEach((im, k) => { im.classList.toggle("on", k === i); if (k === i) im.removeAttribute("aria-hidden"); else im.setAttribute("aria-hidden", "true"); });
  }
  // Screens with several states step through them on their own while in view, until someone picks one
  /* ---------- the motion kit: pinned stages and scroll-scrubbed blocks ---------- */
  const CB = [["none", "Typical"], ["prot", "Protanopia"], ["deut", "Deuteranopia"], ["trit", "Tritanopia"], ["achr", "Monochromacy"]];
  const PIN = {
    story(el) {
      const steps = $$(".sb-step", el), scr = $$(".sb-scr", el), dots = $$(".sb-rail button", el), n = scr.length; let cur = 0;
      dots.forEach((d, i) => d.addEventListener("click", () => { const top = el.getBoundingClientRect().top + scrollY, span = el.offsetHeight - innerHeight; goTo(top + span * (i + 0.5) / n); }));
      return (p) => {
        const i = Math.min(n - 1, Math.floor(p * n)); el.style.setProperty("--sp", (p * n - i).toFixed(3));
        if (i === cur) return; el.dataset.dir = i > cur ? "1" : "-1"; cur = i; haptic("tick");
        [steps, scr].forEach((L) => L.forEach((x) => { const k = +x.dataset.i; x.classList.toggle("on", k === i); x.classList.toggle("past", k < i); }));
        dots.forEach((d, k) => d.classList.toggle("on", k === i));
      };
    },
    appframe(el) {
      const tabs = $$("[data-af]", el), scr = $$(".af-s", el), txt = $$(".af-t", el), path = $(".af-path b", el), n = tabs.length; let cur = 0;
      tabs.forEach((t, i) => t.addEventListener("click", () => { const top = el.getBoundingClientRect().top + scrollY, span = el.offsetHeight - innerHeight; goTo(top + span * (i + 0.5) / n); }));
      return (p) => { const i = Math.min(n - 1, Math.floor(p * n)); if (i === cur) return; cur = i; haptic("tick");
        [tabs, scr, txt].forEach((L) => L.forEach((x, k) => x.classList.toggle("on", k === i))); if (path) path.textContent = tabs[i].textContent.replace(/^\d+/, ""); };
    },
    stack(el) {
      const cards = $$(".stk-card", el), n = cards.length, A = 0.78;
      return (p) => {
        const a = clamp01(p / A) * n, t = cards.map((_, i) => easeOut(clamp01(a - i)));
        cards.forEach((c, i) => {
          const d = t.slice(i + 1).reduce((s, v) => s + v, 0), sgn = i % 2 ? 1 : -1;
          c.style.transform = `translate3d(0, ${((1 - t[i]) * 108).toFixed(2)}vh, 0) translateY(${(-d * 18).toFixed(1)}px) scale(${(1 - Math.min(d, 4) * 0.045).toFixed(4)}) rotate(${((1 - t[i]) * sgn * 7 + sgn * 1.4 * Math.min(1, d)).toFixed(2)}deg)`;
          c.style.setProperty("--d", Math.min(d, 3).toFixed(3));
        });
        el.style.setProperty("--b", easeOut(clamp01((p - A) / (1 - A))).toFixed(4));
      };
    },
    hscroll(el) {
      const tr = $(".hs-track", el), cnt = $(".hs-count", el), items = $$(".hs-item", el), bar = $(".hs-bar i", el); let dist = 0, last = -1;
      const size = () => { dist = Math.max(0, tr.scrollWidth - document.documentElement.clientWidth); el.style.height = `calc(100svh + ${Math.round(dist)}px)`; };
      size(); addEventListener("resize", size); $$("img", tr).forEach((im) => im.addEventListener("load", size, { once: true }));
      cleanup.push(() => removeEventListener("resize", size));
      return (p) => {
        tr.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`; bar.style.transform = `scaleX(${p.toFixed(4)})`;
        const i = Math.min(items.length - 1, Math.round(p * (items.length - 1))); if (i !== last) { last = i; cnt.textContent = pad2(i + 1); }
      };
    },
    holo(el) {
      const ps = $$(".holo-p", el), n = ps.length, hi = $(".hh-i", el), hy = $(".hh-y", el), A = 34; let cur = 0;
      return (p) => {
        const W = el.clientWidth, R = Math.min(1150, W * 0.95), f = p * (n - 1);
        ps.forEach((x, i) => {
          const a = (i - f) * A, r = (a * Math.PI) / 180, o = clamp01(1 - Math.abs(a) / (A * 2.2));
          x.style.transform = `translate3d(${(Math.sin(r) * R * 0.6).toFixed(1)}px, 0, ${((Math.cos(r) - 1) * R * 0.6).toFixed(1)}px) rotateY(${(-a * 0.9).toFixed(2)}deg)`;
          x.style.opacity = o.toFixed(3); x.style.zIndex = String(100 - Math.round(Math.abs(a))); x.classList.toggle("on", Math.abs(a) < A / 2);
        });
        const y = Math.round(f * A); hy.textContent = `YAW ${y >= 0 ? "+" : "-"}${String(Math.abs(y)).padStart(3, "0")}°`;
        const i = Math.round(f); if (i !== cur) { cur = i; hi.textContent = pad2(i + 1); el.classList.remove("blip"); void el.offsetWidth; el.classList.add("blip"); haptic("tick"); }
      };
    },
    // The Rajasthan title card: full screen first, then it draws back as you keep scrolling
    // Rajasthan arrives full screen (night turns to dusk, the fort and dunes rise, the name is set letter by letter),
    // then shortens into a banner exactly as fast as the series below it comes up
    rajintro(el) {
      const inn = $(".pin-in", el), next = el.nextElementSibling;
      return (p) => {
        const full = inn.clientHeight, min = full * 0.42, top = inn.getBoundingClientRect().top;
        const h = next ? Math.max(min, Math.min(full, next.getBoundingClientRect().top - top)) : full, q = 1 - (h - min) / Math.max(1, full - min);
        el.style.setProperty("--h", h.toFixed(1) + "px"); el.style.setProperty("--q", q.toFixed(4));
        el.style.setProperty("--e", easeOut(clamp01(p / 0.52)).toFixed(4));
      };
    }
  };
  const GLYPHS = "▚▞▙▟░▒01<>/\\#+*";
  function decode(el, dur = 720) {
    if (reduced || el.dataset.dec) return; el.dataset.dec = "1";
    const parts = el.querySelectorAll(".cw").length ? $$(".cw", el) : [el], fin = parts.map((x) => x.textContent), t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      parts.forEach((x, j) => { const f = fin[j]; let out = ""; for (let c = 0; c < f.length; c++) out += (c / f.length < k * 1.25 - j * 0.04 || f[c] === " ") ? f[c] : GLYPHS[(Math.random() * GLYPHS.length) | 0]; x.textContent = out; });
      if (k < 1) requestAnimationFrame(step); else parts.forEach((x, j) => (x.textContent = fin[j]));
    };
    requestAnimationFrame(step);
  }
  const SCRUB = {
    chap: (el, r, vh) => clamp01((vh - r.top) / (vh * 0.72)),
    words: (el, r, vh) => clamp01((vh * 0.88 - r.top) / (r.height + vh * 0.38)),
    tl: (el, r, vh) => clamp01((vh * 0.72 - r.top) / Math.max(1, r.height))
  };
  // Workspace rows: one open at a time; the open one grows to full width and shows its numbered features
  function wsRows() {
    $$("[data-wsr]").forEach((w) => {
      if (w.dataset.wsrOn) return; w.dataset.wsrOn = "1";
      const rows = [...w.querySelectorAll(".wsr")];
      const set = (row, open) => {
        row.classList.toggle("open", open);
        row.querySelectorAll("[data-wsr-tog].wsr-scr").forEach((b) => b.setAttribute("aria-expanded", open ? "true" : "false"));
        const x = row.querySelector(".wsr-x"); if (x) x.setAttribute("aria-hidden", open ? "false" : "true");
      };
      const toggle = (row) => {
        const open = !row.classList.contains("open");
        const run = () => { rows.forEach((r) => set(r, r === row && open)); };
        if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(run); else run();
        setTimeout(() => { const top = row.getBoundingClientRect().top; if (top < 60 || top > innerHeight * 0.5) scrollTo({ top: scrollY + top - 90, behavior: "smooth" }); }, open ? 420 : 380);
      };
      rows.forEach((row, i) => {
        row.style.viewTransitionName = "wsr-" + i;
        row.querySelectorAll("[data-wsr-tog]").forEach((b) => b.addEventListener("click", () => toggle(row)));
        const hl = (j) => row.querySelectorAll("[data-j]").forEach((el) => el.classList.toggle("hl", el.dataset.j === j));
        row.querySelectorAll(".wsr-feats li, .wsr-pin").forEach((el) => { el.addEventListener("mouseenter", () => hl(el.dataset.j)); el.addEventListener("mouseleave", () => hl(null)); });
      });
      addEventListener("keydown", (e) => { if (e.key === "Escape") rows.forEach((r) => r.classList.contains("open") && set(r, false)); });
    });
  }
  function pins() {
    const list = [
      ...$$("[data-pin]").map((el) => ({ el, up: PIN[el.dataset.pin] && !reduced ? PIN[el.dataset.pin](el) : null, pin: true, last: -1 })),
      ...$$("[data-scrub]").map((el) => ({ el, f: SCRUB[el.dataset.scrub], last: -1 }))
    ].filter((x) => x.up || x.f);
    if (reduced) $$('[data-scrub="chap"]').forEach((el) => el.classList.add("in"));
    if (!list.length || reduced) return;
    let raf = 0;
    const run = () => {
      raf = 0; const vh = innerHeight;
      list.forEach((x) => {
        const r = x.el.getBoundingClientRect(); if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
        const p = x.pin ? clamp01(-r.top / Math.max(1, r.height - vh)) : x.f(x.el, r, vh);
        if (Math.abs(p - x.last) < 0.0004) return; x.last = p;
        x.el.style.setProperty("--p", p.toFixed(4)); if (x.up) x.up(p);
        if (x.el.dataset.scrub === "chap" && p > 0.16 && !x.el.classList.contains("in")) x.el.classList.add("in");
      });
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(run); };
    run(); onScroll(req); addEventListener("resize", req);
    cleanup.push(() => { removeEventListener("resize", req); cancelAnimationFrame(raf); });
  }
  function charts() {
    const els = $$("[data-chart]"); if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -18% 0px" });
    els.forEach((e) => io.observe(e)); cleanup.push(() => io.disconnect());
  }
  function compares() {
    $$("[data-cmp]").forEach((f) => {
      const r = $(".cmp-r", f), set = (v) => { f.style.setProperty("--x", v + "%"); r.value = v; };
      r.addEventListener("input", () => { f.classList.add("used"); set(+r.value); });
      if (reduced || !("IntersectionObserver" in window)) return;
      const io = new IntersectionObserver((ents) => { if (!ents[0].isIntersecting) return; io.disconnect(); const t0 = performance.now();
        const step = (now) => { if (f.classList.contains("used")) return; const k = Math.min(1, (now - t0) / 1800); set(Math.round(50 + Math.sin(k * Math.PI * 2) * 24 * (1 - k))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step); }, { rootMargin: "0px 0px -25% 0px" });
      io.observe(f); cleanup.push(() => io.disconnect());
    });
  }
  function cbsims() {
    $$("[data-cbs]").forEach((f) => {
      const v = $(".cbs-view", f), tag = $(".cbs-tag", f), btns = $$("[data-cb]", f), mode = $("[data-cbmode]", f); let raf = 0, idle = !reduced, t = 0;
      const pick = (k) => { f.style.setProperty("--cbf", k === "none" ? "none" : `url(#cb-${k})`); btns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.cb === k))); tag.textContent = CB.find((x) => x[0] === k)[1]; };
      btns.forEach((b) => b.addEventListener("click", () => { pick(b.dataset.cb); haptic("select"); }));
      mode.addEventListener("click", () => { const on = f.classList.toggle("full"); mode.setAttribute("aria-pressed", String(on)); haptic("tap"); });
      const at = (x, y) => { v.style.setProperty("--lx", x.toFixed(1) + "%"); v.style.setProperty("--ly", y.toFixed(1) + "%"); };
      v.addEventListener("pointermove", (e) => { idle = false; const r = v.getBoundingClientRect(); at(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); });
      const loop = () => { if (!idle || !v.isConnected) return; t += 0.008; at(50 + Math.sin(t * 1.3) * 30, 50 + Math.sin(t * 2.1) * 22); raf = requestAnimationFrame(loop); };
      pick("deut"); at(50, 50); raf = requestAnimationFrame(loop); cleanup.push(() => cancelAnimationFrame(raf));
    });
  }
  /* ---- The watch prototype (GPay for the wrist): a small state machine over hand-built screens ---- */
  function watchProto(b) {
    const C = ["#4F8EF7", "#35A56A", "#F2B93B", "#E5605A", "#8E6BE8", "#2BB3C0", "#F08A4B", "#5B6B8C", "#C95FA6"];
    const people = b.people || ["Kaira", "Arun", "Meera", "Dev", "Nila", "Sam", "Tara", "Ravi", "Isha"];
    const banks = b.banks || ["HDFC Bank", "ICICI Bank", "State Bank of India"];
    const ic = {
      gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/></svg>',
      nfc: '<svg viewBox="0 0 24 24"><path d="M3 9a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9 16a4.2 4.2 0 0 1 6 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/></svg>',
      bank: '<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18"/></svg>',
      book: '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="13" height="18" rx="2"/><circle cx="12.5" cy="10" r="2.2"/><path d="M9 16c1-2 6-2 7 0M4 7h2M4 12h2M4 17h2"/></svg>',
      back: '<svg viewBox="0 0 24 24"><path d="M14.5 6l-6 6 6 6"/></svg>',
      card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18"/></svg>',
      check: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="wk-ring"/><path d="M20 33l9 9 16-19" class="wk-tick"/></svg>',
      wrist: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7V3.5h6V7M9 17v3.5h6V17"/></svg>'
    };
    const av = (n, i) => `<button type="button" class="w-av" data-wpay="${esc(n)}" style="--c:${C[i % C.length]}" aria-label="Pay ${esc(n)}">${esc(n[0])}</button>`;
    const top = (t) => `<header class="w-top"><button type="button" class="w-back" data-wgo="home" aria-label="Back to home">${ic.back}</button><b>${esc(t)}</b></header>`;
    const slide = (id, title, sub, icon, to) => `<section class="w-s w-dim" data-s="${id}"><div class="w-sheet"><span class="w-ico">${icon}</span><div><b>${esc(title)}</b><em>${esc(sub)}</em></div>
        <button type="button" class="w-slide" data-wslide="${to}" aria-label="${esc(sub)}"><i></i></button></div><button type="button" class="w-cancel" data-wgo="home">Cancel</button></section>`;
    const tasks = [["lock", "Unlock the watch", "Press the side button"], ["nfc", "Pay at a scanner", "NFC, then your UPI PIN"], ["contacts", "Pay a contact", "Pick a person, slide to pay"], ["bank", "Switch bank account", "Slide to select, then choose"], ["settings", "Open settings", "The gear, top left"]];
    return `<div class="blk wide wp-b"><div class="wrap wp">
      <div class="wp-copy"><span class="label">Prototype</span><h3 class="wp-h">${esc(b.title || "Try it on the wrist.")}</h3><p class="wp-p">${esc(b.text || "This one works. Tap the screen, press the side button to unlock, and turn back home with the crown.")}</p>
        <ol class="wp-tasks">${tasks.map(([k, t, s2], i) => `<li><button type="button" data-wtask="${k}"><span class="mono">${pad2(i + 1)}</span><b>${t}</b><em>${s2}</em><i aria-hidden="true"></i></button></li>`).join("")}</ol>
      </div>
      <div class="wp-stage"><div class="wp-watch" data-watch data-state="lock">
        <span class="wp-band t" aria-hidden="true"></span><span class="wp-band b" aria-hidden="true"></span>
        <button type="button" class="wp-crown" data-wgo="home" aria-label="Crown: go home"></button>
        <button type="button" class="wp-side" data-wside aria-label="Side button: unlock or lock"></button>
        <div class="wp-case"><div class="wp-screen" role="group" aria-label="Watch screen" aria-live="polite">
          <section class="w-s w-lock on" data-s="lock"><span class="w-logo"><i></i><i></i><i></i><i></i></span><b class="w-brand">G Pay</b><button type="button" class="w-unlock" data-wside>Press side button to unlock <span aria-hidden="true">→</span></button></section>
          <section class="w-s w-home" data-s="home"><header class="w-hh"><button type="button" class="w-rb" data-wgo="settings" aria-label="Settings">${ic.gear}</button><b>G Pay</b><button type="button" class="w-rb w-pay" data-wgo="nfc" aria-label="Pay through NFC">${ic.nfc}<em>Pay</em></button></header>
            <div class="w-grid">${people.slice(0, 9).map(av).join("")}</div>
            <div class="w-side2"><button type="button" class="w-rb" data-wgo="contacts" aria-label="Pay to contacts">${ic.book}</button><button type="button" class="w-rb" data-wgo="bank" aria-label="Switch bank accounts">${ic.bank}</button></div>
            <button type="button" class="w-hist" data-wgo="history">Transaction history</button></section>
          ${slide("nfc", "Pay through NFC", "Slide to pay", ic.nfc, "scan")}
          <section class="w-s w-scan" data-s="scan"><p>Take the device near the scanner</p><span class="w-waves"><i></i><i></i><i></i>${ic.wrist}</span><b>Scanning</b></section>
          <section class="w-s w-pin" data-s="pin"><div class="w-dots"><i></i><i></i><i></i><i></i></div><div class="w-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k) => `<button type="button" data-wkey="${k}">${k}</button>`).join("")}</div><em class="w-upi">UPI PIN · any four digits</em></section>
          <section class="w-s w-done" data-s="done">${ic.check}<b>Payment successful!</b><em class="w-to"></em></section>
          <section class="w-s w-list" data-s="contacts">${top("Contacts")}<ul>${people.slice(0, 6).map((n, i) => `<li><button type="button" data-wpay="${esc(n)}"><span class="w-av s" style="--c:${C[i % C.length]}">${esc(n[0])}</span><span>${esc(n)}</span></button></li>`).join("")}</ul></section>
          ${slide("payc", "Pay to contacts", "Slide to pay", ic.book, "pin")}
          ${slide("bank", "Switch bank accounts", "Slide to select", ic.bank, "banks")}
          <section class="w-s w-list" data-s="banks">${top("Accounts")}<ul>${banks.map((n, i) => `<li><button type="button" data-wbank="${esc(n)}"${i ? "" : ' class="sel"'}><span class="w-av s sq" style="--c:${C[(i * 3) % C.length]}">${ic.bank}</span><span>${esc(n)}</span></button></li>`).join("")}<li><button type="button" data-wgo="cards"><span class="w-av s sq" style="--c:#5B6B8C">${ic.card}</span><span>Cards</span></button></li></ul></section>
          <section class="w-s w-list" data-s="cards">${top("Cards")}<div class="w-card"><i></i><b>···· ···· ···· 2345</b><em>Debit card</em></div></section>
          <section class="w-s w-list" data-s="settings">${top("Settings")}<ul class="plain">${["Personal info", "Notification and emails", "Privacy and security", "Raise BBPS dispute", "Help & feedback"].map((x) => `<li><span>${x}</span></li>`).join("")}<li><button type="button" data-wlock>Log out</button></li></ul></section>
          <section class="w-s w-list" data-s="history">${top("History")}<ul class="plain w-hl"><li class="w-empty"><span>No payments yet. Pay someone and it shows up here.</span></li></ul></section>
          <div class="w-toast" aria-hidden="true"></div>
        </div></div>
      </div><p class="wp-hint mono">Side button unlocks · Crown goes home</p></div>
    </div></div>`;
  }
  function watches() {
    $$("[data-watch]").forEach((w) => {
      const root = w.closest(".wp"), scr = $(".wp-screen", w), toastEl = $(".w-toast", w);
      let state = "lock", to = "", pin = 0, bank = "", timers = [], done = new Set();
      const later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
      const clear = () => { timers.forEach(clearTimeout); timers = []; };
      const toast = (m) => { toastEl.textContent = m; toastEl.classList.add("on"); later(1500, () => toastEl.classList.remove("on")); };
      const mark = (k) => { done.add(k); $$("[data-wtask]", root).forEach((b) => b.classList.toggle("done", done.has(b.dataset.wtask))); };
      const go = (s) => {
        clear(); state = s; w.dataset.state = s;
        $$(".w-s", scr).forEach((x) => x.classList.toggle("on", x.dataset.s === s));
        if (s === "pin") { pin = 0; $$(".w-dots i", scr).forEach((d) => d.classList.remove("on")); }
        if (s === "scan") later(reduced ? 600 : 2100, () => { haptic("tick"); go("pin"); });
        if (s === "done") {
          $(".w-to", scr).textContent = to ? "to " + to : "at the scanner"; haptic("success");
          const hl = $(".w-hl", scr), e = $(".w-empty", hl); if (e) e.remove();
          hl.insertAdjacentHTML("afterbegin", `<li><span>${esc(to || "NFC scanner")}</span><em>Paid${bank ? " · " + esc(bank) : ""}</em></li>`);
          mark(to ? "contacts" : "nfc"); later(2400, () => go("home"));
        }
        if (s === "settings") mark("settings");
        if (s === "home") { to = ""; mark("lock"); }
      };
      const unlockThen = (s) => { if (state === "lock") { go("home"); later(reduced ? 0 : 420, () => go(s)); } else go(s); };
      const click = (e) => {
        const t = e.target.closest("button"); if (!t || !root.contains(t)) return;
        if (t.dataset.wtask) { const k = t.dataset.wtask; haptic("tick"); if (k === "lock") { go("lock"); w.classList.remove("nudge"); void w.offsetWidth; w.classList.add("nudge"); } else unlockThen(k); return; }
        if (!w.contains(t)) return; haptic("tick");
        if (t.hasAttribute("data-wside")) return go(state === "lock" ? "home" : "lock");
        if (t.hasAttribute("data-wlock")) return go("lock");
        if (state === "lock") return;
        if (t.dataset.wgo) return go(t.dataset.wgo);
        if (t.dataset.wpay) { to = t.dataset.wpay; return go("payc"); }
        if (t.dataset.wslide) { t.classList.add("go"); const nx = t.dataset.wslide; return later(reduced ? 0 : 380, () => { t.classList.remove("go"); go(nx); }); }
        if (t.dataset.wbank) { bank = t.dataset.wbank; $$("[data-wbank]", scr).forEach((x) => x.classList.toggle("sel", x === t)); mark("bank"); toast("Paying from " + bank); return later(900, () => go("home")); }
        if (t.dataset.wkey !== undefined && state === "pin") { const d = $$(".w-dots i", scr); if (pin < 4) d[pin++].classList.add("on"); if (pin === 4) later(380, () => go("done")); }
      };
      root.addEventListener("click", click);
      cleanup.push(() => { clear(); root.removeEventListener("click", click); });
    });
  }
  /* ---- Fredrick Runs, playable in the page ---- */
  // ---------- Rasta La Vista, playable: the real board, tickets, events and action cards ----------
  const RLV = (() => {
    const ROWS = [["Delhi", "Bhopal", "Khajuraho", "Ooty"], ["Jaisalmer", "RoadJn-N", "Hyderabad", "RailJn-NE", "Kolkata"], ["Rishikesh", "Munnar", "Guwahati", "Lucknow", "Nagpur", "Kochi"], ["Shimla", "RailJn-W", "Puri", "FerryJn", "Hampi", "RoadJn-E", "Goa"], ["Ahmedabad", "Chennai", "Amritsar", "Jaipur", "Pune", "Agra"], ["Tirupati", "RoadJn-S", "Pahalgam", "RailJn-SE", "Mumbai"], ["Visakhapatnam", "Bangalore", "Konark", "Varanasi"]];
    const METRO = "Delhi Mumbai Chennai Kolkata Bangalore", HUB = "Nagpur Guwahati Visakhapatnam Hyderabad Pune Ahmedabad Jaipur Kochi Lucknow Bhopal";
    const Y = "Delhi Ooty Hyderabad Munnar Nagpur Shimla Goa Chennai Pune Pahalgam Visakhapatnam Varanasi", G = "Bhopal Jaisalmer Guwahati Kochi Hampi Amritsar Agra Tirupati Bangalore";
    const AIR = "Delhi Hyderabad Guwahati Kolkata Kochi Chennai Jaipur Pune Mumbai Bangalore";
    const FACT = {
      Guwahati: "Its ancient name, Pragjyotishpura, means City of Eastern Light.", Visakhapatnam: "INS Kursura, a retired submarine on RK Beach, became South Asia's first submarine museum.",
      Hyderabad: "Once a centre of the diamond trade, it is also the City of Pearls.", Pune: "Badminton was invented here by British officers in the 19th century.",
      Ahmedabad: "Every year its International Kite Festival fills the sky with colour.", Jaipur: "The Pink City: painted pink in 1876 to welcome the Prince of Wales.",
      Nagpur: "The Zero Mile Stone marks the geographical centre of India. Famous for oranges.", Kochi: "Cochin International was the first airport in the world to run fully on solar power.",
      Tirupati: "At Kalyanakatta, pilgrims offer their hair as a vow.", Konark: "The Sun Temple is a colossal stone chariot on 24 carved wheels.",
      Jaisalmer: "A living fort: people still live and work inside its ancient walls.", Hampi: "The Vittala Temple's pillars ring with musical notes when tapped.",
      Agra: "The Taj Mahal's calligraphy grows larger higher up, so it reads evenly from the ground.", Amritsar: "The Golden Temple's langar serves free meals to anyone, every day.",
      Kolkata: "Home to the oldest operating electric tram network in Asia.", Chennai: "Marina Beach is one of the longest urban beaches on the planet.",
      Bangalore: "The Garden City, for Lalbagh, Cubbon Park and its many green spaces.", Mumbai: "The dabbawalas deliver home-cooked lunches across the city, famously without mix-ups.",
      Delhi: "Khari Baoli in Old Delhi is Asia's largest wholesale spice market.", Ooty: "Snooker's early rules were refined at the Ootacamund Club.",
      Pahalgam: "Legend places the story of Ganesha's elephant head at its Mamaleshwar Temple.", Munnar: "India's first tea museum; its hills bloom with Neelakurinji once every 12 years.",
      Goa: "It keeps a Portuguese-era civil code that applies to everyone who lives there.", Shimla: "From 1864, British India's summer capital; the whole government moved here each year.",
      Varanasi: "One of the oldest continuously inhabited cities in the world.", Puri: "The flag atop the Jagannath Temple is changed every day by hereditary servitors.",
      Khajuraho: "Its temples were built from interlocking stones, with no mortar.", Rishikesh: "The Yoga Capital of the World, where The Beatles came to learn meditation."
    };
    const N = {};
    ROWS.forEach((row, r) => row.forEach((name, i) => {
      const jn = /Jn/.test(name);
      N[name] = { name, x: 820 + (i - (row.length - 1) / 2) * 153.5, y: 575 + (r - 3) * 138.5 + 18,
        type: jn ? (name.startsWith("Road") ? "road-jn" : name.startsWith("Rail") ? "rail-jn" : "ferry-jn") : METRO.includes(name) ? "metro" : HUB.includes(name) ? "hub" : "dest",
        color: jn ? null : Y.split(" ").includes(name) ? "Y" : G.split(" ").includes(name) ? "G" : "R", air: AIR.split(" ").includes(name), adj: { road: [], rail: [], ferry: [] } };
    }));
    const link = (mode, s) => s.split(", ").forEach((e) => { const [a, b] = e.split("–"); N[a].adj[mode].push(b); N[b].adj[mode].push(a); });
    link("road", "Bhopal–Khajuraho, Khajuraho–Ooty, Bhopal–RoadJn-N, Jaisalmer–RoadJn-N, RoadJn-N–Hyderabad, RoadJn-N–Munnar, RoadJn-N–Guwahati, Delhi–RoadJn-N, Rishikesh–Munnar, Hyderabad–Lucknow, Guwahati–Puri, Lucknow–Hampi, Kolkata–Nagpur, Nagpur–RoadJn-E, Kochi–RoadJn-E, Hampi–RoadJn-E, RoadJn-E–Goa, RoadJn-E–Pune, RoadJn-E–Agra, Shimla–Ahmedabad, Puri–Chennai, Ahmedabad–Tirupati, Chennai–RoadJn-S, Amritsar–RoadJn-S, Tirupati–RoadJn-S, RoadJn-S–Pahalgam, RoadJn-S–Bangalore, RoadJn-S–Visakhapatnam, Amritsar–Jaipur, Jaipur–Pune, Agra–Mumbai, Mumbai–Varanasi, Pahalgam–Konark, Delhi–Bhopal, Bangalore–Konark, Konark–Varanasi, Visakhapatnam–Bangalore");
    link("ferry", "Delhi–Bhopal, Khajuraho–Hyderabad, Hyderabad–Guwahati, Ooty–Kolkata, Jaisalmer–Munnar, Munnar–Puri, Rishikesh–Shimla, Lucknow–Nagpur, Nagpur–Kochi, Guwahati–FerryJn, Lucknow–FerryJn, Puri–FerryJn, FerryJn–Hampi, FerryJn–Jaipur, FerryJn–Amritsar, Hampi–Pune, Goa–Agra, Ahmedabad–Chennai, Chennai–Amritsar, Pune–Mumbai, Jaipur–Pahalgam, Tirupati–Visakhapatnam, Pahalgam–Bangalore, Konark–Varanasi");
    link("rail", "Delhi–Jaisalmer, Jaisalmer–Rishikesh, Rishikesh–RailJn-W, Bhopal–Hyderabad, Hyderabad–RailJn-NE, Khajuraho–RailJn-NE, Ooty–RailJn-NE, Kolkata–RailJn-NE, Lucknow–RailJn-NE, Nagpur–RailJn-NE, Kolkata–Kochi, Kochi–Goa, Munnar–Guwahati, Guwahati–Lucknow, Munnar–RailJn-W, Nagpur–Hampi, Hampi–Jaipur, Jaipur–RailJn-SE, Shimla–RailJn-W, RailJn-W–Ahmedabad, RailJn-W–Chennai, RailJn-W–Puri, Ahmedabad–Tirupati, Chennai–Tirupati, Visakhapatnam–Bangalore, Bangalore–Konark, Konark–RailJn-SE, Amritsar–Pahalgam, Pahalgam–RailJn-SE, Pune–RailJn-SE, Pune–Agra, Mumbai–RailJn-SE, Varanasi–RailJn-SE");
    const PLACES = Object.keys(N).filter((k) => !/Jn/.test(k));
    const VP = { metro: 9, hub: 6, dest: 3 }, TAX = { metro: 3, hub: 2, dest: 1 }, UNLOCK = { road: 1, rail: 2, ferry: 3, plane: 5 };
    const MODES = [{ k: "road", label: "Bus", img: "t-bus" }, { k: "rail", label: "Rail", img: "t-rail" }, { k: "ferry", label: "Ferry", img: "t-ferry" }, { k: "plane", label: "Plane", img: "t-plane" }];
    const TNAME = { road: "bus", rail: "rail", ferry: "ferry", plane: "plane" };
    const EVENTS = [
      { kind: "neg", name: "Landslides in the Mountains", text: "Roads through Shimla, Ooty and Pahalgam are blocked.", r: 2, fx: { block: { mode: "road", nodes: ["Shimla", "Ooty", "Pahalgam"] } } },
      { kind: "neg", name: "Railway Track Maintenance", text: "Rail travel through Yellow places is halted.", r: 1, fx: { block: { mode: "rail", colors: ["Y"] } } },
      { kind: "neg", name: "Protests on the Golden Quadrilateral", text: "Roads through Delhi, Mumbai, Chennai and Kolkata are blocked.", r: 2, fx: { block: { mode: "road", nodes: ["Delhi", "Mumbai", "Chennai", "Kolkata"] } } },
      { kind: "neg", name: "Heatwave in the North", text: "Travel through Green places costs one extra ticket.", r: 2, fx: { enterAdd: { colors: ["G"] } } },
      { kind: "neg", name: "Union Dispute", text: "Travel through any Regional Hub costs one extra ticket.", r: 1, fx: { enterAdd: { types: ["hub"] } } },
      { kind: "neg", name: "Cyclone on the East Coast", text: "Travel through Chennai, Visakhapatnam and Puri is blocked.", r: 1, fx: { block: { mode: "any", nodes: ["Chennai", "Visakhapatnam", "Puri"] } } },
      { kind: "neg", name: "Widespread Signal Failure", text: "Rail moves go a single space only.", r: 2, fx: { maxSteps: { rail: 1 } } },
      { kind: "neg", name: "Unexpected Fuel Price Hike", text: "Every bus move costs one extra ticket.", r: 1, fx: { moveAdd: { road: 1 } } },
      { kind: "neg", name: "Poor Visibility on the Coasts", text: "Thick sea fog: all Air and Ferry travel is halted.", r: 1, fx: { halt: ["plane", "ferry"] } },
      { kind: "neu", name: "Ticket Swap", text: "Everyone puts one ticket in a pile; it's shuffled and each takes one back.", r: 1, fx: { swap: true } },
      { kind: "neu", name: "Infrastructure Priority", text: "Road and Rail moves get one free space.", r: 2, fx: { freeStep: ["road", "rail"] } },
      { kind: "neu", name: "Major Detour", text: "Rail is blocked, but Road moves cost one ticket fewer.", r: 2, fx: { halt: ["rail"], moveAdd: { road: -1 } } },
      { kind: "neu", name: "Rush Hour", text: "Road moves go two spaces at most.", r: 1, fx: { maxSteps: { road: 2 } } },
      { kind: "neu", name: "Extreme Weather Alert", text: "Ferry junctions are blocked.", r: 1, fx: { block: { mode: "any", types: ["ferry-jn"] } } },
      { kind: "neu", name: "Priority Boarding", text: "Player order is reversed for this round.", r: 1, fx: { reverse: true } },
      { kind: "pos", name: "Peak Tourist Season in Rajasthan", text: "End in Jaipur or Jaisalmer: +1 Ferry, +2 Rail.", r: 2, fx: { endBonus: { nodes: ["Jaipur", "Jaisalmer"], give: { ferry: 1, rail: 2 } } } },
      { kind: "pos", name: "Economic Boom", text: "Every player gets +1 Ferry and +1 Rail at the start of their turn.", r: 2, fx: { turnBonus: { ferry: 1, rail: 1 } } },
      { kind: "pos", name: "Beach Carnival Season", text: "End in Goa or Kochi: +2 Ferry, +1 Rail.", r: 2, fx: { endBonus: { nodes: ["Goa", "Kochi"], give: { ferry: 2, rail: 1 } } } },
      { kind: "pos", name: "Bollywood Film Awards in Mumbai", text: "Travel through any Metropolitan City is free.", r: 1, fx: { enterFree: { types: ["metro"] } } },
      { kind: "pos", name: "Himalayan Summer Festival", text: "End in Shimla, Ooty or Pahalgam: +1 Road, +2 Rail.", r: 2, fx: { endBonus: { nodes: ["Shimla", "Ooty", "Pahalgam"], give: { road: 1, rail: 2 } } } },
      { kind: "pos", name: "Open Rails Day", text: "All Rail travel is free.", r: 1, fx: { free: ["rail"] } },
      { kind: "pos", name: "Off-Season Travel", text: "Movement through Red places is free.", r: 1, fx: { enterFree: { colors: ["R"] } } },
      { kind: "pos", name: "South India Tech Summit", text: "End in Bangalore, Chennai or Hyderabad: +2 Road, +1 Rail.", r: 2, fx: { endBonus: { nodes: ["Bangalore", "Chennai", "Hyderabad"], give: { road: 2, rail: 1 } } } },
      { kind: "pos", name: "Favourable Monsoon", text: "Ferry moves cost one ticket fewer.", r: 1, fx: { moveAdd: { ferry: -1 } } },
      { kind: "pos", name: "Heritage Site Grants", text: "Visit Agra, Hampi, Konark, Khajuraho or Jaisalmer: +1 Ferry, +2 Road.", r: 2, fx: { endBonus: { nodes: ["Agra", "Hampi", "Konark", "Khajuraho", "Jaisalmer"], give: { ferry: 1, road: 2 } } } },
      { kind: "pos", name: "Festival of Kites", text: "End on a Yellow place: +2 Road, +1 Rail.", r: 1, fx: { endBonus: { colors: ["Y"], give: { road: 2, rail: 1 } } } },
      { kind: "pos", name: "New Express Highway", text: "Road travel through Green places is free.", r: 1, fx: { enterFree: { colors: ["G"], mode: "road" } } }
    ];
    const ACT = {
      pickRoad: { name: "Pickpocket · Bus", text: "Steal a Bus ticket from an opponent.", target: true },
      pickRail: { name: "Pickpocket · Train", text: "Steal a Train ticket from an opponent.", target: true },
      pickFerry: { name: "Pickpocket · Ferry", text: "Steal a Ferry ticket from an opponent.", target: true },
      black: { name: "Black Tickets", text: "Return one of your tickets and take two." },
      chip: { name: "Chip In!", text: "An opponent gives you one ticket of their choice.", target: true },
      hitch: { name: "Hitchhiker's Luck", text: "Move to any place next to you, for free." },
      nmn: { name: "NO MEANS NO!", text: "Kept in hand: cancels an action played on you." },
      quar: { name: "Quarantine", text: "Stop an opponent from moving next round.", target: true },
      rival: { name: "Rivalry", text: "Take one Special Destination card from an opponent.", target: true },
      dd: { name: "Double Decker", text: "Use two modes of transport this turn." }
    };
    const DECK = { pickRoad: 3, pickRail: 3, pickFerry: 3, black: 4, chip: 4, hitch: 5, nmn: 4, quar: 3, rival: 3, dd: 4 };
    return { N, PLACES, VP, TAX, UNLOCK, MODES, TNAME, EVENTS, ACT, DECK, FACT };
  })();

  function rgames() {
    $$("[data-rgame]").forEach((root) => {
      if (root.dataset.rgOn) return; root.dataset.rgOn = "1";
      const dir = root.dataset.rgame, { N, PLACES, VP, TAX, UNLOCK, MODES, TNAME, EVENTS, ACT, DECK, FACT } = RLV;
      const svg = $(".rg-svg", root), hiG = $(".rg-hi", root), pegG = $(".rg-pegs", root), pawnG = $(".rg-pawns", root);
      const side = $(".rg-side", root), over = $(".rg-over", root), card = $(".rg-card", root), logEl = $(".rg-log", root);
      const COLORS = ["#E8553A", "#F2C230", "#3BB5E8", "#4CAF6A"], NAMES = ["You", "Asha", "Ravi", "Meera"];
      const ROUNDS = 12;
      const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const wait = (ms) => new Promise((r) => setTimeout(() => { if (root.isConnected) r(); }, reduced ? Math.min(ms, 60) : ms / (root._spd || 1)));
      // game speed: how fast the computer travellers think and move
      { const box = root.closest("[data-rgx]"), sp = box && $$("[data-rg-speed]", box);
        if (sp && sp.length) sp.forEach((b) => b.addEventListener("click", () => { root._spd = +b.dataset.rgSpeed; root.style.setProperty("--rg-spd", root._spd); sp.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); haptic("tick"); })); }
      let G = null, busy = false, pick = null;

      const owned = (p) => PLACES.filter((k) => G.owner[k] === p.i);
      const unlocked = (p, m) => owned(p).length >= UNLOCK[m];
      const fxAll = () => G.active.map((e) => e.fx);
      const isBlocked = (m, n) => fxAll().some((f) => f.block && (f.block.mode === "any" || f.block.mode === m) && ((f.block.nodes || []).includes(n) || (f.block.colors || []).includes(N[n].color) || (f.block.types || []).includes(N[n].type)));
      const halted = (m) => fxAll().some((f) => (f.halt || []).includes(m));
      const enterCost = (m, n) => {
        let c = 1; const nd = N[n];
        for (const f of fxAll()) {
          if (f.free && f.free.includes(m)) return 0;
          if (f.enterFree && (!f.enterFree.mode || f.enterFree.mode === m) && ((f.enterFree.types || []).includes(nd.type) || (f.enterFree.colors || []).includes(nd.color))) return 0;
          if (f.enterAdd && ((f.enterAdd.types || []).includes(nd.type) || (f.enterAdd.colors || []).includes(nd.color))) c += 1;
        }
        return c;
      };
      const moveAdj = (m, steps) => { let a = 0; for (const f of fxAll()) { if (f.moveAdd && f.moveAdd[m]) a += f.moveAdd[m]; if (f.freeStep && f.freeStep.includes(m) && steps >= 2) a -= 1; } return a; };
      const maxSteps = (m) => Math.min(99, ...fxAll().map((f) => (f.maxSteps && f.maxSteps[m]) || 99));
      // Every node reachable with one mode: cheapest path within the player's tickets
      function reach(p, m) {
        const out = {}; if (!unlocked(p, m) || halted(m) || p.t[m] <= 0) return out;
        if (m === "plane") { if (!N[p.pos].air) return out; Object.values(N).forEach((n) => { if (n.air && n.name !== p.pos && !isBlocked(m, n.name)) out[n.name] = { cost: 1, path: [p.pos, n.name] }; }); return out; }
        const ms = maxSteps(m), best = { [p.pos]: { c: 0, s: 0, path: [p.pos] } }, q = [p.pos];
        while (q.length) {
          q.sort((a, b) => best[a].c - best[b].c); const u = q.shift(), bu = best[u];
          if (bu.s >= ms) continue;
          for (const v of N[u].adj[m]) {
            if (isBlocked(m, v)) continue;
            const c = bu.c + enterCost(m, v);
            if (!best[v] || c < best[v].c || (c === best[v].c && bu.s + 1 < best[v].s)) { best[v] = { c, s: bu.s + 1, path: bu.path.concat(v) }; q.push(v); }
          }
        }
        for (const [k, b] of Object.entries(best)) { if (k === p.pos) continue; const cost = Math.max(0, b.c + moveAdj(m, b.s)); if (cost <= p.t[m]) out[k] = { cost, path: b.path }; }
        return out;
      }
      const score = (p) => { const o = owned(p); return o.reduce((s, k) => s + VP[N[k].type], 0) + p.t.road + p.t.rail + p.t.ferry + p.t.plane * 3; };
      const log = (msg, who) => { const li = document.createElement("li"); li.innerHTML = (who ? `<i style="background:${who.col}"></i>` : "") + esc(msg); logEl.prepend(li); while (logEl.children.length > 7) logEl.lastChild.remove(); };

      // ---------- drawing ----------
      function drawPegs() {
        pegG.innerHTML = PLACES.filter((k) => G.owner[k] != null).map((k) => { const n = N[k], c = G.players[G.owner[k]].col; return `<g transform="translate(${n.x + 34} ${n.y - 40})"><circle r="15" fill="${c}" stroke="#111" stroke-width="4"/><circle r="5" fill="#111" opacity=".35"/></g>`; }).join("");
      }
      function drawPawns() {
        const at = {}; G.players.forEach((p) => { (at[p.pos] = at[p.pos] || []).push(p); });
        if (pawnG.children.length !== G.players.length) pawnG.innerHTML = G.players.map((p) => `<g class="rg-pawn" data-p="${p.i}"><g class="rg-bob"><ellipse rx="22" ry="8" cy="26" fill="#000" opacity=".35"/><path d="M-16 22 C-16 0 -10 -8 0 -8 C10 -8 16 0 16 22 Z" fill="${p.col}" stroke="#111" stroke-width="4"/><circle cy="-20" r="14" fill="${p.col}" stroke="#111" stroke-width="4"/></g></g>`).join("");
        G.players.forEach((p) => { const n = N[p.pos], list = at[p.pos], k = list.indexOf(p), off = (k - (list.length - 1) / 2) * 30, el = pawnG.children[p.i];
          el.style.transform = `translate(${n.x + off}px,${n.y + 12}px)`; el.classList.toggle("cur", p.i === G.turn && !G.done); });
      }
      function drawHi(opts) {
        hiG.innerHTML = Object.entries(opts || {}).map(([k, o]) => { const n = N[k], claim = !/Jn/.test(k) && G.owner[k] == null;
          return `<g class="rg-opt${claim ? " claim" : ""}" data-n="${esc(k)}" transform="translate(${n.x} ${n.y})"><circle r="46" class="rg-ring"/><circle r="62" fill="transparent"/><g transform="translate(40 34)"><circle r="20" class="rg-cost"/><text y="7" text-anchor="middle">${o.cost}</text></g></g>`; }).join("");
      }
      const tk = (p) => MODES.map((m) => `<span class="rg-tk rg-${m.k}${unlocked(p, m.k) ? "" : " lock"}" title="${m.label}">${p.t[m.k]}</span>`).join("");
      function drawSide() {
        const me = G.players[0], ev = G.active.length ? G.active : [];
        $(".rg-round", root).textContent = G.done ? "Final scores" : `Round ${G.round} of ${ROUNDS}`;
        $(".rg-event", root).innerHTML = ev.map((e) => `<div class="rg-ev ${e.kind}${e.name === G.newEv ? " new" : ""}"><b>${esc(e.name)}</b><p>${esc(e.text)}</p><span class="mono">${e.left} round${e.left > 1 ? "s" : ""} left</span></div>`).join("") || `<div class="rg-ev none"><p>No event in play.</p></div>`;
        $(".rg-players", root).innerHTML = G.players.map((p) => `<li class="${p.i === G.turn && !G.done ? "on" : ""}${p.skip ? " q" : ""}"><span class="rg-pn"><i style="background:${p.col}"></i>${esc(p.name)}${p.skip ? " · quarantined" : ""}</span><span class="rg-pv mono">${score(p)} VP</span><span class="rg-pt">${tk(p)}</span><span class="rg-ph mono">${owned(p).length} places · ${p.hand.length} card${p.hand.length === 1 ? "" : "s"}</span></li>`).join("");
        const mine = G.turn === 0 && !busy && !G.done && G.phase === "move";
        $(".rg-modes", root).innerHTML = MODES.map((m) => { const ok = mine && Object.keys(reach(me, m.k)).length > 0 && !(G.ddUsed && G.ddUsed === m.k);
          const why = !unlocked(me, m.k) ? `Own ${UNLOCK[m.k]} place${UNLOCK[m.k] > 1 ? "s" : ""}` : halted(m.k) ? "Halted" : me.t[m.k] <= 0 ? "No tickets" : m.k === "plane" && !N[me.pos].air ? "No airport here" : "";
          return `<button type="button" class="rg-mode${G.mode === m.k ? " on" : ""}" data-mode="${m.k}"${ok ? "" : " disabled"}><img src="${dir}/${m.img}.webp" alt=""><span><b>${m.label}</b><small class="mono">${why || me.t[m.k] + " ticket" + (me.t[m.k] === 1 ? "" : "s")}</small></span></button>`; }).join("");
        $(".rg-hand", root).innerHTML = me.hand.length ? me.hand.map((c, i) => `<button type="button" class="rg-act" data-act="${i}"${mine && !G.acted && c !== "nmn" ? "" : " disabled"}><b>${esc(ACT[c].name)}</b><small>${esc(ACT[c].text)}</small></button>`).join("") : `<p class="rg-empty">No action cards yet. Pass through a junction to draw one.</p>`;
        const onJn = /Jn/.test(me.pos);
        $(".rg-extra", root).innerHTML = mine ? `${onJn && !G.ddUsed ? `<button type="button" class="btn ghost rg-chai">Chai time</button>` : ""}<button type="button" class="btn ghost rg-pass">${G.ddUsed ? "End turn" : "Pass"}</button>` : "";
      }
      const say = (html) => { $(".rg-prompt", root).innerHTML = html || ""; };
      const BACKS = "agra ahmedabad amritsar bangalore chennai delhi goa guwahati hampi hyderabad jaipur jaisalmer khajuraho kochi kolkata konark mumbai munnar nagpur ooty pahalgam pune puri rishikesh shimla tirupati varanasi visakhapatnam".split(" ");
      async function postcard(k, p) {
        const n = N[k], slug = k.toLowerCase(), has = BACKS.includes(slug);
        card.innerHTML = `<div class="rg-pc2">${has ? pcSprite("b", slug, `${k}: ${n.type === "metro" ? "Metropolitan" : n.type === "hub" ? "Regional Hub" : "Special Destination"}, ${VP[n.type]} VP. ${FACT[k] || ""}`)
          : `<div class="rg-pc rg-${n.type}">${pcSprite("f", slug, "")}<div><span class="mono">${n.type === "metro" ? "Metropolitan" : n.type === "hub" ? "Regional Hub" : "Special Destination"} · +${VP[n.type]} VP</span><h4>${esc(k)}</h4><p>${esc(FACT[k] || "")}</p></div></div>`}
          <small class="rg-who"><i style="background:${p.col}"></i>${esc(p.name)} ${p.i ? "claims" : "claim"} ${esc(k)} · +${VP[n.type]} VP</small></div>`;
        card.hidden = false; card.classList.remove("in"); void card.offsetWidth; card.classList.add("in");
        confetti(n, p.col);
        await wait(p.i ? 1600 : 2400); card.hidden = true;
      }
      // Confetti from the place you just claimed
      function confetti(n, col) {
        if (reduced) return; const box = $(".rg-board", root), r = box.getBoundingClientRect(), sx = r.width / 1198, x = (n.x - 220) * sx, y = (n.y - 57) * sx;
        const C = [col, "#FFC93C", "#E2457A", "#1FA79A", "#F26B1D", "#5B5BD6"], fr = document.createDocumentFragment();
        for (let i = 0; i < 36; i++) { const e = document.createElement("i"); e.className = "rg-cf"; const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
          e.style.cssText = `left:${x}px;top:${y}px;background:${C[i % C.length]};--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 60).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;animation-delay:${(Math.random() * .12).toFixed(2)}s`; fr.appendChild(e); }
        box.appendChild(fr); setTimeout(() => $$(".rg-cf", box).forEach((e) => e.remove()), 1600);
      }
      // A ribbon across the board when it's your turn, or when an event lands
      function ribbon(text, kind) { const rb = $(".rg-ribbon", root); if (!rb) return; rb.textContent = text; rb.className = "rg-ribbon " + (kind || ""); void rb.offsetWidth; rb.classList.add("on"); }

      // ---------- rules ----------
      const drawAction = (p) => { if (p.hand.length >= 3) return null; if (!G.adeck.length) G.adeck = shuffle(Object.entries(DECK).flatMap(([k, v]) => Array(v).fill(k))); const c = G.adeck.pop(); p.hand.push(c); return c; };
      const give = (p, g) => Object.entries(g).forEach(([m, v]) => { p.t[m] = Math.max(0, p.t[m] + v); });
      const gstr = (g) => Object.entries(g).map(([m, v]) => `+${v} ${TNAME[m]}`).join(", ");
      async function walk(p, path) {
        for (let i = 1; i < path.length; i++) { p.pos = path[i]; drawPawns(); await wait(230); }
      }
      async function doMove(p, m, dest, opt) {
        busy = true; drawHi(null); drawSide();
        p.t[m] -= opt.cost; await walk(p, opt.path);
        log(`${p.name} took the ${TNAME[m]} to ${dest}${opt.cost ? ` (${opt.cost} ticket${opt.cost > 1 ? "s" : ""})` : " for free"}.`, p);
        for (const k of opt.path.slice(1)) if (/Jn/.test(k)) { const c = drawAction(p); if (c) log(`${p.name} passed a junction and drew ${p.i ? "an action card" : ACT[c].name}.`, p); }
        await arrive(p, dest);
        busy = false;
      }
      async function arrive(p, k) {
        if (!/Jn/.test(k) && G.owner[k] == null) { G.owner[k] = p.i; drawPegs(); log(`${p.name} claimed ${k}.`, p); haptic(p.i ? "tick" : "success"); await postcard(k, p); }
        for (const f of fxAll()) if (f.endBonus && ((f.endBonus.nodes || []).includes(k) || (f.endBonus.colors || []).includes(N[k].color))) { give(p, f.endBonus.give); log(`${p.name} got ${gstr(f.endBonus.give)} in ${k}.`, p); }
        drawSide();
      }
      // An action played on someone: NO MEANS NO cancels it
      const blocked = (t, by) => { const i = t.hand.indexOf("nmn"); if (i < 0) return false; t.hand.splice(i, 1); log(`${t.name} played NO MEANS NO! on ${by.name}.`, t); return true; };
      async function play(p, ci, target, choice) {
        const c = p.hand.splice(ci, 1)[0]; G.acted = true; log(`${p.name} played ${ACT[c].name}${target ? ` on ${target.name}` : ""}.`, p);
        if (target && blocked(target, p)) { drawSide(); return; }
        if (c.startsWith("pick")) { const m = { pickRoad: "road", pickRail: "rail", pickFerry: "ferry" }[c]; if (target.t[m] > 0) { target.t[m]--; p.t[m]++; } else log(`${target.name} had no ${TNAME[m]} tickets.`, target); }
        if (c === "chip") { const m = ["road", "rail", "ferry"].sort((a, b) => target.t[b] - target.t[a])[0]; if (target.t[m] > 0) { target.t[m]--; p.t[m]++; log(`${target.name} chipped in a ${TNAME[m]} ticket.`, target); } }
        if (c === "black") { const m = choice || ["road", "rail", "ferry"].sort((a, b) => p.t[a] - p.t[b])[0], r = ["road", "rail", "ferry"].filter((x) => x !== m).sort((a, b) => p.t[b] - p.t[a])[0]; if (p.t[r] > 0) p.t[r]--; p.t[m] += 2; log(`${p.name} swapped a ${TNAME[r]} ticket for two ${TNAME[m]}.`, p); }
        if (c === "quar") target.skip = true;
        if (c === "rival") { const ds = PLACES.filter((k) => G.owner[k] === target.i && N[k].type === "dest"); if (ds.length) { const k = ds[Math.floor(Math.random() * ds.length)]; G.owner[k] = p.i; drawPegs(); log(`${p.name} took ${k} from ${target.name}.`, p); } }
        if (c === "dd") G.dd = true;
        if (c === "hitch") { G.hitch = true; }
        drawSide();
      }
      const neighbours = (k) => [...new Set([...N[k].adj.road, ...N[k].adj.rail, ...N[k].adj.ferry])].filter((v) => !fxAll().some((f) => f.block && f.block.mode === "any" && ((f.block.nodes || []).includes(v) || (f.block.types || []).includes(N[v].type))));

      // ---------- turns ----------
      async function startRound() {
        G.active.forEach((e) => e.left--); G.active = G.active.filter((e) => e.left > 0);
        if (!G.edeck.length) G.edeck = shuffle(EVENTS.slice());
        const e = Object.assign({}, G.edeck.pop()); e.left = e.r; G.active.push(e);
        log(`Event: ${e.name}.`); G.newEv = e.name; drawSide(); G.newEv = null; ribbon(e.name, e.kind); await wait(900);
        if (e.fx.swap) { const pile = G.players.map((p) => { const m = ["road", "rail", "ferry"].filter((x) => p.t[x] > 0).sort((a, b) => p.t[b] - p.t[a])[0]; if (m) p.t[m]--; return m; }).filter(Boolean); shuffle(pile); G.players.forEach((p, i) => { if (pile[i]) p.t[pile[i]]++; }); log("Everyone swapped a ticket."); }
        G.order = G.players.map((p) => p.i); if (e.fx.reverse || G.active.some((x) => x.fx.reverse)) G.order.reverse();
        G.oi = 0; await nextTurn();
      }
      async function nextTurn() {
        if (G.done) return;
        if (PLACES.every((k) => G.owner[k] != null)) return finish("Every place on the map has been claimed.");
        if (G.oi >= G.order.length) { G.round++; if (G.round > ROUNDS) return finish("The last round is over."); return startRound(); }
        const p = G.players[G.order[G.oi++]]; G.turn = p.i; G.mode = null; G.acted = false; G.dd = false; G.ddUsed = null; G.hitch = false; G.phase = "move"; pick = null;
        for (const f of fxAll()) if (f.turnBonus) give(p, f.turnBonus);
        drawPawns(); drawSide();
        if (p.skip) { p.skip = false; log(`${p.name} is quarantined and sits this one out.`, p); await wait(700); return nextTurn(); }
        if (p.i === 0) { ribbon("Your turn!", "you"); say(`<b>Your turn.</b> Pick a ticket to travel${p.hand.length ? ", or play an action card first" : ""}.`); return; }
        say(`<b>${esc(p.name)}</b> is thinking…`); await wait(650); await aiTurn(p); await wait(300); return nextTurn();
      }
      async function endHuman() { G.phase = "wait"; G.mode = null; drawHi(null); say(""); drawSide(); await wait(250); await nextTurn(); }

      // ---------- the computer travellers ----------
      const valueAt = (p, k) => { let v = !/Jn/.test(k) && G.owner[k] == null ? VP[N[k].type] : 0; for (const f of fxAll()) if (f.endBonus && ((f.endBonus.nodes || []).includes(k) || (f.endBonus.colors || []).includes(N[k].color))) v += 2; return v; };
      const distToFree = (k) => { const seen = { [k]: 0 }, q = [k]; while (q.length) { const u = q.shift(); if (u !== k && !/Jn/.test(u) && G.owner[u] == null) return seen[u]; for (const v of neighbours(u)) if (seen[v] == null) { seen[v] = seen[u] + 1; q.push(v); } } return 9; };
      function bestMove(p, skip) {
        let best = null;
        for (const m of MODES.map((x) => x.k)) { if (m === skip) continue; const r = reach(p, m);
          for (const [k, o] of Object.entries(r)) { const jn = o.path.slice(1).filter((x) => /Jn/.test(x)).length; const v = valueAt(p, k);
            const s = v > 0 ? v * 1.4 - o.cost * (m === "plane" ? 2.4 : 1) + jn * 0.6 : -distToFree(k) * 1.2 - o.cost * 0.9 + jn * 0.6 - 2;
            if (!best || s > best.s) best = { m, k, o, s }; } }
        return best;
      }
      async function aiTurn(p) {
        const others = G.players.filter((x) => x !== p), leader = others.slice().sort((a, b) => score(b) - score(a))[0];
        const has = (c) => p.hand.indexOf(c);
        if (has("hitch") >= 0) { const nb = neighbours(p.pos).filter((k) => !/Jn/.test(k) && G.owner[k] == null).sort((a, b) => VP[N[b].type] - VP[N[a].type])[0]; if (nb) { await play(p, has("hitch")); await wait(400); busy = true; await walk(p, [p.pos, nb]); log(`${p.name} hitched a ride to ${nb}.`, p); await arrive(p, nb); busy = false; return; } }
        if (!G.acted) {
          const pk = p.hand.findIndex((c) => c.startsWith("pick")); const rv = has("rival"), qu = has("quar"), ch = has("chip"), bl = has("black");
          if (rv >= 0 && PLACES.some((k) => G.owner[k] === leader.i && N[k].type === "dest") && Math.random() < 0.7) { await play(p, rv, leader); await wait(500); }
          else if (qu >= 0 && Math.random() < 0.5) { await play(p, qu, leader); await wait(500); }
          else if (pk >= 0) { await play(p, pk, others.slice().sort((a, b) => (b.t.road + b.t.rail + b.t.ferry) - (a.t.road + a.t.rail + a.t.ferry))[0]); await wait(500); }
          else if (ch >= 0 && Math.random() < 0.6) { await play(p, ch, leader); await wait(500); }
          else if (bl >= 0 && ["road", "rail", "ferry"].some((m) => p.t[m] === 0)) { await play(p, bl); await wait(500); }
          else if (has("dd") >= 0 && Math.random() < 0.5) { await play(p, has("dd")); await wait(400); }
        }
        let mv = bestMove(p);
        if (/Jn/.test(p.pos) && (!mv || mv.s < -3) && (p.t.road + p.t.rail + p.t.ferry) > 0) { chai(p, true); log(`${p.name} stopped for chai and swapped tickets.`, p); drawSide(); return; }
        if (!mv) { log(`${p.name} stayed put.`, p); return; }
        await doMove(p, mv.m, mv.k, mv.o);
        if (G.dd) { G.dd = false; const m2 = bestMove(p, mv.m); if (m2 && m2.s > 0) { await wait(400); await doMove(p, m2.m, m2.k, m2.o); } }
      }
      // Chai time: even out bus, rail and ferry tickets
      function chai(p, auto) { const ks = ["road", "rail", "ferry"], tot = ks.reduce((s, m) => s + p.t[m], 0), base = Math.floor(tot / 3); let rem = tot - base * 3; ks.forEach((m) => { p.t[m] = base + (rem-- > 0 ? 1 : 0); }); }

      // ---------- setup and the end ----------
      function setup(n) {
        G = { players: [], owner: {}, active: [], edeck: shuffle(EVENTS.slice()), adeck: shuffle(Object.entries(DECK).flatMap(([k, v]) => Array(v).fill(k))), round: 1, turn: 0, order: [], oi: 0, done: false };
        const homes = shuffle(PLACES.slice());
        for (let i = 0; i < n; i++) {
          const p = { i, name: NAMES[i], col: COLORS[i], t: { road: 6, rail: 6, ferry: 6, plane: 2 }, hand: [], skip: false }, h = homes.pop(), tax = TAX[N[h].type];
          p.pos = h; G.owner[h] = i; p.t.road -= tax; p.t.rail -= tax; p.t.ferry -= tax; G.players.push(p);
          log(`${p.name} ${i ? "starts" : "start"} in ${h} and ${i ? "pays" : "pay"} the lifestyle tax.`, p);
        }
        pawnG.innerHTML = ""; drawPegs(); drawPawns(); over.hidden = true; root.classList.add("live");
      }
      function finish(why) {
        G.done = true; G.phase = "over"; drawHi(null);
        const rows = G.players.map((p) => { const o = owned(p); return { p, vp: score(p), places: o.reduce((s, k) => s + VP[N[k].type], 0), tickets: p.t.road + p.t.rail + p.t.ferry + p.t.plane * 3, metros: o.filter((k) => N[k].type === "metro").length, raw: p.t.road + p.t.rail + p.t.ferry + p.t.plane }; })
          .sort((a, b) => b.vp - a.vp || b.metros - a.metros || b.raw - a.raw);
        const win = rows[0].p;
        over.innerHTML = `<div class="rg-end"><span class="label">${esc(why)}</span><h3>${win.i ? esc(win.name) + " wins the journey." : "You win the journey."}</h3>
          <table><thead><tr><th></th><th>Places</th><th>Tickets</th><th>VP</th></tr></thead><tbody>${rows.map((r) => `<tr><td><i style="background:${r.p.col}"></i>${esc(r.p.name)}</td><td>${r.places}</td><td>${r.tickets}</td><td><b>${r.vp}</b></td></tr>`).join("")}</tbody></table>
          <p class="mono">Places score 3, 6 or 9. Each leftover bus, rail or ferry ticket scores 1, each plane ticket 3. Ties go to most Metros, then most tickets.</p>
          <button type="button" class="btn rg-again">Play again</button></div>`;
        over.hidden = false; drawSide(); say("");
      }
      function intro() {
        over.innerHTML = `<div class="rg-intro"><img src="${dir}/title-board.webp" alt="Rasta La Vista title board"><div><span class="label">Travel India, claim places</span><h3>Plan your route.</h3>
          <p>Draw a hometown, pay its lifestyle tax, then spend bus, rail, ferry and plane tickets to travel the printed routes and claim places before anyone else. Events change the rules every round; junctions hand you action cards.</p>
          <div class="rg-count"><span class="mono">Travellers</span>${[2, 3, 4].map((n) => `<button type="button" class="rg-n${n === 3 ? " on" : ""}" data-n="${n}">${n}</button>`).join("")}</div>
          <button type="button" class="btn rg-start">Start the journey</button></div></div>`;
        over.hidden = false;
      }

      // ---------- input ----------
      root.addEventListener("click", async (e) => {
        const t = e.target;
        if (t.closest(".rg-n")) { $$(".rg-n", root).forEach((b) => b.classList.toggle("on", b === t.closest(".rg-n"))); return; }
        if (t.closest(".rg-start")) { const n = +($(".rg-n.on", root) || {}).dataset?.n || 3; logEl.innerHTML = ""; setup(n); drawSide(); await startRound(); return; }
        if (t.closest(".rg-again")) { intro(); root.classList.remove("live"); return; }
        if (t.closest(".rg-card")) { card.hidden = true; return; }
        if (!G || G.done || G.turn !== 0 || busy) return;
        const me = G.players[0];
        const mb = t.closest(".rg-mode"); if (mb && !mb.disabled) { const m = mb.dataset.mode; G.mode = m; G.hitch = false; pick = reach(me, m); drawHi(pick); drawSide(); say(`Tap a highlighted place. The number is what it costs in ${TNAME[m]} tickets.`); haptic("tick"); return; }
        const ab = t.closest(".rg-act"); if (ab && !ab.disabled) {
          const ci = +ab.dataset.act, c = me.hand[ci];
          if (ACT[c].target) { say(`<b>${esc(ACT[c].name)}</b> on whom? ${G.players.slice(1).map((o) => `<button type="button" class="rg-tgt" data-t="${o.i}" data-c="${ci}"><i style="background:${o.col}"></i>${esc(o.name)}</button>`).join("")}`); return; }
          if (c === "black") { say(`<b>Black Tickets:</b> take two of ${["road", "rail", "ferry"].map((m) => `<button type="button" class="rg-tgt" data-b="${m}" data-c="${ci}">${TNAME[m]}</button>`).join("")}`); return; }
          await play(me, ci);
          if (c === "hitch") { const nb = neighbours(me.pos); pick = Object.fromEntries(nb.map((k) => [k, { cost: 0, path: [me.pos, k] }])); G.mode = "hitch"; drawHi(pick); say("Hitchhiker's Luck: tap any place next to you."); }
          if (c === "dd") say("Double Decker: make two moves this turn, each with a different ticket.");
          return;
        }
        const tg = t.closest(".rg-tgt"); if (tg) { const ci = +tg.dataset.c; if (tg.dataset.b) await play(me, ci, null, tg.dataset.b); else await play(me, ci, G.players[+tg.dataset.t]); say("Now pick a ticket to travel."); drawSide(); return; }
        if (t.closest(".rg-chai")) { chai(me); log("You stopped for chai and evened out your tickets.", me); await endHuman(); return; }
        if (t.closest(".rg-pass")) { log(G.ddUsed ? "You ended your turn." : "You passed.", me); await endHuman(); return; }
        const opt = t.closest(".rg-opt"); if (opt && pick) {
          const k = opt.dataset.n, o = pick[k]; if (!o) return;
          if (G.mode === "hitch") { busy = true; drawHi(null); await walk(me, o.path); log(`You hitched a ride to ${k}.`, me); await arrive(me, k); busy = false; return endHuman(); }
          const m = G.mode; await doMove(me, m, k, o); pick = null;
          if (G.dd && !G.ddUsed) { G.ddUsed = m; G.mode = null; drawSide(); say("Double Decker: make a second move with a different ticket, or end your turn."); return; }
          return endHuman();
        }
      });
      intro();
    });
  }

  // Pipeline: a token walks the stages; an error sends it all the way back
  function pipelines() {
    $$("[data-pipeline]").forEach((pl) => {
      const st = $$(".pl-st", pl), tok = $(".pl-tok", pl), msg = $(".pl-msg", pl), btn = $(".pl-err", pl); let k = 0, tm = 0, lost = 0;
      const put = (i) => { const r = st[i].getBoundingClientRect(), R = pl.getBoundingClientRect(); tok.style.transform = `translate(${r.left - R.left + r.width / 2}px, ${r.top - R.top + 22}px)`; st.forEach((s, j) => s.classList.toggle("on", j === i)); };
      const step = () => { if (!pl.isConnected) return; k = (k + 1) % st.length; put(k); tm = setTimeout(step, reduced ? 2400 : 1300); };
      btn.addEventListener("click", () => { clearTimeout(tm); lost++; pl.classList.remove("err"); void pl.offsetWidth; pl.classList.add("err"); k = 0; put(0); haptic("tick");
        msg.textContent = `Error found → restart. Back to sorting footage${lost > 1 ? `, again (${lost} restarts)` : ""}.`; tm = setTimeout(step, 1800); });
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !tm) { put(0); tm = setTimeout(step, 900); } }); io.observe(pl);
      addEventListener("resize", () => put(k)); cleanup.push(() => { clearTimeout(tm); io.disconnect(); });
    });
  }
  function flowmaps() {
    $$("[data-flowmap]").forEach((fm) => {
      let cols; try { cols = JSON.parse($(".fm-data", fm).textContent); } catch (e) { return; }
      const k = $(".fm-dk", fm), t = $(".fm-dt", fm), d = $(".fm-dd", fm);
      const pick = (b) => { $$(".fm-n", fm).forEach((x) => x.classList.toggle("on", x === b)); const c = cols[+b.dataset.c], n = c.nodes[+b.dataset.n]; k.textContent = c.title; t.textContent = n.t; d.textContent = n.d || ""; };
      fm.addEventListener("click", (e) => { const b = e.target.closest(".fm-n"); if (b) { pick(b); haptic("tick"); } });
      const first = $(".fm-n", fm); if (first) pick(first);
    });
  }
  // Decks: tap a card to bring it forward (and read its caption); tap again to put it back
  function decks() {
    $$("[data-deck]").forEach((dk) => {
      const cap = $(".dk-cap", dk), hint = cap.textContent, items = $$(".dk-c", dk);
      dk.addEventListener("click", (e) => { const c = e.target.closest(".dk-c"); if (!c) return; const on = !c.classList.contains("pick");
        items.forEach((x) => x.classList.toggle("pick", x === c && on)); dk.classList.toggle("picking", on); cap.textContent = on ? c.getAttribute("aria-label") : hint; haptic("tick"); });
    });
    $$(".pcr").forEach((r) => r.addEventListener("click", (e) => { const c = e.target.closest(".pcr-c"); if (c) c.classList.toggle("flip"); }));
  }
  // Rasta La Vista's page: bunting over the title and traffic along a road under it
  function fiestaHero() {
    if (document.documentElement.dataset.tone !== "fiesta") return;
    const hero = $(".cs-hero"); if (!hero || $(".fz-road", hero)) return;
    const bunt = null;
    const V = {
      bus: '<svg viewBox="0 0 64 34"><rect x="2" y="4" width="58" height="22" rx="6" fill="#E8C547"/><rect x="2" y="17" width="58" height="3" fill="#B5654A"/><rect x="8" y="9" width="10" height="7" rx="1.5" fill="#262626"/><rect x="21" y="9" width="10" height="7" rx="1.5" fill="#262626"/><rect x="34" y="9" width="10" height="7" rx="1.5" fill="#262626"/><rect x="48" y="9" width="8" height="12" rx="1.5" fill="#262626"/><circle cx="15" cy="27" r="5" fill="#111"/><circle cx="47" cy="27" r="5" fill="#111"/><circle cx="15" cy="27" r="2" fill="#B9B4AA"/><circle cx="47" cy="27" r="2" fill="#B9B4AA"/></svg>',
      train: '<svg viewBox="0 0 96 34"><rect x="2" y="6" width="42" height="20" rx="5" fill="#3FA9F5"/><rect x="48" y="6" width="44" height="20" rx="5" fill="#3FA9F5"/><path d="M84 6h4a6 6 0 0 1 6 6v14h-10z" fill="#1F6FB0"/><rect x="2" y="18" width="90" height="2.5" fill="#F3F0EA"/>' + [8, 21, 54, 67].map((x) => `<rect x="${x}" y="10" width="9" height="6" rx="1" fill="#262626"/>`).join("") + '<circle cx="12" cy="28" r="4" fill="#111"/><circle cx="34" cy="28" r="4" fill="#111"/><circle cx="58" cy="28" r="4" fill="#111"/><circle cx="80" cy="28" r="4" fill="#111"/></svg>',
      plane: '<svg viewBox="0 0 64 34"><path d="M4 18c0-3 3-5 7-5h38l10-9h4l-5 11h2c3 0 4 2 4 3s-1 3-4 3H11c-4 0-7-1-7-3z" fill="#F3F0EA"/><path d="M26 18l-8 12h6l14-12z" fill="#B9B4AA"/><circle cx="20" cy="16" r="1.6" fill="#3FA9F5"/><circle cx="26" cy="16" r="1.6" fill="#3FA9F5"/><circle cx="32" cy="16" r="1.6" fill="#3FA9F5"/></svg>',
      ferry: '<svg viewBox="0 0 70 34"><path d="M2 20h66l-8 10H10z" fill="#B5654A"/><rect x="14" y="10" width="36" height="10" rx="2" fill="#F3F0EA" stroke="#B5654A" stroke-width="2"/><rect x="40" y="2" width="6" height="8" fill="#E8C547"/></svg>'
    };
    const road = document.createElement("div"); road.className = "fz-road"; road.setAttribute("aria-hidden", "true");
    road.innerHTML = `<span class="fz-v v-bus">${V.bus}</span><span class="fz-v v-train">${V.train}</span><span class="fz-v v-ferry">${V.ferry}</span><span class="fz-v v-plane">${V.plane}</span>`;
    hero.appendChild(road);
    road.addEventListener("click", (e) => { const v = e.target.closest(".fz-v"); if (v) { v.classList.remove("honk"); void v.offsetWidth; v.classList.add("honk"); haptic("tick"); } });
  }
  // The folio: filters, grid/index views, a cursor preview on the index, and a lightbox
  function folios() {
    $$("[data-gds]").forEach((g) => {
      let works; try { works = JSON.parse($(".gds-data", g).textContent); } catch (e) { return; }
      const lb = $(".gds-lb", g), peek = $(".gds-peek", g); let cur = 0, mf = "";
      const vis = () => works.map((w, i) => i).filter((i) => !mf || works[i].m === mf);
      const open = (i) => { cur = i; const w = works[i]; $(".gds-lb-ims", lb).innerHTML = (w.vid ? `<video src="${esc(w.vid)}" controls playsinline autoplay></video>` : "") + w.img.map((src) => `<img src="${esc(src)}" alt="${esc(w.t)}">`).join("");
        $(".gds-lb-k", lb).textContent = `${pad2(i + 1)} · ${w.m} · ${w.s}`; $("h3", lb).textContent = w.t; $("p", lb).textContent = w.d; lb.hidden = false; document.documentElement.classList.add("gds-lock"); $(".gds-x", lb).focus(); };
      const close = () => { lb.hidden = true; $(".gds-lb-ims", lb).innerHTML = ""; document.documentElement.classList.remove("gds-lock"); };
      g.addEventListener("click", (e) => {
        const f = e.target.closest(".gds-f button"); if (f) { mf = f.dataset.m; $$(".gds-f button", g).forEach((x) => x.classList.toggle("on", x === f)); $$("[data-w][data-m]", g).forEach((x) => { x.hidden = !!mf && x.dataset.m !== mf; if (x.parentElement.tagName === "LI") x.parentElement.hidden = x.hidden; }); return; }
        const v = e.target.closest(".gds-v button"); if (v) { $$(".gds-v button", g).forEach((x) => x.classList.toggle("on", x === v)); g.classList.toggle("as-index", v.dataset.v === "index"); return; }
        const go = e.target.closest("[data-go]"); if (go) { const L = vis(), k = L.indexOf(cur); open(L[(k + +go.dataset.go + L.length) % L.length]); return; }
        if (e.target.closest(".gds-x") || e.target === lb) { close(); return; }
        const t = e.target.closest("[data-w]"); if (t && !lb.contains(t)) open(+t.dataset.w);
      });
      const kd = (e) => { if (lb.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const L = vis(), k = L.indexOf(cur); open(L[(k + (e.key === "ArrowRight" ? 1 : -1) + L.length) % L.length]); } };
      addEventListener("keydown", kd); cleanup.push(() => removeEventListener("keydown", kd));
      // On the index, the piece follows the pointer
      const idx = $(".gds-index", g);
      idx.addEventListener("pointermove", (e) => { const b = e.target.closest("[data-w]"); if (!b || e.pointerType !== "mouse") { peek.classList.remove("on"); return; } const w = works[+b.dataset.w], src = w.img[0]; if (!src) { peek.classList.remove("on"); return; }
        if (peek.dataset.src !== src) { peek.src = src; peek.dataset.src = src; } const r = g.getBoundingClientRect(); peek.style.transform = `translate(${e.clientX - r.left + 24}px, ${e.clientY - r.top - 90}px) rotate(-3deg)`; peek.classList.add("on"); });
      idx.addEventListener("pointerleave", () => peek.classList.remove("on"));
      cleanup.push(close);
    });
  }
  function brailles() {
    $$("[data-brl]").forEach((w) => w.addEventListener("click", (e) => {
      const r = e.target.closest(".brl-v button"); if (r) { $$(".brl-v button", w).forEach((x) => x.classList.toggle("on", x === r)); w.dataset.read = r.dataset.r; return; }
      const c = e.target.closest(".brl-c"); if (c) { c.classList.toggle("flip"); haptic("tick"); } }));
  }
  // TexGenie prototype, built in code. One shared state per block; the phone's
  // actions update the desktop when both are on screen.
  const TG_P = {
    desk: "M3 5h18v11H3zM8 20h8M12 16v4", phone: "M7 2h10v20H7zM11 18h2",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    home: "M3 11l9-7 9 7v9h-6v-6H9v6H3z", box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    inv: "M4 4h16v6H4zM4 14h16v6H4zM9 7h6M9 17h6", doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
    wallet: "M3 7h18v12H3zM3 7l3-4h12l3 4M16 13h2", tasks: "M4 6l2 2 4-4M4 14l2 2 4-4M13 7h7M13 15h7",
    alert: "M12 3l10 18H2zM12 10v4M12 17.5v.5", bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5", call: "M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
    chat: "M4 5h16v11H9l-5 4z", check: "M5 12l5 5 9-10", plus: "M12 5v14M5 12h14", chev: "M9 6l6 6-6 6",
    gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3",
    spool: "M6 4h12M6 20h12M8 4v16M16 4v16M8 9h8M8 14h8",
    menu: "M4 7h16M4 12h16M4 17h16", spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z",
    mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    cam: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
  };
  const tgIc = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TG_P[k] || ""}"/></svg>`;
  const TG_ST = ["Order in", "Yarn", "Dyeing", "Weaving", "Stitching", "Inspection", "Dispatch"];
  const TG_AT = ["Office", "Yarn store", "Dye house", "Weaving unit", "Stitching unit", "Quality desk", "Packing bay"];
  const TG_DONE = ["Order confirmed", "Yarn ready", "Dyeing done", "Weaving done", "Stitching done", "Inspection passed", "Dispatched"];
  const tgAt = (o) => (o.stage >= TG_ST.length ? "Dispatched" : `${TG_ST[o.stage]} · ${TG_AT[o.stage]}`);
  const tgState = () => ({
    desk: "home", phone: "today", po: "6522", inv: "product", sheet: false, toast: "", ptoast: "", flash: "", pulse: false,
    orders: [
      { po: "6522", item: "XMas Gloves · Polka dots", buyer: "For a buyer in Germany", stage: 3, late: false },
      { po: "6577", item: "Cushion covers · Ikat blue", buyer: "For a buyer in the US", stage: 5, late: false },
      { po: "6590", item: "Bath towels · Waffle white", buyer: "For a buyer in the UK", stage: 1, late: true },
      { po: "6603", item: "Kitchen towels · Stripe red", buyer: "For a buyer in Australia", stage: 2, late: false }
    ],
    needs: [
      { t: "Needle inspection pending", s: "PO 6522", k: "Urgent" },
      { t: "Approve the yarn payment", s: "Yarn supplier", k: "Priority" },
      { t: "Review the GST filing", s: "Accounts", k: "Review" }
    ],
    feed: [
      { who: "Quality checker", what: "Inspection started", po: "6577", when: "This morning" },
      { who: "Production manager", what: "Yarn sent to the dye house", po: "6603", when: "Yesterday" },
      { who: "Floor supervisor", what: "Dyeing done", po: "6522", when: "Yesterday" }
    ],
    tasks: [
      { t: "Check the dye lot", s: "PO 6522", done: true },
      { t: "Send yarn to the weaving unit", s: "PO 6603", done: false },
      { t: "Count finished cushion covers", s: "PO 6577", done: false },
      { t: "Log loom downtime", s: "Weaving unit", done: false }
    ],
    approvals: [{ t: "November payroll", s: "Floor staff", ok: false }, { t: "Yarn bill", s: "Yarn supplier", ok: false }, { t: "Dye house bill", s: "Outside dye house", ok: true }],
    pays: [{ t: "PO 6577", s: "Buyer in the US", k: "Received" }, { t: "PO 6522", s: "Buyer in Germany", k: "Due" }, { t: "PO 6590", s: "Buyer in the UK", k: "Advance in" }]
  });
  const tgChip = (k) => `<span class="tg-chip k-${k.toLowerCase().split(" ")[0]}">${esc(k)}</span>`;
  const tgBar = (o) => `<span class="tg-bar" role="img" aria-label="${esc(tgAt(o))}">${TG_ST.map((_, i) => `<i class="${i < o.stage ? "d" : i === o.stage ? "n" : ""}"></i>`).join("")}</span>`;
  const tgDesk = (S) => {
    const nav = [["home", "Home", "home"], ["orders", "Orders", "box"], ["inventory", "Inventory", "inv"], ["docs", "Documents", "doc"], ["finance", "Finance", "wallet"]];
    const top = (h, p, right = "", crumb = "") => `<header class="tgd-top"><div>${crumb ? `<span class="tgd-crumb">${crumb}</span>` : ""}<h3>${h}</h3><p>${p}</p></div>${right}</header>`;
    let m = "";
    if (S.desk === "home") m = top("Welcome back Sangeetha!", "Here's what needs you today.", `<span class="tg-pill">${tgIc("doc")}Daily report ready</span>`) +
      `<div class="tgd-cols"><section class="tgd-card"><h4>Needs you today</h4><ul class="tgd-ls">${S.needs.slice(0, 3).map((n, i) => `<li class="${!i && S.flash === "need" ? "fl" : ""}"><span><b>${esc(n.t)}</b><em>${esc(n.s)}</em></span>${tgChip(n.k)}</li>`).join("")}</ul></section>
      <section class="tgd-card"><h4>Latest from the floor</h4><ul class="tgd-feed">${S.feed.slice(0, 3).map((f, i) => `<li class="${!i && S.flash ? "fl" : ""}"><i></i><span><b>${esc(f.what)}</b><em>PO ${esc(f.po)} · ${esc(f.who)} · ${esc(f.when)}</em></span></li>`).join("")}</ul></section></div>
      <section class="tgd-card"><h4>Running orders</h4><table class="tgd-tbl"><thead><tr><th>Order</th><th>Product</th><th>Progress</th><th>Now at</th><th></th></tr></thead><tbody>${S.orders.map((o) => `<tr data-act="open" data-po="${o.po}" class="${S.flash === o.po ? "fl" : ""}"><td><b>PO ${o.po}</b></td><td>${esc(o.item)}</td><td>${tgBar(o)}</td><td>${esc(o.stage >= TG_ST.length ? "Dispatched" : TG_AT[o.stage])}</td><td>${tgChip(o.late ? "Delayed" : o.stage >= TG_ST.length - 1 ? "Ready" : "On track")}</td></tr>`).join("")}</tbody></table></section>`;
    else if (S.desk === "orders") { const o = S.orders.find((x) => x.po === S.po) || S.orders[0];
      m = top(`PO ${o.po} · ${esc(o.item)}`, esc(o.buyer), `<span class="tg-btn ghost">${tgIc("doc")}Summary</span>`, "Orders") +
      `<div class="tgd-tabs">${S.orders.map((x) => `<button type="button" data-act="open" data-po="${x.po}" class="${x.po === o.po ? "on" : ""}">PO ${x.po}</button>`).join("")}</div>
      <section class="tgd-card"><h4>Journey</h4><ol class="tgd-steps">${TG_ST.map((st, i) => `<li class="${i < o.stage ? "d" : i === o.stage ? "n" : ""}"><i>${i < o.stage ? tgIc("check") : ""}</i><b>${st}</b><em>${TG_AT[i]}</em></li>`).join("")}</ol></section>
      <div class="tgd-cols"><section class="tgd-card"><h4>Now at</h4><p class="tgd-big">${esc(tgAt(o))}</p><p class="tgd-mut">Updated from the floor app</p><div class="tgd-acts"><span class="tg-btn">${tgIc("call")}Call the unit</span><span class="tg-btn ghost">${tgIc("chat")}Message</span></div></section>
      <section class="tgd-card"><h4>Documents on this order</h4><ul class="tgd-ls tgd-docs">${["Purchase order", "Styling specification", "Yarn bill", "Inspection record"].slice(0, Math.max(2, Math.min(4, o.stage))).map((d) => `<li>${tgIc("doc")}<span><b>${d}</b></span><em>View</em></li>`).join("")}</ul></section></div>`; }
    else if (S.desk === "inventory") { const it = S.inv === "product" ? [["Yarn", 0.72, "Enough for running orders"], ["Fabric", 0.48, "Enough for running orders"], ["Trims", 0.16, "Running low · reorder"], ["Finished goods", 0.6, "Ready to pack"]] : [["Packaging", 0.3, "Order this week"], ["Tools and repairs", 0.66, "Enough"], ["Office supplies", 0.8, "Enough"], ["Cutting tools", 0.18, "Running low · reorder"]];
      m = top("Inventory", "Stock in the store, updated as it moves.", `<span class="tg-search">${tgIc("search")}Search stock</span>`) +
      `<div class="tg-seg">${[["product", "Product"], ["office", "Office"]].map(([k, l]) => `<button type="button" data-act="inv" data-k="${k}" class="${S.inv === k ? "on" : ""}" aria-pressed="${S.inv === k}">${l}</button>`).join("")}</div>
      <div class="tgd-tiles">${it.map(([n, v, st]) => `<section class="tgd-card tile${v < 0.25 ? " low" : ""}"><h4>${n}</h4><span class="tg-lvl"><i style="width:${v * 100}%"></i></span><p>${st}</p></section>`).join("")}</div>`; }
    else if (S.desk === "docs") m = top("Documents", "Every record, filed against its order.", `<span class="tg-search">${tgIc("search")}Search documents</span>`) +
      `<ul class="tgd-ls tgd-folders">${[["Purchase orders", "today"], ["Styling specifications", "yesterday"], ["Inspection records", "today"], ["Invoices and bills", "this week"], ["Production reports", "today"], ["Logistics records", "this week"]].map(([n, w]) => `<li>${tgIc("doc")}<span><b>${n}</b><em>Last added ${w}</em></span>${tgIc("chev")}</li>`).join("")}</ul>`;
    else m = top("Finance", "Approvals and payments in one place.") +
      `<div class="tgd-cols"><section class="tgd-card"><h4>To approve</h4><ul class="tgd-ls">${S.approvals.map((a, i) => `<li><span><b>${a.t}</b><em>${a.s}</em></span>${a.ok ? `<span class="tg-chip k-ok">${tgIc("check")}Approved</span>` : `<button type="button" class="tg-btn sm" data-act="approve" data-i="${i}">Approve</button>`}</li>`).join("")}</ul></section>
      <section class="tgd-card"><h4>Buyer payments</h4><ul class="tgd-ls">${S.pays.map((p) => `<li><span><b>${p.t}</b><em>${p.s}</em></span>${tgChip(p.k)}</li>`).join("")}</ul></section></div>`;
    return `<div class="tgd-win"><div class="tgd-bar" aria-hidden="true"><span><i></i><i></i><i></i></span><span>TexGenie · ${nav.find((n) => n[0] === S.desk)[1]}</span></div><div class="tgd">
      <aside class="tgd-side"><div class="tgd-logo">TexGenie</div><button type="button" class="tgd-fac" data-act="ds">DesignStyle</button>
        <nav>${nav.map(([k, l, ic]) => `<button type="button" data-act="desk" data-k="${k}" class="${S.desk === k ? "on" : ""}"${S.desk === k ? ' aria-current="page"' : ""}>${tgIc(ic)}<span>${l}</span>${k === "home" ? "<em></em>" : ""}</button>`).join("")}</nav>
        <div class="tgd-me"><span>SG</span><div><b>Sangeetha</b><em>Owner · Admin</em></div></div></aside>
      <div class="tgd-main">${m}</div>${S.toast ? `<div class="tgd-toast" role="status">${tgIc("bell")}<span>${esc(S.toast)}</span></div>` : ""}</div></div>`;
  };
  const tgPhone = (S) => {
    const o = S.orders[0], end = o.stage >= TG_ST.length;
    const tabs = [["today", "Today", "tasks"], ["orders", "Orders", "box"], ["issues", "Issues", "alert"], ["docs", "Docs", "doc"]];
    let m = "";
    if (S.phone === "today") m = `<h3>Welcome back!</h3><p class="tgp-sub">Floor supervisor · DesignStyle</p>
      <button type="button" class="tgp-run" data-act="phone" data-k="orders"><span class="tgp-lab">Running now</span><b>PO ${o.po} · ${esc(o.item)}</b>${tgBar(o)}<em>${esc(tgAt(o))}</em></button>
      <h4>Today's tasks</h4><ul class="tgp-tasks">${S.tasks.map((t, i) => `<li><button type="button" data-act="task" data-i="${i}" class="${t.done ? "on" : ""}" aria-pressed="${t.done}"><i>${tgIc("check")}</i><span><b>${esc(t.t)}</b><em>${esc(t.s)}</em></span></button></li>`).join("")}</ul>`;
    else if (S.phone === "orders") m = `<h3>PO ${o.po}</h3><p class="tgp-sub">${esc(o.item)}</p>
      <ol class="tgp-steps">${TG_ST.map((st, i) => `<li class="${i < o.stage ? "d" : i === o.stage ? "n" : ""}"><i>${i < o.stage ? tgIc("check") : ""}</i><span><b>${st}</b>${i === o.stage ? `<em>${TG_AT[i]}</em>` : ""}</span></li>`).join("")}</ol>
      ${end ? `<button type="button" class="tgp-cta ghost" data-act="reset">Start the order again</button>` : `<button type="button" class="tgp-cta" data-act="advance">${tgIc("check")}${TG_DONE[o.stage]}</button><p class="tgp-hint">Tap when this step is finished</p>`}`;
    else if (S.phone === "issues") m = `<h3>Issues</h3><p class="tgp-sub">Raised from the floor</p>
      <button type="button" class="tgp-cta ghost" data-act="sheet">${tgIc("plus")}Raise an issue</button>
      <ul class="tgp-ls">${S.needs.slice(0, 4).map((n) => `<li><span><b>${esc(n.t)}</b><em>${esc(n.s)}</em></span>${tgChip(n.k)}</li>`).join("")}</ul>`;
    else m = `<h3>Documents</h3><p class="tgp-sub">PO ${o.po}</p><ul class="tgp-ls">${["Purchase order", "Styling specification", "Yarn bill", "Inspection record"].map((d) => `<li>${tgIc("doc")}<span><b>${d}</b></span><em>View</em></li>`).join("")}</ul>`;
    return `<div class="tgp"><div class="tgp-notch" aria-hidden="true"></div><div class="tgp-head"><span class="tgp-m">${tgIc("menu")}</span><button type="button" class="tgp-logo" data-act="ds">DesignStyle</button><span class="tgp-bell">${tgIc("bell")}</span></div>
      <div class="tgp-body">${m}</div>
      <nav class="tgp-nav">${tabs.map(([k, l, ic]) => `<button type="button" data-act="phone" data-k="${k}" class="${S.phone === k ? "on" : ""}"${S.phone === k ? ' aria-current="page"' : ""}>${tgIc(ic)}<span>${l}</span></button>`).join("")}</nav>
      ${S.sheet ? `<div class="tgp-sheet"><h4>What's wrong?</h4>${[["Machine", "A loom or machine stopped", "gear"], ["Material", "Yarn or fabric problem", "spool"], ["Quality", "A defect was found", "search"]].map(([k, d, ic]) => `<button type="button" data-act="raise" data-k="${k}"><i>${tgIc(ic)}</i><span><b>${k}</b><em>${d}</em></span></button>`).join("")}<button type="button" class="tgp-x" data-act="sheet">Cancel</button></div>` : ""}
      ${S.ptoast ? `<div class="tgp-toast" role="status">${tgIc("check")}${esc(S.ptoast)}</div>` : ""}</div>`;
  };
  function tgsuites() {
    $$("[data-tg]").forEach((host) => {
      const mode = host.dataset.tg, S = tgState();
      if (mode === "duo") S.phone = "orders";
      let tt = 0;
      // The desktop is drawn at full size and scaled to fit; on a phone it stays readable and pans sideways
      const fit = () => { const f = $(".tg-dfit", host), z = $(".tg-dsz", host); if (!f || !z) return; const raw = f.clientWidth / 1040, s = Math.min(1, Math.max(raw, 0.56)); f.style.setProperty("--s", s); f.classList.toggle("pan", raw < 0.56); z.style.width = `${Math.round(1040 * s)}px`; z.style.height = `${Math.round(640 * s)}px`; };
      const draw = () => {
        const sc = $(".tgp-body", host), top = sc ? sc.scrollTop : 0, df = $(".tg-dfit", host), left = df ? df.scrollLeft : 0;
        const desk = mode !== "phone" ? `<div class="tg-dfit"><div class="tg-dsz"><div class="tg-dsc">${tgDesk(S)}</div></div></div>` : "";
        const phone = mode !== "desk" ? `<div class="tg-pfit">${tgPhone(S)}</div>` : "";
        host.innerHTML = mode === "duo" ? `${phone}<div class="tg-link" aria-hidden="true"><i></i><span class="mono">Live</span></div>${desk}` : desk + phone;
        const sc2 = $(".tgp-body", host); if (sc2) sc2.scrollTop = top;
        fit(); const df2 = $(".tg-dfit", host); if (df2) df2.scrollLeft = left;
        if (S.pulse) { S.pulse = false; const l = $(".tg-link", host); if (l) requestAnimationFrame(() => l.classList.add("go")); }
        fit();
      };
      const later = () => { clearTimeout(tt); tt = setTimeout(() => { S.toast = ""; S.ptoast = ""; S.flash = ""; if (host.isConnected) draw(); }, 2800); };
      host.addEventListener("click", (e) => {
        const t = e.target.closest("[data-act]"); if (!t || !host.contains(t)) return;
        const a = t.dataset.act, o = S.orders[0];
        if (a === "desk") S.desk = t.dataset.k;
        else if (a === "open") { S.po = t.dataset.po; S.desk = "orders"; }
        else if (a === "inv") S.inv = t.dataset.k;
        else if (a === "approve") { S.approvals[+t.dataset.i].ok = true; haptic("success"); }
        else if (a === "phone") { S.phone = t.dataset.k; S.sheet = false; }
        else if (a === "task") { const k = S.tasks[+t.dataset.i]; k.done = !k.done; }
        else if (a === "sheet") S.sheet = !S.sheet;
        else if (a === "reset") { o.stage = 3; }
        else if (a === "advance" && o.stage < TG_ST.length) {
          const what = TG_DONE[o.stage]; o.stage += 1;
          S.feed.unshift({ who: "Floor supervisor", what, po: o.po, when: "Just now" });
          if (mode === "duo") { S.desk = "home"; }
          S.flash = o.po; S.toast = `PO ${o.po}: ${what}`; S.ptoast = "Sent to the office"; S.pulse = true; haptic("success"); later();
        } else if (a === "raise") {
          const k = t.dataset.k, what = { Machine: "A loom stopped on the floor", Material: "Material problem reported", Quality: "Defect found on the floor" }[k];
          S.needs.unshift({ t: what, s: `PO ${o.po} · Floor supervisor`, k: "Urgent" });
          S.feed.unshift({ who: "Floor supervisor", what: `Issue raised: ${k.toLowerCase()}`, po: o.po, when: "Just now" });
          if (mode === "duo") S.desk = "home";
          S.sheet = false; S.flash = "need"; S.toast = `New issue: ${what}`; S.ptoast = "Issue sent to the office"; S.pulse = true; haptic("success"); later();
        }
        else if (a === "ds") { S.toast = "DesignStyle says hello"; S.ptoast = "DesignStyle says hello"; S.flash = ""; later(); }
        if (!["approve", "advance", "raise"].includes(a)) haptic("tick");
        draw();
      });
      draw();
      if ("ResizeObserver" in window) { const ro = new ResizeObserver(fit); ro.observe(host); cleanup.push(() => ro.disconnect()); }
      cleanup.push(() => clearTimeout(tt));
    });
  }

  /* Rasta La Vista: the arcade frame around the game, the process hexes, the rearrangeable board and the passport */
  function rgxs() {
    $$("[data-rgx]").forEach((x) => {
      const scr = $(".rgx-screen", x), live = $(".rgx-live span", x), tpl = $(".rgx-tpl", x);
      const watch = () => { const rg = $(".rg", scr); if (!rg) return; const mo = new MutationObserver(() => { live.textContent = rg.classList.contains("live") ? "Playing" : "Ready to play"; x.classList.toggle("is-live", rg.classList.contains("live")); }); mo.observe(rg, { attributes: true, attributeFilter: ["class"] }); cleanup.push(() => mo.disconnect()); };
      watch();
      x.addEventListener("click", (e) => {
        const b = e.target.closest("[data-rgx-act]"); if (!b) return; const a = b.dataset.rgxAct; haptic("tick");
        if (a === "play") { x.classList.add("started"); live.textContent = "Choose your travellers"; const st = $(".rg-start", scr); st && st.focus({ preventScroll: true }); }
        else if (a === "how") goTo($(".rgx-info", x));
        else if (a === "restart") { const old = $(".rg", scr); const fresh = tpl.content.firstElementChild.cloneNode(true); old.replaceWith(fresh); x.classList.add("started"); rgames(); watch(); live.textContent = "Choose your travellers"; }
        else if (a === "full") { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } else { const f = x.requestFullscreen || x.webkitRequestFullscreen; if (f) { const r = f.call(x); if (r && r.catch) r.catch(() => {}); } } }
      });
    });
  }
  function rlvs() {
    $$("[data-rlv-hex]").forEach((h) => {
      const bs = $$(".rlv-hx", h), ps = $$(".rlv-hx-d p", h); let i = 0, t, auto = !reduced;
      const show = (k) => { i = (k + bs.length) % bs.length; bs.forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); }); ps.forEach((p, j) => { p.hidden = j !== i; }); if (auto) { clearTimeout(t); t = setTimeout(() => show(i + 1), 3600); } };
      bs.forEach((b, k) => b.addEventListener("click", () => { auto = false; clearTimeout(t); show(k); haptic("tick"); }));
      cleanup.push(() => clearTimeout(t)); show(0);
    });
    // The modular board: hex tiles with coloured dots on their edges; rearrange them and the routes reconnect
    $$("[data-rlv-tiles]").forEach((w) => {
      const svg = $("svg", w), R = 46, SQ = Math.sqrt(3), C = { y: "#E8C547", b: "#3FA9F5", r: "#E0503C" };
      const pos = []; for (let q = -2; q <= 2; q++) for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++) pos.push([q, r]);
      const xy = ([q, r]) => [R * SQ * (q + r / 2), R * 1.5 * r];
      const kinds = ["y", "b", "r", 0];
      const tiles = pos.map((_, i) => ({ e: Array.from({ length: 6 }, (_, k) => (i * 7 + k * 3) % 7 === 0 ? 0 : kinds[(k + (i % 2) * 3) % 3]), blank: i % 8 === 7, rot: 0 }));
      let slot = pos.map((_, i) => i);
      const hexPts = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 180 * (60 * k - 30); return [R * Math.cos(a), R * Math.sin(a)]; });
      const mid = (k) => { const a = Math.PI / 180 * (60 * k); return [R * SQ / 2 * Math.cos(a), R * SQ / 2 * Math.sin(a)]; };
      const FILL = ["#F6EED8", "#E7F1F8", "#F8E4E1", "#FFFFFF", "#F3F0E6"];
      svg.innerHTML = tiles.map((t, i) => `<g class="rlv-t" data-t="${i}"><polygon points="${hexPts.map((p) => p.map((v) => v * 0.97).join(",")).join(" ")}" fill="${t.blank ? "#FFFFFF" : FILL[i % 5]}" stroke="#262626" stroke-width="3"/>${t.e.map((c, k) => c && !t.blank ? `<circle cx="${(mid(k)[0] * 0.8).toFixed(1)}" cy="${(mid(k)[1] * 0.8).toFixed(1)}" r="7" fill="${C[c]}"/>` : "").join("")}</g>`).join("") + `<g class="rlv-links"></g>`;
      const gs = $$(".rlv-t", svg), links = $(".rlv-links", svg);
      const edgeAt = (ti, dir) => { const t = tiles[ti]; if (t.blank) return 0; return t.e[((dir - t.rot) % 6 + 6) % 6]; };
      const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
      const layout = () => {
        gs.forEach((g, ti) => { const s = slot.indexOf(ti), [x, y] = xy(pos[s]); g.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tiles[ti].rot * 60}deg)`; });
        // Where two neighbouring tiles show the same colour on their shared edge, the route connects
        let out = "";
        pos.forEach((p, s) => DIRS.forEach(([dq, dr], d) => { const n = pos.findIndex((o) => o[0] === p[0] + dq && o[1] === p[1] + dr); if (n < 0 || n < s) return; const a = edgeAt(slot[s], d), b2 = edgeAt(slot[n], (d + 3) % 6); if (a && a === b2) { const [x1, y1] = xy(p), [x2, y2] = xy(pos[n]); const lx = (k) => (x1 + (x2 - x1) * k).toFixed(1), ly = (k) => (y1 + (y2 - y1) * k).toFixed(1); out += `<line x1="${lx(0.36)}" y1="${ly(0.36)}" x2="${lx(0.64)}" y2="${ly(0.64)}" stroke="${C[a]}"/>`; } }));
        links.innerHTML = out;
      };
      const shuffleIt = () => { for (let i = slot.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slot[i], slot[j]] = [slot[j], slot[i]]; } tiles.forEach((t) => { t.rot = Math.floor(Math.random() * 6); }); w.classList.add("moving"); setTimeout(() => w.classList.remove("moving"), 700); layout(); haptic("tick"); };
      layout();
      const btn = w.closest(".rlv-bd") && $("[data-rlv-shuf]", w.closest(".rlv-bd"));
      btn && btn.addEventListener("click", shuffleIt); svg.addEventListener("click", shuffleIt);
    });
    $$("[data-rlv-pp]").forEach((pp) => {
      const ims = $$(".rlv-pp-st img", pp), dots = $$(".rlv-pp-dots i", pp), cap = $(".rlv-pp-cap", pp); let i = 0;
      const go = (k) => { i = (k + ims.length) % ims.length; ims.forEach((im, j) => im.classList.toggle("on", j === i)); dots.forEach((d, j) => d.classList.toggle("on", j === i)); cap.textContent = ims[i].alt; haptic("tick"); };
      $$("[data-pp]", pp).forEach((b) => b.addEventListener("click", () => go(i + +b.dataset.pp)));
      $(".rlv-pp-st", pp).addEventListener("click", () => go(i + 1));
    });
  }
  // Green Grocer: two-way views flip on their own until someone picks one; tabs; the route pauses for reduced motion
  function ggxs() {
    $$("[data-gg-tog]").forEach((w) => {
      const bs = $$(".gg-tog button", w), vs = bs.map((b) => b.dataset.v); let i = 0, t, auto = !reduced;
      const show = (k) => { i = k % vs.length; w.dataset.mode = vs[i]; bs.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); };
      const loop = () => { clearTimeout(t); if (auto) t = setTimeout(() => { if (!w.isConnected) return; show(i + 1); loop(); }, 5200); };
      bs.forEach((b, k) => b.addEventListener("click", () => { auto = false; clearTimeout(t); show(k); haptic("tick"); }));
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) loop(); else clearTimeout(t); }), { threshold: 0.35 });
      io.observe(w); cleanup.push(() => { clearTimeout(t); io.disconnect(); });
    });
    $$("[data-gg-tabs]").forEach((w) => {
      const bs = $$('[role="tab"]', w), ps = $$('[role="tabpanel"]', w);
      bs.forEach((b, k) => b.addEventListener("click", () => { bs.forEach((x, j) => x.setAttribute("aria-selected", j === k)); ps.forEach((p, j) => { p.hidden = j !== k; }); haptic("tick"); }));
    });
    if (reduced) $$(".gg-rt-map").forEach((s) => s.pauseAnimations && s.pauseAnimations());
  }
  // Geometrica: fill the right number of parts and the card says so
  function geoplays() {
    $$("[data-geoplay]").forEach((w) => {
      const clues = JSON.parse(w.dataset.geoplay), svg = $("svg", w), q = $(".geo-q", w), say = $(".geo-say", w), br = $(".geo-br", w);
      const COL = ["#F4A23A", "#4FB8D8", "#8BD37A", "#F07C6C"]; let k = 0, on = [];
      const BR = { a: "100000", b: "110000", c: "100100", d: "100110", e: "100010", f: "110100", g: "110110", h: "110010", i: "010100", j: "010110", k: "101000", l: "111000", m: "101100", n: "101110", o: "101010", p: "111100", q: "111110", r: "111010", s: "011100", t: "011110", u: "101001", v: "111001", w: "010111", x: "101101", y: "101111", z: "101011" };
      const cell = (bits) => `<i class="geo-cell">${[0, 3, 1, 4, 2, 5].map((n) => `<b class="${bits[n] === "1" ? "on" : ""}"></b>`).join("")}</i>`;
      const brl = (t) => t.toLowerCase().replace(/[^a-z ]/g, "").split("").slice(0, 18).map((ch) => ch === " " ? '<i class="geo-cell sp"></i>' : cell(BR[ch] || "000000")).join("");
      const draw = () => { const c = clues[k], n = c.parts, R = 100, pts = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [R * Math.cos(a), R * Math.sin(a)]; });
        svg.innerHTML = pts.map((p, i) => { const p2 = pts[(i + 1) % n]; return `<path class="geo-pt${on[i] ? " on" : ""}" data-i="${i}" tabindex="0" role="button" aria-pressed="${!!on[i]}" aria-label="Part ${i + 1} of ${n}" d="M0 0 L${p[0].toFixed(1)} ${p[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z" style="--c:${COL[(i + k) % COL.length]}"/>`; }).join("");
        q.textContent = c.q; br.innerHTML = brl(c.q);
        const cnt = on.filter(Boolean).length; say.textContent = cnt === c.need ? c.yes : cnt > c.need ? "Too many. Tap one to take it back." : cnt ? `${cnt} of ${n} so far…` : "Tap the parts to build it.";
        w.classList.toggle("won", cnt === c.need); };
      svg.addEventListener("click", (e) => { const t = e.target.closest("[data-i]"); if (!t) return; on[+t.dataset.i] = !on[+t.dataset.i]; haptic("tick"); draw(); });
      svg.addEventListener("keydown", (e) => { if (e.key !== "Enter" && e.key !== " ") return; const t = e.target.closest("[data-i]"); if (!t) return; e.preventDefault(); on[+t.dataset.i] = !on[+t.dataset.i]; draw(); $(`[data-i="${t.dataset.i}"]`, svg).focus(); });
      $('[data-geo="next"]', w).addEventListener("click", () => { k = (k + 1) % clues.length; on = []; draw(); });
      $('[data-geo="clear"]', w).addEventListener("click", () => { on = []; draw(); });
      draw();
    });
  }
  // Small line illustrations for TexGenie's flow charts. Stroke is currentColor; .fl fills take the accent.
  const TGI = {
    cotton: '<circle class="fl" cx="24" cy="22" r="9"/><circle class="fl" cx="40" cy="22" r="9"/><circle class="fl" cx="32" cy="14" r="9"/><circle class="fl" cx="32" cy="28" r="8"/><path d="M32 36v20M32 46l-8-6M32 46l8-6M22 30l-6 4M42 30l6 4"/>',
    spin: '<rect x="20" y="8" width="24" height="6" rx="2"/><rect x="20" y="50" width="24" height="6" rx="2"/><path class="fl" d="M24 14h16v36H24z"/><path d="M24 20h16M24 26h16M24 32h16M24 38h16M24 44h16M44 30c8 0 10 6 14 6"/>',
    loom: '<rect x="8" y="10" width="48" height="44" rx="4"/><path d="M16 10v44M24 10v44M32 10v44M40 10v44M48 10v44"/><path class="fl" d="M8 22h48v6H8zM8 36h48v6H8z"/>',
    dye: '<path class="fl" d="M32 6c7 10 12 16 12 23a12 12 0 0 1-24 0c0-7 5-13 12-23z"/><path d="M12 42h40l-4 16H16z"/><path d="M18 48h28"/>',
    sew: '<circle cx="16" cy="44" r="7"/><circle cx="16" cy="20" r="7"/><path d="M22 24l34 22M22 40l34-22"/><path class="fl" d="M44 6l4 4-26 26-5 1 1-5z"/>',
    iron: '<path class="fl" d="M10 46c0-14 10-22 26-22h18v22z"/><path d="M28 24v-8h20M8 52h50"/><path d="M20 38h4M30 38h4"/>',
    qc: '<circle class="fl" cx="28" cy="28" r="16"/><path d="M40 40l16 16"/><path d="M20 28l6 6 10-12"/>',
    ship: '<path class="fl" d="M6 18h30v26H6z"/><path d="M36 26h12l8 10v8H36zM6 30h30M21 18v12"/><circle cx="16" cy="48" r="5"/><circle cx="46" cy="48" r="5"/>',
    globe: '<circle class="fl" cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c8 8 8 36 0 44M32 10c-8 8-8 36 0 44"/>',
    road: '<path d="M8 50l14-36h20l14 36z"/><path class="fl" d="M30 22h4v8h-4zM29 36h6v10h-6z"/><path d="M6 50h52"/>',
    worker: '<circle class="fl" cx="32" cy="18" r="8"/><path d="M18 56v-12a14 14 0 0 1 28 0v12M22 12h20"/><path d="M26 44h12"/>',
    badge: '<path class="fl" d="M16 8h26l8 8v40H16z"/><path d="M42 8v8h8M22 28h20M22 36h20M22 44h12"/><circle cx="44" cy="46" r="7"/><path d="M41 46l2 2 4-4"/>',
    coin: '<ellipse class="fl" cx="32" cy="18" rx="18" ry="7"/><path d="M14 18v10c0 4 8 7 18 7s18-3 18-7V18M14 28v10c0 4 8 7 18 7s18-3 18-7V28M14 38v8c0 4 8 7 18 7s18-3 18-7v-8"/>',
    bale: '<rect class="fl" x="10" y="20" width="44" height="30" rx="5"/><path d="M10 30h44M10 40h44M22 20v30M42 20v30"/><path d="M24 20c0-6 16-6 16 0"/>',
    tax: '<path class="fl" d="M16 6h32v52l-6-4-5 4-5-4-5 4-5-4-6 4z"/><path d="M24 22l16 16"/><circle cx="25" cy="22" r="3"/><circle cx="39" cy="38" r="3"/>',
    up: '<path class="fl" d="M8 52h48"/><path d="M12 44l12-12 10 8 18-20"/><path d="M42 20h10v10"/>',
    wave: '<path class="fl" d="M6 52h52"/><path d="M8 38l8-14 8 20 8-26 8 30 8-18 8 8"/>',
    research: '<rect class="fl" x="10" y="8" width="32" height="44" rx="3"/><path d="M18 20h16M18 28h16M18 36h10"/><circle cx="44" cy="42" r="9"/><path d="M50 48l7 7"/>',
    talk: '<path class="fl" d="M8 12h32v20H20l-8 7v-7H8z"/><path d="M28 36h28v18h-4v6l-7-6H28z"/>',
    bulb: '<path class="fl" d="M32 8a16 16 0 0 0-9 29v7h18v-7a16 16 0 0 0-9-29z"/><path d="M24 50h16M26 56h12"/>',
    devices: '<rect class="fl" x="6" y="12" width="38" height="26" rx="3"/><path d="M2 44h46"/><rect x="42" y="22" width="18" height="32" rx="4"/><path d="M48 49h6"/>',
    spark: '<path class="fl" d="M30 6l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/><path d="M48 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    people: '<circle class="fl" cx="22" cy="20" r="8"/><circle class="fl" cx="44" cy="22" r="7"/><path d="M8 52a14 14 0 0 1 28 0M34 52a11 11 0 0 1 22-4"/>'
  };
  const tgi = (k) => `<svg viewBox="0 0 64 64" class="tgi" aria-hidden="true">${TGI[k] || ""}</svg>`;
  // ShoeTime: one illustrated shoe set (side view, toe right, viewBox 0 0 240 120), shared by the page and the app screens
  const STSHOE = (() => {
  const K = "#121216";
  const P = (d, f, extra = "") => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const L = (d, c = K, w = 2.4, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const laces = (pts, c) => pts.map(([x, y], i) => L(`M${x - 5} ${y - 4} L${x + 6} ${y + 3}`, c, 3.2) + `<circle cx="${x - 7}" cy="${y + 1}" r="1.8" fill="${K}"/>`).join("");
  const T = {
    runner: (c) =>
      P("M22 96 L218 96 C228 96 233 101 230 106 L224 109 L30 109 C22 109 18 101 22 96 Z", c.o) +
      P("M18 76 C14 88 20 97 32 97 L214 97 C228 97 235 90 233 80 C231 75 226 75 220 77 L24 76 Z", c.s) +
      L("M40 90 L70 90 M86 90 L120 90 M136 90 L170 90", K, 1.6, 'opacity=".35"') +
      P("M24 78 C18 60 20 40 30 30 C36 25 46 24 54 29 C63 35 74 35 84 29 L98 18 C104 14 112 16 115 23 C130 40 160 52 190 59 C212 64 226 70 229 79 Z", c.u) +
      P("M190 59 C212 64 226 70 229 79 L196 79 C192 72 190 66 190 59 Z", c.t || c.u) +
      P("M52 72 C84 68 112 58 140 42 L150 50 C122 66 92 78 58 81 Z", c.a) +
      P("M24 78 C19 62 20 46 29 35 C36 40 44 52 46 78 Z", c.h || c.a) +
      laces([[108, 30], [121, 38], [134, 45], [148, 51]], c.l || "#fff") +
      P("M98 18 C104 14 112 16 115 23 L108 27 C106 22 102 20 98 18 Z", c.u),
    high: (c) =>
      P("M26 96 L214 96 C224 96 230 100 228 105 L222 108 L32 108 C24 108 22 100 26 96 Z", c.o) +
      P("M22 82 L222 84 C226 86 228 92 226 97 L28 97 C22 97 20 88 22 82 Z", c.s) +
      L("M30 90 L220 91", K, 1.6) +
      P("M26 84 C22 60 22 30 30 10 C40 6 58 6 66 10 C72 24 82 32 96 34 C120 46 160 58 196 64 C214 68 224 76 224 84 Z", c.u) +
      P("M196 64 C214 68 224 76 224 84 L190 84 C188 76 190 68 196 64 Z", c.t || "#fff") +
      P("M30 10 C40 6 58 6 66 10 L64 22 C54 18 42 18 32 22 Z", c.h || c.a) +
      `<circle cx="58" cy="52" r="11" fill="${c.a}" stroke="${K}" stroke-width="2.4"/><path d="M53 52 l4 4 l7 -8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      laces([[80, 24], [92, 34], [108, 42], [124, 49], [140, 55]], c.l || "#fff") +
      P("M66 10 L80 6 C84 12 82 22 76 26 Z", c.u),
    court: (c) =>
      P("M20 90 L222 92 C230 93 232 100 228 104 L218 106 L28 106 C18 106 16 96 20 90 Z", c.s) +
      L("M24 98 L224 99", K, 1.6, 'opacity=".45"') +
      P("M22 92 C18 72 20 56 28 46 C34 40 44 40 52 44 C62 50 74 50 84 44 L100 36 C108 32 116 34 118 40 C136 54 166 62 196 66 C214 70 224 80 224 92 Z", c.u) +
      P("M196 66 C214 70 224 80 224 92 L198 92 C194 84 194 74 196 66 Z", c.t || c.u) +
      P("M22 92 C18 72 20 56 28 46 C34 50 40 62 40 92 Z", c.h || c.a) +
      P("M70 80 C96 70 128 66 160 70 L156 78 C130 75 104 78 76 86 Z", c.a) +
      laces([[110, 46], [124, 52], [138, 58], [152, 63]], c.l || K),
    boot: (c) =>
      P("M24 94 L214 94 C226 94 232 98 230 104 L222 108 L32 108 C22 108 18 100 24 94 Z", c.o) +
      L("M40 108 L40 101 M60 108 L60 101 M80 108 L80 101 M100 108 L100 101 M120 108 L120 101 M140 108 L140 101 M160 108 L160 101 M180 108 L180 101 M200 108 L200 101", K, 2) +
      P("M24 84 L222 86 C228 88 230 92 228 96 L28 96 C22 96 21 89 24 84 Z", c.s) +
      P("M26 86 C24 60 26 30 34 8 L92 8 C94 30 98 44 112 52 C140 60 178 64 204 70 C218 74 224 80 224 86 Z", c.u) +
      P("M34 8 L92 8 L92 20 L34 20 Z", c.h || c.a) +
      P("M54 24 C60 40 60 60 54 80 C66 66 80 60 92 58 C84 46 78 36 74 22 Z", c.a, 'opacity=".95"') +
      L("M98 50 C140 58 180 64 214 74", K, 1.6, 'stroke-dasharray="3 5"') +
      P("M92 8 L102 4 L104 14 L94 18 Z", c.l || c.h || c.a),
    derby: (c) =>
      P("M36 98 L60 98 L60 108 L36 108 Z", c.o) + P("M100 98 L222 98 C230 99 232 104 228 107 L104 108 Z", c.o) +
      P("M28 92 L226 94 C230 96 230 99 228 100 L32 99 C26 99 25 95 28 92 Z", c.s) +
      P("M30 94 C25 72 28 52 38 44 C48 39 60 42 72 42 C84 40 94 36 106 36 C140 46 182 56 206 66 C222 74 229 86 226 94 Z", c.u) +
      P("M106 36 C120 37 134 46 140 60 L102 64 C94 56 96 42 106 36 Z", c.a) +
      L("M108 44 L126 50 M106 52 L130 56", c.l || "#F4EBDD", 2.6) +
      L("M150 64 C170 68 196 74 214 82", K, 1.4, 'stroke-dasharray="2 4" opacity=".6"') +
      P("M30 94 C25 72 28 52 38 44 C44 56 46 76 46 94 Z", c.h || c.u),
    slide: (c) =>
      P("M20 92 C18 100 24 104 34 104 L214 104 C226 104 232 98 228 92 L210 88 L30 88 Z", c.s) +
      L("M26 98 L224 98", K, 1.6, 'opacity=".4"') +
      P("M92 88 C96 60 120 48 150 48 C176 48 196 62 202 88 Z", c.u) +
      P("M108 72 C126 62 160 60 186 72 L184 80 C160 70 132 70 110 80 Z", c.a),
    trail: (c) =>
      P("M22 94 L218 94 C228 94 234 100 230 106 L224 109 L30 109 C22 109 18 100 22 94 Z", c.o) +
      L("M36 109 l6 -6 l6 6 M60 109 l6 -6 l6 6 M84 109 l6 -6 l6 6 M108 109 l6 -6 l6 6 M132 109 l6 -6 l6 6 M156 109 l6 -6 l6 6 M180 109 l6 -6 l6 6", K, 2) +
      P("M18 76 C14 86 20 95 32 95 L214 95 C228 95 234 88 232 80 L24 76 Z", c.s) +
      P("M24 78 C19 60 22 42 32 32 C40 28 50 28 58 34 C68 40 78 38 88 32 L104 22 C110 18 118 20 120 28 C134 42 162 52 192 58 C214 62 228 70 230 80 Z", c.u) +
      P("M180 56 C206 60 226 68 230 80 L184 80 C180 72 178 62 180 56 Z", c.t || c.a) +
      L("M60 70 L90 56 L112 66 L144 52 L168 62", c.a, 3.4) +
      P("M24 78 C19 60 22 42 32 32 C38 40 44 56 44 78 Z", c.h || c.a) +
      laces([[112, 34], [126, 41], [140, 47], [154, 52]], c.l || c.a)
  };
    return { shoe: (t, c) => (T[t] || T.runner)(c), CW: {
    blaze: { u: "#FF5A1F", s: "#FFFFFF", o: "#121216", a: "#121216", t: "#FFB08A", l: "#fff", h: "#121216" },
    ink: { u: "#1C1C22", s: "#F4F2EC", o: "#FF5A1F", a: "#FF5A1F", t: "#2D2D35", l: "#fff", h: "#FF5A1F" },
    sky: { u: "#BFD7FF", s: "#FFFFFF", o: "#2B59C3", a: "#2B59C3", t: "#E3EEFF", l: "#2B59C3", h: "#2B59C3" },
    mint: { u: "#CDEFD9", s: "#FFFFFF", o: "#1E7A4C", a: "#1E7A4C", t: "#ffffff", l: "#1E7A4C", h: "#1E7A4C" },
    chalk: { u: "#F7F5F0", s: "#FFFFFF", o: "#C9C4B8", a: "#FF5A1F", t: "#FFFFFF", l: "#121216", h: "#FF5A1F" },
    tan: { u: "#B9733D", s: "#3A2416", o: "#2A1A10", a: "#8A4E24", h: "#8A4E24", l: "#F4EBDD" },
    oxblood: { u: "#6E1E22", s: "#2A1416", o: "#1A0C0D", a: "#4F1418", h: "#4F1418", l: "#F4EBDD" },
    olive: { u: "#6B6B3A", s: "#E9E3D0", o: "#2E2E1C", a: "#FF5A1F", h: "#3F3F22", l: "#FF5A1F" },
    rain: { u: "#2F3A48", s: "#FFC53D", o: "#121216", a: "#FFC53D", h: "#FFC53D", l: "#FFC53D" },
    lilac: { u: "#D9CCFF", s: "#FFFFFF", o: "#6A4BD8", a: "#6A4BD8", t: "#F0EAFF", l: "#6A4BD8", h: "#6A4BD8" },
    festive: { u: "#C8102E", s: "#F5D27A", o: "#121216", a: "#F5D27A", h: "#F5D27A", l: "#F5D27A" },
    sand: { u: "#E8D7B9", s: "#F7F1E6", o: "#8A6A3C", a: "#8A6A3C", h: "#8A6A3C", l: "#8A6A3C" }
  } };
  })();
  const stS = (t, c, cls = "") => `<svg class="shz-shoe ${cls}" viewBox="0 0 240 120" aria-hidden="true">${STSHOE.shoe(t, STSHOE.CW[c] || STSHOE.CW.blaze)}</svg>`;
  const STP = { heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z", check: "M5 12.5l4.5 4.5L19 7", ruler: "M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2", info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01", bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", tag: "M3 12V4h8l10 10-8 8zM7.5 8.5h.01", home: "M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", arrow: "M5 12h14M13 6l6 6-6 6", alert: "M12 3l10 18H2zM12 10v5M12 18h.01", target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01", shield: "M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6zM8.5 12l2.5 2.5 4.5-5", spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5", phone: "M7 3h10v18H7zM11 18h2", grid2: "M4 6h16M4 12h16M4 18h16", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6", film: "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4", cam: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4", layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" };
  const STI = (k) => `<svg class="shz-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${STP[k] || ""}"/></svg>`;
  const stScene = (k) => { const K = "#121216", s = 'stroke="#121216" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
    if (k === "shop") return `<svg viewBox="0 0 220 130"><rect x="64" y="8" width="70" height="118" rx="14" fill="#fff" ${s}/><rect x="72" y="22" width="54" height="80" rx="6" fill="#FFE6DA" ${s}/><g transform="translate(70 44) scale(.24)">${STSHOE.shoe("runner", STSHOE.CW.blaze)}</g><path d="M92 112h14" ${s}/><g transform="translate(146 18)"><path d="M18 34s-14-9-14-20a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 11-14 20-14 20z" fill="#FF5A1F" ${s}/></g><g transform="translate(140 70) scale(.32)">${STSHOE.shoe("court", STSHOE.CW.sky)}</g><circle cx="34" cy="40" r="14" fill="#FFC53D" ${s}/><path d="M14 92c2-18 38-18 40 0z" fill="#FFC53D" ${s}/></svg>`;
    if (k === "store") return `<svg viewBox="0 0 220 130"><g ${s}><rect x="20" y="70" width="58" height="34" rx="4" fill="#FF5A1F"/><path d="M20 80h58" /><rect x="26" y="40" width="50" height="30" rx="4" fill="#fff"/><path d="M26 50h50"/><rect x="34" y="14" width="40" height="26" rx="4" fill="#BFD7FF"/><path d="M34 22h40"/></g><g transform="translate(96 50)" ${s}><rect x="0" y="6" width="70" height="42" rx="6" fill="#fff"/><path d="M70 20h22l14 14v14H70z" fill="#FFE6DA"/><circle cx="20" cy="52" r="9" fill="${K}"/><circle cx="20" cy="52" r="3" fill="#fff"/><circle cx="88" cy="52" r="9" fill="${K}"/><circle cx="88" cy="52" r="3" fill="#fff"/></g><path d="M100 30h30M108 40h22" ${s} opacity=".35"/><path d="M8 118h204" ${s}/></svg>`;
    return `<svg viewBox="0 0 220 130"><g ${s}><path d="M40 40l70-28 70 28z" fill="#CDEFD9"/><rect x="44" y="40" width="132" height="8" fill="#fff"/><path d="M58 52v48M84 52v48M110 52v48M136 52v48M162 52v48" stroke-width="7"/><rect x="36" y="100" width="148" height="12" fill="#fff"/><path d="M24 118h172"/></g><g transform="translate(160 6)" ${s}><circle cx="22" cy="22" r="18" fill="#FFC53D"/><path d="M15 15h14M15 21h14M21 15c6 0 6 9 0 9h-5l11 10"/></g></svg>`; };
  // Rasta La Vista postcards live in two sprite sheets (one card per 640×416 row), so 57 cards cost two files
  const PC_SHEETS = { b: ["agra", "ahmedabad", "amritsar", "bangalore", "chennai", "delhi", "goa", "guwahati", "hampi", "hyderabad", "jaipur", "jaisalmer", "khajuraho", "kochi", "kolkata", "konark", "mumbai", "munnar", "nagpur", "ooty", "pahalgam", "pune", "puri", "rishikesh", "shimla", "tirupati", "varanasi", "visakhapatnam"], f: ["agra", "ahmedabad", "amritsar", "bangalore", "bhopal", "chennai", "delhi", "goa", "guwahati", "hampi", "hyderabad", "jaipur", "jaisalmer", "khajuraho", "kochi", "kolkata", "konark", "lucknow", "mumbai", "munnar", "nagpur", "ooty", "pahalgam", "pune", "puri", "rishikesh", "shimla", "tirupati", "visakhapatnam"] };
  const pcSprite = (k, slug, alt) => { const L = PC_SHEETS[k], i = L.indexOf(slug); if (i < 0) return "";
    return `<span class="rg-pcs" ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'} style="background-image:url('assets/img/projects/rasta-la-vista/pc-${k}.webp');background-position:0 ${(i / (L.length - 1) * 100).toFixed(4)}%;background-size:100% ${L.length * 100}%"></span>`; };
  const GEST = {
    pinch: '<svg viewBox="0 0 40 40"><path d="M14 30c-3-3-5-7-4-11l2-6c.5-1.6 2.6-1.6 3 0l1 5M16 18l2-9c.5-1.8 3-1.6 3 .2l-.4 9M20.6 18.2l1-6c.4-1.8 2.9-1.6 2.9.3l-.6 7M24 19.5c1-3 4-3 4.4-1.2.4 2-1 5.4-2.4 8.7l-1.6 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="11" r="2.6" fill="currentColor"/></svg>',
    grab: '<svg viewBox="0 0 40 40"><path d="M11 22v-6c0-1.7 2.5-1.7 2.5 0v-2c0-1.7 2.6-1.7 2.6 0v-1c0-1.7 2.6-1.7 2.6 0v1c0-1.7 2.6-1.7 2.6 0V22m0-6c0-1.7 2.5-1.7 2.5 0v6c0 5-3 9-7.5 9S11 28 11 22z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M28 12l4-4m0 0h-3m3 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    zoom: '<svg viewBox="0 0 40 40"><path d="M6 20h9M25 20h9M6 20l3-3M6 20l3 3M34 20l-3-3M34 20l-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="currentColor"/></svg>',
    wrist: '<svg viewBox="0 0 40 40"><path d="M14 34V22c0-6 3-11 7-11s6 4 6 9v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="11" y="4" width="18" height="6" rx="3" fill="currentColor" opacity=".9"/><path d="M14 26h13" stroke="currentColor" stroke-width="2"/></svg>',
    gaze: '<svg viewBox="0 0 40 40"><path d="M4 20s6-9 16-9 16 9 16 9-6 9-16 9S4 20 4 20z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="20" r="4.5" fill="currentColor"/></svg>'
  };
  // Film pages open like a projector starting: a leader counts down 3, 2, 1, then the letterbox opens on the film
  function filmLeader() {
    const h = $("[data-fh]"); if (!h) return;
    if (reduced) { h.classList.add("fh-go"); return; }
    const num = $(".fh-num", h); let k = 3; h.classList.add("fh-count");
    const step = () => { if (!h.isConnected) return; k--; if (k > 0) { num.textContent = k; num.classList.remove("tick"); void num.offsetWidth; num.classList.add("tick"); t = setTimeout(step, 620); } else { h.classList.remove("fh-count"); h.classList.add("fh-go"); } };
    let t = setTimeout(step, 620); cleanup.push(() => clearTimeout(t));
  }
  // Prototype noodles between neighbouring frames, redrawn when the canvas changes size
  function figCanvases() {
    $$("[data-fgc]").forEach((f) => {
      const svg = $(".fgc-wires", f), cv = $(".fgc-canvas", f);
      const draw = () => { const r0 = cv.getBoundingClientRect(), arts = $$(".fgc-art", f).map((a) => a.getBoundingClientRect()); svg.setAttribute("width", r0.width); svg.setAttribute("height", r0.height);
        svg.innerHTML = `<defs><marker id="fgcA" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#0D99FF"/></marker></defs>` + arts.slice(0, -1).map((a, i) => { const b = arts[i + 1];
          const x1 = a.right - r0.left, y1 = a.top + a.height * .5 - r0.top, x2 = b.left - r0.left - 4, y2 = b.top + b.height * .5 - r0.top;
          if (Math.abs(y2 - y1) > 20) return "";
          return `<path d="M${x1} ${y1} C ${x1 + 40} ${y1}, ${x2 - 40} ${y2}, ${x2} ${y2}" marker-end="url(#fgcA)"/>`; }).join(""); };
      const ro = "ResizeObserver" in window ? new ResizeObserver(draw) : null; ro && ro.observe(cv); $$("img", f).forEach((im) => im.addEventListener("load", draw));
      draw(); cleanup.push(() => ro && ro.disconnect());
    });
  }
  function acts() {
    const as = $$("[data-act]"); if (!as.length) return;
    if (reduced || !("IntersectionObserver" in window)) { as.forEach((a) => a.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .35 });
    as.forEach((a) => io.observe(a)); cleanup.push(() => io.disconnect());
  }
  function bays() {
    $$("[data-bay]").forEach((y) => {
      const fs = $$(".bay-scr figure", y), ts = $$(".bay-t", y), cs = $$("[data-bay-go]", y), ph = $(".bay-ph", y), tc = $(".bay-tcv", y), tl = $(".bay-tl", y), n = fs.length;
      const card = $(".bay-card", y), cn = $(".bay-cn", y), ct = $(".bay-ct", y), pb = $("[data-bay-play]", y);
      let cur = 0, playing = !reduced, vis = false, raf = 0, last = 0, pos = 0;   // pos: playhead position along the timeline, 0..1
      const lens = cs.map((c) => parseFloat(c.style.flexGrow) || 1), tot = lens.reduce((a, b) => a + b, 0), starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0) / tot);
      const setPh = () => { const w = tl.scrollWidth; ph.style.transform = `translateX(${(pos * w).toFixed(0)}px)`; };
      const show = (k, jump) => { const was = cur; cur = (k + n) % n; fs.forEach((f, i) => f.classList.toggle("on", i === cur)); ts.forEach((t, i) => t.classList.toggle("on", i === cur)); cs.forEach((c, i) => c.setAttribute("aria-selected", i === cur));
        const c = cs[cur]; if (tc) tc.textContent = c.dataset.tc || tc.textContent;
        if (jump) { pos = starts[cur] + .002; setPh(); }
        if (card && (was !== cur || jump)) { cn.textContent = pad2(cur + 1); ct.textContent = c.dataset.tc || ""; card.classList.remove("on"); void card.offsetWidth; card.classList.add("on"); }
        if (tl.scrollWidth > tl.clientWidth) tl.scrollTo({ left: c.offsetLeft - tl.clientWidth / 2 + c.offsetWidth / 2, behavior: reduced ? "auto" : "smooth" }); };
      // playback: the playhead runs through the sequence, about four seconds per unit of clip length
      const tick = (now) => { raf = 0; if (!playing || !vis || !y.isConnected) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
        pos += dt / (tot * 4.2); if (pos >= 1) pos = 0; let k = 0; starts.forEach((s0, i) => { if (pos >= s0) k = i; }); if (k !== cur) show(k); setPh(); raf = requestAnimationFrame(tick); };
      const run = () => { if (!raf && playing && vis) { last = 0; raf = requestAnimationFrame(tick); } };
      const setPlay = (v) => { playing = v; y.classList.toggle("playing", v); if (pb) pb.setAttribute("aria-label", v ? "Pause playback" : "Play"); if (v) run(); };
      cs.forEach((c, i) => c.addEventListener("click", () => { show(i, true); haptic("tick"); }));
      $$("[data-bay-step]", y).forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.bayStep, true)));
      pb && pb.addEventListener("click", () => { setPlay(!playing); haptic("tick"); });
      const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => { vis = e.isIntersecting; run(); }, { threshold: .35 }) : null; io && io.observe(y);
      const rs = () => setPh(); addEventListener("resize", rs); cleanup.push(() => { removeEventListener("resize", rs); io && io.disconnect(); cancelAnimationFrame(raf); });
      requestAnimationFrame(() => { show(0, true); setPlay(playing); });
    });
  }
  function lids() {
    const els = $$(".sb-lid"); if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("lid-open")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("lid-open"); io.unobserve(e.target); } }), { threshold: 0, rootMargin: "0px 0px -40% 0px" });
    els.forEach((e) => io.observe(e)); cleanup.push(() => io.disconnect());
  }
  function nmviews() {
    $$("[data-nmv]").forEach((f) => {
      const ims = $$(".nmv-pan img", f), pan = $(".nmv-pan", f), st = $(".nmv-stage", f), zb = $("[data-nmv-zoom]", f);
      let eye = "", z = 1, x = 50, y = 50, drag = null;
      const paint = () => { pan.style.filter = eye ? `url(#cb-${eye})` : ""; pan.style.transformOrigin = `${x}% ${y}%`; pan.style.transform = `scale(${z})`; f.classList.toggle("zoomed", z > 1); zb.setAttribute("aria-pressed", z > 1); zb.textContent = z > 1 ? "Zoom out" : "Zoom in"; };
      $$("[data-nmv-map]", f).forEach((b) => b.addEventListener("click", () => { $$("[data-nmv-map]", f).forEach((o) => o.setAttribute("aria-checked", o === b)); ims.forEach((im, i) => im.classList.toggle("on", i === +b.dataset.nmvMap)); haptic("tick"); }));
      $$("[data-nmv-eye]", f).forEach((b) => b.addEventListener("click", () => { $$("[data-nmv-eye]", f).forEach((o) => o.setAttribute("aria-checked", o === b)); eye = b.dataset.nmvEye; paint(); haptic("tick"); }));
      zb.addEventListener("click", () => { z = z > 1 ? 1 : 2.6; if (z > 1) { x = 50; y = 48; } paint(); });
      st.addEventListener("dblclick", (e) => { const r = st.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 100; y = (e.clientY - r.top) / r.height * 100; z = z > 1 ? 1 : 2.6; paint(); });
      st.addEventListener("pointerdown", (e) => { if (z <= 1) return; drag = { px: e.clientX, py: e.clientY, x, y }; st.setPointerCapture(e.pointerId); st.classList.add("drag"); });
      st.addEventListener("pointermove", (e) => { if (!drag) return; const r = st.getBoundingClientRect(); x = Math.max(0, Math.min(100, drag.x - (e.clientX - drag.px) / r.width * 100 * 1.6)); y = Math.max(0, Math.min(100, drag.y - (e.clientY - drag.py) / r.height * 100 * 1.6)); pan.style.transformOrigin = `${x}% ${y}%`; });
      const end = () => { drag = null; st.classList.remove("drag"); }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
      paint();
    });
  }
  function shcs() {
    const Z = { rt: [3, ["right", "acute"]], eq: [3, ["acute"]], sq: [4, ["right"]], rh: [4, ["acute", "obtuse"]], pe: [5, ["obtuse"]], hx: [6, ["obtuse"]] };
    const fit = (k, c) => c === "even" ? Z[k][0] % 2 === 0 : c === "odd" ? Z[k][0] % 2 === 1 : Z[k][1].includes(c);
    $$("[data-shc]").forEach((f) => { const out = $(".shc-out", f);
      $$("[data-cmd]", f).forEach((b) => b.addEventListener("click", () => { const c = b.dataset.cmd;
        $$("[data-cmd]", f).forEach((o) => o.setAttribute("aria-pressed", o === b));
        const hits = Object.keys(Z).filter((k) => fit(k, c));
        $$("[data-z]", f).forEach((z) => { z.classList.toggle("hit", hits.includes(z.dataset.z)); z.classList.toggle("miss", !hits.includes(z.dataset.z)); });
        const names = hits.map((k) => $(`.shc-key li[data-z="${k}"] b`, f).textContent.toLowerCase());
        out.textContent = `${hits.length} safe zone${hits.length > 1 ? "s" : ""}: ${names.join(", ")}. Anyone left anywhere else can be tagged.`; haptic("tick"); }));
    });
  }
  function annots() {
    $$("[data-annot]").forEach((f) => {
      const pins = $$(".an-pin", f), notes = $$(".an-notes li", f);
      const on = (k) => { pins.forEach((x, i) => x.classList.toggle("on", i === k)); notes.forEach((x, i) => x.classList.toggle("on", i === k)); };
      [...pins, ...notes].forEach((x) => { const k = +x.dataset.an; x.addEventListener("pointerenter", () => on(k)); x.addEventListener("focus", () => on(k)); x.addEventListener("click", () => on(k)); });
      f.addEventListener("pointerleave", () => on(-1));
    });
  }
  function vrscenes() {
    if (reduced) return;
    $$("[data-vrs]").forEach((v) => { const bg = $(".vrs-bg", v);
      const upd = () => { const r = v.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; bg.style.transform = `translateY(${(k * -8).toFixed(2)}%) scale(1.14)`; };
      upd(); onScroll(upd); });
  }
  // Moo: plays once when it scrolls in, again on every tap
  function moos() {
    $$("[data-moo]").forEach((st) => {
      const play = () => { st.classList.remove("go"); void st.offsetWidth; st.classList.add("go"); };
      st.addEventListener("click", () => { play(); haptic("tick"); });
      if (reduced) { st.classList.add("go", "still"); return; }
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(); io.disconnect(); } }), { threshold: 0.5 });
      io.observe(st);
    });
  }
  // Geometrica: each card is a set of frames and where they sit relative to the first one
  function buildits() {
    const s = 120, h = s * Math.sqrt(3) / 2, P = (a) => a.map((q) => q.join(",")).join(" ");
    const up = [[0, h], [s, h], [s / 2, 0]], down = [[0, 0], [s, 0], [s / 2, h]];
    const CARDS = [
      { q: "Build the shape that is made of two triangles placed next to each other.", a: "A. Rhombus", pieces: [{ pts: up, at: [0, 0] }, { pts: down, at: [s / 2, 0] }] },
      { q: "Make a square from two right-angled triangles.", a: "A. Square", pieces: [{ pts: [[0, 0], [s, 0], [0, s]], at: [0, 0] }, { pts: [[s, 0], [s, s], [0, s]], at: [0, 0] }] },
      { q: "Place three triangles side by side, alternating up and down. What do you get?", a: "A. Trapezium", pieces: [{ pts: up, at: [0, 0] }, { pts: down, at: [s / 2, 0] }, { pts: up, at: [s, 0] }] }
    ];
    const COL = ["#F08A24", "#2BA6A0", "#E8B526"];
    $$("[data-buildit]").forEach((bd) => {
      const root = bd.closest(".bi"), svg = $("svg", bd), g = $(".bi-pieces", bd), clue = $(".bi-clue", root), ans = $(".bi-ans", root), tm = $(".bi-time", root);
      let ci = 0, pos = [], drag = null, t0 = 0, done = false, tick = 0;
      const pt = (e) => { const m = svg.getScreenCTM().inverse(); return { x: e.clientX * m.a + e.clientY * m.c + m.e, y: e.clientX * m.b + e.clientY * m.d + m.f }; };
      const draw = () => { const c = CARDS[ci]; g.innerHTML = c.pieces.map((p, i) => `<polygon class="bi-p" data-i="${i}" points="${P(p.pts)}" transform="translate(${pos[i].x.toFixed(1)} ${pos[i].y.toFixed(1)})" style="--c:${COL[i % 3]}"/>`).join(""); };
      const load = () => {
        const c = CARDS[ci]; done = false; t0 = 0; tm.textContent = "0.0 s"; clue.textContent = c.q; ans.textContent = ""; root.classList.remove("solved");
        const slots = [[50, 240], [250, 60], [420, 230], [360, 40]];
        pos = c.pieces.map((_, i) => ({ x: slots[(i + ci) % 4][0], y: slots[(i + ci) % 4][1] })); draw();
      };
      const check = () => {
        const c = CARDS[ci], o = pos[0];
        const ok = c.pieces.every((p, i) => Math.hypot(pos[i].x - o.x - p.at[0], pos[i].y - o.y - p.at[1]) < 16);
        if (!ok) return;
        c.pieces.forEach((p, i) => { pos[i] = { x: o.x + p.at[0], y: o.y + p.at[1] }; }); draw();
        done = true; root.classList.add("solved"); ans.textContent = `${c.a} · built in ${((performance.now() - t0) / 1000).toFixed(1)} s`; haptic("success");
      };
      const timer = () => { tick = 0; if (!bd.isConnected || done || !t0) return; tm.textContent = ((performance.now() - t0) / 1000).toFixed(1) + " s"; tick = requestAnimationFrame(timer); };
      bd.addEventListener("pointerdown", (e) => {
        const el = e.target.closest(".bi-p"); if (!el || done) return;
        const i = +el.dataset.i, p = pt(e); drag = { i, dx: p.x - pos[i].x, dy: p.y - pos[i].y }; bd.setPointerCapture(e.pointerId); e.preventDefault();
        g.appendChild(el); if (!t0) { t0 = performance.now(); if (!tick) tick = requestAnimationFrame(timer); }
      });
      bd.addEventListener("pointermove", (e) => {
        if (!drag) return; const p = pt(e), el = $(`.bi-p[data-i="${drag.i}"]`, g);
        pos[drag.i] = { x: Math.max(-40, Math.min(560, p.x - drag.dx)), y: Math.max(-40, Math.min(380, p.y - drag.dy)) };
        el.setAttribute("transform", `translate(${pos[drag.i].x.toFixed(1)} ${pos[drag.i].y.toFixed(1)})`);
      });
      const up2 = () => { if (!drag) return; drag = null; check(); };
      bd.addEventListener("pointerup", up2); bd.addEventListener("pointercancel", up2);
      $(".bi-next", root).addEventListener("click", () => { ci = (ci + 1) % CARDS.length; load(); });
      load();
    });
  }
  function fgames() {
    $$("[data-fgame]").forEach((st) => {
      const dir = st.dataset.fgame, cv = $("canvas", st), ctx = cv.getContext("2d"), over = $(".fg-over", st), msg = $(".fg-msg", st), go = $(".fg-go", st);
      const hud = { lv: $(".fg-lv", st), sc: $(".fg-sc", st), mx: $(".fg-mx", st), hp: $(".fg-hp", st) };
      const L = (s) => { const im = new Image(); im.src = dir + "/" + s; return im; };
      const BG = [L("bg-city.webp"), L("bg-beach.webp"), L("bg-seashore.webp"), L("bg-forest.webp")], NAMES = ["City side", "Beach side", "Seashore", "Forest"];
      const SPR = { run: L("sprite-run.png"), boost: L("sprite-boost.png"), car: L("car.png") };
      let W = 0, H = 0, G = 0, k = 1, raf = 0, last = 0, state = "idle", vis = true;
      let pl, obs, stars, sp, dist, score, mult, lives, level, hurt, boost, nextObs, cleared, flash, bgx;
      const size = () => { const r = st.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.imageSmoothingEnabled = false; k = H / 400; G = H * 0.84; };
      const reset = () => { pl = { x: W * 0.16, y: G, vy: 0, jumps: 0 }; obs = []; stars = []; sp = 300; dist = 0; score = 0; mult = 1; lives = 3; level = 0; hurt = 0; boost = 0; nextObs = 1.1; cleared = 0; flash = 0; bgx = 0; };
      const jump = () => { if (state !== "run") return; if (pl.jumps < 2) { pl.vy = -(pl.jumps ? 640 : 760) * k; pl.jumps++; haptic("tick"); } };
      const start = () => { size(); reset(); state = "run"; over.hidden = true; st.focus({ preventScroll: true }); last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); };
      const end = () => { state = "over"; over.hidden = false; go.textContent = "Run again"; msg.textContent = `Score ${Math.round(score)} · reached ${NAMES[level]}`; haptic("heavy"); };
      const drawBg = () => {
        const im = BG[level]; if (!im.complete || !im.naturalWidth) { ctx.fillStyle = "#1d2433"; ctx.fillRect(0, 0, W, H); return; }
        const s = W / im.naturalWidth * 1.0, h = im.naturalHeight * s, y = H - h * 0.98, w = im.naturalWidth * s;
        let x = -(bgx % (w * 2));
        for (; x < W; x += w) { const flip = Math.floor((x + bgx) / w + 0.01) % 2 === 1; if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(im, x, y, w, h); }
      };
      const cone = (x, y, s) => { ctx.fillStyle = "#F26B1D"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 13 * s, y - 38 * s); ctx.lineTo(x + 26 * s, y); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(x + 7 * s, y - 20 * s, 12 * s, 5 * s); ctx.fillStyle = "#222"; ctx.fillRect(x - 3 * s, y - 4 * s, 32 * s, 5 * s); };
      const star = (x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); ctx.fillStyle = "#FFD84D"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 6 : 14) * s, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); };
      const loop = (now) => {
        raf = 0; if (!st.isConnected) return; const dt = Math.min(0.04, (now - last) / 1000); last = now;
        if (state === "run" && vis) {
          sp = (300 + level * 70 + dist * 0.004) * k; dist += sp * dt; bgx += sp * dt * 0.5;
          score += dt * 10 * mult; boost = Math.max(0, boost - dt); hurt = Math.max(0, hurt - dt); flash = Math.max(0, flash - dt);
          pl.vy += 2100 * k * dt; pl.y += pl.vy * dt; if (pl.y >= G) { pl.y = G; pl.vy = 0; pl.jumps = 0; }
          nextObs -= dt; if (nextObs <= 0) { const car = Math.random() < 0.55; obs.push({ x: W + 20, car, w: car ? 160 * k : 30 * k, h: car ? 39 * k : 44 * k }); nextObs = 0.9 + Math.random() * 1.1 - Math.min(0.4, level * 0.1); if (level >= 1 && Math.random() < 0.35) stars.push({ x: W + 160 * k, y: G - (90 + Math.random() * 70) * k }); }
          const pw = 40 * k, ph = 82 * k, px = pl.x - pw / 2, py = pl.y - ph;
          obs.forEach((o) => { o.x -= sp * dt; const hx = o.x + o.w * 0.12, hw = o.w * 0.76, hy = G - o.h * 0.9;
            if (!o.hit && px < hx + hw && px + pw > hx && py + ph > hy) { o.hit = true; if (boost) { score += 25 * mult; } else if (!hurt) { lives--; hurt = 1.2; mult = 1; flash = 0.3; haptic("heavy"); if (lives <= 0) end(); } }
            if (!o.hit && !o.passed && o.x + o.w < px) { o.passed = true; cleared++; mult = Math.min(9, mult + 1); haptic("tick"); if (cleared % 12 === 0 && level < 3) { level++; flash = 0.6; } } });
          obs = obs.filter((o) => o.x + o.w > -40);
          stars.forEach((s) => { s.x -= sp * dt; if (!s.got && Math.abs(s.x - pl.x) < 34 * k && Math.abs(s.y - (pl.y - ph / 2)) < 50 * k) { s.got = true; boost = 4; haptic("success"); } });
          stars = stars.filter((s) => s.x > -40 && !s.got);
          hud.lv.textContent = `LEVEL ${level + 1} · ${NAMES[level].toUpperCase()}`; hud.sc.textContent = Math.round(score); hud.mx.textContent = "×" + mult; hud.hp.textContent = "♥".repeat(Math.max(0, lives)) + "♡".repeat(3 - Math.max(0, lives));
        }
        // draw
        drawBg();
        obs.forEach((o) => { if (o.car && SPR.car.complete) ctx.drawImage(SPR.car, o.x, G - o.h, o.w, o.h); else cone(o.x, G, k); });
        stars.forEach((s) => star(s.x, s.y, k, now / 1000));
        if (pl) { const im = boost ? SPR.boost : SPR.run, ih = 92 * k, iw = ih * (im.naturalWidth || 53) / (im.naturalHeight || 95), bob = pl.y >= G ? Math.abs(Math.sin(now / 90)) * 3 * k : 0;
          if (!(hurt && Math.floor(now / 90) % 2)) { if (boost) { ctx.fillStyle = "rgba(255,216,77,.35)"; ctx.beginPath(); ctx.arc(pl.x, pl.y - ih / 2, ih * 0.7, 0, 7); ctx.fill(); } if (im.complete) ctx.drawImage(im, pl.x - iw / 2, pl.y - ih - bob, iw, ih); } }
        if (flash) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
        if (state === "run" && level > 0 && cleared % 12 < 2) { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, H * 0.1, W, 46 * k); ctx.fillStyle = "#FFD84D"; ctx.font = `${26 * k}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = "center"; ctx.fillText(`LEVEL ${level + 1} · ${NAMES[level].toUpperCase()}`, W / 2, H * 0.1 + 32 * k); }
        if (state === "run" || state === "idle") raf = requestAnimationFrame(loop);
      };
      const key = (e) => { if (state !== "run") { if ((e.code === "Space" || e.code === "Enter") && document.activeElement === st) { e.preventDefault(); start(); } return; } if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); jump(); } if (e.code === "Escape") end(); };
      st.addEventListener("keydown", key);
      st.addEventListener("pointerdown", (e) => { if (state === "run" && !e.target.closest("button")) { e.preventDefault(); jump(); } });
      go.addEventListener("click", start);
      const io = "IntersectionObserver" in window ? new IntersectionObserver(([en]) => { vis = en.isIntersecting; if (!vis && state === "run") { state = "over"; over.hidden = false; go.textContent = "Resume a new run"; msg.textContent = `Paused · score ${Math.round(score)}`; } }) : null; io && io.observe(st);
      const rs = () => { size(); if (pl) { pl.x = W * 0.16; pl.y = Math.min(pl.y, G); } }; addEventListener("resize", rs);
      size(); reset(); state = "idle"; raf = requestAnimationFrame(loop);
      cleanup.push(() => { cancelAnimationFrame(raf); io && io.disconnect(); removeEventListener("resize", rs); });
    });
  }
  // Requirements map: hovering a requirement lights its spot on the phone
  function reqmaps() {
    $$("[data-rqm]").forEach((m) => { const on = (i) => m.dataset.on = i; $$("[data-rq]", m).forEach((b) => { b.addEventListener("pointerenter", () => on(b.dataset.rq)); b.addEventListener("focus", () => on(b.dataset.rq)); b.addEventListener("click", () => on(b.dataset.rq)); }); m.addEventListener("pointerleave", () => m.removeAttribute("data-on")); });
    $$(".dsy [data-copy]").forEach((b) => b.addEventListener("click", () => { try { navigator.clipboard.writeText(b.dataset.copy).then(() => toast(b.dataset.copy + " copied"), () => toast(b.dataset.copy)); } catch (e) { toast(b.dataset.copy); } }));
  }
  // Boxes: turn by dragging, drift when left alone; picking a label swaps the front with a little hop
  function boxes() {
    $$("[data-box]").forEach((sc) => {
      const bx = $(".bx", sc), front = $(".bx-front", sc); let ry = -28, raf = 0, drag = null, vis = true, idle = 0;
      const draw = () => bx.style.setProperty("--ry", ry.toFixed(2) + "deg");
      const shelf = sc.parentElement && $(".shelf", sc.parentElement);
      if (shelf) $$("[data-label]", shelf).forEach((bt) => bt.addEventListener("click", () => {
        $$("[data-label]", shelf).forEach((x) => { x.classList.toggle("on", x === bt); x.setAttribute("aria-pressed", x === bt); });
        const im = new Image(); im.onload = () => { front.style.backgroundImage = `url('${new URL(bt.dataset.label, document.baseURI).href}')`; bx.classList.remove("hop"); void bx.offsetWidth; bx.classList.add("hop"); };
        im.src = bt.dataset.label; ry = -28 + Math.round((ry + 28) / 360) * 360; draw(); haptic("tick"); }));
      const loop = () => { if (!sc.isConnected) return; if (!drag && vis && !reduced && performance.now() > idle) { ry += 0.12; draw(); } raf = requestAnimationFrame(loop); };
      sc.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, r: ry }; sc.setPointerCapture(e.pointerId); sc.classList.add("grab"); });
      sc.addEventListener("pointermove", (e) => { if (drag) { ry = drag.r + (e.clientX - drag.x) * 0.5; draw(); } });
      const up = () => { drag = null; idle = performance.now() + 2500; sc.classList.remove("grab"); };
      sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up);
      if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting; }); io.observe(sc); cleanup.push(() => io.disconnect()); }
      draw(); raf = requestAnimationFrame(loop); cleanup.push(() => cancelAnimationFrame(raf));
    });
  }
  // The pop art cube: turns by itself, follows a drag in any direction, and opens flat into its net
  function popCubes() {
    $$("[data-pcube]").forEach((sc) => {
      const cube = $(".pcube", sc), btn = sc.parentElement && $("[data-pc-flat]", sc.parentElement); let rx = -18, ry = 30, drag = null, raf = 0, vis = true, flat = false;
      const draw = () => { cube.style.setProperty("--rx", rx.toFixed(1) + "deg"); cube.style.setProperty("--ry", ry.toFixed(1) + "deg"); };
      const loop = () => { if (!sc.isConnected) return; if (!drag && vis && !flat && !reduced) { ry += 0.25; draw(); } raf = requestAnimationFrame(loop); };
      sc.addEventListener("pointerdown", (e) => { if (flat) return; drag = { x: e.clientX, y: e.clientY, rx, ry }; sc.setPointerCapture(e.pointerId); sc.classList.add("grab"); });
      sc.addEventListener("pointermove", (e) => { if (!drag) return; ry = drag.ry + (e.clientX - drag.x) * 0.5; rx = drag.rx - (e.clientY - drag.y) * 0.5; draw(); });
      sc.addEventListener("pointerup", () => { drag = null; sc.classList.remove("grab"); });
      if (btn) btn.addEventListener("click", () => { flat = !flat; sc.classList.toggle("flat", flat); btn.setAttribute("aria-pressed", String(flat)); btn.textContent = flat ? "Fold it back" : "Open it flat"; haptic("tick"); });
      if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting; }); io.observe(sc); cleanup.push(() => io.disconnect()); }
      draw(); raf = requestAnimationFrame(loop); cleanup.push(() => cancelAnimationFrame(raf));
    });
  }
  // A film strip that drifts on its own and follows a drag either way; it loops, so it never runs out
  function dragStrips() {
    $$("[data-dstrip]").forEach((st) => {
      const tr = $(".strip-track", st); let x = 0, half = 0, drag = null, idle = 0, raf = 0, vis = true, v = 0;
      const measure = () => { half = tr.scrollWidth / 2; };
      const wrap = () => { if (!half) return; if (x <= -half) x += half; if (x > 0) x -= half; };
      const draw = () => { tr.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; };
      const loop = (t) => { if (!st.isConnected) return; if (!drag && vis) { if (t > idle) x -= reduced ? 0 : 0.45; x += v; v *= 0.94; wrap(); draw(); } raf = requestAnimationFrame(loop); };
      st.addEventListener("pointerdown", (e) => { drag = { sx: e.clientX, x, lx: e.clientX, t: performance.now() }; v = 0; st.setPointerCapture(e.pointerId); st.classList.add("grab"); });
      st.addEventListener("pointermove", (e) => { if (!drag) return; x = drag.x + (e.clientX - drag.sx); const now = performance.now(); v = (e.clientX - drag.lx) / Math.max(8, now - drag.t) * 16; drag.lx = e.clientX; drag.t = now; wrap(); draw(); });
      const up = () => { if (!drag) return; drag = null; st.classList.remove("grab"); idle = performance.now() + 1800; };
      st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
      $$("img", st).forEach((im) => im.addEventListener("load", measure, { once: true }));
      if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting; }); io.observe(st); cleanup.push(() => io.disconnect()); }
      addEventListener("resize", measure); cleanup.push(() => { removeEventListener("resize", measure); cancelAnimationFrame(raf); });
      measure(); raf = requestAnimationFrame(loop);
    });
  }
  function tins() {
    $$("[data-tin]").forEach((sc) => {
      const tin = $(".tin", sc), src = sc.dataset.tin; let ry = 0, raf = 0, drag = null, vis = true;
      const load = (s) => { if (!s) { sc.classList.add("no-img"); return; } const im = new Image(); im.onload = () => { sc.classList.remove("no-img"); tin.classList.remove("swap"); void tin.offsetWidth; tin.classList.add("swap"); tin.style.setProperty("--img", `url("${new URL(s, document.baseURI).href}")`); }; im.onerror = () => sc.classList.add("no-img"); im.src = s; };
      load(src);
      const shelf = sc.parentElement && $(".shelf", sc.parentElement);
      if (shelf) $$("[data-label]", shelf).forEach((bt) => bt.addEventListener("click", () => { $$("[data-label]", shelf).forEach((x) => { x.classList.toggle("on", x === bt); x.setAttribute("aria-pressed", x === bt); }); load(bt.dataset.label); if (jar) { face(+bt.dataset.ar || 1.6); if (bt.dataset.fill) tin.style.setProperty("--jfill", `url("${new URL(bt.dataset.fill, document.baseURI).href}")`); } else ry += 40; haptic("tick"); }));
      // A clear jar: the label is a band across the front (its width follows the label's proportions), the
      // cashews show through everywhere else. Turn so the middle of the label faces you.
      const N = $$(":scope > i", tin).length, jar = tin.classList.contains("jar");
      const face = (ar) => { if (!jar) return; tin.style.setProperty("--ar", ar); const L = (ar * 1.8) / (2 * Math.PI) * N; ry = -((L - 1) / 2) * 360 / N; };
      if (jar) face(+sc.dataset.ar || 1.6); else { const L = Math.round(N * 0.86); $$("i", tin).forEach((st, i) => st.classList.toggle("bare", i >= L)); tin.style.setProperty("--L", L); ry = -((L - 1) / 2) * 360 / N; }
      let rx = sc.closest(".shelf-b") ? -22 : -14;
      const draw = () => { tin.style.setProperty("--ry", ry.toFixed(2) + "deg"); tin.style.setProperty("--rx", rx.toFixed(2) + "deg"); };
      const loop = () => { if (!sc.isConnected) return; if (!drag && vis && !reduced) { ry += 0.18; draw(); } raf = requestAnimationFrame(loop); };
      sc.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, r: ry, t: rx }; sc.setPointerCapture(e.pointerId); sc.classList.add("grab"); });
      sc.addEventListener("pointermove", (e) => { if (drag) { ry = drag.r + (e.clientX - drag.x) * 0.5; rx = Math.max(-70, Math.min(40, drag.t - (e.clientY - drag.y) * 0.4)); draw(); } });
      sc.addEventListener("pointerup", () => { drag = null; sc.classList.remove("grab"); });
      if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting; }); io.observe(sc); cleanup.push(() => io.disconnect()); }
      draw(); raf = requestAnimationFrame(loop); cleanup.push(() => cancelAnimationFrame(raf));
    });
  }
  function videos() {
    const vs = $$("video[data-autoplay]"); if (!vs.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { const v = en.target; if (en.isIntersecting && !reduced) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.25 });
    vs.forEach((v) => io.observe(v)); cleanup.push(() => io.disconnect());
  }
  // XR pages: a field of points drifting toward you behind the title, a HUD line, and the title decodes on arrival
  function xrHero(p) {
    const hero = $("#app > main[data-kind='xr'] .cs-hero"); if (!hero) return;
    hero.classList.add("xr-in");
    // a readout that rides along at the edge of the screen: which sector you're in and how deep
    const rail = document.createElement("div"); rail.className = "xr-rail mono"; rail.setAttribute("aria-hidden", "true"); document.body.appendChild(rail);
    const chaps = $$(".chap, .sx"), upd = () => { const d = document.documentElement, k = Math.round((scrollY / Math.max(1, d.scrollHeight - innerHeight)) * 100); let c = null; chaps.forEach((x) => { if (x.getBoundingClientRect().top < innerHeight * 0.5) c = x; });
      rail.innerHTML = `<i></i><span>${c ? `SEC ${c.dataset.no || ($(".chap-n", c) || {}).textContent || ""} // ${esc((c.dataset.k || $(".kicker", c).textContent.replace("// ", "")).toUpperCase())}` : "SEC 00 // OVERVIEW"}</span><span>DEPTH ${String(k).padStart(3, "0")}%</span>`; };
    upd(); onScroll(upd); cleanup.push(() => rail.remove());
    const hud = document.createElement("div"); hud.className = "xr-hud mono"; hud.setAttribute("aria-hidden", "true");
    hud.innerHTML = `<span><i class="rec"></i>LIVE</span><span>${esc(p.acc || "")}</span><span>${esc(p.year || "")}</span><span>${esc((p.tools || "").toUpperCase())}</span><span class="xr-fps">90 HZ</span>`;
    const eb = $(".eyebrow", hero); if (eb) eb.after(hud);
    if (reduced) return;
    const cv = document.createElement("canvas"); cv.className = "xr-field"; cv.setAttribute("aria-hidden", "true"); hero.prepend(cv);
    const ctx = cv.getContext("2d"), col = getComputedStyle(document.documentElement).getPropertyValue("--blue-ink").trim() || "#8b7bff";
    let W = 0, H = 0, raf = 0, on = true; const dpr = Math.min(2, devicePixelRatio || 1);
    const pts = Array.from({ length: 90 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    const size = () => { W = hero.clientWidth; H = Math.min(hero.clientHeight, 900); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const frame = () => {
      if (!cv.isConnected) return; raf = requestAnimationFrame(frame); if (!on) return;
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = col; ctx.strokeStyle = col;
      pts.forEach((q) => {
        const pz = q.z; q.z -= 0.0026; if (q.z <= 0.02) { q.x = Math.random() * 2 - 1; q.y = Math.random() * 2 - 1; q.z = 1; return; }
        const sx = W / 2 + (q.x / q.z) * W * 0.22, sy = H * 0.42 + (q.y / q.z) * H * 0.25, ox = W / 2 + (q.x / pz) * W * 0.22, oy = H * 0.42 + (q.y / pz) * H * 0.25;
        const a = Math.min(1, (1 - q.z) * 1.4) * 0.55; ctx.globalAlpha = a; ctx.lineWidth = Math.max(0.6, (1 - q.z) * 2);
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(sx, sy); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    };
    size(); addEventListener("resize", size); raf = requestAnimationFrame(frame);
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver((en) => { on = en[0].isIntersecting && !document.hidden; }); io.observe(hero); cleanup.push(() => io.disconnect()); }
    cleanup.push(() => { cancelAnimationFrame(raf); removeEventListener("resize", size); });
  }
  // Visual pages: the hero picture drifts slower than the page
  function visualHero() {
    const m = $("#app > main[data-kind='visual'] .cs-hero-media"); if (!m || reduced) return;
    const run = () => { const r = m.getBoundingClientRect(); if (r.bottom < 0) return; m.style.setProperty("--py", (Math.max(0, -r.top) * 0.18).toFixed(1) + "px"); };
    run(); onScroll(run);
  }
  // Screens lean back and settle flat as they reach you; XR tilts in depth, visual work just grows into place
  function tilts() {
    const main = $("#app > main[data-kind]");
    if (!main || reduced) return;
    const els = $$(".cs-hero-media, .ws-frame, .figs:not(.phones):not(.masonry) .bfig, .gallery figure, .pair figure, .pano, .roi", main);
    if (!els.length) return;
    const run = () => { const vh = innerHeight; els.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; el.style.setProperty("--tl", (1 - easeOut(clamp01((vh - r.top) / (vh * 0.8)))).toFixed(3)); }); };
    run(); onScroll(run); addEventListener("resize", run); cleanup.push(() => removeEventListener("resize", run));
  }
  // XR pages: over pictures, the pointer becomes a gaze reticle that fills if you hold still
  function gaze() {
    const main = $("#app > main[data-kind='xr']");
    if (!main || reduced || !matchMedia("(pointer: fine)").matches) return;
    const r = document.createElement("i"); r.className = "reticle"; r.setAttribute("aria-hidden", "true"); document.body.appendChild(r);
    const SEL = ".cs-hero-media img, .bfig img, .ws-media img, .pair figure img, .gallery img, .iter-img img";
    let t = 0;
    const move = (e) => {
      const on = e.target.closest && e.target.closest(SEL) && main.contains(e.target);
      r.classList.toggle("on", !!on); if (!on) return;
      r.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      r.classList.remove("dwell"); clearTimeout(t); t = setTimeout(() => { r.classList.add("dwell"); haptic("tick"); }, 650);
    };
    main.addEventListener("pointermove", move); main.addEventListener("pointerleave", () => r.classList.remove("on"));
    cleanup.push(() => { clearTimeout(t); r.remove(); });
  }
  function roiDials() {
    $$("[data-roi]").forEach((box) => {
      if (box.tagName === "BUTTON") return;
      const dial = $(".roi-dial", box), m = $(".roi-pt", box), arc = $(".roi-arc", box), n = $(".roi-n", box), st = $(".roi-s", box);
      let a = 64, zone = "", anim = 0;
      const ZN = (d) => d <= 30 ? ["ok", "Safe to cut"] : d <= 90 ? ["amb", "Needs a review"] : ["red", "Vestibular violation"];
      const set = (v) => {
        a = ((v + 540) % 360) - 180; const d = Math.abs(Math.round(a)), [z, label] = ZN(d);
        m.setAttribute("transform", `rotate(${a.toFixed(2)})`); n.textContent = d + "°"; st.textContent = label; box.dataset.zone = z;
        const R = 52, x = (R * Math.sin(a * Math.PI / 180)).toFixed(1), y = (-R * Math.cos(a * Math.PI / 180)).toFixed(1);
        arc.setAttribute("d", `M0 ${-R}A${R} ${R} 0 0 ${a >= 0 ? 1 : 0} ${x} ${y}`); arc.setAttribute("transform", `rotate(${-a})`);
        dial.setAttribute("aria-valuenow", Math.round(a)); dial.setAttribute("aria-valuetext", `${d} degrees, ${label}`);
        if (zone && z !== zone) haptic(z === "red" ? "heavy" : "tick"); zone = z;
      };
      const tween = (to) => { cancelAnimationFrame(anim); const from = a, t0 = performance.now(), D = reduced ? 1 : 650;
        const step = (now) => { const k = Math.min(1, (now - t0) / D); set(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) anim = requestAnimationFrame(step); else if (to === 0) haptic("success"); };
        anim = requestAnimationFrame(step); };
      const fromPointer = (e) => { const r = dial.getBoundingClientRect(); set(Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI); };
      dial.addEventListener("pointerdown", (e) => { cancelAnimationFrame(anim); dial.setPointerCapture(e.pointerId); fromPointer(e); dial.classList.add("grab"); });
      dial.addEventListener("pointermove", (e) => { if (dial.hasPointerCapture(e.pointerId)) fromPointer(e); });
      dial.addEventListener("pointerup", () => dial.classList.remove("grab"));
      dial.addEventListener("keydown", (e) => { const k = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (k) { e.preventDefault(); set(a + k); } });
      $$("[data-roi]", box).forEach((b) => b.addEventListener("click", () => b.dataset.roi === "align" ? tween(0) : tween((Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 140))));
      set(a); cleanup.push(() => cancelAnimationFrame(anim));
    });
  }
  // The dark/light wipe on a phone (block "themewipe")
  function themeWipes() {
    $$("[data-tw2]").forEach((w) => {
      const n = +w.dataset.n, a = $(".tw2-a", w), b2 = $(".tw2-b", w), txt = $(".tw2-text", w), rg = $(".tw2-range", w), scr = $(".dev-screen", w);
      const items = [...$$("[data-tw2-i]", w)];
      const set = (x) => { x = Math.max(0, Math.min(100, x)); w.style.setProperty("--x", x + "%"); rg.value = x; };
      items.forEach((t, i) => t.addEventListener("click", () => {
        items.forEach((o) => o.setAttribute("aria-selected", o === t ? "true" : "false"));
        const px = n > 1 ? (i / (n - 1)) * 100 : 0; a.style.backgroundPosition = `${px}% 0%`; b2.style.backgroundPosition = `${px}% 100%`;
        txt.innerHTML = `<b>${esc(t.textContent)}.</b> ${esc(t.dataset.d || "")}`; haptic("select");
      }));
      rg.addEventListener("input", () => set(+rg.value));
      let drag = false;
      const at = (e) => { const r = scr.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
      scr.addEventListener("pointerdown", (e) => { drag = true; scr.setPointerCapture(e.pointerId); at(e); w.classList.add("used"); });
      scr.addEventListener("pointermove", (e) => { if (drag) at(e); });
      scr.addEventListener("pointerup", () => { drag = false; });
      set(50);
    });
  }
  function panos() {
    $$("[data-pano]").forEach((v) => {
      const fov = +v.dataset.pano || 140, zone = $(".pano-zone", v), view = $(".pd-view", v);
      let yaw = 0, raf = 0, drift = !reduced, x0 = 0, y0 = 0, last = "";
      v.style.backgroundSize = `${(36000 / fov).toFixed(1)}% auto`;
      const ZN = (d) => d <= 70 ? "Content zone" : d <= 105 ? "Peripheral zone" : "Curiosity zone";
      const draw = () => {
        const W = v.clientWidth, bw = W * 360 / fov; yaw = ((yaw + 540) % 360) - 180;
        v.style.backgroundPosition = `${(W / 2 - bw / 2 - (yaw / 360) * bw).toFixed(1)}px 50%`;
        const d = Math.abs(Math.round(yaw)), z = ZN(d); zone.textContent = `${z} · ${d}°`; view.setAttribute("transform", `rotate(${yaw})`);
        v.setAttribute("aria-valuenow", Math.round(yaw)); v.setAttribute("aria-valuetext", `${d} degrees, ${z}`);
        if (last && z !== last) haptic("tick"); last = z;
      };
      // Sphere mode: a real 360° look-around (WebGL), drag in any direction. Falls back to the flat strip.
      let pitch = 0, p0 = 0, gl = null, cv = null, uYaw, uPitch, uAsp, uFov;
      if (v.dataset.sphere) {
        cv = document.createElement("canvas"); cv.className = "pano-cv"; v.prepend(cv);
        gl = cv.getContext("webgl", { antialias: false, preserveDrawingBuffer: false });
        if (gl) {
          const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
          const pr = gl.createProgram();
          gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}"));
          gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision highp float;varying vec2 v;uniform sampler2D t;uniform float yaw,pitch,asp,fov;void main(){float f=tan(fov*.5);vec3 d=normalize(vec3(v.x*f*asp,v.y*f,1.));float cp=cos(pitch),sp=sin(pitch);d=vec3(d.x,d.y*cp+d.z*sp,-d.y*sp+d.z*cp);float cy=cos(yaw),sy=sin(yaw);d=vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);float lon=atan(d.x,d.z);float lat=asin(clamp(d.y,-1.,1.));vec2 uv=vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927);gl_FragColor=texture2D(t,uv);}"));
          gl.linkProgram(pr); gl.useProgram(pr);
          const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          uYaw = gl.getUniformLocation(pr, "yaw"); uPitch = gl.getUniformLocation(pr, "pitch"); uAsp = gl.getUniformLocation(pr, "asp"); uFov = gl.getUniformLocation(pr, "fov");
          const tx = gl.createTexture(), im = new Image();
          im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); v.classList.add("gl-on"); drawGL(); };
          im.src = v.dataset.sphere;
        }
      }
      const drawGL = () => { if (!gl || !v.classList.contains("gl-on")) return; const r = Math.min(2, devicePixelRatio || 1), W = v.clientWidth, H = v.clientHeight; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); } gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(uYaw, yaw * Math.PI / 180); gl.uniform1f(uPitch, pitch * Math.PI / 180); gl.uniform1f(uAsp, W / H); gl.uniform1f(uFov, 1.25); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      const draw0 = draw; const drawAll = () => { draw0(); drawGL(); };
      const tick = () => { if (drift && v.isConnected) { yaw += 0.06; drawAll(); raf = requestAnimationFrame(tick); } };
      v.addEventListener("pointerdown", (e) => { drift = false; v.classList.add("grab", "used"); v.setPointerCapture(e.pointerId); x0 = e.clientX; y0 = yaw; v._y = e.clientY; p0 = pitch; });
      v.addEventListener("pointermove", (e) => { if (!v.hasPointerCapture(e.pointerId)) return; yaw = y0 - (e.clientX - x0) * (gl ? 90 : fov) / v.clientWidth; if (gl) pitch = Math.max(-80, Math.min(80, p0 + (e.clientY - v._y) * 70 / v.clientHeight)); drawAll(); });
      v.addEventListener("pointerup", () => v.classList.remove("grab"));
      v.addEventListener("keydown", (e) => { const k = { ArrowRight: 10, ArrowLeft: -10 }[e.key]; if (k) { e.preventDefault(); drift = false; v.classList.add("used"); yaw += k; drawAll(); } });
      addEventListener("resize", drawAll); cleanup.push(() => { cancelAnimationFrame(raf); removeEventListener("resize", drawAll); });
      drawAll(); raf = requestAnimationFrame(tick);
    });
  }
  // Pictures open large: arrows, Esc and swipe
  const LB = ".scamper .sc > img, .gallery img, .hs-media img, .stk-media img, .figs .bfig > img, .pair figure img, .iter-img img, main[data-kind='visual'] .cs-hero-media img";
  function lightbox(list, i) {
    const back = document.activeElement;
    const el = document.createElement("div");
    el.className = "lbox"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Image viewer"); el.setAttribute("data-lenis-prevent", "");
    el.innerHTML = `<figure><img alt=""><figcaption></figcaption></figure><span class="lb-n mono"></span>
      <button type="button" class="lb-x" aria-label="Close">✕</button>${list.length > 1 ? `<button type="button" class="lb-p" aria-label="Previous image">${icon.left}</button><button type="button" class="lb-nx" aria-label="Next image">${icon.right}</button>` : ""}`;
    document.body.appendChild(el); if (lenis) lenis.stop();
    const im = $("img", el), cap = $("figcaption", el), cnt = $(".lb-n", el);
    const show = (k) => { i = (k + list.length) % list.length; const s = list[i]; im.src = s.currentSrc || s.src; im.alt = s.alt; const fc = s.closest("figure") && $("figcaption", s.closest("figure")); cap.textContent = fc ? fc.textContent.replace("Open full size", "").trim() : ""; cnt.textContent = `${pad2(i + 1)} / ${pad2(list.length)}`; };
    const close = () => { el.classList.remove("on"); removeEventListener("keydown", key); if (lenis) lenis.start(); setTimeout(() => el.remove(), 220); if (back && back.focus) back.focus({ preventScroll: true }); };
    const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") { show(i + 1); haptic("tick"); } else if (e.key === "ArrowLeft") { show(i - 1); haptic("tick"); } };
    addEventListener("keydown", key);
    el.addEventListener("click", (e) => { if (e.target.closest(".lb-x") || e.target === el || e.target.tagName === "FIGURE") close(); else if (e.target.closest(".lb-p")) show(i - 1); else if (e.target.closest(".lb-nx")) show(i + 1); });
    let sx = null; el.addEventListener("pointerdown", (e) => { sx = e.clientX; }); el.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50 && e.pointerType !== "mouse") show(i + (e.clientX < sx ? 1 : -1)); sx = null; });
    show(i); requestAnimationFrame(() => el.classList.add("on")); $(".lb-x", el).focus();
  }
  function screenStates() {
    if (reduced || !("IntersectionObserver" in window)) return;
    const frames = $$("[data-states]"); if (!frames.length) return;
    const seen = new Set();
    const io = new IntersectionObserver((ents) => ents.forEach((en) => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)), { threshold: 0.5 });
    frames.forEach((f) => io.observe(f));
    const t = setInterval(() => seen.forEach((f) => { if (f.dataset.touched) return; const n = $$("[data-state]", f).length, cur = $$("[data-state]", f).findIndex((b) => b.getAttribute("aria-selected") === "true"); showState(f, (cur + 1) % n); }), 3200);
    cleanup.push(() => { clearInterval(t); io.disconnect(); });
  }

  /* Haptics: a small buzz under the finger. Android phones vibrate; on iPhone (iOS 18+) a hidden
     switch gives the system tick. Desktops have no motor, so buttons also press in visibly (site.css). */
  const HAPTIC = { tick: 4, tap: 8, select: 12, press: 18, heavy: 30, success: [12, 60, 18], open: [10, 70, 10], shatter: [45, 35, 25, 30, 90] };
  const hapticSupport = (() => { try { if (typeof navigator.vibrate === "function") return "vibrate"; return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : ""; } catch (e) { return ""; } })();
  let hapticsOn = store.get("haptics", true), iosTick = null;
  function haptic(kind) {
    if (!hapticsOn || !hapticSupport) return;
    try {
      if (hapticSupport === "vibrate") { navigator.vibrate(HAPTIC[kind] || HAPTIC.tap); return; }
      if (!iosTick) { iosTick = document.createElement("label"); iosTick.setAttribute("aria-hidden", "true"); iosTick.className = "haptic-switch"; iosTick.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(iosTick); }
      iosTick.click();
    } catch (e) { /* not available here */ }
  }

  function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  function copy(text) {
    const fallback = () => { const el = $("#email-addr"); if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl+C to copy."); } else toast(text); };
    try { navigator.clipboard.writeText(text).then(() => { toast("Email copied"); haptic("success"); }, fallback); } catch (e) { fallback(); }
  }
  function toggleTheme() {
    const root = document.documentElement;
    const cur = root.dataset.theme || "dark";
    const next = cur === "dark" ? "light" : "dark";
    root.dataset.theme = next; userTheme = next; document.dispatchEvent(new Event("themechange"));
  }
  // Every visit opens in dark mode; the toggle holds for the visit. The UX Design page is always bright.
  let userTheme = "dark";
  (function initTheme() { document.documentElement.dataset.theme = "dark"; })();

  /* ---------- motion ---------- */
  function startOrbit() {
    const el = $("#orbit"); if (!el || !$(".node", el)) return;
    const nodes = $$(".node", el);
    const px = el.classList.contains("has-px"), fig = el.classList.contains("has-fig") || px;
    const ring = px ? [{ rx: .47, ry: .1033, sp: .00011 }, { rx: .347, ry: .0767, sp: -.00016 }, { rx: .233, ry: .0517, sp: .00024 }] : fig ? [{ rx: .47, ry: .0816, sp: .00011 }, { rx: .347, ry: .0605, sp: -.00016 }, { rx: .233, ry: .0408, sp: .00024 }] : [{ rx: .47, ry: .133, sp: .00011 }, { rx: .357, ry: .1, sp: -.00016 }, { rx: .243, ry: .067, sp: .00024 }];
    const per = {}; nodes.forEach((n) => { const r = +n.dataset.ring; per[r] = (per[r] || 0) + 1; });
    const idx = {}; nodes.forEach((n) => { const r = +n.dataset.ring; idx[r] = (idx[r] || 0); n._phase = (idx[r]++ / per[r]) * Math.PI * 2 + r * 0.7; });
    const tilt = (fig ? -8 : -10) * Math.PI / 180, cx = .5, cy = px ? .31 : fig ? .22 : .683;
    let paused = false, raf, t0 = performance.now(), offset = 0, visible = true;
    const place = (now) => {
      const W = el.clientWidth, H = el.clientHeight, k = W < 480 ? 0.78 : 1;
      nodes.forEach((n) => {
        const R = ring[+n.dataset.ring], a = n._phase + offset * R.sp;
        const x = R.rx * k * Math.cos(a), y = R.ry * k * Math.sin(a);
        const X = x * Math.cos(tilt) - y * Math.sin(tilt), Y = x * Math.sin(tilt) + y * Math.cos(tilt);
        const depth = Math.sin(a);
        n.style.transform = `translate(${((cx + X) * W).toFixed(1)}px, ${((cy + Y) * H).toFixed(1)}px) translate(-50%, -50%) scale(${(0.86 + 0.14 * depth).toFixed(3)})`;
        n.style.zIndex = depth > 0 ? 4 : 1; n.classList.toggle("behind", depth < -0.15);
        n.style.opacity = (0.62 + 0.38 * (depth + 1) / 2).toFixed(2);
      });
    };
    let tick = (now) => { if (!paused && visible) offset += now - t0; t0 = now; place(now); raf = requestAnimationFrame(tick); };
    if (!reduced) { const base = tick; tick = (now) => { coast(); base(now); }; }
    if (reduced) { place(0); addEventListener("resize", () => place(0)); return; }
    let drag = null, vel = 0;
    el.addEventListener("pointerdown", (e) => { if (e.target.closest(".node, .me-btn, .pix-me") || e.button) return; drag = { x: e.clientX, moved: 0 }; el.classList.add("spinning"); });
    const pm = (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); vel = dx * 60; offset += vel; };
    const pu = () => { if (!drag) return; drag = null; el.classList.remove("spinning"); };
    addEventListener("pointermove", pm); addEventListener("pointerup", pu);
    cleanup.push(() => { removeEventListener("pointermove", pm); removeEventListener("pointerup", pu); });
    const coast = () => { if (Math.abs(vel) > 1 && !drag) { offset += vel; vel *= 0.93; } };
    el.addEventListener("mouseover", (e) => { if (e.target.closest(".node")) paused = true; });
    el.addEventListener("mouseout", (e) => { if (e.target.closest(".node")) paused = false; });
    el.addEventListener("focusin", () => paused = true); el.addEventListener("focusout", () => paused = false);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(el);
    raf = requestAnimationFrame(tick);
    cleanup.push(() => { cancelAnimationFrame(raf); io.disconnect(); });
  }
  // Crossfade a set of images, updating a caption
  function cycle(sel, capSel, names) {
    const imgs = $$(sel), cap = $(capSel); if (imgs.length < 2 || reduced) return;
    let i = 0;
    const id = setInterval(() => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); if (cap) cap.textContent = names[i] || ""; }, 3800);
    cleanup.push(() => clearInterval(id));
  }
  // Elements below the first screen rise in as they arrive. Anything visible on load stays put.
  function reveal() {
    if (reduced || !("IntersectionObserver" in window)) return;
    const els = $$("[data-reveal]").filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
    els.forEach((el) => el.classList.add("pre"));
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
    cleanup.push(() => io.disconnect());
  }
  function countUp() {
    if (reduced || !("IntersectionObserver" in window)) return;
    const els = $$(".num[data-to]").filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92 && /^\d+$/.test(el.dataset.to));
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, to = +el.dataset.to, t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
    els.forEach((el) => io.observe(el));
    cleanup.push(() => io.disconnect());
  }

  /* ---------- smooth scrolling and scroll-linked motion ---------- */
  let lenis = null;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  function initSmooth() {
    if (reduced || !window.Lenis || lenis) return;
    try {
      lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    } catch (e) { lenis = null; }
  }
  function goTo(target, immediate) {
    if (lenis) lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : -90, immediate: !!immediate });
    else if (typeof target === "number") window.scrollTo(0, target);
    else target.scrollIntoView({ behavior: immediate || reduced ? "auto" : "smooth" });
  }
  const onScroll = (fn) => { if (lenis) { lenis.on("scroll", fn); cleanup.push(() => lenis.off("scroll", fn)); } else { addEventListener("scroll", fn, { passive: true }); cleanup.push(() => removeEventListener("scroll", fn)); } };

  /* Headings rise word by word out of a mask as they arrive. */
  function splitHeads() {
    if (reduced || !("IntersectionObserver" in window)) return;
    const heads = $$(".section-head h2, .page-head h1");
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -10% 0px" });
    heads.forEach((h) => {
      if (h.dataset.split) return; h.dataset.split = "1";
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = words.map((w, i) => `<span class="wd" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`).join(" ");
      h.classList.add("split");
      if (h.getBoundingClientRect().top < innerHeight * 0.9) h.classList.add("in"); else io.observe(h);
    });
    cleanup.push(() => io.disconnect());
  }

  /* The marquee drifts on its own and speeds up, leans and reverses with the scroll. */
  function marquee() {
    const mq = $(".marquee"), track = $(".mq-track"); if (!mq || !track || reduced) return;
    mq.classList.add("js");
    let x = 0, dir = 1, raf, lastY = scrollY, vel = 0;
    const step = () => {
      const y = lenis ? lenis.scroll : scrollY; const v = lenis ? lenis.velocity : (y - lastY); lastY = y;
      vel += (v - vel) * 0.12; if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;
      const half = track.scrollWidth / 2;
      x -= dir * (0.5 + Math.min(Math.abs(vel), 60) * 0.35);
      if (x <= -half) x += half; if (x > 0) x -= half;
      const skew = Math.max(-10, Math.min(10, -vel * 0.35));
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    cleanup.push(() => cancelAnimationFrame(raf));
  }

  /* Scroll-scrubbed effects: the hero lifts away, bento thumbnails assemble, the areas stage opens up,
     archive titles come into focus, and the films strip's letterbox opens. */
  function scrubs() {
    if (reduced) return;
    const items = [];
    const vh = () => innerHeight;
    const hero = $(".hero");
    if (hero) {
      const h1 = $(".hero h1"), act = $(".hero .actions") || $(".hero .h6-side"), orb = $("#orbit");
      items.push(() => { const r = hero.getBoundingClientRect(); const p = clamp01(-r.top / Math.max(1, r.height));
        h1.style.transform = `translate3d(0,${(-p * 90).toFixed(1)}px,0)`; h1.style.opacity = (1 - p * 0.95).toFixed(3);
        if (act) act.style.transform = `translate3d(0,${(-p * 50).toFixed(1)}px,0)`; if (act) act.style.opacity = (1 - p * 1.2).toFixed(3);
        if (orb) orb.style.transform = `translate3d(0,${(p * 70).toFixed(1)}px,0) scale(${(1 - p * 0.14).toFixed(3)}) rotate(${(-p * 8).toFixed(2)}deg)`; });
    }
    // Bento thumbnails fly together from scattered cells as their row arrives
    const OFF = [[0, 0, 0], [90, -60, 10], [140, 30, -12], [-90, 80, 8], [10, 120, -6], [120, 110, 14]];
    $$(".feature").forEach((f, k) => {
      const cells = $$(".b", f), meta = $(".meta", f), side = k % 2 ? -1 : 1, main = $(".b-main img", f);
      items.push(() => { const r = f.getBoundingClientRect(); const p = clamp01((vh() - r.top) / (vh() * 0.7)); const e = easeOut(p);
        cells.forEach((c, i) => { const o = OFF[i] || [0, 0, 0];
          c.style.transform = i === 0 ? `scale(${(0.86 + 0.14 * e).toFixed(3)})` : `translate3d(${(o[0] * side * (1 - e)).toFixed(1)}px,${(o[1] * (1 - e)).toFixed(1)}px,0) rotate(${(o[2] * side * (1 - e)).toFixed(2)}deg) scale(${(0.7 + 0.3 * e).toFixed(3)})`;
          c.style.opacity = Math.min(1, 0.15 + e * 1.15).toFixed(3); });
        if (main) main.style.transform = `scale(1.12) translate3d(0,${((0.5 - clamp01((vh() - r.top) / (vh() + r.height))) * 40).toFixed(1)}px,0)`;
        meta.style.transform = `translate3d(${(side * 60 * (1 - e)).toFixed(1)}px,0,0)`; meta.style.opacity = (0.1 + 0.9 * e).toFixed(3); });
    });
    // The areas stage grows from a card into a near full-width screen
    const stage = $("#stage");
    if (stage) items.push(() => { const r = stage.getBoundingClientRect(); const e = easeOut(clamp01((vh() - r.top) / (vh() * 0.85)));
      stage.style.transform = `scale(${(0.86 + 0.14 * e).toFixed(4)})`; stage.style.borderRadius = `${(44 - 26 * e).toFixed(1)}px`; });
    // Archive titles sharpen as they reach the middle of the screen
    const tis = $$(".ti");
    if (tis.length) items.push(() => { const mid = vh() * 0.5; tis.forEach((t) => { const r = t.getBoundingClientRect(); const d = Math.min(1, Math.abs(r.top + r.height / 2 - mid) / (vh() * 0.45)); t.style.setProperty("--focus", (1 - d * 0.75).toFixed(3)); }); });
    // Accordion and current slot rise with a slight tilt
    const acc = $("#acc");
    if (acc) items.push(() => { const r = acc.getBoundingClientRect(); const e = easeOut(clamp01((vh() - r.top) / (vh() * 0.8)));
      acc.style.transform = `perspective(1400px) rotateX(${(14 * (1 - e)).toFixed(2)}deg) translate3d(0,${(60 * (1 - e)).toFixed(1)}px,0)`; acc.style.opacity = (0.2 + 0.8 * e).toFixed(3); });
    // Films strip: letterbox bars open as it comes into view
    const fs = $(".fs-frame");
    if (fs) items.push(() => { const r = fs.getBoundingClientRect(); const e = easeOut(clamp01((vh() - r.top) / (vh() * 0.6)));
      fs.style.setProperty("--bars", `${(50 - 40 * e).toFixed(2)}%`); });
    if (!items.length) return;
    let ticking = false;
    const run = () => { ticking = false; items.forEach((fn) => fn()); };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    run(); onScroll(req); addEventListener("resize", req); cleanup.push(() => removeEventListener("resize", req));
  }

  /* Areas of work: a segmented control with a sliding indicator. Advances on its own until touched. */
  function stageTabs() {
    const stage = $("#stage"); if (!stage) return;
    const tabs = $$("[data-area]", stage), panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls"))), media = $$(".sm", stage), ind = $(".seg-ind", stage);
    let cur = 0, auto = !reduced, timer, resume;
    const DUR = 5500; const held = false;
    const slide = () => { const t = tabs[cur]; ind.style.width = t.offsetWidth + "px"; ind.style.transform = `translateX(${t.offsetLeft}px)`; };
    const show = (i, focus) => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => { const on = k === cur; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; t.classList.remove("run"); });
      panels.forEach((pn, k) => { pn.hidden = k !== cur; });
      media.forEach((m, k) => { m.classList.toggle("on", k === cur); const v = $("video", m); if (v) { if (k === cur) { if (!m.classList.contains("was")) { try { v.currentTime = 0; } catch (e) {} } m.classList.add("was"); const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else { v.pause(); m.classList.remove("was"); } } });
      slide(); if (focus) tabs[cur].focus();
      if (auto && !held) { void tabs[cur].offsetWidth; tabs[cur].classList.add("run"); clearTimeout(timer); timer = setTimeout(() => show(cur + 1), DUR); }
    };
    // Choosing an area holds it for a while, then the stage moves on again by itself
    const stop = () => { if (reduced) return; auto = false; clearTimeout(timer); clearTimeout(resume); tabs.forEach((t) => t.classList.remove("run")); resume = setTimeout(() => { auto = true; show(cur + 1); }, 12000); };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { stop(); show(i); });
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); stop(); show(cur + (e.key === "ArrowRight" ? 1 : -1), true); } });
    });
    addEventListener("resize", slide); cleanup.push(() => { clearTimeout(timer); clearTimeout(resume); removeEventListener("resize", slide); });
    show(0);
  }

  /* Flavours accordion: hover or tap a panel to open it; it also moves on by itself until touched. */
  function accordion() {
    const acc = $("#acc"); if (!acc) return;
    const its = $$(".acc-i", acc); let cur = 0, auto = !reduced, timer, hov;
    const open = (i) => { cur = (i + its.length) % its.length; its.forEach((el, k) => { el.classList.toggle("on", k === cur); el.classList.remove("run"); });
      if (auto) { void its[cur].offsetWidth; its[cur].classList.add("run"); clearTimeout(timer); timer = setTimeout(() => open(cur + 1), 6000); } };
    const stop = () => { auto = false; clearTimeout(timer); its.forEach((el) => el.classList.remove("run")); };
    its.forEach((el, i) => {
      el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(hov); hov = setTimeout(() => { stop(); open(i); }, 110); });
      el.addEventListener("pointerleave", () => clearTimeout(hov));
      el.addEventListener("focus", () => { stop(); open(i); });
      el.addEventListener("click", (e) => { if (!el.classList.contains("on")) { e.preventDefault(); stop(); open(i); } });
    });
    open(0);
    cleanup.push(() => { clearTimeout(timer); clearTimeout(hov); });
  }

  /* Films: a DVD player. Menu, scene selection, a preview player and special features,
     driven by mouse, touch, the on-screen remote or the keyboard. */
  function dvd() {
    const tv = $("#tv"); if (!tv) return;
    const D = discs();
    const scr = Object.fromEntries($$(".scr", tv).map((e) => [e.dataset.scr, e]));
    const flash = $("#osd-flash"), saver = $("#saver"), logo = $("#saver-logo"), vfd = $("#vfd"), deck = $("#deck"), tray = $("#tray"), led = $("#led");
    const media = $("#play-media"), tcEl = $("#tc"), bar = $("#bar"), pp = $("#pp"), deckPP = $(".deck .pp");
    const T = (ms) => reduced ? 0 : ms;
    let di = 0, screen = "menu", sel = 0, ch = 0, all = false, paused = false, frames = 0, last = 0, raf = 0, idle, flashT, bgTimer, busy = false, open = false, lastSec = -1;
    const disc = () => D[di], eps = () => disc().items;
    const CH_FRAMES = 25 * 14; // each chapter preview runs 14 seconds at 25 fps
    const items = () => $$(".nav-i", scr[screen]);
    const mark = () => { const it = items(); sel = Math.max(0, Math.min(sel, it.length - 1)); it.forEach((b, i) => b.classList.toggle("sel", i === sel)); };
    const osd = (txt) => { flash.textContent = txt; flash.classList.add("on"); clearTimeout(flashT); flashT = setTimeout(() => flash.classList.remove("on"), 1400); };
    const setVfd = (t) => { vfd.textContent = t; };
    const tc = (f) => { const ff = f % 25, s = Math.floor(f / 25); return `00:${pad2(Math.floor(s / 60))}:${pad2(s % 60)}:${pad2(ff)}`; };
    const show = (name, label) => {
      Object.entries(scr).forEach(([k, e]) => { e.hidden = k !== name; });
      tv.classList.toggle("playing", name === "play");
      deck.classList.toggle("playing", name === "play" && !paused);
      if (name !== "play") stopPlay();
      screen = name; sel = name === "scenes" ? ch : name === "play" ? 1 : 0; mark(); if (label) osd(label);
    };
    // Put the current disc's contents on screen
    const renderDisc = () => {
      const d = disc();
      $("#m-disc").textContent = `SDR FILMS · DISC ${d.no}`; $("#m-count").textContent = "CHAPTERS";
      $("#m-kind").textContent = d.kind; $("#m-title").textContent = di === 0 ? S.films.headline : d.title;
      $("#s-disc").textContent = `DISC ${d.no} · ${d.title.toUpperCase()}`;
      $("#scenes").innerHTML = d.items.map((x, i) => `<button type="button" class="scene nav-i" data-act="ch" data-ch="${i}"><span class="sc-img">${x.thumb ? `<img src="${esc(x.thumb)}" alt="">` : `<span class="sc-ph mono">In the edit</span>`}</span><span class="mono">CH ${pad2(i + 1)}${x.runtime ? " · " + esc(x.runtime) : ""}</span><b>${esc(x.name)}</b>${x.sub && x.sub !== x.region ? `<span class="sc-sub">${esc(x.sub)}</span>` : ""}</button>`).join("")
        + `<button type="button" class="scene sc-back nav-i" data-act="menu"><span class="mono">↩</span><b>Main menu</b></button>`;
      const bgEl = $("#tv-bg"); bgEl.innerHTML = d.items.filter((x) => x.thumb).slice(0, 6).map((x, i) => `<img src="${esc(x.thumb)}" alt="" class="${i === 0 ? "on" : ""}">`).join("");
      $("#disc-img").src = d.items[0].thumb || "";
      $$(".case").forEach((c, i) => c.classList.toggle("in", i === di));
      clearInterval(bgTimer); const bgs = $$("img", bgEl); let bi = 0;
      if (bgs.length > 1 && !reduced) bgTimer = setInterval(() => { bgs[bi].classList.remove("on"); bi = (bi + 1) % bgs.length; bgs[bi].classList.add("on"); }, 4500);
      ch = 0;
    };
    // Tray and disc handling
    const openTray = () => { open = true; tray.classList.add("open"); deck.classList.remove("playing"); show("load"); $("#load-msg").textContent = "OPEN"; setVfd("OPEN"); };
    const closeTray = (then) => {
      open = false; tray.classList.remove("open"); setVfd("CLOSE"); $("#load-msg").textContent = "LOADING"; led.classList.add("blink");
      setTimeout(() => { setVfd("LOADING"); }, T(500));
      setTimeout(() => { led.classList.remove("blink"); haptic("success"); renderDisc(); show("menu", `DISC ${disc().no}`); setVfd(`DISC ${disc().no} · ${pad2(eps().length)} CH`); busy = false; if (then) then(); }, T(1300));
    };
    const load = (i, then) => {
      if (busy) return; wake();
      if (i === di && !open) { show("menu", "MENU"); if (then) then(); return; }
      busy = true; if (!open) openTray();
      setTimeout(() => { di = i; $("#disc-img").src = disc().items[0].thumb || ""; $$(".case").forEach((c, k) => c.classList.toggle("in", k === di)); }, T(550));
      setTimeout(() => closeTray(then), T(1100));
    };
    const eject = () => { if (busy) return; wake(); if (open) { busy = true; closeTray(); } else { openTray(); osd("⏏ OPEN"); } };
    // Playback (a moving preview of the still; the film itself opens on YouTube)
    const loadCh = (i) => {
      const E = eps(); ch = (i + E.length) % E.length; const x = E[ch];
      media.innerHTML = x.clip ? `<video src="${esc(x.clip)}" muted autoplay loop playsinline></video>` : x.thumb ? `<img src="${esc(x.thumb)}" alt="${esc(x.name)}">` : `<span class="sc-ph mono">In the edit</span>`;
      $("#play-name").textContent = x.name;
      $("#play-sub").textContent = [`CH ${pad2(ch + 1)}`, x.sub || x.region, x.year, x.runtime].filter(Boolean).join(" · ");
      $("#osd-ch").textContent = `CH ${pad2(ch + 1)}`; $("#osd-mode").textContent = all ? "PLAY ALL" : "PREVIEW";
      const w = $("#watch"); if (x.yt) { w.dataset.yt = x.yt; w.dataset.title = x.name; w.dataset.thumb = x.thumb || ""; } else { delete w.dataset.yt; } if (x.href) { w.href = x.href; w.textContent = x.yt ? "▶ Watch the film" : "Watch on YouTube ↗"; w.classList.remove("off"); } else { w.href = S.films.channel; w.textContent = "In the edit"; w.classList.add("off"); }
      frames = 0; lastSec = -1; paused = false; pp.textContent = "❚❚"; deckPP.textContent = "❚❚"; media.classList.remove("paused"); deck.classList.add("playing");
    };
    const play = (i, playAll) => { if (open || busy) return; all = !!playAll; show("play", playAll ? "▶ PLAY ALL" : `▶ CH ${pad2(i + 1)}`); loadCh(i); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    function stopPlay() { cancelAnimationFrame(raf); deckPP.textContent = "▶"; deck.classList.remove("playing"); }
    const tick = (now) => {
      if (!paused) frames += (now - last) / 40;
      last = now;
      const f = Math.floor(frames); tcEl.textContent = tc(f); bar.style.width = Math.min(100, f / CH_FRAMES * 100) + "%";
      const sec = Math.floor(f / 25); if (sec !== lastSec) { lastSec = sec; setVfd(`CH ${pad2(ch + 1)}  ${tc(f).slice(3, 8)}`); }
      if (f >= CH_FRAMES) { if (all && ch < eps().length - 1) { loadCh(ch + 1); osd(`▶ CH ${pad2(ch + 1)}`); } else if (all) { show("menu", "MENU"); setVfd(`DISC ${disc().no} · END`); return; } else { frames = 0; } }
      raf = requestAnimationFrame(tick);
    };
    const togglePause = () => { paused = !paused; pp.textContent = paused ? "▶" : "❚❚"; deckPP.textContent = paused ? "▶" : "❚❚"; deck.classList.toggle("playing", !paused); media.classList.toggle("paused", paused); const v = $("video", media); if (v) paused ? v.pause() : v.play().catch(() => {}); osd(paused ? "❚❚ PAUSE" : "▶ PLAY"); };
    const scrollTo = (id) => { const el = document.getElementById(id); if (el) goTo(el); };
    const act = (b) => {
      const a = b.dataset.act; wake();
      haptic(a === "eject" ? "open" : a === "ch" || a === "playall" || a === "playpause" ? "press" : "select");
      if (!a) { b.click(); return; }
      if (a === "eject") return eject();
      if (open && a !== "eject") { if (a === "playpause" || a === "stop") { busy = true; closeTray(); } return; }
      if (a === "playall") play(0, true);
      else if (a === "scenes") show("scenes", "SCENE SELECTION");
      else if (a === "menu" || a === "stop") { show("menu", "MENU"); setVfd(`DISC ${disc().no} · ${pad2(eps().length)} CH`); }
      else if (a === "about") scrollTo(disc().section);
      else if (a === "ch") play(+b.dataset.ch, false);
      else if (a === "playpause") { if (screen === "play") togglePause(); else if (screen === "scenes" && items()[sel] && items()[sel].dataset.ch) play(+items()[sel].dataset.ch, false); else play(ch, screen === "menu"); }
      else if (a === "prev" || a === "next") { const k = a === "prev" ? -1 : 1; if (screen === "play") { loadCh(ch + k); osd(`${k < 0 ? "⏮" : "⏭"} CH ${pad2(ch + 1)}`); } else { key(k < 0 ? "ArrowLeft" : "ArrowRight"); } }
      else if (a === "pause") togglePause();
    };
    const cols = () => { const it = items(); if (screen !== "scenes" || !it.length) return 1; const t = it[0].offsetTop; return Math.max(1, it.filter((e) => e.offsetTop === t).length); };
    function key(k) {
      wake();
      if (k === "e" || k === "E") { eject(); return true; }
      if (k === "m" || k === "M" || k === "Escape") { if (!open) show("menu", "MENU"); return true; }
      const it = items(); if (!it.length) return false;
      if (k === "ArrowDown") sel = screen === "scenes" ? Math.min(it.length - 1, sel + cols()) : (sel + 1) % it.length;
      else if (k === "ArrowUp") sel = screen === "scenes" ? Math.max(0, sel - cols()) : (sel - 1 + it.length) % it.length;
      else if (k === "ArrowRight") sel = (sel + 1) % it.length;
      else if (k === "ArrowLeft") sel = (sel - 1 + it.length) % it.length;
      else if (k === "Enter" || k === " ") { if (it[sel]) act(it[sel]); return true; }
      else return false;
      mark(); return true;
    }
    // Mouse, touch and keyboard
    tv.addEventListener("click", (e) => { const b = e.target.closest(".nav-i"); if (!b) return; if (b.tagName === "A") return; e.preventDefault(); sel = items().indexOf(b); mark(); act(b); });
    tv.addEventListener("mouseover", (e) => { const b = e.target.closest(".nav-i"); if (b) { const i = items().indexOf(b); if (i >= 0) { sel = i; mark(); } } });
    deck.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b) act(b); });
    // A disc can be dragged from its case into the player (mouse and pen); a tap or click loads it too
    let dragged = false;
    $$(".case img").forEach((im) => { im.draggable = false; });
    $$(".case").forEach((c) => {
      c.addEventListener("click", (e) => { if (dragged) { dragged = false; e.preventDefault(); return; } haptic("press"); load(+c.dataset.disc); });
      c.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.pointerType === "touch" || reduced) return;
        const i = +c.dataset.disc, src = $(".case-disc img", c), x0 = e.clientX, y0 = e.clientY;
        let ghost = null, over = false;
        const target = () => { const r = $(".slot", deck).getBoundingClientRect(), t = tv.getBoundingClientRect(); return { r, hit: (x, y) => (x > r.left - 60 && x < r.right + 60 && y > r.top - 70 && y < r.bottom + 70) || (x > t.left && x < t.right && y > t.top && y < t.bottom) }; };
        const move = (ev) => {
          const dx = ev.clientX - x0, dy = ev.clientY - y0;
          if (!ghost && Math.hypot(dx, dy) > 8) {
            ghost = document.createElement("span"); ghost.className = "disc-ghost"; ghost.innerHTML = src ? `<img src="${src.getAttribute("src")}" alt="">` : "";
            document.body.appendChild(ghost); c.classList.add("lifted"); deck.classList.add("drop-ready"); haptic("tick");
          }
          if (!ghost) return;
          ghost.style.transform = `translate(${ev.clientX - 60}px, ${ev.clientY - 60}px) rotate(${dx * 0.4}deg)`;
          const o = target().hit(ev.clientX, ev.clientY); if (o !== over) { over = o; deck.classList.toggle("drop-over", over); if (over) haptic("select"); }
        };
        const up = () => {
          removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
          if (!ghost) return;
          dragged = true; deck.classList.remove("drop-ready", "drop-over"); c.classList.remove("lifted");
          const g = ghost, r = over ? target().r : c.getBoundingClientRect();
          g.classList.add("settle"); g.style.transform = `translate(${r.left + r.width / 2 - 60}px, ${r.top + r.height / 2 - 60}px) scale(${over ? 0.55 : 0.8})`;
          setTimeout(() => g.remove(), 380);
          if (over) { haptic("press"); load(i); }
        };
        addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
      });
    });
    $$("[data-load-disc]").forEach((b) => b.addEventListener("click", () => { const i = D.findIndex((d) => d.id === b.dataset.loadDisc); if (i < 0) return; goTo($(".dvd")); setTimeout(() => load(i), T(700)); }));
    let over = false;
    [tv, deck].forEach((el) => { el.addEventListener("pointerenter", () => over = true); el.addEventListener("pointerleave", () => over = false); });
    const onKey = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || $(".palette-bg")) return;
      const inside = tv.contains(document.activeElement) || deck.contains(document.activeElement) || over;
      if (!inside) return;
      if (key(e.key)) e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    // Screensaver: the bouncing logo, after a while on the menu with nothing happening
    let sx = 40, sy = 40, vx = 1.6, vy = 1.2, sraf = 0, hits = 0;
    const bounce = () => {
      const W = tv.clientWidth - logo.offsetWidth, H = tv.clientHeight - logo.offsetHeight;
      sx += vx; sy += vy;
      if (sx <= 0 || sx >= W) { vx *= -1; sx = Math.max(0, Math.min(W, sx)); hits++; }
      if (sy <= 0 || sy >= H) { vy *= -1; sy = Math.max(0, Math.min(H, sy)); hits++; }
      logo.style.transform = `translate(${sx}px, ${sy}px)`; logo.classList.toggle("red", hits % 2 === 1);
      sraf = requestAnimationFrame(bounce);
    };
    const sleep = () => { if (reduced || screen !== "menu") return; saver.hidden = false; sraf = requestAnimationFrame(bounce); };
    function wake() { if (!saver.hidden) { saver.hidden = true; cancelAnimationFrame(sraf); } clearTimeout(idle); idle = setTimeout(sleep, 30000); }
    ["pointermove", "pointerdown", "wheel", "touchstart"].forEach((ev) => tv.addEventListener(ev, wake, { passive: true }));
    renderDisc(); wake(); mark(); setVfd(`DISC ${disc().no} · ${pad2(eps().length)} CH`);
    cleanup.push(() => { document.removeEventListener("keydown", onKey); cancelAnimationFrame(raf); cancelAnimationFrame(sraf); clearTimeout(idle); clearTimeout(flashT); clearInterval(bgTimer); });
  }

  /* Films: hovering a place on the map highlights it in the list, and the other way round. */
  function scenes() {
    const root = document.documentElement, els = $$("[data-scene]");
    if (!els.length) return;
    let cur = "";
    const run = () => {
      const vh = innerHeight; let on = "";
      els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.top <= 2 && r.bottom > vh * 0.45) on = e.dataset.scene; });
      if (on === cur) return; cur = on; if (on) root.dataset.scene = on; else delete root.dataset.scene;
    };
    run(); onScroll(run); cleanup.push(() => { delete root.dataset.scene; });
  }
  function mapSync() {
    const pts = $$(".map .pt"), rows = $$(".place[data-i]");
    const hi = (i, on) => { pts.forEach((p) => p.classList.toggle("hi", on && p.dataset.i === i)); rows.forEach((r) => r.classList.toggle("hi", on && r.dataset.i === i)); };
    [...pts, ...rows].forEach((el) => { el.addEventListener("mouseenter", () => hi(el.dataset.i, true)); el.addEventListener("mouseleave", () => hi(el.dataset.i, false)); });
  }

  /* ---------- router ---------- */
  function parse() {
    const h = decodeURIComponent(location.hash.replace(/^#/, "")) || "home";
    if (h.startsWith("p-")) return { page: "p", id: h.slice(2) };
    if (h === "about-contact") return { page: "about", anchor: "about-contact" };
    if (h.startsWith("for-")) return { page: "for", q: h.slice(4) };
    return { page: h };
  }
  const PAGES = { home, work, archive, films, writing, about, resume, colophon };
  let cleanup = [];
  function render() {
    cleanup.forEach((f) => f()); cleanup = [];
    const r = parse();
    const ar = areaOf(r.page);
    const body = r.page === "p" ? project(r.id) : r.page === "for" ? forPage(r.q) : ar ? areaPage(ar) : (PAGES[r.page] || notFound)();
    if (r.page === "films" || r.page === "p") document.documentElement.dataset.page = r.page; else document.documentElement.removeAttribute("data-page");
    { const forceLight = ar && ar.key === "ux"; document.documentElement.dataset.theme = forceLight ? "light" : userTheme; document.documentElement.toggleAttribute("data-theme-lock", !!forceLight); }
    const tp = r.page === "p" && byId[r.id] ? byId[r.id] : null;
    const tone = tp && !tp.hidden ? (tp.tone || (S.caseStudies[tp.id] || {}).tone) : "";
    if (tone) document.documentElement.dataset.tone = tone; else document.documentElement.removeAttribute("data-tone");
    // Some tones bring their own type: load it once, on first visit
    const TONE_FONTS = { care: "family=Nunito:wght@400;600;700;800;900&family=DM+Serif+Display&family=Comfortaa:wght@400;600" };
    if (TONE_FONTS[tone] && !document.getElementById("tf-" + tone)) { const l = document.createElement("link"); l.id = "tf-" + tone; l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${TONE_FONTS[tone]}&display=swap`; document.head.appendChild(l); }
    $("#app").innerHTML = shell(r) + body + footer();
    const p = r.page === "p" ? byId[r.id] : null;
    document.title = p ? `${p.title} · ${S.owner.name}` : ar ? `${ar.label} · ${S.owner.name}` : r.page === "for" ? `For you · ${S.owner.name}` : r.page === "home" ? `${S.owner.name} · Design archive` : `${(NAV.find(([k]) => k === r.page) || [0, r.page.charAt(0).toUpperCase() + r.page.slice(1)])[1]} · ${S.owner.name}`;
    if (r.anchor) { const el = document.getElementById(r.anchor); if (el) setTimeout(() => goTo(el, true), 30); } else goTo(0, true);
    after(r);
  }
  function after(r) {
    if (r.page === "archive") archiveRender();
    if (r.page === "home") { pxPortrait(); askCycle(); startOrbit(); wkMini(); accordion(); marquee(); bindPreview($("#type-index"), ".ti[data-id]"); cycle(".fs-frame img", null, []); }
    if (r.page === "work") workPage();
    if (areaOf(r.page)) wkHand();
    if (r.page === "films") { dvd(); mapSync(); scenes(); const fp = $("[data-fl-play]"); if (fp) fp.addEventListener("click", () => { const tv = $("#tv"); goTo($(".dvd")); setTimeout(() => { if (tv) { tv.focus({ preventScroll: true }); const pa = $('[data-act="playall"]', tv); if (pa) pa.click(); } }, 700); }); }
    { const ln = $("#main .local-nav"); if (ln) { document.body.appendChild(ln); cleanup.push(() => ln.remove()); } }
    footerFx(); howBoards(); uxRails(); uxLedger(); uxLab(); fcpins(); xrRooms(); xrSpaceFx(); xrScroll(); revenFx(); akaiFx(); filmLeader(); figCanvases(); acts(); heroFilms(); gestures(); comics(); if (r.page === "xr-design") xrBoot(); reveal(); countUp(); splitHeads(); scrubs(); screenStates(); tilts(); gaze(); roiDials(); panos(); themeWipes();
    wsRows(); pins(); charts(); compares(); cbsims(); tins(); popCubes(); dragStrips(); boxes(); watches(); fgames(); rgames(); moos(); buildits(); pipelines(); flowmaps(); decks(); fiestaHero(); folios(); brailles(); reqmaps(); tgsuites(); rgxs(); rlvs(); ggxs(); geoplays(); mbps(); annots(); vrscenes(); bays(); lids(); nmviews(); shcs(); videos(); visualHero();
    if (r.page === "p") { const pr = S.projects.find((x) => x.id === r.id); if (pr) xrHero(pr); }
    if (r.page === "p") { const md = $(".local-nav .mode"); if (md && !reduced) { md.classList.add("nudge"); const tt = setTimeout(() => md.classList.remove("nudge"), 2600); cleanup.push(() => clearTimeout(tt)); } }
    if (r.page === "p") $$(LB, $("#main")).forEach((im) => { if (!im.closest("a")) { im.classList.add("lb-able"); im.setAttribute("tabindex", "0"); im.setAttribute("role", "button"); } });
    // XR area page: the frame leans toward the pointer
    const lean = $(".area-xr .area-media");
    if (lean && !reduced && matchMedia("(pointer: fine)").matches) {
      const hero = $(".area-xr .area-hero"), mv = (e) => { const r = lean.getBoundingClientRect(); lean.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + "deg"); lean.style.setProperty("--rx", ((0.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2) + "deg"); };
      hero.addEventListener("pointermove", mv); hero.addEventListener("pointerleave", () => { lean.style.removeProperty("--ry"); lean.style.removeProperty("--rx"); });
    }
    // word-by-word highlight tied to scroll
    const hl = $("[data-highlight]");
    if (hl) {
      const words = $$(".w", hl);
      const on = () => { const b = hl.getBoundingClientRect(); const t = Math.min(1, Math.max(0, (innerHeight * 0.85 - b.top) / (b.height + innerHeight * 0.35))); const n = reduced ? words.length : Math.round(t * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)); };
      on(); onScroll(on);
    }
    // case-study scroll spy, progress and steps
    const prog = $("#progress");
    if (prog) {
      const secs = $$("[id^='sec-']");
      const links = $$(".secs a");
      const steps = $$("[data-step]"), screens = $$("[data-screen]");
      const on = () => {
        const doc = document.documentElement; prog.style.width = Math.min(100, (scrollY / (doc.scrollHeight - innerHeight)) * 100) + "%";
        let cur = secs[0] && secs[0].id;
        secs.forEach((s) => { if (s.getBoundingClientRect().top < 200) cur = s.id; });
        links.forEach((a) => a.classList.toggle("on", "sec-" + a.dataset.jump === cur));
        let st = 0; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.55) st = i; });
        steps.forEach((s, i) => s.classList.toggle("on", i === st)); screens.forEach((s, i) => s.classList.toggle("on", i === st));
      };
      on(); onScroll(on);
    }
  }

  /* ---------- Films: a cinema opening in about four seconds. Grey grain, a run of hard cuts through
     the films, the leader counts 3, 2, 1, a white frame, the title, then the letterbox opens onto the page. ---------- */
  let fxIntro = false, fxEnd = null;
  function filmIntro() {
    if (fxEnd) fxEnd();
    fxIntro = true;
    const root = document.documentElement;
    let seen = false; try { seen = sessionStorage.getItem("reel") === "1"; sessionStorage.setItem("reel", "1"); } catch (e) { /* private window */ }
    const SP = seen ? 0.65 : 1;
    // One photograph from the road behind everything, the countdown and the word arriving together,
    // then the set loses signal: static, colour bars, and the picture collapses to a line. The page is simply there.
    const F = S.films, road = F.road ? F.road.cols.flat().map(([f]) => `assets/img/films/road/${f}.webp`) : [];
    const shuf = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
    const pics = shuf(road.length ? road : F.places.map((x) => x.thumb).filter(Boolean));
    const rowOf = (k) => { const r = pics.slice(k * 5).concat(pics).slice(0, 7); return r.concat(r).map((s) => `<img src="${esc(s)}" alt="" decoding="async">`).join(""); };
    const fx = document.createElement("div");
    fx.className = "cfx2"; fx.style.setProperty("--sp", SP);
    fx.setAttribute("role", "dialog"); fx.setAttribute("aria-label", "Opening the films");
    fx.innerHTML = `<div class="c2-screen">
        <div class="c2-wall" aria-hidden="true"><div class="c2-row r0">${rowOf(0)}</div><div class="c2-row r1">${rowOf(1)}</div><div class="c2-row r2">${rowOf(2)}</div></div>
        <i class="c2-flash" aria-hidden="true"></i><div class="c2-gate" aria-hidden="true">${pics.slice(0, 14).map((s, i) => `<img class="c2-photo${i ? "" : " on"}" src="${esc(s)}" alt="">`).join("")}</div>
        <i class="c2-tint" aria-hidden="true"></i>
        <canvas class="c2-noise" width="240" height="135" aria-hidden="true"></canvas>
        <div class="c2-leader" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="74"/><path d="M0 100h200M100 0v200"/></svg><i class="c2-sweep"></i><b class="c2-n">3</b></div>
        <div class="c2-word" aria-hidden="true"><span class="mono c2-pres">Srijith D Raj presents</span><b>${"FILMS".split("").map((l, i) => `<i style="--k:${i}">${l}</i>`).join("")}</b><span class="mono c2-sub">From the road, from school, from the projects</span></div>
        <div class="c2-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="mono">No signal</span></div>
        <i class="c2-scan" aria-hidden="true"></i></div>
      <button type="button" class="rf-skip mono">Skip intro</button>`;
    document.body.appendChild(fx);
    root.dataset.fx = "hold";
    const timers = []; let graf = 0;
    const later = (ms, f) => timers.push(setTimeout(f, ms * SP));
    let rendered = false; const show = () => { if (!rendered) { rendered = true; render(); } };
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      timers.forEach(clearTimeout); cancelAnimationFrame(graf); show();
      delete root.dataset.fx; fxIntro = false; fxEnd = null; removeEventListener("keydown", key);
      fx.remove();
    };
    const key = (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } };
    addEventListener("keydown", key);
    fxEnd = finish;
    $(".rf-skip", fx).addEventListener("click", finish);
    $(".rf-skip", fx).focus({ preventScroll: true });
    // TV static, drawn a few times a second; faint over the photo, full when the signal goes
    const cv = $(".c2-noise", fx), cx = cv.getContext("2d"), img = cx.createImageData(240, 135); let gl = 0;
    const noise = (now) => { if (now - gl > 45) { gl = now; const d = img.data; for (let i = 0; i < d.length; i += 4) { const v = (Math.random() * 255) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } cx.putImageData(img, 0, 0); } graf = requestAnimationFrame(noise); };
    graf = requestAnimationFrame(noise);
    requestAnimationFrame(() => fx.classList.add("on")); haptic("tap");
    later(600, show);
    const n = $(".c2-n", fx), letters = $$(".c2-word i", fx), gate = $$(".c2-photo", fx);
    // about four and a half seconds: the road drifts past in three rows while a window in the middle flicks between
    // places; 3-2-1 and F-I-L-M-S land together; then the camera dives through the window, the signal goes, the set clicks off
    // the gate flicks slowly at first, then the rush: the world starts pulling past faster and faster
    const flick = (i) => gate.forEach((x, j) => x.classList.toggle("on", j === i % gate.length));
    [520, 1040, 1560, 2080, 2600].forEach((t, i) => later(t, () => flick(i + 1)));
    let rt = 3000, gap = 260, k = 6; while (rt < 5150) { const kk = k++; later(rt, () => flick(kk)); rt += gap; gap = Math.max(70, gap * 0.86); }
    later(300, () => { fx.classList.add("count"); n.textContent = "3"; haptic("tick"); });
    later(1050, () => { n.textContent = "2"; haptic("tick"); });
    later(1800, () => { n.textContent = "1"; haptic("tick"); });
    letters.forEach((l, i) => later(500 + i * 380, () => l.classList.add("in")));
    later(2500, () => fx.classList.add("sub"));
    later(3000, () => { fx.classList.add("rush"); haptic("press"); });
    later(5200, () => { fx.classList.add("flash"); haptic("heavy"); });
    later(5400, () => { fx.classList.add("dive"); });
    later(6050, () => { fx.classList.add("static"); haptic("heavy"); });
    later(6350, () => { fx.classList.add("bars"); });
    later(6650, () => { fx.classList.add("off"); });
    later(6980, finish);
  }

  /* ---------- global events ---------- */
  document.addEventListener("click", (e) => {
    const pic = e.target.closest && e.target.closest("img.lb-able");
    if (pic) { const list = $$("img.lb-able", $("#main")); haptic("tap"); lightbox(list, list.indexOf(pic)); return; }
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.matches("[data-top]")) { haptic("tap"); if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); return; }
    if (t.matches("[data-goproto]")) { const sec = $("#sec-prototype"); if (sec) { goTo(sec); const b = $("[data-proto]", sec); b && setTimeout(() => b.click(), 500); } return; }
    if (t.matches("[data-proto]")) {
      const fr = t.closest("[data-figma]"), url = fr.dataset.figma;
      fr.innerHTML = EMBED_OK ? `<iframe src="${/^https:\/\/embed\.figma\.com\//.test(url) ? esc(url) : `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`}" title="Live prototype" allowfullscreen loading="lazy"></iframe>`
        : `<div class="proto-cover"><span class="proto-cta"><span>The live prototype loads on the live site. Here, open it in Figma.</span><a class="btn" href="${esc(fr.dataset.open || url)}" target="_blank" rel="noopener">Open in Figma ↗</a></span></div>`;
      haptic("open"); return;
    }
    // Every tap gets a feel that matches what it does (the DVD and the keycaps set their own)
    if (!t.closest(".deck, .tv, .cases") && !t.matches("[data-mail], [data-haptics]")) haptic(t.matches(".nav-films") ? "heavy" : t.matches(".key, .btn, [type=submit], [data-load-disc]") ? "press" : t.matches(".pill, .seg button, [role=tab], [data-facet-tab], [data-view], .mode button, [data-ask-chip], [data-theme-toggle], .acc-i") ? "select" : "tap");
    if (t.matches("[data-mail]")) { copy(t.dataset.mail); return; }
    const mod = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (t.matches("[data-yt]") && !mod) { e.preventDefault(); theatre(t.dataset.yt, t.dataset.title, t.dataset.thumb); return; }
    if (t.matches("[data-insert]") && !mod && !reduced) {
      e.preventDefault();
      const st = t.closest(".films-strip"); if (st.classList.contains("inserting")) return;
      st.classList.add("inserting"); haptic("press");
      setTimeout(() => { const v = $(".fs-vfd", st); if (v) v.textContent = "LOADING"; haptic("tick"); }, 560);
      setTimeout(() => { location.hash = "#films"; }, 1250);
      return;
    }
    if (t.matches("[data-haptics]")) { hapticsOn = !hapticsOn; store.set("haptics", hapticsOn); t.textContent = `Haptics ${hapticsOn ? "on" : "off"}`; t.setAttribute("aria-pressed", String(hapticsOn)); haptic("success"); return; }
    if (t.matches("[data-skip]")) { e.preventDefault(); const m = $("#main"); if (m) { m.setAttribute("tabindex", "-1"); m.focus(); } return; }
    if (t.matches("[data-palette]")) return palette();
    if (t.matches("[data-theme-toggle]")) return toggleTheme();
    if (t.matches("[data-copy]")) return copy(t.dataset.copy);
    if (t.matches("[data-menu]")) {
      const m = document.createElement("div"); m.className = "mobile-menu"; m.setAttribute("data-lenis-prevent", ""); m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Menu");
      m.innerHTML = `<div class="top"><span class="wordmark">${esc(S.owner.name)}</span><button class="icon-btn" type="button" aria-label="Close menu" data-close>${icon.close}</button></div><nav>${[...NAV, ["films", "Films"], ["resume", "Résumé"]].map(([k, l]) => `<a href="#${k}">${l}</a>`).join("")}</nav>`;
      m.addEventListener("click", (ev) => { if (ev.target.closest("a, [data-close]")) m.remove(); });
      document.body.appendChild(m); $("[data-close]", m).focus(); return;
    }
    if (t.matches("[data-facet]")) { A.facet = t.dataset.facet; A.value = t.dataset.value; A.q = ""; store.set("archive", A); if (location.hash === "#archive") { e.preventDefault(); render(); } return; }
    if (t.matches("[data-facet-tab]")) { A.facet = t.dataset.facetTab; A.value = "All"; return archiveRender(); }
    if (t.matches(".pill[data-value]")) { A.value = t.dataset.value; return archiveRender(); }
    if (t.matches("[data-view]")) { A.view = t.dataset.view; return archiveRender(); }
    if (t.matches("[data-ask-chip]")) { const f = t.closest("[data-ask]"); f.q.value = t.dataset.askChip; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); return; }
    if (t.matches("[data-state]")) { const fr = t.closest("[data-states]"); fr.dataset.touched = "1"; showState(fr, +t.dataset.state); return; }
    if (t.matches("[data-jump]")) { e.preventDefault(); const el = document.getElementById("sec-" + t.dataset.jump); if (el) goTo(el); return; }
    if (t.matches(".mode button")) { const m = t.dataset.mode; store.set("mode", m); $("#main").dataset.mode = m; $$(".mode button").forEach((b) => b.setAttribute("aria-pressed", String(b === t))); return; }
    if (t.matches("[data-scroll]")) { const el = document.getElementById(t.dataset.scroll); if (el) el.scrollBy({ left: +t.dataset.dir * el.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); return; }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-ask]");
    if (!f) return;
    e.preventDefault();
    const q = (f.q.value || "").trim();
    if (!q) { f.q.focus(); return; }
    askQ = q; try { sessionStorage.setItem("ask-q", q); } catch (err) { /* ignore */ }
    const h = "#for-" + askSlug(q);
    if (location.hash === h) render(); else location.hash = h;
  });
  document.addEventListener("input", (e) => { if (e.target.id === "q") { A.q = e.target.value; archiveRender(); } });
  document.addEventListener("change", (e) => { if (e.target.id === "sort") { A.sort = e.target.value; archiveRender(); } });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return; // a dial, a 360° frame or a tab row already used the key
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$(".palette-bg")) palette(); return; }
    if (typing || $(".palette-bg") || $(".lbox") || $(".theatre")) return;
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.matches("img.lb-able")) { e.preventDefault(); document.activeElement.click(); return; }
    if (e.key === "/") { e.preventDefault(); palette(); }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && /^[a-z]$/i.test(e.key)) {
      const k = $(`.key[data-key="${e.key.toLowerCase()}"]`);
      if (k) { const r = k.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { e.preventDefault(); k.classList.add("pressed"); setTimeout(() => k.classList.remove("pressed"), 160); setTimeout(() => k.click(), 90); return; } }
    }
    const r = parse();
    if (r.page === "p" && byId[r.id] && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { const pg = $$(".pager a"); const t = e.key === "ArrowLeft" ? pg[0] : pg[pg.length - 1]; if (t) location.hash = t.getAttribute("href"); }
  });
  let lastPage = parse().page;
  addEventListener("hashchange", () => {
    if (fxEnd) fxEnd();
    const m = $("#app > main"), next = parse().page, prev = lastPage;
    lastPage = next;
    if (reduced || !m) return render();
    if (next === "films" && prev !== "films") return filmIntro();
    if (prev === "films" && next !== "films") { m.classList.add("crt-off"); setTimeout(render, 380); return; }
    m.classList.add("leaving"); setTimeout(render, 240);
  });
  initSmooth();
  if (lastPage === "films" && !reduced) filmIntro(); else render();
})();
