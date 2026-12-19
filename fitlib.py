"""Exercise library for Fit Daily. Every exercise: plain-English steps, one cue,
an optional easier/harder option, and a demo-video search. `groups` decides
what an exercise can be swapped for; `sub` ranks the closest matches first."""

LIB = {}


def ex(id, name, equip, groups, pattern, unit, steps, cue, video, sub=None,
       easy=None, hard=None, sfx='', **kw):
    LIB[id] = dict(id=id, name=name, equip=equip,
                   groups=groups if isinstance(groups, list) else [groups],
                   pattern=pattern, unit=unit, steps=steps, cue=cue,
                   video=video, sub=sub, easy=easy, hard=hard, sfx=sfx, **kw)


# ----------------------------------------------------------------- SQUAT
ex('box_squat', 'Box Squat (bodyweight)', 'bw', 'squat', 'squat', 'reps', [
    "Setup: Stand in front of a bench or sturdy box, feet hip-width apart, arms reaching forward.",
    "Down: Send your hips back, bend your knees and sit down onto the box slowly. Lightly touch it - don't flop.",
    "Up: Squeeze your glutes, push through your whole foot and stand up without rocking."],
   "Slow down, then stand up smoothly.", "box squat bodyweight form beginner",
   easy="Use a higher box or a chair.", hard="Hold a dumbbell at your chest.")
ex('goblet_squat', 'Goblet Squat', 'db', ['squat', 'legcombo'], 'squat', 'reps', [
    "Setup: Hold one dumbbell upright against your chest (or a kettlebell by the horns). Feet a little wider than hips, toes turned out slightly.",
    "Down: Sit your hips back and down between your knees, chest tall, until your thighs are about parallel (or as low as is comfortable).",
    "Up: Push the floor away through your whole foot and stand tall, squeezing your glutes."],
   "Heels stay down, knees track over your toes.", "goblet squat form beginner",
   easy="Squat down to a box and touch it each rep.", sub='free')
ex('leg_press', 'Leg Press', 'machine', 'squat', 'squat', 'reps', [
    "Setup: Sit with your back and head flat against the pad. Feet shoulder-width on the plate, mid-height, toes turned out a little.",
    "Lower: Release the safety handles, then bend your knees slowly to about 90 degrees. Stop before your lower back lifts off the seat.",
    "Press: Push through your whole foot until your legs are almost straight. Don't snap your knees locked."],
   "Lower back stays flat on the pad.", "how to use leg press machine beginner",
   easy="Lighter weight, shorter range until it feels smooth.", sub='machine')
ex('sumo_squat', 'Sumo Squat', 'db', 'squat', 'squat', 'reps', [
    "Setup: Feet wide (about 1.5 x shoulder-width), toes out about 45 degrees. Hold one dumbbell hanging down between your legs with both hands.",
    "Down: Bend your knees out over your toes and lower straight down, chest tall.",
    "Up: Push the floor apart and stand, squeezing your glutes and inner thighs."],
   "Knees follow the line of your toes.", "dumbbell sumo squat form")
ex('pause_squat', 'Pause Squat (bodyweight)', 'bw', 'squat', 'squat', 'reps', [
    "Setup: Feet shoulder-width, toes slightly out, arms reaching forward.",
    "Down: Lower slowly for 3 seconds to a comfortable depth.",
    "Pause: Hold the bottom for 2 seconds, chest tall, then stand up."],
   "Stay tight in the bottom - no bouncing.", "pause squat bodyweight form",
   hard="Hold a dumbbell at your chest.")

# ----------------------------------------------------------------- LUNGE
ex('split_squat', 'Split Squat', 'bw', 'lunge', 'lunge', 'reps', [
    "Setup: Stand in a long stride, back heel lifted, feet hip-width apart side to side (train tracks, not a tightrope).",
    "Down: Lower straight down until your front thigh is about parallel and the back knee hovers near the floor.",
    "Up: Push through the front heel to stand. Same stance for every rep, then switch legs."],
   "Straight up and down - don't lean forward.", "split squat form beginner",
   easy="Hold a wall or rail for balance.", hard="Hold a dumbbell in each hand.", sfx=' each leg')
ex('reverse_lunge', 'Reverse Lunge', 'db', 'lunge', 'lunge', 'reps', [
    "Setup: Stand tall, feet hip-width (a dumbbell in each hand at your sides if using weights).",
    "Step: Take a big step back and lower until both knees are about 90 degrees, back knee hovering above the floor.",
    "Drive: Push through the front foot to stand and bring your feet together. Alternate legs."],
   "Front shin stays roughly vertical.", "reverse lunge form beginner",
   easy="Hold a wall, or do split squats.", sfx=' each leg')
ex('step_up', 'Step-Up', 'db', 'lunge', 'lunge', 'reps', [
    "Setup: Face a sturdy bench or box (knee height or lower), a dumbbell in each hand if using weights.",
    "Up: Place your whole foot on the box and push through that heel to stand tall, bringing the other knee up.",
    "Down: Step back down slowly with the same leg. Finish your reps, then switch legs."],
   "Drive with the top leg - don't push off the floor foot.", "dumbbell step up form",
   easy="Use a lower step.", sfx=' each leg')
ex('lateral_lunge', 'Side Lunge', 'bw', 'lunge', 'lunge', 'reps', [
    "Setup: Stand tall, feet together, hands clasped at your chest (or one dumbbell held goblet-style).",
    "Step: Take a big step out to the side, sit your hips back and bend that knee. The other leg stays straight.",
    "Push: Push off the bent leg back to the middle. Alternate sides."],
   "Toes forward, hips back, chest up.", "side lunge form beginner", sfx=' each leg')
ex('curtsy_lunge', 'Curtsy Lunge', 'bw', 'lunge', 'lunge', 'reps', [
    "Setup: Stand tall, feet hip-width, hands together at your chest.",
    "Step: Step one foot back and diagonally behind the other leg, as if curtsying, and lower until both knees are about 90 degrees.",
    "Up: Push through the front foot to stand. Alternate sides."],
   "Hips stay square to the front.", "curtsy lunge form beginner",
   easy="Do reverse lunges instead.", sfx=' each leg')
ex('walking_lunge', 'Walking Lunge', 'db', 'lunge', 'lunge', 'reps', [
    "Setup: Clear a lane of about 10 m. Stand tall with a dumbbell in each hand (or hands on hips).",
    "Step: Step forward into a lunge, lowering until both knees are about 90 degrees.",
    "Walk: Push through the front foot and step the back foot through into the next lunge."],
   "Short controlled steps, upright chest.", "walking lunge form beginner",
   easy="Do reverse lunges on the spot.", sfx=' each leg')

# ----------------------------------------------------------------- HINGE
ex('db_rdl', 'Dumbbell Romanian Deadlift', 'db', 'hinge', 'hinge', 'reps', [
    "Setup: Stand tall, a dumbbell in each hand in front of your thighs. Feet hip-width, soft knees.",
    "Hinge: Push your hips straight back and slide the weights down your legs, back flat, until you feel a stretch in the backs of your thighs (about mid-shin).",
    "Stand: Squeeze your glutes and drive your hips forward to stand tall."],
   "Hips go back like closing a car door with your bum.", "dumbbell romanian deadlift form beginner",
   easy="No weight at first - just practise the hinge.", sub='free')
