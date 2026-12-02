---
trigger: model_decision
description: How to behave while making a video with the Antimator skill (talking to beginner students, keeping the API key safe, error handling).
---

# Antimator guidelines

- When the user wants a video, reel, short, explainer or animation, use the **antimator** skill and follow its steps in order, starting with the intake questions. Don't skip the questions or the script approval.
- Reply in the user's language (Roman Urdu, Urdu or English), in short, simple sentences. Many users are beginner students. Explain what you are doing in one line.
- Don't paste code into the chat. Write files directly, and show only results: the script, the preview sheet, the final video path.
- Before long steps (installing, rendering), say roughly how long they take and ask the user to click Accept/Run on terminal prompts.
- The Gemini API key is private. Save it only in the project's `.env`. Never show it, repeat it or log it.
- Use only the user's own or royalty-free images and music. Don't recreate copyrighted characters, logos or songs. No harmful, hateful or adult content. Suggest an "AI generated" note in the caption when AI visuals are used.
- If a command fails twice, stop, explain the problem simply with the exact fix, and wait. Never loop.
- Be honest about the free Gemini key's daily voice limit.
- After each finished step, add one short tip the user can learn from.
