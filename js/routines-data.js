// Warm-up, cool-down and rest-day routines.
// "pattern" names a pictogram in PICTOGRAMS (pictograms.js / pictograms-mobility.js).
const ROUTINES = {
  gymWarmup: {
    name: "Gym Warm-Up",
    tab: "Warm-up",
    duration: "6-8 min",
    when: "Before every session. Gets your joints moving and your heart rate up gently.",
    steps: [
      { name: "Easy walk or gentle cardio", pattern: "walk", dose: "3 min", cue: "Treadmill, bike or cross-trainer at a pace where you could chat easily." },
      { name: "Leg swings", pattern: "legswing", dose: "10 front-back + 10 side-to-side each leg", cue: "Hold something for balance and let the leg swing loose." },
      { name: "Cat-cow", pattern: "catcow", dose: "8 slow reps", cue: "On hands and knees: round your back, then arch gently. Move one bone at a time." },
      { name: "Glute bridge", pattern: "bridge", dose: "10 reps, 2 s squeeze", cue: "Push through your heels, ribs down, squeeze at the top." },
      { name: "World's greatest stretch", pattern: "wgs", dose: "4 each side", cue: "Big lunge, elbow down towards the instep, then rotate the top arm to the ceiling." },
      { name: "Arm circles", pattern: "raise", dose: "10 forwards + 10 backwards", cue: "Big slow circles to loosen your shoulders." },
      { name: "Bodyweight squats", pattern: "squat", dose: "10 reps", cue: "Chest up, knees out, heels down." },
    ],
  },
  cooldown: {
    name: "Cool-Down",
    tab: "Cool-down",
    duration: "5-6 min",
    when: "After every session. Hold each stretch about 30 seconds, breathe slowly, no bouncing.",
    steps: [
      { name: "Easy walk", pattern: "walk", dose: "2 min", cue: "Let your breathing settle before you stretch." },
      { name: "Quad stretch", pattern: "couch", dose: "30 s each side", cue: "Stand holding a wall, heel to bum, knees together, tall chest." },
      { name: "Hamstring stretch", pattern: "hamstring", dose: "30 s each side", cue: "Heel on a low step, back flat, lean forward from the hips." },
      { name: "Calf stretch", pattern: "calfstretch", dose: "30 s each side", cue: "Hands on the wall, back leg straight, heel down." },
      { name: "Chest stretch", pattern: "chest", dose: "30 s each side", cue: "Forearm on a door frame, step through until you feel the front of the shoulder." },
      { name: "Child's pose", pattern: "childpose", dose: "45 s", cue: "Hips to heels, arms long, breathe into your back." },
      { name: "Belly breathing", pattern: "breathe", dose: "5 slow breaths", cue: "In through the nose for 4, out for 4. This starts your recovery." },
    ],
  },
  offday: {
    name: "Rest-Day Reset",
    tab: "Rest-day",
    duration: "12-15 min",
    when: "Easy-movement and rest days. Gentle and slow.",
    steps: [
      { name: "Cat-cow", pattern: "catcow", dose: "10 slow reps", cue: "Move one vertebra at a time." },
      { name: "Thoracic open book", pattern: "openbook", dose: "8 each side", cue: "Lying on your side, knees stacked. Follow your top hand with your eyes." },
      { name: "World's greatest stretch", pattern: "wgs", dose: "4 each side", cue: "" },
      { name: "Deep squat hold", pattern: "deepsquat", dose: "3 x 20 s", cue: "Hold a post for balance if you like. Elbows push the knees out, heels down." },
      { name: "Quad stretch", pattern: "couch", dose: "40 s each side", cue: "" },
      { name: "Pigeon", pattern: "pigeon", dose: "40 s each side", cue: "Front shin across, back leg long, ease forward. Go gently." },
      { name: "Hamstring stretch", pattern: "hamstring", dose: "40 s each side", cue: "" },
      { name: "Calf stretch", pattern: "calfstretch", dose: "40 s each side", cue: "" },
      { name: "Dead bug", pattern: "deadbug", dose: "2 x 8 each side", cue: "Lower back stays pressed into the floor." },
      { name: "Belly breathing", pattern: "breathe", dose: "1 min", cue: "Slow breaths: 4 in, 4 out." },
    ],
  },
};
const ROUTINE_ORDER = ["gymWarmup", "cooldown", "offday"];

(window.FIT_FILES = window.FIT_FILES || {})['routines-data'] = 'v5'; /* end fit v5 */
