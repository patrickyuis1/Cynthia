#!/usr/bin/env python3
"""Builds js/exercise-data.js and js/program-data.js for Fit Daily.
Run:  python3 generate_fit.py
The plan is a 24-week, 7-day repeating pattern (4 core sessions + 1 bonus +
2 easy days). Dates are assigned in the app from each person's start date."""
import json, os
from fitlib import LIB

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js')

PHASES = [
    dict(name='Foundation', focus='Learn the moves and find your starting weights. Easy does it.'),
    dict(name='Build', focus='A little more weight, a little more cardio. Moves feel familiar now.'),
    dict(name='Strength', focus='Heavier, slower, stronger. Fewer reps with real effort.'),
    dict(name='Burn', focus='Shorter rests, more intervals. Your engine is growing.'),
    dict(name='Power', focus='Faster, sharper, more single-leg work. Move well under effort.'),
    dict(name='Peak Fitness', focus='Put it all together. The strongest, fittest version so far.'),
]
for i, p in enumerate(PHASES):
    p['weeks'] = list(range(i * 4 + 1, i * 4 + 5))

SETS = [[2, 2, 3, 2], [3, 3, 3, 2], [3, 3, 4, 3], [3, 3, 3, 2], [3, 4, 4, 3], [3, 4, 4, 3]]
REPS = ['12-15', '10-12', '8-10', '12-15', '8-10', '10-12']
HOLD = [[20, 25, 30, 20], [30, 30, 40, 30], [35, 40, 45, 35], [40, 40, 45, 30], [45, 45, 50, 40], [45, 50, 60, 40]]
MINS = [[15, 18, 20, 15], [20, 20, 25, 18], [25, 25, 30, 20], [20, 22, 25, 18], [25, 28, 30, 22], [30, 30, 30, 25]]
RPE = ['4-5', '5-6', '5-6', '5-6', '6', '6']
INTV = [
    [(5, 30, 90), (6, 30, 90), (6, 30, 75), (5, 30, 90)],
    [(6, 30, 60), (8, 30, 60), (8, 40, 80), (6, 30, 60)],
    [(8, 40, 60), (8, 45, 75), (9, 45, 75), (6, 40, 80)],
    [(8, 30, 30), (10, 30, 30), (10, 40, 40), (8, 30, 45)],
    [(10, 40, 40), (10, 45, 45), (12, 45, 45), (8, 40, 50)],
    [(10, 60, 60), (12, 45, 45), (12, 60, 60), (8, 45, 60)],
]


def rx_strength(p, w): return dict(sets=SETS[p][w], reps=REPS[p])
def rx_time(p, w): return dict(sets=3 if p else 2, secs=HOLD[p][w])
def rx_steady(p, w, scale=1.0): return dict(min=max(10, round(MINS[p][w] * scale)), rpe=RPE[p])
def rx_interval(p, w, scale=1.0):
    r, a, b = INTV[p][w]
    return dict(rounds=max(4, round(r * scale)), work=a, rest=b, rpe='7-8')