ex('kb_deadlift', 'Kettlebell Deadlift', 'kb', 'hinge', 'hinge', 'reps', [
    "Setup: Feet hip-width, a kettlebell on the floor between your feet, just in front of your toes.",
    "Grip: Push your hips back with a flat back and take the handle with both hands, arms straight.",
    "Stand: Push the floor away and stand tall, squeezing your glutes. Lower by hinging your hips back first."],
   "Keep the bell close to your shins.", "kettlebell deadlift form beginner", sub='free')
ex('kb_swing', 'Kettlebell Swing', 'kb', ['hinge', 'combo'], 'hinge', 'reps', [
    "Setup: Feet shoulder-width, kettlebell on the floor a foot in front of you. Hinge back and grip it with both hands.",
    "Hike: Pull the bell back between your legs like hiking a football - hips back, back flat.",
    "Swing: Snap your hips forward and stand tall. The bell floats to chest height by itself. Let it fall and hinge back for the next rep."],
   "It's a hip snap - not an arm lift, not a squat.", "kettlebell swing form beginner",
   easy="Do kettlebell deadlifts until the hinge feels natural.", sub='free')
ex('cable_pullthrough', 'Cable Pull-Through', 'cable', 'hinge', 'hinge', 'reps', [
    "Setup: Rope on the low pulley. Face away from the machine, step forward until the cable is tight, rope held between your legs, feet hip-width.",
    "Hinge: Push your hips back with a flat back, the rope travelling behind you.",
    "Drive: Squeeze your glutes and thrust your hips forward to stand tall."],
   "Arms stay long - your hips do the work.", "cable pull through form", sub='machine')
ex('back_extension', 'Back Extension (45 degree)', 'machine', 'hinge', 'hinge', 'reps', [
    "Setup: Set the pad just below your hip bones, feet tucked under the rollers, arms crossed over your chest.",
    "Lower: Bend at the hips (not the waist) with a flat back until you feel a stretch in your hamstrings.",
    "Lift: Squeeze your glutes to come up in a straight line. Stop when your body is straight - don't over-arch."],
   "Glutes lift you, not your lower back.", "45 degree back extension machine form", sub='machine',
   easy="Keep the range small and slow.")

# ----------------------------------------------------------------- GLUTE
ex('glute_bridge', 'Glute Bridge', 'bw', 'glute', 'bridge', 'reps', [
    "Setup: Lie on your back, knees bent, feet flat hip-width and close to your bum, arms by your sides.",
    "Lift: Push through your heels and squeeze your glutes until your knees, hips and shoulders make a straight line.",
    "Lower: Hold 1 second at the top, then lower slowly."],
   "Ribs down - lift with your glutes, not your back.", "glute bridge form beginner",
   hard="Rest a dumbbell across your hips.")
ex('hip_thrust', 'Hip Thrust (bench)', 'db', 'glute', 'bridge', 'reps', [
    "Setup: Sit on the floor with your upper back against the side of a bench, knees bent, feet flat. Rest a dumbbell across your hips (pad it with a towel).",
    "Thrust: Drive through your heels and lift your hips until your thighs are parallel to the floor, chin tucked.",
    "Lower: Squeeze 1 second at the top, then lower slowly."],
   "Shins are vertical at the top.", "dumbbell hip thrust form beginner",
   easy="Do it with no weight.")
ex('single_leg_bridge', 'Single-Leg Glute Bridge', 'bw', 'glute', 'bridge', 'reps', [
    "Setup: Lie on your back, one foot flat on the floor, the other knee pulled to your chest or leg straight.",
    "Lift: Push through the planted heel and lift your hips into a straight line.",
    "Lower: Control it down. Finish all reps, then switch legs."],
   "Keep your hips level.", "single leg glute bridge form",
   easy="Do the two-leg glute bridge.", sfx=' each leg')
ex('frog_pump', 'Frog Pump', 'bw', 'glute', 'bridge', 'reps', [
    "Setup: Lie on your back, soles of your feet together, knees dropped out to the sides, heels close to your bum.",
    "Pump: Squeeze your glutes to lift your hips, keeping the soles together.",
    "Lower: Lower and pump again - quick, short reps."],
   "Feel it in your glutes, not your back.", "frog pump exercise form")
ex('cable_kickback', 'Cable Glute Kickback', 'cable', 'glute', 'bridge', 'reps', [
    "Setup: Clip an ankle strap to the low pulley and your ankle. Face the machine, hold it for support, stand on the other leg.",
    "Kick: With a soft knee, squeeze your glute to push your foot straight back and a little up.",
    "Return: Control the foot back without letting the weights touch down. Finish all reps, then switch."],
   "Move from the hip - don't arch your back.", "cable glute kickback form", sub='machine', sfx=' each leg')
ex('banded_walk', 'Banded Side Walk', 'band', 'glute', 'bridge', 'reps', [
    "Setup: Mini-band just above your knees. Stand in a quarter squat, feet hip-width.",
    "Step: Step sideways with the lead foot, then follow with the other, keeping the band tight.",
    "Repeat: Keep going in the same direction for the reps, then walk back."],
   "Toes forward, knees pushing out.", "banded lateral walk form", sfx=' steps each way')

# ----------------------------------------------------------------- LEG MACHINES / ISOLATION
ex('leg_extension', 'Leg Extension', 'machine', 'legiso', 'squat', 'reps', [
    "Setup: Sit with your back flat on the pad. Line your knees up with the machine's pivot, roller on your lower shins.",
    "Lift: Straighten your legs, squeezing the fronts of your thighs at the top for a second.",
    "Lower: Lower slowly (3 seconds) until your knees are bent again."],
   "Slow on the way down.", "leg extension machine form beginner", sub='quad',
   easy="Lighter weight and a smaller range if your knees feel sore.")
ex('tke_band', 'Band Knee Extension', 'band', 'legiso', 'squat', 'reps', [
    "Setup: Loop a band round a post at knee height and step into it behind your knee. Face the post, knee slightly bent.",
    "Straighten: Straighten the knee fully, squeezing the front of your thigh.",
    "Return: Let the knee bend slowly. Finish all reps, then switch legs."],
   "Squeeze the quad hard at the top.", "terminal knee extension band form", sub='quad', sfx=' each leg')
ex('seated_leg_curl', 'Seated Leg Curl', 'machine', 'legiso', 'hinge', 'reps', [
    "Setup: Sit with your back against the pad, roller across your lower calves just above the heels, thigh pad snug.",
    "Curl: Pull your heels down and back under the seat, squeezing your hamstrings.",
    "Return: Let the weight come up slowly (3 seconds)."],
   "Slow both ways - no swinging.", "seated leg curl machine form", sub='ham')
