---
name: immersive-portfolio-websites
description: Design and build trendy, high-polish portfolio and studio websites with purposeful animation, tasteful 3D, and strong mobile performance. Use when asked to create, redesign, extend, or review a personal portfolio, agency or studio site, or project case-study pages with a premium animated feel.
---

# Immersive portfolio websites

Build portfolio sites that feel designed, not assembled. The pattern that separates
memorable sites from templates: solid design fundamentals, one clear idea per screen,
motion that means something, and performance that survives a real phone.

This skill raises the floor. Taste and iteration decide the ceiling; no checklist
guarantees an award-level result.

## When to use this skill

- Build or redesign a personal portfolio, studio or agency site, or case-study pages.
- Add animation or 3D to an existing site without wrecking its performance.
- Review a portfolio and say specifically what keeps it from feeling premium.

## Non-negotiables

1. **Fundamentals before effects.** Type, contrast, whitespace, hierarchy and alignment
   must be right before any animation is added. Animation cannot rescue weak layout.
2. **Every effect earns its place.** Each animation answers "what does this help the
   visitor understand or feel?" If there is no answer, cut it.
3. **Never make the visitor wait.** Loaders only exist when heavy assets genuinely need
   them, and they stay as short as the assets allow (aim for about a second, never gate
   content longer than necessary). Entrance animations fire the moment content enters
   the viewport, not after a delay.
4. **Mobile is designed, not patched.** Design desktop and mobile at the same time.
   Test on a real phone if one is available; if it is not, say exactly what was and was
   not tested (emulation, throttling, desktop-only) instead of implying coverage.

## 1. Creative direction workflow

Follow this order. Skipping steps is how sites end up animated but soulless.