# ----------------------------------------------------------------- slot lists (one id per phase)
S = {
    # Monday - legs & glutes
    'mon_squat': ('A1', 'squat', ['box_squat', 'goblet_squat', 'leg_press', 'sumo_squat', 'pause_squat', 'goblet_squat']),
    'mon_glute': ('A2', 'glute', ['glute_bridge', 'hip_thrust', 'frog_pump', 'single_leg_bridge', 'cable_kickback', 'hip_thrust']),
    'mon_hinge': ('B1', 'hinge', ['db_rdl', 'kb_deadlift', 'cable_pullthrough', 'db_rdl', 'kb_swing', 'back_extension']),
    'mon_core': ('B2', 'coredyn', ['dead_bug', 'bird_dog', 'reverse_crunch', 'heel_taps', 'leg_raise_bent', 'cable_crunch']),
    'mon_lunge': ('C1', 'lunge', ['split_squat', 'reverse_lunge', 'step_up', 'lateral_lunge', 'curtsy_lunge', 'walking_lunge']),
    'mon_calf': ('C2', 'calf', ['calf_raise', 'db_calf_raise', 'seated_calf_raise', 'single_calf_raise', 'leg_press_calf', 'db_calf_raise']),
    # Tuesday - upper
    'tue_pushh': ('A1', 'pushh', ['incline_pushup', 'chest_press_machine', 'db_bench_press', 'cable_chest_press', 'incline_db_press', 'pushup']),
    'tue_pullh': ('A2', 'pullh', ['seated_row', 'one_arm_row', 'chest_supported_row', 'incline_row', 'band_row', 'seated_row']),
    'tue_pushv': ('B1', 'pushv', ['db_shoulder_press', 'shoulder_press_machine', 'half_kneel_press', 'db_shoulder_press', 'arnold_press', 'kb_press']),
    'tue_pullv': ('B2', 'pullv', ['lat_pulldown', 'band_pulldown', 'lat_pulldown', 'straight_arm_pulldown', 'assisted_pullup', 'single_arm_pulldown']),
    'tue_delt': ('C1', 'delt', ['lateral_raise', 'face_pull', 'reverse_fly', 'cable_lateral_raise', 'reverse_pec_deck', 'lateral_raise']),
    'tue_arms': ('C2', None, ['triceps_pushdown', 'db_curl', 'overhead_tri', 'hammer_curl', 'bench_dip', 'cable_curl']),
    'tue_hold': ('D1', 'corehold', ['forearm_plank', 'high_plank', 'side_plank', 'bear_hold', 'shoulder_taps', 'forearm_plank']),
    # Wednesday - class day core finisher
    'wed_dyn': ('1', 'coredyn', ['dead_bug', 'heel_taps', 'bicycle_crunch', 'reverse_crunch', 'bird_dog', 'leg_raise_bent']),
    'wed_hold': ('2', 'corehold', ['high_plank', 'side_plank', 'forearm_plank', 'shoulder_taps', 'bear_hold', 'side_plank']),
    # Thursday - full body, dumbbells and kettlebells
    'thu_squat': ('A1', 'squat', ['pause_squat', 'sumo_squat', 'goblet_squat', 'box_squat', 'goblet_squat', 'sumo_squat']),
    'thu_pushh': ('A2', 'pushh', ['knee_pushup', 'incline_pushup', 'db_floor_press', 'pushup', 'db_floor_press', 'incline_db_press']),
    'thu_hinge': ('B1', 'hinge', ['kb_deadlift', 'db_rdl', 'kb_deadlift', 'kb_swing', 'db_rdl', 'kb_swing']),
    'thu_pullh': ('B2', 'pullh', ['one_arm_row', 'band_row', 'one_arm_row', 'seated_row', 'incline_row', 'chest_supported_row']),
    'thu_combo': ('C1', 'legcombo', ['reverse_lunge', 'step_up', 'db_squat_press', 'rdl_row', 'step_up_press', 'db_squat_press']),
    'thu_core': ('C2', 'corerot', ['pallof_press', 'standing_oblique', 'russian_twist', 'woodchop', 'side_bend', 'pallof_press']),
    'thu_tabata': ('Finisher', 'tabata', ['tab_squat_climber', 'tab_skater_taps', 'tab_march_pushup', 'tab_swing_squat', 'tab_jacks_lunges', 'tab_burpee_bridge']),
    # Friday - cardio & core (bonus)
    'fri_carry': ('A', 'carry', ['farmer_carry', 'suitcase_carry', 'goblet_carry', 'farmer_carry', 'rack_carry', 'suitcase_carry']),
    'fri_hold': ('B1', 'corehold', ['side_plank', 'forearm_plank', 'bear_hold', 'high_plank', 'shoulder_taps', 'bear_hold']),
    'fri_dyn': ('B2', 'coredyn', ['bird_dog', 'dead_bug', 'reverse_crunch', 'bicycle_crunch', 'heel_taps', 'ab_crunch_machine']),
    'fri_rot': ('B3', 'corerot', ['standing_oblique', 'russian_twist', 'pallof_press', 'side_bend', 'woodchop', 'russian_twist']),
}
CARD = {
    'mon': ('steady', ['tread_incline', 'bike_steady', 'xtrainer_steady', 'rower_steady', 'stair_steady', 'tread_jog']),
    'tue': ('interval', ['bike_intervals', 'xtrainer_intervals', 'rower_intervals', 'tread_intervals', 'stair_intervals', 'bike_intervals']),
    'thu': ('steady', ['bike_steady', 'xtrainer_steady', 'tread_incline', 'stair_steady', 'tread_jog', 'rower_steady']),
    'fri': ('interval', ['tread_intervals', 'rower_intervals', 'bike_intervals', 'xtrainer_intervals', 'stair_intervals', 'rower_intervals']),
}
ARMS_GROUP = ['triceps', 'biceps', 'triceps', 'biceps', 'triceps', 'biceps']

