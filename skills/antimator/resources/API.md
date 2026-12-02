# Antimator API (for writing scenes.js)

## script.json
```json
{
  "title": "AI kya hai",
  "language": "ur",
  "tone": "inspirational, warm",
  "pace": "medium-slow",
  "voice": "Charon",
  "persona": "warm, confident young Pakistani narrator",
  "gap": 0.35,
  "scenes": [
    {"id": "hook", "say": "کیا آپ جانتے ہیں؟ آج ہر کام میں AI ہے۔", "show": "AI | har kaam mein"},
    {"id": "end",  "say": "", "dur": 3.2}
  ]
}
```
- `say`: the voice text (Urdu in Nastaliq with English words in Latin). `show`: your own note about the on-screen idea.
- Per-scene options: `gap` (pause after the scene), `hold` (extra seconds of silence at the end of the scene), `dur` (length of a scene with no voice).

## timings.js (made by timings.mjs, don't edit)
`window.TIMINGS = {total, scenes:{id:{start, dur, phrases:[[start,end],...]}}}`. All times are global seconds.

## project.js
`style`: navy | royal | mono | neon (or your custom class). `ratio`: "9:16" | "16:9". `handle`, `sideLeft`, `sideRight`: frame chrome text.

## Writing a scene
```js
A.scene('hook', {world:'light', enter:'blur'}, S => {
  const h = S.head('AI', {small:['aaj','har jagah'], box:true, size:220});
  S.type(h, S.p(1));              // types on phrase 2
  const s = S.sub('Kya aap jaante hain?'); S.rise(s, S.p(0));
  const p = S.pill('har kaam mein');  S.pop(p, S.p(1)+0.9);  S.click(p, S.p(1)+1.4);
});
A.endCard('end', 'AI', 'Seekhein', ['@handle','EP 01','Made with Antimator','2026']);
```
- `opts.world`: `'light'` | `'dark'`. Changing the world between scenes plays a vertical page slide.
- `opts.enter`: `'blur'` (default) | `'slide'` | `'zoom'`. `opts.keep:true` stops the auto fade-out at the end of the scene.
- The scene is a centered flex column, so elements stack top to bottom in creation order. For free placement use `S.abs(html, x, y)`.
- `S.p(i)` is the start of phrase i (clamped to the last phrase), `S.pe(i)` is its end, `S.n` is the phrase count, and `S.t0` / `S.t1` / `S.dur` are the scene's own times.

## Element makers (return a node)
| call | what |
|---|---|
| `S.head(text,{g,small:[tl,br],box,size})` | big headline. `small` tucks small words top-left and bottom-right, `box` adds a dashed selection box, `g` uses the style gradient |
| `S.sub(text,{caps,size})` | secondary line (italic serif in navy/royal) |
| `S.punch(text,{g,size})` | huge heavy word for punch moments |
| `S.body(text)` / `S.tiny(text)` | small paragraph / tiny spaced caps |
| `S.pill(text)` | filled accent pill (use `S.swap` to change its text) |
| `S.dlabel(text)` | dashed outline label |
| `S.row(a,b,...)` | puts nodes side by side |
| `S.card({img,avatar,user,likes,caption})` | Instagram-style white post card (use with `S.fly3d`) |
| `S.glass([{name,text},...])` | frosted panel with stacked comment rows (use with `S.stack`) |
| `S.cut(src,{grid,halo,white,h})` | cutout image on a glow circle. `grid` adds a square grid behind it, `white:true` blends white-background images on light pages |
| `S.photo(src,{w,h,rot,offset,rate})` | framed photo or mp4 clip |
| `S.full(src,{scrim,zoom,offset,rate})` | full-screen background image or mp4 with a slow zoom |

## Animations (time t is GLOBAL seconds)
| call | effect, and the SFX it adds automatically |
|---|---|
| `S.rise(node,t,{stagger,dur})` | words rise from blur, one by one |
| `S.type(node,t,dur)` | letter-by-letter typing, and the dashed box draws (key) |
| `S.pop(node,t)` | scale pop with overshoot (pop) |
| `S.slam(node,t)` | huge-to-normal slam, flash and shake (impact). t = the spoken word |
| `S.fly3d(cardNode,t)` | 3D card fly-in, then a float (whoosh) |
| `S.stack(glassNode,t)` | panel blur-in and rows stack up (swipe) |
| `S.click(targetNode,t)` | cursor moves to the target and clicks with a ripple (click) |
| `S.whip(outNode,inNode,t)` | horizontal whip with motion blur, for carousels (swipe) |
| `S.swap(pill,text,t)` | swaps the pill text (pop) |
| `S.counter(node,from,to,t,dur)` | number counts up |
| `S.show(node,t,{y,scale})` / `S.out(node,t)` | generic in / out |
| `S.drift(node)` | slow float for the whole scene |
| `A.cue(type,t,gain)` | add an SFX by hand: whoosh, swipe, click, key, pop, impact, riser, ding |
| `A.T` | the raw GSAP timeline, for anything custom (always use global times) |

## Recipes
- **Carousel:** make 3 cutouts, show the first one, then `S.whip(c1,c2,S.p(1))` and `S.whip(c2,c3,S.p(2))`. Keep one pill and `S.swap` its text in sync.
- **Stat:** `const n=S.punch('0',{g:true}); S.show(n,S.p(0)); S.counter(n,0,5000,S.p(0),1.2);`
- **Poster opening (navy):** `S.head(...,{small,box:true})` + `S.cut(img,{grid:true})` + `S.sub` + `S.pill` + `S.click(pill)`.
- **B-roll:** `S.full('assets/clip.mp4',{offset:2})` as the background, with text helpers on top in a `world:'dark'` scene.