1. **One goal.** Write the single job of the site in one sentence ("get hired by a design
   agency", "sell freelance projects"). Every later decision is checked against it.
2. **The first ten seconds.** Decide what the hero must accomplish. A visitor grants you
   roughly ten seconds. Pick one strong hero idea, not three competing ones.
3. **Moodboard.** Collect references (sites, type, color, texture) into one file. A
   handful beats none; a few dozen is plenty. Identify patterns: typography style,
   scroll behavior, motion personality. This is your art direction. Refer back to it
   whenever a decision drifts.
4. **Palette and type first.** Lock these before layout. A restrained palette (a base, a text
   color and one accent, drawn from the person's work or place rather than a generic
   neutral-plus-blue) lets the work carry the color. Pick one display
   face with character and one quiet text face. Two families is usually enough.
5. **Wireframe on paper or low-fi.** Blocks and arrows only. No pixels yet.
6. **Hi-fi design, desktop and mobile side by side.** Not desktop-then-squeeze.
7. **Build.** Static layout first, then motion, then 3D. Get each layer right before
   adding the next.

## 2. Design fundamentals gate

Do not start animation work until every item passes:

- [ ] Type scale has 4-6 sizes with clear jumps; headlines can be huge (80-160px desktop).
- [ ] Body text 16-18px, line-height ~1.5, measure under ~70 characters.
- [ ] Contrast ratio at least 4.5:1 for body text.
- [ ] Generous whitespace; sections breathe; nothing crowds the viewport edges.
- [ ] One dominant element per screen; the eye knows where to land first.
- [ ] Alignment is strict; every element sits on an intentional grid.
- [ ] Visuals look deliberate: custom or carefully curated photography, illustration or
      renders. A default stock look is the fastest way to look generic.
- [ ] At least one layout decision that is not the default template pattern: an
      asymmetric grid, overlapping type and image, an unusual column rhythm.

## 3. Anatomy of a trendy portfolio

Use the parts that serve the goal. Order matters more than count.

- **Loader (optional).** Only when heavy assets (3D, video) justify it. Brand mark plus
  progress; dismiss as soon as the hero can render. A loader on a light site reads as
  self-importance.
- **Navigation.** Logo top-left, three to five links, one call to action top-right.
  Trendy variants: floating pill nav that condenses on scroll, live local-time readout,
  audio toggle with animated equalizer bars. Keep hit areas 44px+ on mobile.
- **Hero.** One job. Proven options:
  - Giant wordmark or headline filling the viewport width.
  - Full-screen video reel that reacts to the mouse and expands on scroll into the next
    section.
  - A 3D object or scene the visitor can affect (see section 5).
  Pair the visual with one sentence of positioning and one CTA.
- **Works.** The core of any portfolio. Strong patterns:
  - Text list of project names; hovering a name floats a preview image near the cursor.
  - Card grid with scroll-scrubbed reveals (recipe in 4.3).
  - A view switcher (list / grid / large) when there are many projects.
- **Project pages.** Reusable template: oversized title top-left, two-sentence brief,
  role and year tags, back link, then large media with generous spacing. Same skeleton
  for every project keeps the site coherent.
- **About.** Short, human, one photo. Resume facts belong in lists, not paragraphs.
- **Contact CTA.** Big type, one action ("Let's talk"), repeated near the footer.
- **Footer.** Minimal: nav repeat, socials, local time or location, copyright.

## 3.5 Working to a brief

- **Scope is the client's.** Build the pages and effects the brief asks for. New
  sections, redesigns of existing work and extra features are proposals, not surprises.
- **Never invent credits.** No fabricated client logos, testimonials, awards, project
  outcomes or experience. If content is missing, mark the placeholder visibly and ask.
- **RTL and Arabic.** Many portfolio owners need Arabic or bilingual sites: set
  `dir="rtl"` and `lang` on the root, use CSS logical properties
  (`margin-inline-start`, `inset-inline-end`) instead of physical sides, mirror
  horizontal motion where it reads as narrative (carousels, progress lines), keep
  numerals and Latin brand names LTR inside RTL flow (`dir="ltr"` spans or
  `unicode-bidi: isolate`), and pick fonts with real Arabic glyph coverage, testing
  shaping and line breaks at mobile widths. Test the whole page mirrored, not one
  component.

## 3.6 Avoiding generic output (the "same site" problem)

Generated and template-built sites converge because every unmade decision gets filled
with the most common answer. The tell is rarely one trait. It is several defaults
arriving together with no reason behind any of them. Purple, gradients, rounded cards,
Inter, centered heroes and fade-ups are all fine when a decision put them there. The job
is to make the decisions, not to ban a list.

### Two checks (heuristics, not verdicts)

- **Transfer check.** Imagine another person's name, logo and copy on this design. If it
  works unchanged and nothing in it reflects this person's work, it may be generic. A
  restrained, usable site can transfer legitimately; the check only flags where a
  specific idea might be missing, so use it to ask questions, not to condemn.
- **Reason check.** For each distinctive-looking element, can someone say what it does
  for this visitor or this concept? "It looks modern" alone is a weak reason.

### Why it happens (and where the fix lives)

Underspecified requests land on the average of what was seen before. Adjectives like
"modern, clean, premium" describe a huge space that the default also satisfies. What
actually changes the output is a constraint that rules the default out, plus a clear
decision about what should be distinctive here. That decision needs the owner's or
designer's judgment; a tool can propose options, but a prompt, template or reference
gallery cannot replace the choice.

### Decision brief before any design or code

Write this down first (a short file in the project is enough), from facts the client gave
or confirmed. Mark unknowns and ask; do not fill them silently.

- **Who** visits and what they must learn or do in ten seconds.
- **What is specific** about this person or client: their work, vocabulary, materials,
  place, process, history. Real content, real lengths, real images.
- **One concept** that comes from that specific thing (see "Concept-led examples").
- **System choices with reasons**: palette roles, type pairing, corner radius, shadow
  rule, spacing scale, motion personality. Each gets a one-line reason.
- **Forbidden defaults for this project**, chosen because they clash with the concept,
  not as a universal list.
- **Evidence available**: real projects, real numbers, real quotes with names. If none,
  show less, not invented proof.

### Concept-led examples (what "personality" looks like)

Two illustrations of one idea carried through a whole interface:

- **A designer portfolio built on music.** The home screen is a pale staff of horizontal
  lines. Project thumbnails sit along the middle line like notes and move as the
  visitor scrolls. Handwritten annotations ("Scroll", "More details") with drawn
  arrows replace generic hints, side rails carry the name and toggles, and sound and
  annotations are visible switches (sound shown off by default). On a phone the same
  idea stays, with the rails folded into a top and bottom bar. The idea shows up in
  the type, the layout, the hints and the controls, not in one hero.
- **A developer-designer portfolio as a gallery of screens in space.** Desktop shows
  project pages as curved screens on a dark grid floor with only four tiny corner
  labels as chrome. The phone layout is not the desktop scene shrunk: it is a vertical
  list of large project cards with simple labels. The work supplies the color.

Reusable principles:
the concept comes from the owner's own field and reaches several parts of the
experience; the unusual element carries the main interaction while the work remains
the content; mobile gets its own layout; controls for sound or motion are visible.
Do not copy a metaphor. Find the equivalent in the client's domain (a writer:
manuscript, margins, ink, index cards; a chef: the pass, tickets, plating).