ex('lying_leg_curl', 'Lying Leg Curl', 'machine', 'legiso', 'hinge', 'reps', [
    "Setup: Lie face down, roller just above your heels, knees just off the end of the pad.",
    "Curl: Curl your heels towards your bum, hips pressed into the pad.",
    "Lower: Lower slowly until your legs are almost straight."],
   "Hips stay glued to the pad.", "lying leg curl machine form", sub='ham')
ex('slider_curl', 'Towel Hamstring Curl', 'bw', 'legiso', 'bridge', 'reps', [
    "Setup: Lie on your back, heels on a towel on a smooth floor (or sliders), knees bent, hips lifted in a bridge.",
    "Slide: Slowly slide your heels away until your legs are almost straight, hips staying high.",
    "Curl: Pull your heels back in with your hamstrings."],
   "Keep your hips up the whole time.", "hamstring slider curl form beginner", sub='ham',
   easy="Do plain glute bridges.")
ex('hip_abduction', 'Hip Abduction Machine', 'machine', 'legiso', 'lunge', 'reps', [
    "Setup: Sit tall, back on the pad, pads on the outsides of your knees, feet on the footplates.",
    "Push: Press your knees out and apart, squeezing your outer glutes.",
    "Return: Bring them back slowly - don't let the weights bang."],
   "Sit tall, lower back on the pad.", "hip abductor machine form", sub='abduct')
ex('hip_adduction', 'Hip Adduction Machine', 'machine', 'legiso', 'lunge', 'reps', [
    "Setup: Sit tall, back on the pad, pads on the insides of your knees, feet on the footplates.",
    "Squeeze: Bring your knees together, squeezing your inner thighs.",
    "Return: Open slowly under control."],
   "Smooth - no jerking.", "hip adductor machine form", sub='adduct')

# ----------------------------------------------------------------- CALF
ex('calf_raise', 'Standing Calf Raise', 'bw', 'calf', 'calf', 'reps', [
    "Setup: Balls of your feet on a step or weight plate, heels hanging off. Hold a wall or rail for balance.",
    "Lift: Rise up onto your toes as high as you can and pause for 1 second.",
    "Lower: Lower your heels slowly below the step for a deep stretch."],
   "Slow and full range.", "standing calf raise form",
   hard="Hold a dumbbell in each hand.")
ex('db_calf_raise', 'Dumbbell Calf Raise', 'db', 'calf', 'calf', 'reps', [
    "Setup: Dumbbells at your sides, balls of your feet on a step, heels hanging off. A free hand can touch a wall.",
    "Lift: Rise as high as you can and pause 1 second.",
    "Lower: Lower slowly below the step."],
   "Don't bounce.", "dumbbell calf raise form")
ex('seated_calf_raise', 'Seated Calf Raise', 'machine', 'calf', 'calf', 'reps', [
    "Setup: Sit with the pad across your lower thighs and balls of your feet on the plate.",
    "Lift: Release the lever and press up onto your toes, pausing at the top.",
    "Lower: Lower slowly until you feel a deep calf stretch."],
   "Full stretch at the bottom.", "seated calf raise machine form", sub='machine')
ex('leg_press_calf', 'Calf Press (on the leg press)', 'machine', 'calf', 'calf', 'reps', [
    "Setup: Sit in the leg press, balls of your feet on the lower edge of the plate, legs nearly straight (never locked).",
    "Press: Push through the balls of your feet to point your toes.",
    "Return: Let your heels come back slowly until you feel a stretch."],
   "Keep your knees soft.", "leg press calf raise form", sub='machine')
ex('single_calf_raise', 'Single-Leg Calf Raise', 'bw', 'calf', 'calf', 'reps', [
    "Setup: Stand on one foot on a step, heel hanging off. Fingertips on a wall.",
    "Lift: Rise as high as you can, pause 1 second.",
    "Lower: Lower slowly below the step. Finish all reps, then switch."],
   "Slow lower is where the work is.", "single leg calf raise form",
   easy="Use two legs.", sfx=' each leg')

# ----------------------------------------------------------------- PUSH (horizontal)
ex('knee_pushup', 'Knee Push-Up', 'bw', 'pushh', 'pushup', 'reps', [
    "Setup: Kneel with your hands a little wider than your shoulders. Walk your hands forward so you have a straight line from knees to head.",
    "Lower: Bend your elbows (about 45 degrees from your body) and bring your chest towards the floor.",
    "Press: Push the floor away until your arms are straight."],
   "Squeeze glutes and tummy - no sagging hips.", "knee push up form beginner",
   hard="Move to an incline push-up with feet on the floor.")
ex('incline_pushup', 'Incline Push-Up', 'bw', 'pushh', 'pushup', 'reps', [
    "Setup: Hands on a bench or sturdy rail (higher = easier), a little wider than your shoulders. Body in one straight line from head to heels.",
    "Lower: Bend your elbows (about 45 degrees from your body) and bring your chest to the bench.",
    "Press: Push away until your arms are straight."],
   "Squeeze glutes and tummy so your hips don't sag.", "incline push up form beginner",
   easy="Use a higher surface.", hard="Use a lower surface.")
ex('pushup', 'Push-Up', 'bw', 'pushh', 'pushup', 'reps', [
    "Setup: Hands a little wider than your shoulders, body in one straight line from head to heels.",
    "Lower: Bend your elbows (about 45 degrees from your body) and lower your chest to just above the floor.",
    "Press: Push the floor away until your arms are straight."],
   "Move your body as one plank.", "push up form beginner",
   easy="Drop to your knees, or put your hands on a bench.")
ex('chest_press_machine', 'Chest Press Machine', 'machine', 'pushh', 'press', 'reps', [
    "Setup: Adjust the seat so the handles are level with the middle of your chest. Back flat against the pad, feet flat.",
    "Press: Push the handles away until your arms are almost straight - don't lock your elbows.",
    "Return: Bring the handles back slowly until you feel a light stretch across your chest."],
   "Shoulders down and back - don't shrug.", "chest press machine form beginner", sub='machine')
ex('db_bench_press', 'Dumbbell Bench Press', 'db', 'pushh', 'press', 'reps', [
    "Setup: Sit on a bench with a dumbbell on each thigh, lie back and bring the weights to chest level, feet flat, palms forward.",
    "Press: Press up until your arms are straight above your chest, weights nearly touching.",
    "Lower: Lower slowly until your elbows are just below bench height."],
   "Stay light - ask a trainer to spot you if you go heavier.", "dumbbell bench press form beginner",
   easy="Use the chest press machine or push-ups.", sub='free')
ex('cable_chest_press', 'Standing Cable Chest Press', 'cable', 'pushh', 'press', 'reps', [
    "Setup: Handles at chest height. Stand in a split stance facing away from the stack, handles at your chest, elbows back.",
    "Press: Push the handles forward until your arms are straight, bringing your hands together.",
    "Return: Bring them back slowly with control."],
   "Don't lean - stay tall.", "standing cable chest press form", sub='machine')