for k, (_, g, ids) in S.items():
    for i in ids:
        assert i in LIB, (k, i)
for k, (_, ids) in CARD.items():
    for i in ids:
        assert i in LIB, (k, i)


# ----------------------------------------------------------------- block builders
def lines(*a): return '\n'.join(a)


def warmup(minutes=6):
    return dict(name='Warm-Up', pattern='walk', prescription=f'{minutes} min', routine='gymWarmup',
                detail=lines("Start: Easy walk or gentle cardio to get warm.",
                             "Mobilise: Hips, shoulders and back with the warm-up moves (tap Show the moves).",
                             "Prime: A few light practice reps of today's first exercise."),
                cue='You should feel warm, not tired.')


def cooldown():
    return dict(name='Cool-Down', pattern='walk', prescription='5 min', routine='cooldown',
                detail=lines("Walk: 2 minutes of easy walking to bring your heart rate down.",
                             "Stretch: Hold each stretch about 30 seconds (tap Show the moves).",
                             "Breathe: Finish with 5 slow breaths."),
                cue='Slow breaths - this is where you recover.')


def note(name, *ls):
    return dict(name=name, pattern='rest', prescription='', detail=lines(*ls))


def blk(slot, p, w, kind, tagprefix=''):
    tag, grp, ids = slot
    rx = rx_time(p, w) if kind == 'time' else rx_strength(p, w)
    return dict(ex=ids[p], grp=grp, tag=tag, rx=rx)


def strength_day(p, w, pairs_note, slots, cardio_key, cardio_scale, extra_after=None, tabata=None):
    blocks = [warmup(), pairs_note]
    for s in slots:
        slot = S[s]
        kind = 'time' if LIB[slot[2][p]]['unit'] == 'time' else 'reps'
        b = blk(slot, p, w, kind)
        if slot[1] is None:
            b['grp'] = ARMS_GROUP[p]
        blocks.append(b)
    if tabata:
        slot = S[tabata]
        blocks.append(dict(ex=slot[2][p], grp='tabata', tag='Finisher', rx={}))
    kind, ids = CARD[cardio_key]
    rx = rx_steady(p, w, cardio_scale) if kind == 'steady' else rx_interval(p, w, cardio_scale)
    blocks.append(dict(ex=ids[p], grp=kind, tag='Cardio', rx=rx))
    blocks.append(cooldown())
    return blocks


PAIR_NOTE = lambda extra='': note(
    'How today works',
    "Order: Warm-up, then three pairs of exercises (A, B, C), then cardio, then cool-down.",
    "Pairs: Do A1, rest about 30 seconds, do A2, rest about 30 seconds. Repeat for all sets, then move to B.",
    "Weights: Pick a weight where the last 2 reps feel tough but your form stays clean. Write it down - beating last week's number is the goal.",
    "Busy machine? Tap Swap exercise under any exercise for a similar one." + (' ' + extra if extra else ''))