### Detection pass: look for defaults arriving together

Run this on any draft, yours or generated. Each item is a prompt to ask "what is the
reason?", not an automatic fail.

**Look and system**
- Same corner radius on buttons, inputs, cards, images and modals; icons in tinted
  rounded squares above every heading.
- Everything is a card; cards inside cards; borders AND shadows on the same surface.
- Dark page with glow/blur blobs, gradient text, grid or dot backgrounds, glass panels
  used as decoration instead of solving a layering problem.
- Colors not traceable to the person's work, product, place or brand; a palette that
  would suit any category.
- A font chosen as shorthand for "modern" without a reason, one weight scale everywhere,
  oversized headline plus grey subtitle plus two buttons.
- Inconsistency: several radii, shadow styles, spacing gaps and type sizes with no
  apparent scale. This often reads as unplanned more than any single colour does.

**Layout and hierarchy**
- Centered pill badge, giant headline, subtitle, two buttons as the hero by default.
- Every section the same: centered heading, subtitle, three equal columns.
- Everything equally weighted; no section that leads, no primary action that differs.
- Feature lists as icon cards when a screenshot, diagram, numbered process or table
  would explain better.

**Motion**
- Everything fades up on entry; cards scale on hover; looping pulses and floating shapes
  that show no state and carry no meaning.
- For each effect ask: does it show hierarchy, show state, explain something, or
  reinforce the concept? If the only answer is "it looks cool", simplify.

**Content**
- Phrases that fit any business ("unlock your potential", "elevate your workflow").
- Round fake numbers (10K+ users, 99.9% uptime), testimonials from invented named people,
  placeholder logos, stock people, mismatched picture styles.
- Nothing that says what only this person did, made or knows.

**Fast checks**
- Put all pages side by side, then zoom out to a thumbnail: is there a leading element
  per page and a recognisable identity across pages?
- List the radii, shadows, spacing steps and font sizes in use. Values that appear once
  are worth a look: some are deliberate exceptions, some are slips. Write the scales
  down as the project's rules.
- Try the transfer check from above on the finished page.

### Prevention: how to make the decisions

1. **Constraints over adjectives.** Fix type (family, a few sizes), color roles (base,
   text, one accent, one muted), one radius logic, one shadow rule, one spacing unit
   before describing screens. A constraint makes most outputs illegal; an adjective
   does not.
2. **Structure first, styling second.** Judge the page as an outline (does it say the
   right things in the right order) before judging looks. Then check system compliance.
   Then hunt for generic tells last, on structure you already accepted.
3. **Compare options when the direction is open.** For a new site or a major
   redesign, sketch or request a few structurally different layouts with a one-line
   trade-off each; a single option can only be accepted or rejected and tends to be
   copied. For a small change or a fixed brief, one considered option is fine.
