---
name: devlog-entry
description: Write a development log entry in docs/devlog.md at the end of a working session (or when the user asks to "log progress", "save progress", or "update the devlog"), and promote lessons/decisions to context.md.
---

# Devlog Entry

## When
- At the end of every working session, or when the user asks to save/log progress.
- After a significant milestone (phase completed, major bug solved, decision made).

## Steps
1. Review what was done this session (files changed, commands run, problems hit).
2. Open `docs/devlog.md` and insert a new entry **directly below the `---` after the template** (newest on top). Never edit or delete older entries.
3. Use exactly this format:
   ```markdown
   ### YYYY-MM-DD — <short title>
   **Phase:** <0-5>  **Time spent:** <h, ask the user if unknown, else "n/a">
   **Done:**
   - concrete outcomes (not intentions)
   **Learned:**
   - tech insights, gotchas; relate to SAP equivalents when useful
   **Problems / blockers:**
   - what failed and how it was solved (or "None")
   **Next:**
   - 1–3 concrete next steps
   ```
4. **Promote** to `context.md`:
   - Lessons worth remembering long-term → `## 10. Lessons Learned` (one line each).
   - Architectural/tech decisions → `## 9. Decisions Log` (next number, date, reason).
   - Phase status changes → update the `Status` column in `## 7. Roadmap`.
5. Keep entries concise: bullets, no prose paragraphs.