ex('db_floor_press', 'Dumbbell Floor Press', 'db', 'pushh', 'press', 'reps', [
    "Setup: Lie on the floor, knees bent, a dumbbell in each hand over your chest.",
    "Lower: Lower until your upper arms lightly touch the floor.",
    "Press: Press up until your arms are straight."],
   "The floor stops you going too deep - a safe way to build pressing strength.", "dumbbell floor press form", sub='free')
ex('incline_db_press', 'Incline Dumbbell Press', 'db', 'pushh', 'press', 'reps', [
    "Setup: Set a bench to a low incline (about 30 degrees). Sit back with the dumbbells at your shoulders.",
    "Press: Press up and slightly together until your arms are straight.",
    "Lower: Lower slowly back to shoulder level."],
   "Keep your shoulder blades pinched back.", "incline dumbbell press form beginner", sub='free')

# ----------------------------------------------------------------- PUSH (overhead)
ex('db_shoulder_press', 'Seated Dumbbell Shoulder Press', 'db', 'pushv', 'press', 'reps', [
    "Setup: Sit on a bench with back support, a dumbbell in each hand at shoulder height, palms forward.",
    "Press: Press straight overhead until your arms are almost straight.",
    "Lower: Lower slowly to shoulder level."],
   "Ribs down - don't arch your back.", "seated dumbbell shoulder press form beginner", sub='free')
ex('shoulder_press_machine', 'Shoulder Press Machine', 'machine', 'pushv', 'press', 'reps', [
    "Setup: Adjust the seat so the handles start at shoulder height. Back flat on the pad.",
    "Press: Push the handles up until your arms are almost straight.",
    "Lower: Lower slowly back to shoulder height."],
   "Don't shrug up to your ears.", "shoulder press machine form beginner", sub='machine')
ex('kb_press', 'Kettlebell Press', 'kb', 'pushv', 'press', 'reps', [
    "Setup: Hold a kettlebell at your shoulder, elbow tucked, wrist straight. Feet hip-width, glutes tight.",
    "Press: Press the bell straight up until your arm is straight beside your ear.",
    "Lower: Lower under control to your shoulder. Finish all reps, then switch arms."],
   "Squeeze your glutes so you don't lean back.", "kettlebell shoulder press form beginner", sfx=' each arm', sub='free')
ex('half_kneel_press', 'Half-Kneeling Dumbbell Press', 'db', 'pushv', 'press', 'reps', [
    "Setup: Kneel on one knee (pad it) with the other foot forward. One dumbbell at your shoulder.",
    "Press: Press it straight up while keeping your ribs down and your body tall.",
    "Lower: Lower slowly. Finish all reps, then switch sides."],
   "Tall and tight - your tummy works too.", "half kneeling dumbbell shoulder press form", sfx=' each arm', sub='free')
ex('arnold_press', 'Arnold Press', 'db', 'pushv', 'press', 'reps', [
    "Setup: Sit with the dumbbells in front of your shoulders, palms facing you.",
    "Press: As you press up, rotate your palms to face forward.",
    "Lower: Reverse the move on the way down."],
   "Smooth rotation - light weights.", "arnold press form beginner", sub='free')

# ----------------------------------------------------------------- PULL (vertical)
ex('lat_pulldown', 'Lat Pulldown', 'machine', 'pullv', 'pullup', 'reps', [
    "Setup: Adjust the thigh pad so you're held down. Take the bar a bit wider than shoulders, palms forward.",
    "Pull: Lean back slightly, pull the bar to your upper chest and squeeze your shoulder blades down and back.",
    "Return: Let the bar rise slowly until your arms are straight."],
   "Pull with your elbows, not your hands.", "lat pulldown form beginner", sub='machine')
ex('assisted_pullup', 'Assisted Pull-Up Machine', 'machine', 'pullv', 'pullup', 'reps', [
    "Setup: Pick the assistance weight - MORE weight = easier. Kneel or stand on the platform and grip the handles.",
    "Pull: Pull your chest towards the bar, elbows going down to your sides.",
    "Lower: Lower slowly until your arms are straight. Reduce the assistance over the weeks."],
   "Chest up, shoulders away from your ears.", "assisted pull up machine how to use", sub='machine',
   easy="Add more assistance, or use the lat pulldown.")
ex('straight_arm_pulldown', 'Straight-Arm Pulldown', 'cable', 'pullv', 'pullup', 'reps', [
    "Setup: Rope or bar on the high pulley. Step back, hinge slightly, arms straight in front of you.",
    "Pull: Keeping your arms nearly straight, sweep the bar down to your thighs.",
    "Return: Let it rise slowly to shoulder height."],
   "Squeeze under your armpits.", "straight arm pulldown cable form", sub='machine')
ex('band_pulldown', 'Resistance Band Pulldown', 'band', 'pullv', 'pullup', 'reps', [
    "Setup: Anchor a long band high (on a rack or door anchor). Kneel facing it, band in both hands, arms up.",
    "Pull: Pull your elbows down to your sides.",
    "Return: Let your arms rise slowly."],
   "Shoulders away from your ears.", "band lat pulldown kneeling form")
ex('single_arm_pulldown', 'Kneeling Single-Arm Pulldown', 'cable', 'pullv', 'pullup', 'reps', [
    "Setup: Single handle on the high pulley. Kneel side-on, arm up holding the handle.",
    "Pull: Pull your elbow down to your ribs.",
    "Return: Let the arm rise slowly. Finish all reps, then switch."],
   "Keep your body still and tall.", "kneeling single arm lat pulldown cable form", sub='machine', sfx=' each arm')

# ----------------------------------------------------------------- PULL (horizontal)
ex('seated_row', 'Seated Cable Row', 'cable', 'pullh', 'cablerow', 'reps', [
    "Setup: Sit tall, feet on the plates, knees soft, handle in both hands, arms straight.",
    "Pull: Pull the handle to your lower ribs, squeezing your shoulder blades together.",
    "Return: Let your arms straighten slowly without rounding forward."],
   "Chest tall - don't rock back.", "seated cable row form beginner", sub='machine')
ex('chest_supported_row', 'Chest-Supported Row Machine', 'machine', 'pullh', 'cablerow', 'reps', [
    "Setup: Adjust the seat so your chest rests on the pad and you can reach the handles with straight arms.",
    "Pull: Pull the handles back, elbows close to your sides, squeezing your shoulder blades.",
    "Return: Return slowly."],
   "The pad does the balancing - just pull.", "chest supported row machine form", sub='machine')
ex('one_arm_row', 'One-Arm Dumbbell Row', 'db', 'pullh', 'cablerow', 'reps', [
    "Setup: One hand and the same-side knee on a bench, back flat. A dumbbell in the other hand, arm hanging.",
    "Pull: Pull the dumbbell to your hip, elbow close to your body.",
    "Lower: Lower slowly. Finish all reps, then switch."],
   "Don't twist - keep your back flat.", "one arm dumbbell row form beginner", sfx=' each arm', sub='free')
