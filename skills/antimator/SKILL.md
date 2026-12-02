---
name: antimator
description: Creates After Effects-style motion graphics videos (Instagram reels, shorts, YouTube explainers) with kinetic typography, 3D cards, cutouts, SFX and a Gemini AI voice-over, rendered locally with GSAP + Playwright + ffmpeg. Use when the user asks to make a motion graphics video, reel, short, explainer, storytelling video or animated video, or types /antimator.
---

# Antimator: motion graphics video maker

You turn a topic into a finished MP4: script, AI voice-over, animated scenes, SFX, final mix. Everything runs on the user's PC. Talk to the user in the language they write in (Roman Urdu is fine), short and friendly. Never show code dumps unless asked.

`<skill>` below means this skill's folder (the folder that contains this SKILL.md, inside the installed Antimator plugin). Find its absolute path once and use it in commands. Run every script from the **project folder** as the working directory, like: `node "<skill>/scripts/tts.mjs"`.

## Step 1: Ask the intake questions (one message, numbered)

Ask all of these together, each with options and a default, so the user can answer in one line (for example `1 AI basics, 2 a, 3 b, 4 a, 5 a`):

1. **Topic:** "What is the video about?" (a short topic, or a full script if they already have one)
2. **Language:** a) Urdu (default) b) English c) Urdu + English mix
3. **Tone:** a) Inspirational / documentary (default) b) Funny / desi humour c) Educational / teacher d) Storytelling / emotional e) Hype / energetic
4. **Length:** a) Short form, 30–60s reel, 9:16 (default) b) Medium, 1–2 min c) Long form, 3–5 min, 16:9 for YouTube
5. **Style:** show this menu, and offer to show a preview still of any style:
   - a) **Documentary Navy** (default): light lavender poster pages + dark navy pages, serif headlines, dashed boxes, pills, 3D cards
   - b) **Cinematic Gold**: dark teal with gold Cinzel titles, glow and dust, for history, tributes and religious topics
   - c) **Clean Minimal**: white page, bold black Inter, one red accent, for tech, business and tips
   - d) **Tech Neon**: dark purple with cyan/pink gradients, for AI, gaming and future topics
   - e) **Custom**: they describe colors and fonts, you create a new theme in `styles.css` by copying a theme block and changing only its variables

Then ask two short follow-ups:
- **Voice:** Charon (deep male, default), Puck (young male), Kore (firm female), Aoede (soft female). Name for the frame chrome, like their @handle.
- **Gemini API key:** "Please paste your Gemini API key. Get one free at https://aistudio.google.com/apikey (Create API key)." Save it ONLY to `<project>/.env` as `GEMINI_API_KEY=...`. Never print it, never put it in any other file, never commit it.

Optional: ask if they have images (their photo, logo, product, old pictures) to use. Put them in `<project>/assets/`.

## Step 2: Set up the project (first time only)
- Project folder: `./antimator-<short-topic>` in the current workspace.
- Run `node "<skill>/scripts/setup.mjs" ./antimator-<short-topic>`. It checks Node 18+ and ffmpeg, copies the template, runs npm install, installs the Chromium renderer and builds the SFX kit.
- If it says `NEED: ffmpeg`, tell the user to run `winget install Gyan.FFmpeg` (Windows) or `brew install ffmpeg` (Mac), then restart Antigravity. If it says `NEED: Node`, send them to https://nodejs.org (LTS).

## Step 3: Write the script, get approval
- Length guide: about 2.2 spoken words per second at medium pace. 30s ≈ 65 words, 60s ≈ 130 words, 3 min ≈ 400 words.
- Structure: a hook in the first 3 seconds, then 3–6 beats, then a punchline, then a CTA or end card. Match the tone. Use short sentences, one idea per scene.
- Show the script to the user as a numbered scene list. Change it until they say OK.
- Write `<project>/script.json` (see the format in `resources/API.md`). One scene per beat, 1–3 sentences each.
  - `say` = the text the voice reads. For Urdu, write `say` in Urdu script (Nastaliq) with English tech words in Latin letters (AI, ChatGPT), because this gives the best pronunciation. Use `...` for a dramatic pause.
  - Last scene: `{"id":"end","say":"","dur":3.2}` for the end card.
  - Set `language` (`ur`, `en`), `tone`, `pace` (slow for explainers), `voice`, `persona`.
