// "How this works" guide, shown once on first open and from the Guide button.
const GUIDE = {
  title: "How C's Fitness App works",
  sections: [
    { h: "Your week", p: [
      "Four main sessions: Legs & Glutes, Upper Body, your Class day, and Full Body + Tabata.",
      "A fifth bonus session (Cardio & Core) is optional - doing it is great, skipping it never counts against you.",
      "Two easy days: a gentle walk and a full rest." ] },
    { h: "Following a session", p: [
      "Tap an exercise to open it. Log what you did, then tap the big button: it ticks it off and opens the next one.",
      "The plus and minus buttons change the numbers. A faded number is last time's: it only counts once you save.",
      "Exercises marked A1 and A2 are a pair: do one, rest about 30 seconds, do the other, and repeat for all sets.",
      "Every exercise has step-by-step instructions. The demo link is there only if you want to see it." ] },
    { h: "Machine busy?", p: [
      "Open the exercise and tap Swap exercise to pick a similar one. The sets, reps and tick stay the same.",
      "Tap Undo swap to go back to the original." ] },
    { h: "How hard should it feel?", p: [
      "Use a 1-10 scale. 1 = lying on the sofa, 10 = absolutely maximum.",
      "4-5: Easy. You could chat in full sentences.",
      "6: Steady. You can speak in short sentences.",
      "7-8: Hard. You can say only a few words at a time.",
      "9-10: Nearly all-out. Rare in this plan." ] },
    { h: "Choosing weights", p: [
      "Pick a weight where the last 2 reps feel tough but your form stays clean.",
      "If you finish all the reps and it felt easy, go up a little next time.",
      "Write your weights in the log boxes - the app shows what you did last time." ] },
    { h: "Life happens", p: [
      "Move sessions around: tap the ⋯ button at the top.",
      "Did your own workout? Tap ⋯, then I did my own session instead. It counts as done.",
      "Want to do more? Tap + Add a session on any day. Pick a workout from your plan, or type your own, like a walk or a swim.",
      "Added sessions count once ticked off. They never change what was planned.",
      "Away or ill? Tap ⋯, then Mark as Holiday Mode, and your streak is safe.",
      "Every fourth week is a lighter Recharge week - that's on purpose." ] },
    { h: "Look after yourself", p: [
      "Stop and rest if something hurts (not just burns), or you feel dizzy or unwell.",
      "If you have an injury or health condition, are pregnant or recently postnatal, or you're unsure about starting out, check with your GP first.",
      "You can always do fewer sets or lighter weights. Showing up matters more than perfect sessions." ] },
  ],
};

(window.FIT_FILES = window.FIT_FILES || {})['guide'] = 'v5'; /* end fit v5 */