4. **References as principles.** Use as many references as the project needs (a handful
   is often enough) and write the principle taken from each. A single reference gets
   copied, flaws included. Search for concrete layouts ("one huge name filling the
   screen with a small caption") rather than mood words.
5. **Real content early.** Use the real name length, real project titles, real image
   ratios (portrait, wide). Placeholder text hides the problems that make layouts
   fail.
6. **A chosen deviation.** Pick the thing or two that is deliberately unlike the default
   and justified by the concept (a layout rule, a navigation idea, a type treatment, a
   motion language). Spend the effort there. Let the rest be quietly conventional.
7. **Subtract.** Go element by element asking whether it helps the visitor; remove what
   does not. Repeat after each revision round.
8. **Art direction before code, when the concept is visual.** A composed reference image
   or moodboard of the intended layout, made before building, gives code something
   specific to implement and check against. Treat any generated image as a direction
   sketch to be rebuilt in real, accessible markup, not as a final asset; check text
   legibility, responsive behaviour and licensing of anything used.
   A useful composition brief for such a reference names the business and the layout
   archetype (for example "full-bleed magazine cover"), puts composition first (what
   dominates the canvas, how type relates to the image, where small navigation sits),
   states which default structures to avoid for this project, asks for one quiet
   call to action instead of a button pair when that fits, and names palette and
   typography from the subject matter. Real copy replaces the placeholder text before
   build, and the coded result is compared to the reference for hierarchy, spacing and
   type, then tested at phone widths.

### Keep the useful defaults (false positives)

- Familiar patterns can be right: a clear nav, a standard contact form, a recognisable
  case-study skeleton. Visitors are not designers; most care that the site works, loads
  fast and answers their question. Do not make navigation a puzzle to look different.
- Consistency is good. One radius and one icon set are a system, not slop.
- Brand identity is the value in being different: a glance should tell whose site it
  is. A small, deliberate change to colors, radius, shadows and motion often does more
  than a redesign.
- Match distinctiveness to the audience. A portfolio meant to win design clients can
  carry a bold concept; a site for a practical audience may be better served by a plain
  system with personality in colour, type and copy.
- Never trade accessibility, contrast, load time or tap targets for novelty.
- Keep the owner's established identity when they have one; do not restyle it unasked.

## 4. Motion system

### 4.1 Principles

**Easing is the biggest cheap-vs-polished lever.** The keyword easings (`ease`,
`ease-in-out`) are acceptable defaults, but signature moments deserve a chosen curve.
Keep three named curves and use them deliberately:

```css
:root {
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);    /* entrances: fast start, soft landing */
  --ease-spring:   cubic-bezier(0.34, 1.56, 0.64, 1);  /* playful overshoot and settle */
  --ease-anticip:  cubic-bezier(0.36, 0, 0.66, -0.56); /* pulls back before moving; rare */
}
```

Overshoot suits buttons and playful brands. Anticipation suits presses and toggles. On a
menu or a large panel, both usually feel wrong; use the expo curve.

**Duration is perceived weight.** Fast feels light, slow feels heavy. Working ranges:

| Range | Use |
| --- | --- |
| 50-100ms | Hover states, focus rings, ticks |
| 150-300ms | Dropdowns, tooltips, tab swaps |
| 300-500ms | Modals, drawers, section entrances |
| 500ms+ | Hero entrances, brand moments only |

A 400ms button hover does not feel premium; it feels broken.

**Stagger turns items into choreography.** Drive it with one custom property so the whole
rhythm is tuned by a single number:

```css
.stagger > * {
  animation: rise 0.6s var(--ease-out-expo) both;
  animation-delay: calc(var(--i) * 70ms); /* set --i: 0, 1, 2... per item */
}
@keyframes rise {
  from { opacity: 0; transform: translateY(24px); }
}
```

Stagger direction carries meaning: top-to-bottom follows reading order, center-out
emphasizes the middle item, random feels organic. Choose, don't default.

**Always `animation-fill-mode: both`** (or `both` in the shorthand) on delayed entrances.
Without it, elements flash visible during their delay, then snap at the end. This is one
of the most common polish bugs.

**Scroll-linked reveals need no JS in supporting browsers.** Gate with `@supports` so
browsers without `view()` simply see the final state, never hidden content:

```css
@supports (animation-timeline: view()) {
  .card {
    animation: rise linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 30%;
  }
}
```

Outside the `@supports` block the element carries no entrance styles, so it renders
visible by default. For richer control use an IntersectionObserver fallback instead.

### 4.2 Stack choice

- **CSS transitions/keyframes**: hover, focus, small state changes.
- **WAAPI (`element.animate`)**: fire-and-forget motion that should keep running when the
  main thread is busy; browsers can composite transform/opacity animations, though exact
  support varies, so treat it as progressive enhancement, not a guarantee.
- **GSAP + ScrollTrigger**: scroll choreography, sequenced timelines, scrubbed scenes.
- **Lenis** (or similar) for smooth scrolling, wired into GSAP so ScrollTrigger stays
  accurate:

```js
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const lenis = new Lenis({ lerp: 0.1 })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

Never stack two smooth-scroll libraries, and never fight the user's scroll: scrubbed
animation should map to scroll, not trap it. On touch devices, prefer native scroll.

### 4.3 Signature techniques (recipes)

**Scroll-scrubbed 3D card reveal.** Cards start tilted back and stand up as the section
scrolls through. The parent needs the perspective. Gate it to viewports and users that
can handle it; `gsap.matchMedia()` returns a context whose revert cleans everything up:

```css
.stage { perspective: 1500px; }
.stage .card { transform-style: preserve-3d; transform-origin: 50% 100%; }
```

```js
const mm = gsap.matchMedia()

mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
  document.querySelectorAll('.stage').forEach((stage) => {
    const cards = stage.querySelectorAll('.card')
    gsap.set(cards, {
      rotateX: (i) => -35 - Math.abs(i - (cards.length - 1) / 2) * 8,
      y: 120,
      opacity: 0,
      transformPerspective: 1500,
    })
    gsap
      .timeline({
        scrollTrigger: { trigger: stage, start: 'top 40%', end: 'top 0%', scrub: 1 },
      })
      .to(cards, { rotateX: 0, y: 0, opacity: 1, ease: 'power1.inOut', stagger: 0.06 })
  })
})
// Later, e.g. on route change or unmount: mm.revert()
```

Provide the final, visible state as the default outside this media query; the animation
is an enhancement, not a requirement for seeing the content.

**Word-by-word reveal.** Split headings into words (GSAP SplitText or a small hand-rolled
splitter), then stagger opacity or color at 20-60ms per word inside the section's
timeline. Keep reading order; don't scramble sentences. Rejoin the split on cleanup so
screen readers and re-renders see intact text.

**Hover preview on a text list.** One absolutely positioned image element; on row hover,
swap its source and move it with the cursor using `transform` only (never `top`/`left`,
which trigger layout every frame). Fade and slight rotate on enter/leave. Desktop only;
on touch, the first tap opens the project.

**Shaped media with clip-path.** Polygon or inset curves give images a custom silhouette:

```css
.media--arch { clip-path: inset(0 0 0 0 round 50% 50% 0 0); }
.media--slash { clip-path: polygon(0 0, 100% 6%, 100% 100%, 0 94%); }
```

Animating clip-path repaints; keep it to hover or entrance moments, not scroll scrub,
and test on a mid-range device.

**Cursor-tilt cards (from scratch).** Lerp toward the pointer, reset on leave, and only
run the frame loop while there is something to settle. Gate to fine pointers and users
who allow motion; return a cleanup function.

```js
function makeTilt(card, maxDeg = 10) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  if (!matchMedia('(pointer: fine)').matches) return () => {}

  let rx = 0, ry = 0, tx = 0, ty = 0, raf = null

  const tick = () => {
    rx += (tx - rx) * 0.12
    ry += (ty - ry) * 0.12
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`
    const settled = Math.abs(tx - rx) < 0.01 && Math.abs(ty - ry) < 0.01
    raf = settled ? null : requestAnimationFrame(tick)
  }
  const wake = () => { if (raf === null) raf = requestAnimationFrame(tick) }

  const onMove = (e) => {
    const r = card.getBoundingClientRect()
    tx = ((e.clientY - r.top) / r.height - 0.5) * -maxDeg
    ty = ((e.clientX - r.left) / r.width - 0.5) * maxDeg
    wake()
  }
  const onLeave = () => { tx = 0; ty = 0; wake() }

  card.addEventListener('pointermove', onMove)
  card.addEventListener('pointerleave', onLeave)
  return () => {
    cancelAnimationFrame(raf)
    card.removeEventListener('pointermove', onMove)
    card.removeEventListener('pointerleave', onLeave)
    card.style.transform = ''
  }
}
```

Keep tilt subtle (around 10 degrees or less) and pair it with a soft shadow shift, not a
spin.

**Video hero with hover swap.** A small inline player previews the next clip on hover;
clicking expands it to full screen. Videos must be `muted playsinline preload="metadata"`,
compressed (1080p or less, a few MB), with a poster frame so the hero never starts blank.

**Custom cursor.** Only behind `@media (pointer: fine)`. Keep the native cursor visible
or provide clear focus states; a cursor replacement that hides state changes is an
accessibility regression. Scale or label it contextually ("View", "Drag") on interactive
elements.

**Page transitions.** Prefer the View Transitions API where supported, with a GSAP or
WAAPI fallback: short (250-400ms) cross-fade or slide that keeps a shared element (logo,
hero image) visually continuous. Transitions longer than about half a second tax every
navigation.

## 5. 3D on the web

### 5.1 Decide whether 3D earns its place

Use the lowest rung that achieves the effect:

1. **No WebGL.** CSS 3D transforms (card reveals, tilts) cover most "3D feel" cheaply.
2. **Embedded scene.** A `<model-viewer>` tag or a hosted scene embed when you need one
   rotatable object with minimal code.
3. **Full WebGL (three.js, react-three-fiber).** Only for a hero object, scroll-driven
   scene, or genuinely interactive world, and only with a performance plan (5.4).

3D that answers no goal is a loading spinner with extra steps.

### 5.2 Scene fundamentals

- **Camera**: PerspectiveCamera. FOV 60 reads cinematic, 75 is a common default, small
  values (30-40) feel zoomed/product-like. Aspect must track the viewport on resize.
  Near/far clip the view; keep the range as tight as the scene allows for depth
  precision.
- **Lights**: few. One hemisphere or ambient plus one directional covers most scenes.
  Every added direct light costs; shadows multiply it.
- **Models**: GLB/GLTF. Fit the camera to the loaded model from its bounding sphere
  with angular containment, not an arbitrary multiplier: with vertical FOV `v` (radians)
  and sphere radius `r`, height containment needs distance `r / Math.sin(v / 2)`;
  for width, derive the horizontal FOV (`2 * Math.atan(Math.tan(v / 2) * aspect)`)
  and apply the same formula; take the larger distance and recompute near/far from it.
  `sin`, not `tan`: the sphere bulges toward the camera, and `tan` under-fits.
- **Loop**: one `renderer.setAnimationLoop`. Handle `resize` (update aspect, call
  `updateProjectionMatrix`, reset renderer size and pixel ratio).

### 5.3 Scroll-driven 3D: implementation contract

The standard layout is a `position: fixed; inset: 0` canvas behind a tall "runway"
section that supplies scroll distance, with content layered above. Rather than paste an
unverified full implementation, build to this contract and runtime-test every item:

- **Progress**: measure scroll progress against the runway's own bounding rect, clamped
  to [0, 1], guarded against a zero or negative runway length. Progress relative to the
  whole page is a bug whenever anything sits above the runway.
- **Smoothing**: lerp a current value toward that progress inside the render loop
  (factor around 0.08-0.12) so scroll maps to smooth motion.
- **Demand-driven loop**: render only while the runway (observed via
  IntersectionObserver) intersects the viewport AND a model is loaded. Observing the
  fixed canvas itself never pauses anything; it is always on screen. For static scenes,
  skip frames where nothing changed.
- **Loading**: show a poster image or static render while the model loads, not only on
  error. On loader error, keep the poster. Handle WebGL context creation failure
  (try/catch around renderer construction, or a `webglcontextlost` listener) the same
  way.
- **Cancellation**: an async model load can resolve after the component unmounts. Set a
  disposed flag in cleanup and check it in the load callback before touching the scene.
- **Resize**: on resize update aspect, projection matrix, pixel ratio and renderer size,
  then refit the camera; in reduced-motion mode, re-render the single static frame
  after refit.
- **Reduced motion**: no animation loop at all; render one fitted static frame.
- **Cleanup**: disconnect observers, remove listeners, stop the loop
  (`renderer.setAnimationLoop(null)`), dispose geometries, materials and textures,
  `renderer.dispose()`, remove the canvas and the poster element.
- **Serve models over HTTP(S)**; `file://` will not load them.

Small safe illustration, the progress measure:

```js
const rect = runway.getBoundingClientRect()
const total = runway.offsetHeight - innerHeight
const t = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0
```

Runtime validation is part of the deliverable: open it in at least two browsers, scroll
past and back, resize the window, toggle reduced motion, navigate away and back (WebGL
contexts must not accumulate), and try it on a phone or say plainly that phone testing
did not happen.

### 5.4 3D performance budget

Apply these as a starting point and measure on the weakest target device; none of them
replaces profiling.

- Clamp `devicePixelRatio` to 2 (or lower on weak hardware). High-end phones report up
  to 5, which multiplies fragment work.
- Keep direct lights few; toggle with `.visible` or `.intensity = 0` instead of adding
  and removing (removal recompiles shader programs).
- Shadows: smallest possible shadow camera frustum, lowest acceptable map resolution.
  Point-light shadows render the scene six times; prefer directional or spot.
- Textures: use the smallest size that looks right. Power-of-two dimensions are required
  for mipmapping and repeat wrapping under WebGL1; under WebGL2 (three.js's current
  default) non-power-of-two works, but compressed GPU formats (KTX2/Basis) cut memory
  regardless. Same-dimension textures cost the same GPU memory whether JPG or PNG;
  choose the format for download size, not GPU savings.
- Antialiasing: built-in MSAA (`antialias: true`) and post-processing AA (FXAA/SMAA)
  cost differently on different GPUs; there is no universal winner, so pick by measuring
  on the target hardware. If you add post-processing, disable the built-in AA and
  combine passes where you can.
- Static or rarely moved objects: `object.matrixAutoUpdate = false`, call
  `updateMatrix()` after moving them.
- Many similar meshes: `InstancedMesh`. Distant objects: LOD or billboards.
- Transparency is expensive; prefer `alphaTest` cutouts where the art allows.
- Static scenes can render on demand (only when the camera or scene changes, e.g. on an
  OrbitControls `change` event) to save battery and fans.
- Pause rendering when the scene's section leaves the viewport (see the observer in
  5.3). Observing a `position: fixed` canvas does nothing; observe the section that
  owns the effect.