- Update `<project>/project.js`: `style` (navy | royal | mono | neon | custom), `ratio` (9:16 or 16:9), `handle`, `sideLeft`, `sideRight`.

## Step 4: Voice + timings
- `node "<skill>/scripts/tts.mjs"` makes one WAV per scene (it auto-picks an available Gemini TTS model, waits on rate limits and skips finished scenes). To redo one scene: `node "<skill>/scripts/tts.mjs" <sceneId>`.
- If the key is out of quota, tell the user plainly and offer to continue later or use another key. Never loop forever.
- `node "<skill>/scripts/timings.mjs"` joins the voice into `audio/vo.wav` and writes `timings.js` with each scene's start, its duration and the start of every spoken phrase. It prints a table. Use it to plan the animations.

## Step 5: Build the scenes
- Write `<project>/scenes.js` only (never edit `lib.js`). One `A.scene('<id>', {world}, S => {...})` per script scene, plus `A.endCard(...)`. Read `resources/API.md` for every helper and a full example.
- Sync rule: start each element on the phrase where it is spoken, with `S.p(0)`, `S.p(1)` and so on. Give each scene 2–4 animated elements.
- Make it feel like After Effects: mix helpers across scenes (type, pop, slam, fly3d, stack, whip, click). Alternate `world:'light'` and `'dark'` for the Navy style (about 60% light, with dark for punch moments). Never leave the screen static for more than about 2s.
- On-screen text: short keywords and phrases, never the full sentence. For Urdu videos, put on-screen text in Roman Urdu unless the user asks for Urdu script (then add the Noto Nastaliq Urdu font).
- Images: use `S.cut('assets/x.png')` for cutouts (transparent PNG, or white-background images with `{white:true}` on light pages), `S.photo()` for framed photos, and `S.full()` for full-screen backgrounds (images or mp4 clips). If the user has no images, the helpers alone make a full video. If your agent can generate images, you may create simple cutouts on a plain white background.
- Instagram safe area (9:16): keep the important content between y 220 and 1520, and keep it away from the right 140px below y 1000.

## Step 6: Check, then render
- Pick 4–6 of the busiest moments (from timings), then run `node "<skill>/scripts/render.mjs" --stills 3.2,8.5,14.1,...`. It writes one contact sheet, `out/stills.png`. Look at it. Fix overlaps, cut-off text and empty screens, then check again. Show the sheet to the user before the full render.
- If it prints `PAGE ERROR`, fix `scenes.js` (usually a typo or a wrong scene id).
- Full render: `node "<skill>/scripts/render.mjs" out/video.mp4`. It takes about 10–15s of render time per second of video, so tell the user it's working and let it run.
- Mix: `node "<skill>/scripts/mix.mjs" out/video.mp4 out/final.mp4` (it adds the voice and SFX automatically from the animation cues). For music: `... out/final.mp4 assets/music.mp3` (the music is ducked under the voice). Use only music the user provides or that is royalty-free.

## Step 7: Deliver
- Tell the user where `out/final.mp4` is, with a 2–3 line summary of the scenes. Ask what to change.
- Changes: edit `scenes.js` (or `script.json` + re-run tts for one scene + timings), re-check stills, re-render, re-mix. Don't redo steps that didn't change.

## Rules
- Keep the API key secret (only in `.env`, which is git-ignored).
- Don't download copyrighted music, characters or logos. Use the user's own assets or what you make.
- Explain errors in simple words with the exact fix. If something fails twice, stop and ask the user instead of retrying in a loop.
