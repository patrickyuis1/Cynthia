# C's Fitness App

A daily gym plan for someone getting back into fitness: 4-5 sessions a week, about an hour each, built around dumbbells, kettlebells, machines, bodyweight and classes. No event, no deadline - just direction.

## What's in it
- **Today screen:** a card for the day, then one exercise open at a time with big +/- buttons, last time's numbers, a rest timer and one button to save and move on. Less-used actions are under the ⋯ button.
- **Plan tab:** a 24-week plan in six 4-week phases (Foundation, Build, Strength, Burn, Power, Peak Fitness). Every fourth week is a lighter Recharge week.
- **Week:** Legs & Glutes, Upper Body, Class Day (Tabata/HIIT), Full Body + Tabata, an optional bonus Cardio & Core day, an easy-movement day and a rest day.
- **Every exercise:** step-by-step instructions, easier/harder options, a log (weight, reps, time) and an optional demo video link.
- **Swap exercise:** under every exercise. Pick a similar one (machine busy?) - sets, reps and tick stay put. Undo any time.
- **Add a session:** on any day, add one of the plan's workouts or your own activity on top. It counts once ticked and never changes the planned session.
- **Move sessions around, own session, holiday mode, progress charts, backup/restore** - same as the other Daily apps.
- **Progress tab:** where she is in the 24 weeks, sessions each week, and weights going up.
- **Eat tab:** plate guide, protein range from her weight, around-workout and hydration tips.
- **Mobility tab:** warm-up, cool-down and rest-day reset with animated moves.
- **Safety:** works offline, asks before updating, reminds her to back up, and can undo a restore.
- **Guide:** effort scale, how to pick weights, how it all works (opens on first launch).

Rest days and the optional bonus session never break the streak or count against adherence.

## Start date
Each profile picks its start date when added (default: today). The weekly pattern starts from that day.

## Put it online (GitHub Pages)
Upload the **contents** of this folder to a repo (including index.html, sw.js and manifest.webmanifest), then Settings > Pages > Deploy from a branch > main / root.

## Editing the plan
Exercises live in `fitlib.py`, the weekly structure in `generate_fit.py`. After editing run `python3 generate_fit.py` (it also bumps the version number), then re-upload.

## Editing anything else
After changing any app file, run `python3 stamp.py v6` (one higher than the current number) before uploading. The app refuses to start on a mix of old and new files, so upload them all together.

This app gives general fitness guidance, not medical advice. Check with a GP before starting if you have an injury or health condition.