- Removing assets? Hide them (`.visible = false`) if they may return; otherwise dispose
  geometry, materials and textures explicitly (cleanup in 5.3).
- Diagnose before optimizing. A rough first probe: temporarily set
  `scene.overrideMaterial = new THREE.MeshBasicMaterial()`. If fps jumps, material or
  fragment cost is a likely bottleneck; if nothing changes, look at draw-call count,
  JS work, or vertex load instead. Treat this as a hint, not proof, and confirm with the
  browser's performance profiler.
- **Fallbacks**: a poster image or static render while the model loads, on load error,
  on `prefers-reduced-motion`, and on devices you judge too weak. Deciding "too weak" is
  a judgment call; say what you did rather than claiming universal support.

### 5.5 Framework and lifecycle notes (Nuxt and friends)

- WebGL code is client-only. In Nuxt, guard with `import.meta.client` inside
  `onMounted`, or wrap the component in `<ClientOnly>`. A bare dynamic `import()` does
  NOT by itself stop Nuxt from executing the module during SSR; the client guard does.
- Put the heavy import inside the guarded setup (`const THREE = await
  import('three')`). This is the usual way to keep it out of the initial chunk and the
  server build, but bundler behavior varies: verify the built output (no three.js in the
  server bundle, the client chunk loading on demand) instead of assuming.