def build_week(n):
    p, w = (n - 1) // 4, (n - 1) % 4
    recharge = (w == 3)
    pre = 'Recharge week - lighter. ' if recharge else ''
    days = []

    days.append(dict(
        sessionType='gym', title='Legs & Glutes', subtitle=pre + 'Squat, hinge, lunge, glutes and calves, then steady cardio.',
        blocks=strength_day(p, w, PAIR_NOTE(), ['mon_squat', 'mon_glute', 'mon_hinge', 'mon_core', 'mon_lunge', 'mon_calf'], 'mon', 1.0)))
    days.append(dict(
        sessionType='gym', title='Upper Body', subtitle=pre + 'Push, pull, shoulders and arms, then intervals.',
        blocks=strength_day(p, w, PAIR_NOTE(), ['tue_pushh', 'tue_pullh', 'tue_pushv', 'tue_pullv', 'tue_delt', 'tue_arms', 'tue_hold'], 'tue', 0.7)))

    # Wednesday: class day
    wd = S['wed_dyn'], S['wed_hold']
    cls = dict(ex='class_session', grp='class', tag='Class', rx=dict(min=45))
    days.append(dict(
        sessionType='class', title='Class Day', subtitle=pre + 'Your Tabata or HIIT class, plus a quick core finisher.',
        blocks=[warmup(5),
                note('How today works',
                     "Class: Go to your usual Tabata or HIIT class. Tick it off and note how hard it felt.",
                     "No class today? Tap Swap exercise on the class to get a workout you can do on your own.",
                     "Core: Finish with the two core moves below, then cool down."),
                cls,
                dict(ex=wd[0][2][p], grp='coredyn', tag='Core 1', rx=rx_strength(p, w)),
                dict(ex=wd[1][2][p], grp='corehold', tag='Core 2', rx=rx_time(p, w)),
                cooldown()]))

    days.append(dict(
        sessionType='gym', title='Full Body + Tabata', subtitle=pre + 'Dumbbells and kettlebells, a 4-minute Tabata, then easy cardio.',
        blocks=strength_day(p, w, PAIR_NOTE("The Tabata is 4 minutes: 20 seconds hard, 10 seconds rest, 8 rounds."),
                            ['thu_squat', 'thu_pushh', 'thu_hinge', 'thu_pullh', 'thu_combo', 'thu_core'], 'thu', 0.75, tabata='thu_tabata')))

    # Friday: bonus cardio & core
    fb = [warmup(), note('How today works',
                         "Bonus day: Your fifth session is optional. Do it if you have the energy - skipping it won't hurt your streak.",
                         "Order: Cardio intervals first while you're fresh, then a carry and a short core circuit.",
                         "Core circuit: Do B1, B2 and B3 one after another with 20 seconds' rest, then repeat for the sets.")]
    fb.append(dict(ex=CARD['fri'][1][p], grp='interval', tag='Cardio', rx=rx_interval(p, w, 1.0)))
    fb.append(dict(ex=S['fri_carry'][2][p], grp='carry', tag='A', rx=dict(sets=3, secs=HOLD[p][w])))
    for k in ('fri_hold', 'fri_dyn', 'fri_rot'):
        slot = S[k]
        kind = 'time' if LIB[slot[2][p]]['unit'] == 'time' else 'reps'
        fb.append(blk(slot, p, w, kind))
    fb.append(cooldown())
    days.append(dict(sessionType='run', optional=True, title='Cardio & Core (bonus)',
                     subtitle=pre + 'Optional fifth session: intervals, a carry and a core circuit.', blocks=fb))

    days.append(dict(sessionType='rest', optional=True, title='Easy Movement', subtitle='Gentle day - move, but keep it relaxed.',
                     blocks=[dict(name='Easy movement day', pattern='rest', prescription='20-45 min',
                                  detail=lines("Walk: A relaxed 20-45 minute walk, outdoors if you can.",
                                               "Stretch: Run through the reset routine (tap below) if you feel stiff.",
                                               "Optional: A gentle swim, yoga or an easy cycle also counts."),
                                  cue="If you're really tired, a full rest is fine too.")]))
    days.append(dict(sessionType='rest', optional=True, title='Rest Day', subtitle='Recovery is when you get stronger.',
                     blocks=[dict(name='Rest day', pattern='rest', prescription='',
                                  detail=lines("Rest: Put your feet up - no training today.",
                                               "Eat: Protein at every meal and plenty of water.",
                                               "Sleep: Aim for 7-9 hours tonight."),
                                  cue='Rest is part of the plan, not a day off from it.')]))
    return dict(weekNum=n, phase=PHASES[p]['name'], days=days)


weeks = [build_week(n) for n in range(1, 25)]

# --- sanity: every ex id exists; no duplicate exercise within a day (class day uses core only)
for wk in weeks:
    for d in wk['days']:
        seen = set()
        for b in d['blocks']:
            if 'ex' in b:
                assert b['ex'] in LIB, b
                assert b['ex'] not in seen, (wk['weekNum'], d['title'], b['ex'])
                seen.add(b['ex'])

PROGRAM = dict(weeks=weeks, phases=PHASES, totalWeeks=len(weeks))

with open(os.path.join(OUT, 'exercise-data.js'), 'w') as f:
    f.write('// Generated by generate_fit.py - edit fitlib.py, then re-run.\nconst EXLIB = ')
    json.dump(LIB, f, separators=(',', ':'))
    f.write(';\n')
with open(os.path.join(OUT, 'program-data.js'), 'w') as f:
    f.write('// Generated by generate_fit.py - edit it, then re-run.\nconst PROGRAM = ')
    json.dump(PROGRAM, f, separators=(',', ':'))
    f.write(';\n')
print('exercises:', len(LIB), 'weeks:', len(weeks))

# The app only loads files that share one version number, so bump it here.
import re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, 'sw.js')) as f:
    NEXT = 'v%d' % (int(re.search(r"const BUILD = 'v(\d+)'", f.read()).group(1)) + 1)
subprocess.run([sys.executable, os.path.join(HERE, 'stamp.py'), NEXT], check=True)