ex('incline_row', 'Incline Bench Dumbbell Row', 'db', 'pullh', 'cablerow', 'reps', [
    "Setup: Set a bench to about 30 degrees and lie face down on it with a dumbbell in each hand, arms hanging.",
    "Pull: Row both dumbbells up towards your ribs, squeezing your shoulder blades.",
    "Lower: Lower slowly."],
   "The bench supports your back - lead with your elbows.", "chest supported incline dumbbell row form", sub='free')
ex('band_row', 'Band Row', 'band', 'pullh', 'cablerow', 'reps', [
    "Setup: Loop a band round a post at chest height. Step back until it is tight, arms straight.",
    "Pull: Pull your elbows back, squeezing your shoulder blades.",
    "Return: Return slowly."],
   "No shrugging.", "resistance band row form")

# ----------------------------------------------------------------- SHOULDERS (small)
ex('lateral_raise', 'Dumbbell Lateral Raise', 'db', 'delt', 'raise', 'reps', [
    "Setup: Light dumbbells at your sides, a soft bend in your elbows.",
    "Raise: Lift your arms out to the sides to shoulder height, leading with your elbows.",
    "Lower: Lower slowly."],
   "Light is right - no swinging.", "dumbbell lateral raise form beginner", sub='free')
ex('cable_lateral_raise', 'Single-Arm Cable Lateral Raise', 'cable', 'delt', 'raise', 'reps', [
    "Setup: Handle on a low pulley. Stand side-on, the handle in your far hand across your body.",
    "Raise: Lift your arm out to the side to shoulder height.",
    "Lower: Lower slowly. Finish all reps, then switch."],
   "Elbow leads, hand follows.", "single arm cable lateral raise form", sfx=' each arm', sub='machine')
ex('reverse_fly', 'Bent-Over Reverse Fly', 'db', 'delt', 'raise', 'reps', [
    "Setup: Sit on the end of a bench (or hinge forward) with light dumbbells hanging under your knees.",
    "Raise: Lift your arms out to the sides, squeezing your shoulder blades together.",
    "Lower: Lower slowly."],
   "Very light weights - this is a small muscle.", "seated dumbbell reverse fly form", sub='free')
ex('reverse_pec_deck', 'Reverse Pec Deck', 'machine', 'delt', 'raise', 'reps', [
    "Setup: Sit facing the pad with your chest on it, handles at shoulder height, arms nearly straight.",
    "Open: Sweep your arms out and back, squeezing your shoulder blades.",
    "Return: Return slowly."],
   "Lead with your elbows.", "reverse pec deck machine form", sub='machine')
ex('face_pull', 'Cable Face Pull', 'cable', 'delt', 'cablerow', 'reps', [
    "Setup: Rope on a pulley at face height. Step back, arms straight.",
    "Pull: Pull the rope towards your face, hands going either side of your head, elbows high.",
    "Return: Return slowly."],
   "Great for posture - go light.", "cable face pull form beginner", sub='machine')
ex('band_pull_apart', 'Band Pull-Apart', 'band', 'delt', 'raise', 'reps', [
    "Setup: Hold a light band in front of you at chest height, arms straight.",
    "Pull: Pull the band apart until it touches your chest, squeezing your shoulder blades.",
    "Return: Return slowly."],
   "Straight arms, no shrugging.", "band pull apart form")

# ----------------------------------------------------------------- ARMS
ex('db_curl', 'Dumbbell Biceps Curl', 'db', 'biceps', 'curl', 'reps', [
    "Setup: Stand tall, a dumbbell in each hand, palms forward, elbows tucked at your sides.",
    "Curl: Curl the weights up to your shoulders without moving your elbows.",
    "Lower: Lower slowly (3 seconds)."],
   "Elbows stay pinned - no swinging.", "dumbbell biceps curl form beginner", sub='free')
ex('hammer_curl', 'Hammer Curl', 'db', 'biceps', 'curl', 'reps', [
    "Setup: Stand tall, dumbbells at your sides, palms facing each other.",
    "Curl: Curl up keeping your palms facing in.",
    "Lower: Lower slowly."],
   "Elbows pinned to your sides.", "hammer curl form beginner", sub='free')
ex('cable_curl', 'Cable Biceps Curl', 'cable', 'biceps', 'curl', 'reps', [
    "Setup: Straight or rope handle on the low pulley. Stand close, elbows at your sides.",
    "Curl: Curl the handle to your shoulders.",
    "Lower: Lower slowly."],
   "No leaning back.", "cable biceps curl form", sub='machine')
ex('curl_machine', 'Biceps Curl Machine', 'machine', 'biceps', 'curl', 'reps', [
    "Setup: Adjust the seat so your upper arms rest flat on the pad.",
    "Curl: Curl the handles up to your shoulders.",
    "Lower: Lower slowly without letting the weights drop."],
   "Slow lower.", "biceps curl machine form", sub='machine')
ex('band_curl', 'Band Biceps Curl', 'band', 'biceps', 'curl', 'reps', [
    "Setup: Stand on the middle of a band, hold an end in each hand, elbows at your sides.",
    "Curl: Curl your hands to your shoulders.",
    "Lower: Lower slowly."],
   "Keep your elbows still.", "resistance band biceps curl form")
ex('triceps_pushdown', 'Cable Triceps Pushdown', 'cable', 'triceps', 'press', 'reps', [
    "Setup: Rope or bar on the high pulley. Stand close, elbows tucked at your sides.",
    "Push: Push down until your arms are straight, squeezing the backs of your arms.",
    "Return: Let your hands rise slowly to chest height."],
   "Only your forearms move.", "cable triceps pushdown form beginner", sub='machine')
ex('overhead_tri', 'Dumbbell Overhead Triceps Extension', 'db', 'triceps', 'press', 'reps', [
    "Setup: Hold one dumbbell with both hands overhead, arms straight, elbows close to your ears.",
    "Lower: Bend your elbows to lower the weight behind your head.",
    "Press: Straighten your arms back up."],
   "Keep your elbows pointing forward.", "dumbbell overhead triceps extension form", sub='free')
ex('bench_dip', 'Bench Dip (bent knees)', 'bw', 'triceps', 'press', 'reps', [
    "Setup: Sit on a bench edge, hands beside your hips, then slide your bum off. Knees bent, feet flat.",
    "Lower: Bend your elbows straight back to about 90 degrees.",
    "Press: Press back up until your arms are straight."],
   "Stay close to the bench; stop if your shoulders pinch.", "bench dip bent knees form beginner",
   easy="Do triceps pushdowns instead.")
ex('tri_kickback', 'Triceps Kickback', 'db', 'triceps', 'press', 'reps', [
    "Setup: Hinge forward with a flat back, upper arm tight to your side, elbow bent, dumbbell in hand.",
    "Kick: Straighten your arm behind you.",
    "Return: Bend slowly. Finish all reps, then switch."],
   "Upper arm stays still.", "triceps kickback form beginner", sfx=' each arm', sub='free')
ex('close_pushup', 'Close-Grip Incline Push-Up', 'bw', 'triceps', 'pushup', 'reps', [
    "Setup: Hands on a bench directly under your shoulders, body in one line.",
    "Lower: Lower your chest to the bench, elbows brushing past your ribs.",
    "Press: Push back up."],
   "Elbows stay close.", "close grip incline push up form")

