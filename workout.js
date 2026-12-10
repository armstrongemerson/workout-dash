// =============================================================
//  YOUR WORKOUTS LIVE HERE  ✏️
//  This is the only file you need to change to make new circuits.
//
//  work      = seconds of exercise
//  rest      = seconds of rest between exercises
//  roundRest = seconds of rest between rounds
//  rounds    = how many times through the list
//  gif       = picture file in the "gifs" folder (.gif or .svg)
//  cues      = short coaching reminders shown on screen
//
//  mode: "reps" workouts use these instead of work/rest:
//  reps      = how many (add unit: "per leg" or "per side" if needed)
//  seconds   = a timed hold, like a wall sit (add perSide: true for both sides)
//  group     = which section of the menu it shows up in
//  equipment = what she needs (leave [] for "No equipment")
//  finish    = (optional) message on the "Great work" screen
//
//  mode: "cards" = Card Deck Challenge game:
//  minutes   = how long the game lasts
//  Each exercise is one card. Give it reps (or seconds). free: true = a free pass card.
//
//  Tip: copy a whole { ... } block, paste it, and change the words.
//  Keep the commas between blocks!
// =============================================================

const WORKOUTS = [
  // ---------- Speed & agility ----------
  {
    name: "Speed Ladder",
    group: "Speed & agility",
    equipment: ["Agility ladder", "Cone"],
    mode: "turns",      // "turns" = no clock; tap "Next drill" when everyone's done
    how: "Partners take turns",
    note: "Quiet feet, eyes up. Clean feet beat fast feet. Jog back to the line after each turn.",
    exercises: [
      { name: "One Foot in Each Box",  gif: "gifs/ladder-quick-feet.svg",     turns: 2, cues: ["Go when your partner reaches the end"], why: "Quick first step" },
      { name: "Two Feet in Each Box",  gif: "gifs/ladder-two-in.svg",         turns: 2, cues: ["Both feet in every box", "Pump your arms"], why: "Fast, light feet" },
      { name: "Lateral Shuffle",       gif: "gifs/ladder-lateral-two-in.svg", turns: 2, turnsNote: "each direction", cues: ["Face sideways", "Go left, then right"], why: "Moving to ground balls" },
      { name: "Icky Shuffle",          gif: "gifs/ladder-icky-shuffle.svg",   turns: 2, cues: ["In, in, out", "Switch sides every box"], why: "Footwork and rhythm" },
      { name: "In & Outs",             gif: "gifs/ladder-in-outs.svg",        turns: 2, cues: ["Jump in together, jump out wide", "Quiet landings"] },
      { name: "Lateral In-In-Out-Out", gif: "gifs/ladder-lateral-in-out.svg", turns: 2, cues: ["Stand beside the ladder", "In, in, back, back"], why: "Quick feet for fielding and base running" },
      { name: "Ladder + Sprint",       gif: "gifs/ladder-sprint.svg",         turns: 2, cues: ["Run the ladder", "Sprint to the cone 5 yards past it"], why: "First step into a sprint, like running out a hit" }
    ]
  },
  {
    name: "Cone Agility",
    group: "Speed & agility",
    equipment: ["Cones"],
    // Everyone does the same drill: run it, jog back to the end of your line, repeat.
    work: 30,           // 30 seconds of drills (full speed, so keep it short)
    rest: 30,           // 30 seconds to recover and read the next drill
    roundRest: 60,      // 1 minute water break between rounds
    rounds: 3,          // about 12 minutes
    exercises: [
      { name: "Zig-Zag",        gif: "gifs/cones-zig-zag.svg",  cues: ["Sprint cone to cone", "Plant your outside foot and cut"], why: "Solid = sprint · dashed = shuffle · dots = backpedal" },
      { name: "5-10-5 Shuttle", gif: "gifs/cones-5-10-5.svg",   cues: ["Start in the middle", "Touch the line each time"] },
      { name: "T-Drill",        gif: "gifs/cones-t-drill.svg",  cues: ["Sprint up, shuffle left and right", "Backpedal home"], why: "Infield range: forward, side and back" },
      { name: "Box Drill",      gif: "gifs/cones-box.svg",      cues: ["Sprint, shuffle, backpedal, shuffle", "Stay low at the corners"] },
      { name: "Figure 8",       gif: "gifs/cones-figure-8.svg", cues: ["Run tight around the cones", "Lean into the turn"], why: "Practice for rounding the bases" },
      { name: "Star Drill",     gif: "gifs/cones-star.svg",     cues: ["Sprint out, backpedal back", "Hit all 4 cones"] }
    ]
  },
  // ---------- Strength circuits ----------
  {
    name: "Strength Circuit 1",
    group: "Strength circuits",
    equipment: ["Kettlebell", "Med ball", "Partner"],
    note: "Both girls go at the same time. Water break, then repeat if time allows.",
    work: 40,           // 40 seconds of work
    rest: 20,           // 20 seconds to rest and switch
    roundRest: 90,      // 90-second water break
    rounds: 2,          // second round if time allows (tap Reset to stop early)
    exercises: [
      { name: "Goblet Squats",            gif: "gifs/goblet-squats.svg",        cues: ["Own light kettlebell (8–15 lbs)", "Sit back, chest up"] },
      { name: "Coach Em's Push-Ups",      gif: "gifs/hand-release-push-ups.svg", cues: ["Hand-release push-ups", "Chest to the floor, lift hands, push up", "Good form beats more reps"] },
      { name: "Rotational Med Ball Toss", gif: "gifs/med-ball-toss.svg",        cues: ["Stand sideways, toss like a swing", "Switch sides halfway"] },
      { name: "Burpees",                  gif: "gifs/burpees.svg",              cues: ["Chest to the ground every rep", "Jump both feet back and forward together", "Keep a steady pace"] },
      { name: "Kettlebell Deadlifts",     gif: "gifs/kettlebell-deadlifts.svg", cues: ["Flat back, push hips back", "Stand tall"] },
      { name: "Med Ball Slams",           gif: "gifs/med-ball-slams.svg",       cues: ["Lift overhead, slam to the ground", "Both girls face the same direction"] }
    ]
  },
  {
    name: "Strength Circuit 2",
    group: "Strength circuits",
    equipment: ["Jump rope", "Kettlebell", "Bands"],
    mode: "stations",   // "stations" = everyone works at once, then rotates to the next number
    work: 40,           // 40 seconds of work
    rest: 20,           // 20 seconds to rotate
    roundRest: 20,      // also 20 seconds to rotate between laps
    rounds: 2,          // go around twice (about 12 minutes)
    exercises: [
      { name: "Jump Rope",             gif: "gifs/jump-rope.svg",            cues: ["Stay in place, steady rhythm", "No room? Do \"air rope\""] },
      { name: "Goblet Squats",         gif: "gifs/goblet-squats.svg",        cues: ["Bell at chest", "Sit back, chest up"] },
      { name: "Band Rows",             gif: "gifs/band-rows.svg",            cues: ["Stand on the band, flat back", "Pull handles to hips"], why: "Builds the back that protects throwing arms" },
      { name: "Coach Em's Push-Ups",   gif: "gifs/hand-release-push-ups.svg", cues: ["Hand-release push-ups", "Chest down, lift hands, push up"] },
      { name: "Kettlebell Deadlifts",  gif: "gifs/kettlebell-deadlifts.svg", cues: ["Push hips back, flat back", "Stand tall"], why: "Hip power for hitting and throwing" },
      { name: "Band Pull-Aparts",      gif: "gifs/band-pull-aparts.svg",     cues: ["Straight arms at chest height", "Squeeze shoulder blades"], why: "Arm care" }
    ]
  },
  {
    name: "Full Body Blast",
    group: "Strength circuits",
    equipment: [],
    work: 40,
    rest: 20,
    roundRest: 60,
    rounds: 3,
    exercises: [
      { name: "Jumping Jacks",     gif: "gifs/jumping-jacks.svg",     cues: ["Arms all the way up", "Land soft"] },
      { name: "Squats",            gif: "gifs/squats.svg",            cues: ["Chest up", "Sit back like a chair"] },
      { name: "High Knees",        gif: "gifs/high-knees.svg",        cues: ["Knees to hip height", "Pump your arms"] },
      { name: "Coach Em's Push-Ups", gif: "gifs/hand-release-push-ups.svg", cues: ["Hand-release push-ups", "Straight line head to heels"] },
      { name: "Lunges",            gif: "gifs/lunges.svg",            cues: ["Front knee over ankle", "Switch legs each rep"] },
      { name: "Mountain Climbers", gif: "gifs/mountain-climbers.svg", cues: ["Hips low", "Drive knees to chest"] }
    ]
  },
  // ---------- Do at home workouts ----------
  {
    name: "Strong Legs",
    group: "Do at home workouts",
    equipment: [],
    mode: "reps",       // "reps" = tap Next after each move; holds and rest use the timer
    note: "Done with 3 rounds and still have energy? Do the whole workout again!",
    finish: "Still have energy? Tap Again and do the whole workout one more time!",
    rounds: 3,          // 3 rounds
    roundRest: 60,      // rest 1 minute between rounds
    exercises: [
      { name: "Bodyweight Squats", gif: "gifs/squats.svg",        reps: 15, cues: ["Chest up", "Sit back like a chair"] },
      { name: "Lunges",            gif: "gifs/lunges.svg",        reps: 10, unit: "per leg", cues: ["Front knee over ankle", "Switch legs"] },
      { name: "Jump Squats",       gif: "gifs/jump-squats.svg",   reps: 10, cues: ["Squat, then jump", "Land soft"] },
      { name: "Wall Sit",          gif: "gifs/wall-sit.svg",      seconds: 30, cues: ["Back flat on the wall", "Knees at 90°"] },
      { name: "Glute Bridges",     gif: "gifs/glute-bridges.svg", reps: 10, cues: ["Lie on your back", "Push hips up, squeeze"] }
    ]
  },
  {
    name: "Six Pack Builder",
    group: "Do at home workouts",
    equipment: [],
    mode: "reps",
    note: "A strong core = a faster swing and harder throws. Done with 3 rounds and still have energy? Do the whole workout again!",
    finish: "Still have energy? Tap Again and do the whole workout one more time!",
    rounds: 3,
    roundRest: 60,
    exercises: [
      { name: "Plank",             gif: "gifs/plank.svg",             seconds: 45, cues: ["Straight line, tight belly", "Squeeze your glutes"] },
      { name: "Dead Bugs",         gif: "gifs/dead-bugs.svg",         reps: 12, unit: "per side", cues: ["Low back stays on the floor", "Reach opposite arm and leg out"] },
      { name: "Bicycle Crunches",  gif: "gifs/bicycle-crunches.svg",  reps: 15, unit: "per side", cues: ["Elbow to the opposite knee", "Slow and controlled"] },
      { name: "Russian Twists",    gif: "gifs/russian-twists.svg",    reps: 15, unit: "per side", cues: ["Lean back, feet up if you can", "Turn your shoulders, not just your arms"], why: "Same twist as your swing" },
      { name: "Side Plank",        gif: "gifs/side-plank.svg",        seconds: 30, perSide: true, cues: ["Hips up", "Switch sides at the beep"] },
      { name: "Leg Raises",        gif: "gifs/leg-raises.svg",        reps: 12, cues: ["Legs straight, lower slowly", "Low back stays down"] },
      { name: "Mountain Climbers", gif: "gifs/mountain-climbers.svg", reps: 20, unit: "per leg", cues: ["Hips low", "Drive knees to chest, fast"] },
      { name: "Superman Holds",    gif: "gifs/superman.svg",          reps: 12, cues: ["Lie on your stomach", "Lift arms and legs, hold 2 seconds"] }
    ]
  },
  {
    name: "Strong Arms",
    group: "Do at home workouts",
    equipment: ["Sturdy chair or couch"],
    mode: "reps",
    note: "Strong arms and shoulders = harder throws and healthy arms. Done with 3 rounds and still have energy? Do the whole workout again!",
    finish: "Still have energy? Tap Again and do the whole workout one more time!",
    rounds: 3,
    roundRest: 60,
    exercises: [
      { name: "Inchworms",           gif: "gifs/inchworms.svg",             reps: 6, cues: ["Bend over, walk hands out to a plank", "Walk hands back, stand up"] },
      { name: "Coach Em's Push-Ups", gif: "gifs/hand-release-push-ups.svg", reps: 12, cues: ["Hand-release push-ups", "Chest to the floor, lift hands, push up"] },
      { name: "Pike Push-Ups",       gif: "gifs/pike-push-ups.svg",         reps: 8, cues: ["Hips high, body like an upside-down V", "Lower your head toward the floor, push up"], why: "Shoulder strength for overhead throws" },
      { name: "Chair Dips",          gif: "gifs/chair-dips.svg",            reps: 12, cues: ["Hands on the edge of a sturdy chair", "Bend elbows straight back, push up"] },
      { name: "Shoulder Taps",       gif: "gifs/plank-shoulder-taps.svg",   reps: 12, unit: "per side", cues: ["High plank, feet wide", "Tap the other shoulder, hips still"] },
      { name: "Plank Up-Downs",      gif: "gifs/plank-up-downs.svg",        reps: 10, cues: ["Elbows down, then hands up", "Keep hips from rocking"] },
      { name: "Y-T-W Raises",        gif: "gifs/y-t-w-raises.svg",          reps: 10, cues: ["Lie on your belly, thumbs up", "Make a Y, then T, then W"], why: "Arm care for throwers" },
      { name: "Bear Crawl",          gif: "gifs/bear-crawl.svg",            reps: 10, unit: "each way", cues: ["Steps forward, then back", "Knees hover off the floor, back flat"] }
    ]
  },
  {
    name: "Quick Feet and Conditioning",
    group: "Do at home workouts",
    equipment: [],
    note: "Done with 4 rounds and still have energy? Do the whole workout again!",
    finish: "Still have energy? Tap Again and do the whole workout one more time!",
    work: 30,           // 30 seconds of work
    rest: 30,           // 30 seconds of rest
    roundRest: 30,      // 30 seconds between rounds too
    rounds: 4,          // 4 rounds
    exercises: [
      { name: "High Knees",         gif: "gifs/high-knees.svg",        cues: ["Knees to hip height", "Pump your arms"] },
      { name: "Burpees",            gif: "gifs/burpees.svg",           cues: ["Chest to the ground every rep", "Jump both feet back and forward together"] },
      { name: "Skater Hops",        gif: "gifs/skater-hops.svg",       cues: ["Hop side to side", "Land on one foot, stay low"] },
      { name: "Mountain Climbers",  gif: "gifs/mountain-climbers.svg", cues: ["Hips low", "Drive knees to chest"] },
      { name: "Fast Feet",          gif: "gifs/fast-feet.svg",         cues: ["Quick tiny steps in place", "Ready position, stay low"] }
    ]
  },
  // ---------- Workout games ----------
  {
    name: "Card Deck Challenge",
    group: "Workout games",
    equipment: [],
    mode: "cards",
    minutes: 10,        // 10-minute game
    note: "Tap to flip a card, do what it says, then flip the next one. How many cards can you get through?",
    exercises: [
      { name: "Squats",              gif: "gifs/squats.svg",                reps: 15, cues: ["Chest up", "Sit back like a chair"] },
      { name: "Coach Em's Push-Ups", gif: "gifs/hand-release-push-ups.svg", reps: 10, cues: ["Hand-release push-ups", "Chest to the floor, lift hands, push up"] },
      { name: "Lunges",              gif: "gifs/lunges.svg",                reps: 10, unit: "per leg", cues: ["Front knee over ankle", "Switch legs"] },
      { name: "Burpees",             gif: "gifs/burpees.svg",               reps: 8,  cues: ["Chest to the ground every rep", "Jump both feet back and forward together"] },
      { name: "Jump Squats",         gif: "gifs/jump-squats.svg",           reps: 10, cues: ["Squat, then jump", "Land soft"] },
      { name: "Mountain Climbers",   gif: "gifs/mountain-climbers.svg",     reps: 20, unit: "per leg", cues: ["Hips low", "Drive knees to chest, fast"] },
      { name: "Plank",               gif: "gifs/plank.svg",                 seconds: 45, cues: ["Straight line, tight belly", "Count it out loud"] },
      { name: "Bicycle Crunches",    gif: "gifs/bicycle-crunches.svg",      reps: 15, unit: "per side", cues: ["Elbow to the opposite knee", "Slow and controlled"] },
      { name: "Russian Twists",      gif: "gifs/russian-twists.svg",        reps: 15, unit: "per side", cues: ["Lean back, feet up if you can", "Turn your shoulders"] },
      { name: "Shoulder Taps",       gif: "gifs/plank-shoulder-taps.svg",   reps: 12, unit: "per side", cues: ["High plank, feet wide", "Hips still"] },
      { name: "Glute Bridges",       gif: "gifs/glute-bridges.svg",         reps: 15, cues: ["Push hips up", "Squeeze at the top"] },
      { name: "Skater Hops",         gif: "gifs/skater-hops.svg",           reps: 10, unit: "per side", cues: ["Hop side to side", "Land on one foot, stay low"] },
      { name: "Superman Holds",      gif: "gifs/superman.svg",              reps: 12, cues: ["Lift arms and legs", "Hold 2 seconds each"] },
      { name: "Plank Up-Downs",      gif: "gifs/plank-up-downs.svg",        reps: 10, cues: ["Elbows down, then hands up", "Keep hips from rocking"] },
      { name: "Wall Sit",            gif: "gifs/wall-sit.svg",              seconds: 45, cues: ["Back flat on the wall", "Knees at 90°"] },
      { name: "High Knees",          gif: "gifs/high-knees.svg",            reps: 30, cues: ["Knees to hip height", "Pump your arms"] },
      { name: "Inchworms",           gif: "gifs/inchworms.svg",             reps: 6,  cues: ["Walk hands out to a plank", "Walk back, stand up"] },
      { name: "Leg Raises",          gif: "gifs/leg-raises.svg",            reps: 12, cues: ["Legs straight, lower slowly", "Low back stays down"] },
      { name: "Jumping Jacks",       gif: "gifs/jumping-jacks.svg",         reps: 30, cues: ["Arms all the way up", "Land soft"] },
      { name: "Free Pass!",          gif: "gifs/card-deck.svg",             free: true, cues: ["Grab some water", "Then flip the next card"] }
    ]
  }
];