- Initialize in `onMounted`; do the 5.3 cleanup items in `onBeforeUnmount`,
  and also on HMR dispose in development, or WebGL contexts accumulate.
- The same shape applies elsewhere: React/Vue effect cleanup, Svelte `onDestroy`,
  Astro client directives. Whatever the framework: init on mount, full cleanup on
  unmount, no globals left running.
- Present these as instructions to follow; do not rewrite the user's existing project
  files unless asked.

## 6. Performance rules (whole site)

- Animate **transform and opacity**. Everything else needs a reason and a test.
- Need to animate size or position? Use the FLIP technique: record first/last rects,
  invert with a transform, play. Done this way, layout stays out of the animation path.
- `will-change` is a targeted late fix, not a default. Apply it when a jank is observed,
  remove it when the motion ends. Layer creation has its own memory and paint cost.
- In several browsers, animating a CSS custom property forces style recalculation on the
  main thread even when the property feeds a transform. Behavior varies by browser;
  animate the transform directly unless you have measured otherwise.
- `box-shadow` and `border-radius` changes repaint and can be expensive per frame; swap
  between pre-rendered states, or test carefully on a weak device before shipping them
  in animations.
- Frame budget: about 16.7ms at 60Hz, about 8ms at 120Hz. Heavy JS on the main thread
  can block rAF-driven animation; prefer WAAPI/CSS for motion that must stay smooth,
  knowing compositor support varies by browser and property.