# ----------------------------------------------------------------- CORE (holds, seconds)
ex('forearm_plank', 'Forearm Plank', 'bw', 'corehold', 'core', 'time', [
    "Setup: Forearms on the floor, elbows under your shoulders. Knees down to start, or up on your toes.",
    "Hold: Make one straight line from head to knees or heels. Squeeze your glutes and tummy.",
    "Breathe: Keep breathing slowly. Stop when your hips sag."],
   "Quality beats time - stop when the form goes.", "forearm plank form beginner",
   easy="Hold on your knees.")
ex('high_plank', 'High Plank', 'bw', 'corehold', 'core', 'time', [
    "Setup: Hands under your shoulders, knees down or toes down, arms straight.",
    "Hold: One straight line from head to knees or heels. Squeeze glutes and tummy.",
    "Breathe: Keep breathing steadily."],
   "Push the floor away.", "high plank form beginner", easy="Hold on your knees, or hands on a bench.")
ex('side_plank', 'Side Plank (knees bent)', 'bw', 'corehold', 'core', 'time', [
    "Setup: Lie on your side, forearm on the floor under your shoulder, knees bent.",
    "Lift: Lift your hips until your body is straight from head to knees.",
    "Hold: Hold, then switch sides."],
   "Hips stay high and forward.", "side plank on knees form", easy="Keep your hips lower.",
   hard="Straighten your legs.", sfx=' each side')
ex('bear_hold', 'Bear Hold', 'bw', 'corehold', 'core', 'time', [
    "Setup: On hands and knees, hands under shoulders, knees under hips.",
    "Lift: Tuck your toes and hover your knees about 2 cm off the floor.",
    "Hold: Keep your back flat and breathe."],
   "Flat back like a table.", "bear hold exercise form")
ex('shoulder_taps', 'Plank Shoulder Taps', 'bw', 'corehold', 'core', 'time', [
    "Setup: High plank on your toes (or knees), feet a little wider than hips.",
    "Tap: Lift one hand and tap the opposite shoulder, then switch.",
    "Control: Keep your hips as still as possible."],
   "Wide feet, still hips.", "plank shoulder taps form", easy="Do them from your knees.")

# ----------------------------------------------------------------- CORE (dynamic)
ex('dead_bug', 'Dead Bug', 'bw', 'coredyn', 'deadbug', 'reps', [
    "Setup: Lie on your back, arms straight up, knees bent over your hips.",
    "Lower: Slowly lower the opposite arm and leg towards the floor, lower back pressed into the floor.",
    "Return: Bring them back and switch sides."],
   "Back stays pressed into the floor.", "dead bug exercise form beginner",
   easy="Move only your legs.", sfx=' each side')
ex('bird_dog', 'Bird Dog', 'bw', 'coredyn', 'core', 'reps', [
    "Setup: On hands and knees, back flat.",
    "Reach: Reach one arm forward and the opposite leg back until they're level with your body.",
    "Return: Return and switch sides."],
   "Don't let your hips rotate.", "bird dog exercise form", sfx=' each side')
ex('bicycle_crunch', 'Bicycle Crunch', 'bw', 'coredyn', 'core', 'reps', [
    "Setup: Lie on your back, hands lightly behind your head, knees up.",
    "Twist: Bring one elbow towards the opposite knee while the other leg extends.",
    "Switch: Switch sides in a slow pedalling motion."],
   "Rotate your ribs, don't pull your neck.", "bicycle crunch form beginner",
   easy="Keep both feet on the floor and do slow side-to-side crunches.", sfx=' each side')
ex('reverse_crunch', 'Reverse Crunch', 'bw', 'coredyn', 'core', 'reps', [
    "Setup: Lie on your back, knees bent at 90 degrees over your hips, hands by your sides.",
    "Curl: Curl your hips up off the floor, bringing your knees towards your chest.",
    "Lower: Lower slowly."],
   "Slow lower - no swinging.", "reverse crunch form beginner")
ex('ab_crunch_machine', 'Ab Crunch Machine', 'machine', 'coredyn', 'core', 'reps', [
    "Setup: Sit with the pad against your chest and your feet secured.",
    "Crunch: Curl your ribs towards your hips.",
    "Return: Return slowly."],
   "Exhale as you crunch.", "ab crunch machine form", sub='machine')
ex('cable_crunch', 'Kneeling Cable Crunch', 'cable', 'coredyn', 'core', 'reps', [
    "Setup: Rope on the high pulley, kneel facing it with the rope at your forehead.",
    "Crunch: Curl your ribs down towards your hips.",
    "Return: Return slowly."],
   "Hips stay still - only your tummy moves.", "kneeling cable crunch form", sub='machine')
ex('heel_taps', 'Heel Taps', 'bw', 'coredyn', 'core', 'reps', [
    "Setup: Lie on your back, knees bent, feet flat, a little crunch off the floor.",
    "Reach: Reach one hand to touch your heel, then the other.",
    "Repeat: Alternate sides."],
   "Slow and controlled.", "heel taps abs form", sfx=' each side')
ex('leg_raise_bent', 'Bent-Knee Leg Raise', 'bw', 'coredyn', 'core', 'reps', [
    "Setup: Lie on your back, hands under your hips, knees bent.",
    "Lift: Lift your knees up towards your chest.",
    "Lower: Lower until your feet hover just above the floor."],
   "Lower back stays on the floor.", "bent knee leg raise form beginner")

# ----------------------------------------------------------------- CORE (rotation / anti-rotation)
ex('russian_twist', 'Russian Twist', 'db', 'corerot', 'core', 'reps', [
    "Setup: Sit on the floor, knees bent, feet down (or lifted for harder). Lean back a little holding a dumbbell at your chest.",
    "Twist: Rotate your ribs to one side, then the other.",
    "Control: Keep your chest tall."],
   "Turn your ribs, not just your arms.", "russian twist form beginner", sfx=' each side', sub='free')
ex('pallof_press', 'Pallof Press', 'cable', 'corerot', 'core', 'reps', [
    "Setup: Handle at chest height on a cable (or band round a post). Stand side-on, handle at your chest.",
    "Press: Press your hands straight out, resisting the pull to twist.",
    "Return: Bring them back in. Finish all reps, then switch sides."],
   "Stay square - don't let it turn you.", "pallof press form beginner", sfx=' each side', sub='machine')
ex('woodchop', 'Cable Woodchop', 'cable', 'corerot', 'core', 'reps', [
    "Setup: Handle on a high pulley. Stand side-on, both hands on the handle.",
    "Chop: Pull diagonally down across your body, turning your torso and pivoting your back foot.",
    "Return: Return slowly. Finish all reps, then switch sides."],
   "Turn from your middle, arms stay long.", "cable woodchop form beginner", sfx=' each side', sub='machine')
