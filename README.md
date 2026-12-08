# scroll-engine

Depth parallax and scroll reveals for vanilla HTML/CSS/JS sites, no dependencies,
~90 lines. Extracted from a shipped client portfolio build. One rAF loop, an
IntersectionObserver gate so off-screen sections cost nothing, and mandatory
fallbacks (mobile + prefers-reduced-motion) that react live.

Open `demo.html` to see it, read `parallax.js` to use it.

## Iron rules this engine follows (and you should too)

1. **Transforms only.** Animate `transform: translate3d` and `opacity`. Never
   `top/left/height`, never layout properties.
2. **Never `background-attachment: fixed`.** Broken on iOS, kills compositing.
   Use an overscanned absolutely positioned layer translated by JS instead.
3. **One rAF loop, gated.** A passive `scroll` listener only schedules a frame;
   the frame reads geometry once and writes transforms. IntersectionObserver
   keeps off-screen sections at zero cost.
4. **Fallbacks are mandatory, via `matchMedia` with live `change` listeners.**
   Under 768px and under reduced-motion the effect turns off, inline transforms
   are cleared, and the page reads correctly at rest. No JS = plain readable page.
5. **Readable at rest.** A settled section carries no transform and nothing is
   reachable only mid-animation.

## Usage

```html
<section class="scene">            <!-- position:relative; overflow:hidden -->
  <img data-plx src="bg.jpg">      <!-- ~128% section height, top:-14% overscan -->
  <div class="cap">caption</div>   <!-- gets .in when it enters the viewport -->
</section>
<script src="parallax.js"></script>
```

The math: layer progress is the section center's distance from the viewport
center, normalized to [-1, 1]; the layer translates `progress * 11%` of section
height, which always stays inside the 128% overscan so edges never show.
Bonus: the overscan also crops baked-in letterbox bars from video-derived stills.

## Field notes (learned on real clients)

- **Subtlety reads as broken.** Travel under ~10% of viewport height reads as
  "no parallax" to a client who asked for parallax. Make it unmistakable within
  one wheel gesture or it gets reported as missing. This happened.
- **Page-flip decks** (scroll-driven page turns): pin a sticky stage, stack
  sheets absolutely, give each turn a fixed scroll run (~0.8 viewport), rotate
  from the binding edge with a shade gradient crossing the paper. Start the turn
  on the first wheel tick; any dead zone or internal pre-scroll gets perceived
  as broken. Swap `inert` on sheets at the half-turn so keyboard focus cannot
  reach occluded pages.
- **Headless Chrome cannot screenshot scrolled sticky/fixed geometry** (it
  paints from y=0). Verify scroll effects with an instrumented probe page
  logging offsets at synthetic scroll positions, then a real-mouse pass.