- Lazy-load heavy libraries (GSAP scenes, three.js) with dynamic imports behind the
  client guards in 5.5; preload the display font and hero media; compress video hard and
  always set `muted playsinline`.
- Honor reduced motion, in CSS and in JS-driven scenes:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important; /* stops infinite loops too */
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Tiny durations alone do not stop an `infinite` animation; the iteration count does.

```js
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
// Skip smooth scroll, scrub scenes and 3D loops; render final states directly.
// The CSS above does not stop JS-driven animation; gate it yourself.
```

## 7. Mobile rules

- Design the mobile hero as its own composition; scale type down, restack, keep one CTA
  visible without scrolling.
- Every hover effect needs a tap equivalent, or the content must not depend on hover.
- Disable custom cursors and smooth-scroll hijacking on touch (`pointer: coarse`).
- 3D on mobile: reduced scene, clamped DPR, or a static poster. Decide deliberately and
  say what you chose.
- Entrance distances shrink on small screens (24px rise, not 120px).
- Verify on a real phone with CPU throttling if you have one. If you do not, use
  DevTools device emulation plus 4-6x CPU throttle and report that hardware testing was
  not done. An intro that stutters or blocks the page on a mid-range phone is a failed
  intro, however good it looks on a laptop.

## 8. Pre-delivery checklist