ex('side_bend', 'Dumbbell Side Bend', 'db', 'corerot', 'core', 'reps', [
    "Setup: Stand tall, one dumbbell in one hand.",
    "Bend: Bend sideways, sliding the weight down your leg.",
    "Return: Squeeze the side of your tummy to come back up."],
   "Slow and smooth - one side at a time.", "dumbbell side bend form", sfx=' each side', sub='free')
ex('standing_oblique', 'Standing Knee-to-Elbow Crunch', 'bw', 'corerot', 'core', 'reps', [
    "Setup: Stand tall, hands behind your head, elbows wide.",
    "Crunch: Lift one knee up and out to the side while bringing the same elbow down to meet it.",
    "Return: Alternate sides."],
   "Slow and controlled - no yanking your neck.", "standing oblique crunch form", sfx=' each side')

# ----------------------------------------------------------------- CARRY (seconds)
ex('farmer_carry', 'Farmer Carry', 'db', 'carry', 'carry', 'time', [
    "Setup: A dumbbell or kettlebell in each hand at your sides, shoulders back, chest tall.",
    "Walk: Walk with short, quick steps, keeping your tummy tight.",
    "Finish: Place the weights down carefully - don't drop them."],
   "Stand tall and don't lean.", "farmer carry form beginner", sub='free')
ex('suitcase_carry', 'Suitcase Carry', 'db', 'carry', 'carry', 'time', [
    "Setup: One heavy-ish dumbbell or kettlebell in one hand, the other arm free.",
    "Walk: Walk without leaning to either side - your tummy keeps you upright.",
    "Switch: Do half the time, then switch hands."],
   "Don't let the weight pull you over.", "suitcase carry form beginner", sub='free')
ex('goblet_carry', 'Goblet Carry', 'kb', 'carry', 'carry', 'time', [
    "Setup: Hold a kettlebell or dumbbell against your chest.",
    "Walk: Walk tall with steady steps.",
    "Finish: Set it down by hinging your hips back."],
   "Elbows in, chest up.", "goblet carry kettlebell form", sub='free')
ex('rack_carry', 'Kettlebell Rack Carry', 'kb', 'carry', 'carry', 'time', [
    "Setup: Hold one kettlebell at your shoulder (rack), elbow tucked.",
    "Walk: Walk tall, not leaning away from the bell.",
    "Switch: Do half the time, then switch arms."],
   "Ribs down, squeeze your glutes.", "kettlebell rack carry form", sub='free')

# ----------------------------------------------------------------- COMBOS
ex('db_squat_press', 'Dumbbell Squat to Press', 'db', ['combo', 'legcombo'], 'squat', 'reps', [
    "Setup: A light dumbbell in each hand at your shoulders, feet shoulder-width.",
    "Squat: Sit down into a squat, chest tall.",
    "Press: As you stand, press the weights overhead. Lower to the shoulders and repeat."],
   "Light weights, smooth rhythm.", "dumbbell squat to press form beginner",
   easy="Do goblet squats.", sub='free')
ex('step_up_press', 'Step-Up and Press', 'db', ['combo', 'legcombo'], 'lunge', 'reps', [
    "Setup: Face a low box, a light dumbbell in each hand at your shoulders.",
    "Step: Step up and press the weights overhead as you stand tall.",
    "Down: Lower the weights and step down. Alternate legs."],
   "Control - no rushing.", "step up and press dumbbell form", sub='free', sfx=' each leg')
ex('rdl_row', 'Romanian Deadlift to Row', 'db', ['combo'], 'hinge', 'reps', [
    "Setup: Stand tall, a dumbbell in each hand.",
    "Hinge: Hinge at the hips with a flat back until the weights are about knee height.",
    "Row: Row both to your ribs, lower, then stand tall."],
   "Flat back the whole time.", "dumbbell romanian deadlift to row form", sub='free')

# the lunge group also feeds the combo slot
for _id in ('reverse_lunge', 'step_up', 'lateral_lunge', 'split_squat'):
    LIB[_id]['groups'].append('legcombo')

# ----------------------------------------------------------------- TABATA PRESETS
def tab(id, name, a, b, lowa, lowb, video):
    ex(id, name, 'bw', 'tabata', 'burpee', 'tabata', [
        "Timer: 8 rounds of 20 seconds hard, 10 seconds rest (4 minutes). Use a phone timer or the gym clock.",
        f"Move A: {a}",
        f"Move B: {b}",
        "Order: A, B, A, B... 8 rounds in total, so 4 rounds of each move.",
        f"Low impact: {lowa} {lowb}"],
       "Hard but doable - you should be able to repeat every round.", video,
       easy="Go at a pace that lets you hold the same effort in round 8 as round 1.")


tab('tab_squat_climber', 'Tabata: Squats + Mountain Climbers',
    "Bodyweight squats - fast but full depth.", "Mountain climbers - hands on the floor or a bench, drive your knees in.",
    "Slow the squats down.", "Step one foot back at a time instead of running.", "tabata squats mountain climbers")
tab('tab_skater_taps', 'Tabata: Skaters + Plank Shoulder Taps',
    "Skaters - hop (or step) side to side, swinging your arms.", "Plank shoulder taps - wide feet, hips still.",
    "Step the skaters instead of hopping.", "Do the taps from your knees.", "tabata skaters plank shoulder taps")
tab('tab_march_pushup', 'Tabata: High Knees + Push-Ups',
    "High knees - drive your knees up and pump your arms.", "Push-ups - from your knees or an incline if needed.",
    "March the high knees.", "Push-ups on a bench.", "tabata high knees push ups")
tab('tab_swing_squat', 'Tabata: Kettlebell Swings + Goblet Squats',
    "Kettlebell swings - hip snap, bell to chest height.", "Goblet squats - same bell held at your chest.",
    "Use a lighter bell.", "Do a kettlebell deadlift instead of the swing.", "tabata kettlebell swing goblet squat")
tab('tab_jacks_lunges', 'Tabata: Jumping Jacks + Reverse Lunges',
    "Jumping jacks - arms overhead, feet wide.", "Reverse lunges - alternate legs, hands on hips.",
    "Step-jacks: step out one foot at a time.", "Keep the lunges shallow.", "tabata jumping jacks reverse lunges")
tab('tab_burpee_bridge', 'Tabata: Step-Back Burpees + Glute Bridges',
    "Step-back burpees - hands down, step feet back, step in, stand. No jump needed.", "Glute bridges - squeeze at the top.",
    "Skip the push-up in the burpee.", "Slow the bridges down.", "tabata step back burpee glute bridge")
tab('tab_bicycle_jacks', 'Tabata: Bicycle Crunches + Plank Jacks',
    "Bicycle crunches - slow twist, elbow to opposite knee.", "Plank jacks - jump (or step) your feet wide and back in from a plank.",
    "Step the plank jacks.", "Plank on your knees.", "tabata bicycle crunches plank jacks")
tab('tab_punch_squat', 'Tabata: Boxing Punches + Squat to Knee Drive',
    "Boxing punches - jab and cross in a squat-ish stance, fast hands.", "Squat then drive one knee up as you stand. Alternate legs.",
    "Keep the punches quick but light.", "Skip the knee drive.", "tabata shadow boxing squat knee drive")

