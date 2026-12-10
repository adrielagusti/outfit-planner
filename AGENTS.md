# Agent Rules — Outfit Planner

1. **Always read `context.md` first** before planning or writing code. It is the source of truth for goals, stack, domain model, engine rules and roadmap.
2. **Log every working session** in `docs/devlog.md` (newest on top) using the `devlog-entry` skill.
3. Promote important lessons to `context.md › Lessons Learned` and decisions to `context.md › Decisions Log`.
4. The owner is an experienced SAP Fullstack developer (UI5/Fiori, CAP, Node.js, SQL/HANA) but **new to React and Supabase**: when introducing a new concept, briefly relate it to its SAP equivalent.
5. Keep cost at **$0**. Flag anything that could incur cost before adding it.
6. Never commit secrets. Use `.env.local` and Supabase secrets.
7. Docs, code, comments and UI are in **English**.
8. **Always bump `package.json`'s `version`** whenever adding a feature (`0.x.0`) or fix (`0.4.x`) so the header badge confirms the deployed build.