**Fundamentals**
- [ ] Section 3.6 checks run: each distinctive choice has a stated reason tied to this
      person or client, and the transfer check raised no unanswered question.
- [ ] Detection pass run; remaining defaults are deliberate, or removed.
- [ ] Content is real or visibly marked as placeholder; no invented proof.
- [ ] Type, contrast, whitespace, hierarchy, alignment pass section 2 on desktop and mobile.
- [ ] Visuals look deliberate and curated; nothing reads as default stock.

**Motion**
- [ ] Every animation uses a chosen easing and a duration from the weight table.
- [ ] Staggers use one tunable interval; entrances use `fill-mode: both` (no flash).
- [ ] Reveals trigger on viewport entry; nothing makes the visitor wait.
- [ ] Scroll-linked scenes animate transform/opacity, or the exception was tested.
- [ ] Reduced-motion mode shows final states with no scenes playing (CSS and JS gated).

**3D (if present)**
- [ ] Contract items pass: correct camera fit, poster during load and on error or
      context failure, disposed-flag cancellation, offscreen pause, resize refit, full
      cleanup (section 5.3).
- [ ] Runtime validation done, or the gaps disclosed: browsers, resize, reduced motion,
      route changes, phone.
- [ ] Client-only guard and code-splitting verified in the built output, not assumed.

**Performance**
- [ ] No loader, or a loader that dismisses as soon as the hero can render.
- [ ] Videos compressed, muted, playsinline, with posters.
- [ ] Tested on the weakest available target, or the untested surface is disclosed.

**Structure and access**
- [ ] Works section is reachable in one scroll or click; every project opens.
- [ ] Hover-only content has a tap path; focus states visible; custom cursor keeps state.
- [ ] One CTA is always findable.

## 9. Common failure modes

- **Confetti motion**: ten techniques, zero intent. One hero idea, two supporting
  effects, done.
- **Scroll fighting**: smooth-scroll or scrub that traps the wheel or reverses
  direction. The user owns the scrollbar; you decorate it.
- **The waiting room**: loaders and long entrances before any content. Impatience is
  the default state of the web.
- **Desktop trophy, mobile afterthought**: tilt cards that misfire on touch, 120px
  entrance offsets on a 390px screen, 3D that never loads on cellular.
- **Default stack**: gradient glow, rounded cards, icon tiles, centered hero and
  fade-ups arriving together with no reason. Fix by deciding, not by banning one trait.
- **Weird for its own sake**: novelty that hides navigation, hurts contrast or load
  time. Distinctive must still be usable.
- **Stock soup**: template layout plus library illustrations. Art direction is the
  actual product here.
- **Invisible state**: custom cursor or hover-only nav with no focus or tap fallback.
- **The heater**: un-clamped DPR, six point-light shadows, oversized textures, a
  post-processing stack. If the fan spins up, the design failed.
- **The leak**: scenes, listeners and rAF loops that survive route changes and mounts.
  Every effect ships with its cleanup.

## Honesty when reporting results

- Snippets here are syntax-checked patterns, not runtime-verified code. Say "written and
  reviewed", not "tested", unless it actually ran in a browser.
- Name what was verified (which browsers, which devices, which throttling) and what was
  not. "Works on my laptop" is a fact; "works everywhere" is a claim.