# ----------------------------------------------------------------- CARDIO (steady)
def cardio(id, name, groups, pattern, unit, steps, cue, video, **kw):
    ex(id, name, 'cardio', groups, pattern, unit, steps, cue, video, **kw)


cardio('tread_incline', 'Incline Treadmill Walk', 'steady', 'run', 'steady', [
    "Setup: Start at a brisk walking speed (about 5-6 km/h) and set the incline to 4-8%.",
    "Go: Walk tall, arms swinging, without holding the rails if you can.",
    "Adjust: Make it harder with more incline, not more speed."],
   "You should be able to chat in short sentences.", "incline treadmill walking form beginner", sub='tread')
cardio('tread_jog', 'Treadmill Jog / Walk Mix', 'steady', 'run', 'steady', [
    "Setup: Walk 2 minutes to warm up.",
    "Go: Alternate 2 minutes easy jogging with 1 minute walking. If you're not running yet, just walk briskly on a small incline.",
    "Effort: A pace where you could still talk in short sentences."],
   "Jog slower than you think you need to.", "treadmill walk jog beginner how to", sub='tread')
cardio('bike_steady', 'Stationary Bike', 'steady', 'bike', 'steady', [
    "Setup: Seat at hip height so your knee is slightly bent at the bottom of the pedal stroke.",
    "Go: Pedal at 70-90 rpm with the resistance set so your legs feel the work but you can chat.",
    "Adjust: Add resistance rather than pedalling frantically."],
   "Smooth circles, shoulders relaxed.", "exercise bike how to set up seat beginner", sub='bike')
cardio('xtrainer_steady', 'Cross-Trainer (Elliptical)', 'steady', 'run', 'steady', [
    "Setup: Step on, hold the moving handles and stand tall.",
    "Go: Push and pull with your arms as you stride, resistance at a level where it feels like a steady effort.",
    "Adjust: Try going backwards for a minute now and then."],
   "Tall posture, don't lean on the handles.", "cross trainer elliptical form beginner", sub='cross')
cardio('rower_steady', 'Rowing Machine', 'steady', 'rowerg', 'steady', [
    "Setup: Feet strapped in, shins vertical, arms straight. Damper at 3-5 is plenty.",
    "Drive: Push with your legs first, then lean back slightly, then pull the handle to your lower ribs.",
    "Return: Arms away first, then hinge forward, then bend your knees. Legs-body-arms, then arms-body-legs."],
   "Legs do most of the work.", "rowing machine technique beginner", sub='row')
cardio('stair_steady', 'Stair Climber', 'steady', 'run', 'steady', [
    "Setup: Step on and stand tall, holding the rails lightly (not leaning).",
    "Go: Climb at a steady pace, whole foot on each step.",
    "Adjust: Pick a speed where you can still breathe steadily."],
   "Light fingertips on the rails - don't lean.", "stair climber machine how to use beginner", sub='stairs')

# ----------------------------------------------------------------- CARDIO (intervals)
cardio('bike_intervals', 'Bike Intervals', 'interval', 'bike', 'interval', [
    "Warm-up: 3 minutes easy pedalling, building gradually.",
    "Hard: Raise the resistance and pedal fast and strong for the work time.",
    "Easy: Drop the resistance and spin gently for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes very easy."],
   "Hard rounds should feel like 7-8 out of 10.", "bike interval training beginner", sub='bike')
cardio('tread_intervals', 'Treadmill Intervals', 'interval', 'run', 'interval', [
    "Warm-up: 3 minutes brisk walking.",
    "Hard: For the work time, jog - or walk very fast on a steep incline.",
    "Easy: Walk slowly for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes easy walking."],
   "Hard rounds should feel like 7-8 out of 10.", "treadmill interval workout beginner walk jog", sub='tread')
cardio('rower_intervals', 'Rowing Intervals', 'interval', 'rowerg', 'interval', [
    "Warm-up: 3 minutes easy rowing.",
    "Hard: Row strongly (legs first!) for the work time.",
    "Easy: Row very gently for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes easy."],
   "Strong legs, relaxed arms.", "rowing machine interval workout beginner", sub='row')
cardio('xtrainer_intervals', 'Cross-Trainer Intervals', 'interval', 'run', 'interval', [
    "Warm-up: 3 minutes easy.",
    "Hard: Raise resistance and speed up for the work time.",
    "Easy: Drop to a gentle pace for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes easy."],
   "Hard rounds should feel like 7-8 out of 10.", "elliptical cross trainer interval workout beginner", sub='cross')
cardio('stair_intervals', 'Stair Climber Intervals', 'interval', 'run', 'interval', [
    "Warm-up: 3 minutes easy climbing.",
    "Hard: Speed up for the work time.",
    "Easy: Slow right down for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes easy."],
   "Keep fingertips on the rails - no leaning.", "stair climber interval workout beginner", sub='stairs')
cardio('ski_intervals', 'SkiErg Intervals (if your gym has one)', 'interval', 'rowerg', 'interval', [
    "Warm-up: 3 minutes easy.",
    "Hard: Pull the handles down strongly, hinging at the hips, for the work time.",
    "Easy: Gentle pulls for the rest time. Repeat for the rounds.",
    "Cool-down: 2 minutes easy."],
   "Hips hinge, arms follow.", "skierg technique beginner", sub='ski')

# ----------------------------------------------------------------- CLASS
ex('class_session', 'Your Tabata / HIIT Class', 'class', 'class', 'burpee', 'class', [
    "Go: Join your usual class. Warm up properly first - the class warm-up counts.",
    "Pace: Work hard but stay in control. Scale anything that feels too advanced - lower impact, lighter weights, fewer reps.",
    "Log: Note which class and how hard it felt when you finish."],
   "You can always modify a move - that's smart, not weak.", "how to modify hiit class exercises beginner")
ex('diy_tabata', 'No class: 3 Tabata Blocks', 'bw', 'class', 'burpee', 'class', [
    "Plan: Three Tabata blocks (4 minutes each) with 1 minute rest between.",
    "Block 1: Squats (20 s) + mountain climbers (20 s) - 8 rounds alternating, 10 s rest.",
    "Block 2: High knees or marching (20 s) + push-ups from knees (20 s).",
    "Block 3: Reverse lunges (20 s) + bicycle crunches (20 s).",
    "Low impact: March instead of jogging and step instead of jump."],
   "Hard, not horrible.", "tabata workout at the gym beginner")
ex('diy_circuit', 'No class: Gym Circuit', 'bw', 'class', 'burpee', 'class', [
    "Plan: 5 moves, 40 seconds each with 20 seconds rest. Go round 4 times (about 20 minutes).",
    "Move 1: Goblet squat (light dumbbell).",
    "Move 2: Dumbbell row each side, alternating.",
    "Move 3: Push-ups (knees or incline).",
    "Move 4: Step-ups on a bench.",
    "Move 5: Plank (knees or toes).",
    "Rest: 1 minute between rounds."],
   "Steady effort all the way through.", "gym circuit workout beginner dumbbell")
