# Antimator

**Make After Effects-style motion graphics videos inside Antigravity.** Give it a topic and it writes the script, makes an AI voice-over with Gemini, animates every scene in sync with the voice, adds sound effects and renders the final MP4 on your own PC.

Made by **Mian Muhammad Azam Ayaz** ([@mianazam.ai](https://instagram.com/mianazam.ai)) for his students.

![Styles](docs/style_previews.png)

## Features
- Instagram reels / shorts (9:16) and YouTube videos (16:9)
- Kinetic typography, 3D Instagram cards, glass comment cards, pills, dashed boxes, cursor clicks, cutouts, page slides, end cards
- Gemini AI voice-over in Urdu or English (Charon, Puck, Kore, Aoede)
- Built-in sound effects placed on every animation automatically (no downloads)
- 4 styles: **Documentary Navy** (default), **Cinematic Gold**, **Clean Minimal**, **Tech Neon**, plus your own custom style

## Install
1. Install **Node.js LTS**: https://nodejs.org
2. Install **ffmpeg**. Windows: `winget install Gyan.FFmpeg`. Mac: `brew install ffmpeg`. Then restart Antigravity.
3. Install the plugin:
   ```bash
   agy plugin install https://github.com/azm-ai/antimator
   ```
   Or download this repo and copy the folder to `~/.gemini/config/plugins/antimator` (all workspaces) or `<workspace>/.agents/plugins/antimator` (one workspace).
4. Get a free Gemini API key: https://aistudio.google.com/apikey

## Use
Open a folder in Antigravity, start a new chat and type:
```
/antimator
```
or just: *"AI ke fayde par ek motion graphics reel banao"*.

Antimator asks 5 questions (topic, language, tone, length, style), then the voice and your API key. Approve the script, click **Accept/Run** on the terminal prompts, check the preview sheet, and your video is ready at `antimator-<topic>/out/final.mp4`.

Answer the questions in one line, for example: `1 AI ke fayde, 2 a, 3 c, 4 a, 5 a`

## Change things after the first render
Just ask: *"scene 3 ka text bara karo"*, *"style Tech Neon kar do"*, *"hook ki voice dobara banao, thori slow"*. Only that part is re-done.

## Your images and music
Put images in the project's `assets/` folder (transparent PNGs look best) and tell Antimator which scene to use them in. For music, put a royalty-free `assets/music.mp3` in the folder and say *"music add karo"*. It is mixed under the voice automatically.

## Troubleshooting
| Problem | Fix |
|---|---|
| `/antimator` not found | Run `agy plugin list` and check that antimator is enabled, then start a new chat. |
| `NEED: ffmpeg` | `winget install Gyan.FFmpeg`, then restart Antigravity. |
| `KEY ERROR` | The API key is wrong. Create a new one at aistudio.google.com/apikey. |
| Voice stops with a "quota" message | The free key's daily limit is used up. Try again tomorrow. Finished scenes are kept. |
| `PAGE ERROR` | Antimator fixes `scenes.js` itself. If it repeats, say "error fix karo". |
| Render is slow | That's normal: about 10–15 seconds of rendering per second of video. |

## How it works
GSAP animations in an HTML page, rendered frame by frame with Playwright (Chromium), and encoded with ffmpeg. The voice comes from the Gemini TTS API, and exact phrase timings come from ffmpeg silence detection. Everything runs locally, and your API key stays in the project's `.env` file.

```
plugin.json
rules/antimator-guidelines.md
skills/antimator/SKILL.md          workflow + intake questions
skills/antimator/resources/        engine template (lib.js, styles.css) + API.md
skills/antimator/scripts/          setup, tts, timings, sfx, render, mix
```

## License
MIT
