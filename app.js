(function(){
  'use strict';
  /* render/tick extension points (foundation §8.3): push a renderer at its
     definition site — RENDER_HOOKS.push(renderX) — and renderAll runs it
     (isolated by safe) after the built-in list; TICK_HOOKS ride the 30s
     clock tick the same way. */
  var RENDER_HOOKS=[],TICK_HOOKS=[];

  /* ================= schedule ================= */
  var TAPER_START = new Date(2026,6,12); // Jul 12 2026
  var COARSE_RUNGS = [
    {days:2, cap:22, capText:"22", sessionMax:4, spacingH:3,
     rule:"Max 4 hits/session · 3h between sessions",
     desc:"A quarter down from the ~30 baseline. The cut is real but holdable — the point is proving the count works.",
     goals:["Day one on a ceiling. Don't chase perfect — just land under 22 and prove the count is real.",
            "Hold 22 a second day. It should already feel routine — that's the ceiling doing its job."],
     plans:[
       {w:['8a','11a','2p','5p','8p','11p'],
        note:'Six windows fit a 3-hour rhythm. At 4 hits a window that’s 24 of room — the 22 cap means at least one window runs short.',
        do:['Log every hit the moment it happens. Today is about making the count real, not about being perfect.',
            'Keep each sitting inside its window: up to 4 hits, ~30 minutes, then closed until the next one.',
            'A skipped window doesn’t bank — its hits are gone, and the next window still waits the full 3 hours.']},
       {w:['8a','11a','2p','5p','8p','11p'],
        note:'Same six windows as yesterday — repetition is the point today.',
        do:['Run yesterday’s shape again and let it feel routine. Boring is the win.',
            'Notice which window you needed least — that’s the one tomorrow deletes.',
            'By tonight you’ll have held the ceiling twice. That’s the proof the structure works.']}],
     fineClose:{goal:"Hold 22 a second day — it should already feel routine. The next step down is 3, not 6.",
       plan:{w:['8a','11a','2p','5p','8p','11p'],
        note:'Same six windows as yesterday — repetition is the point today.',
        do:['Run yesterday’s shape again and let it feel routine. Boring is the win.',
            'Tomorrow the ceiling goes to 19 and the gap to 3½h. Every window survives — the cut is small on purpose.',
            'By tonight you’ll have held the ceiling twice. That’s the proof the structure works.']}},
     why:"The clinical review's core finding: slow, stepped reduction over weeks lowers the odds and severity of withdrawal.",
     ref:"taper"},
    {days:2, cap:16, capText:"16", sessionMax:4, spacingH:[3.5,4],
     rule:"Max 4 hits/session · gap widens daily: 3½h, then 4h",
     desc:"Cut the most mindless session of the day — the one that happens because it's just the time. The space between sessions starts stretching every day from here.",
     goals:["Cut the most mindless session — the one that fires just because it's the time. Ceiling drops to 16.",
            "Hold 16, but stretch the gap to 4h. Same ceiling, more space between windows."],
     plans:[
       {w:['10a','1:30p','5p','8:30p'],
        note:'Four windows × 4 hits is exactly the 16 cap — no slack anywhere.',
        do:['The most mindless window from the last two days is gone. Don’t replace it — let the gap stand.',
            'Push the first window to 10 a.m. even if the morning argues. Mornings are where the taper is won.',
            'Every window is exactly the cap now: 4 in each, none spare.']},
       {w:['10a','2p','6p','10p'],
        note:'Same four windows, pushed to 4 hours apart — the space between them is the change today.',
        do:['The ceiling holds at 16; the gap does the moving. Feel the extra half hour and let it pass.',
            'An urge between windows is the 20-minute rule’s job — set the timer instead of watching the clock.',
            'Tomorrow is the halfway cut to 12. Decide tonight which daytime window survives.']}],
     fineClose:{goal:"Hold 16, gap out to 4h. Next is 14, not 12 — half the drop, and every window still fits.",
       plan:{w:['10a','2p','6p','10p'],
        note:'Same four windows, pushed to 4 hours apart — the space between them is the change today.',
        do:['The ceiling holds at 16; the gap does the moving. Feel the extra half hour and let it pass.',
            'An urge between windows is the 20-minute rule’s job — set the timer instead of watching the clock.',
            'Tomorrow is 14 and the gap steps to 5h. Two hits off, not four — no window has to go yet.']}},
     why:"Lab trials show THC suppresses withdrawal dose-dependently — small steps keep the gap your receptors feel small.",
     ref:"taper"},
    {days:2, cap:12, capText:"12", sessionMax:3, spacingH:[5,6],
     rule:"Max 3 hits/session · past 4h the gap steps by the full hour: 5h, then 6h",
     desc:"Well under half of baseline — and past the 4-hour mark, where it's gotten easier before. So the gap pushes by the hour now instead of the half. Mild edge here is the taper working, not failing.",
     goals:["Under half of baseline now — 12. Past the 4-hour mark the gap jumps a full hour, so ride it out to 5h.",
            "Hold 12, gap out to 6h. Any mild edge you feel here is the taper working, not failing."],
     plans:[
       {w:['10a','3p','8p'],
        note:'Three windows × 3 hits = 9 — under the 12 cap. From here the clock cuts deeper than the ceiling.',
        do:['Only three windows fit a 5-hour rhythm. Ride them; don’t engineer a fourth.',
            'Past the 4-hour mark gaps have gotten easier before — expect the same here.',
            'Restlessness or a mild edge today is the taper working, not failing.']},
       {w:['10a','4p','10p'],
        note:'Same three windows at 6 hours apart — most of your waking day is now between sessions.',
        do:['Eat a real meal at the old session times — feeding the cue is cheaper than fighting it.',
            'Keep the evening window last, not longest: 3 hits and closed.',
            'Tomorrow drops all daytime use. Plan what the morning looks like without a window.']}],
     fineClose:{goal:"Hold 12, gap out to 6h. Next is 10, not 8 — the daytime gets one more day.",
       plan:{w:['10a','4p','10p'],
        note:'Same three windows at 6 hours apart — most of your waking day is now between sessions.',
        do:['Eat a real meal at the old session times — feeding the cue is cheaper than fighting it.',
            'Keep the evening window last, not longest: 3 hits and closed.',
            'Tomorrow is 10 and the gap goes to 7h. Three windows still fit — barely, and for the last time.']}},
     why:"Cravings crest and pass in minutes — urge-delay is first-line behavioral treatment, and this stretch is where it earns its keep.",
     ref:"manage"},
    {days:2, cap:8, capText:"8", sessionMax:3, spacingH:[7,8],
     rule:"2–3 sessions max · gaps 7h, then 8h · drop all daytime",
     desc:"The biggest structural cut. Keep only what's load-bearing — midday and the evening wind-down.",
     goals:["The biggest structural cut — down to 8. Drop all daytime; keep only midday and the evening wind-down.",
            "Hold 8, gap out to 8h — same ceiling, wider clock. If the day allows a lighter schedule, lean on it."],
     plans:[
       {w:['1p','8p'],
        note:'Two windows × 3 hits = 6 — the 8 cap is headroom, not a target.',
        do:['No morning window at all — the first sitting is midday. Fill the morning with anything that moves.',
            'Keep only what’s load-bearing: midday, and the evening wind-down.',
            'If the day has slack in it — no work rhythm to smoke against, little to defend — spend it here.']},
       {w:['1p','9p'],
        note:'Same two windows, an hour further apart — the last multi-window day of the taper.',
        do:['Midday and evening, nothing between. Tomorrow goes evening-only.',
            'Hold a fixed wake time from here on — a steady wake does more for zero-week sleep than any single good night.',
            'Look back: 22 down to 8, and the ceiling has only ever gone one way.']}],
     fineClose:{goal:"Hold 8, gap out to 8h. Next is 5 across two sittings, not evening-only — the last step got halved.",
       plan:{w:['1p','9p'],
        note:'Same two windows, an hour further apart. With the steps halved this is no longer the last multi-window day — tomorrow’s 5 still has two.',
        do:['Midday and evening, nothing between. Tomorrow is 5: three at midday, two at night.',
            'Hold a fixed wake time from here on — a steady wake does more for zero-week sleep than any single good night.',
            'Look back: 22 down to 8, and the ceiling has only ever gone one way.']}},
     why:"Cues drive use as much as chemistry. Dropping whole sessions removes cue windows — the same target CBT and MET, the best-supported treatments, work on.",
     ref:"manage"},
    {days:2, cap:3, capText:"2–3", sessionMax:3, spacingH:0, single:true,
     rule:"Evening only · one session",
     desc:"Functionally done all day and proving it. A fixed wake time from here gives sleep its best shot at zero week.",
     goals:["Evening only from here — 2–3, one session. You're functionally done all day; hold a fixed wake time tonight.",
            "One last evening at 2–3, an hour earlier than last night. Tomorrow is zero — whatever's left goes tonight."],
     plans:[
       {w:['9p'],
        note:'One evening sitting — 2–3 hits, then done. The daytime schedule is already at zero.',
        do:['Nothing all day. You’re functionally quit from wake to dinner — today proves it.',
            'Hold a fixed wake time tonight — sleep settles fastest on a steady wake, not on a perfect night.',
            'Keep the sitting small and deliberate: 2–3 hits, one window, closed.']},
       {w:['8p'],
        note:'The last window of the taper — pulled an hour earlier, so sleep gets one rehearsal at standing on its own before zero.',
        do:['One final evening sitting — 2–3, an hour earlier than yesterday. Bed arrives with the THC already fading.',
            'Before bed, the ritual: whatever’s left goes in the trash. Not saved, not “just in case.”',
            'Tomorrow the day counter starts. You step off from 2–3 hits, not ~30 — the drop is already mostly behind you.']}],
     why:"Sleep disturbance outlasts every other withdrawal symptom — a fixed wake time and keeping the bed for sleep are the pieces of CBT-I that actually carry the effect.",
     ref:"withdrawal"},
    {days:null, cap:0, capText:"0",
     rule:"Whatever's left goes in the trash the night before",
     desc:"Zero. Not saved, not “just in case.” The day counter starts here — and it only climbs.",
     goals:["Zero. Not saved, not “just in case.” The day counter starts today and only climbs."],
     why:"The withdrawal timeline (onset 24–48 h, peak days 2–6, fading over 2–3 weeks) is drawn from abrupt heavy stops. You step off from 2–3 hits, not ~30 — and easing the drop is exactly what the review says reduces the probability and severity.",
     ref:"withdrawal"}
  ];
  /* ================= the finer ladder =================
     The same descent taken in half-steps. Every coarse cap appears here with
     exactly one new rung between it and the next, and a coarse rung is two
     days where a fine rung is one — so swapping the remainder of the descent
     from coarse to fine costs exactly the same number of days, and zero does
     not move. That equality is the whole feature: the other way to answer a
     step that is too big was to push the date, and pushing the date is the
     thing that spends what little the evidence actually supports.

     Only rungs strictly BELOW the switch point are ever taken from here, so
     each fine rung has one determinate predecessor and its copy can name it:
     19←22, 16←19, 14←16, 12←14, 10←12, 8←10, 5←8, 3←5.

     One deliberate constraint on the writing: a fine rung is one base day but
     an over-cap day can extend it, and with a single goals/plans entry
     phaseDayIdx hands that same entry to every day of the rung. So nothing
     here promises what tomorrow's cap will be — the coarse rungs can make
     that promise because their closing entry is pinned to their true last
     day, and these have no earlier entry to fall back to. The live surfaces
     (today's "tomorrow: cap X", the deferral banner) read the real schedule
     and say it there instead. */
  var FINE_RUNGS = [
    {days:1, cap:19, capText:"19", sessionMax:4, spacingH:3.5,
     rule:"Max 4 hits/session · 3½h between sessions",
     desc:"Half a step instead of a whole one. Down 3 from 22, gap out to 3½h — small enough it should barely register, which is the entire argument for taking the stairs this way.",
     goals:["Down 3 from 22, not 6. Ceiling 19, gap 3½h — a half-step you should barely feel."],
     plans:[
       {w:['9a','12:30p','4p','7:30p','11p'],
        note:'Five windows on a 3½-hour rhythm — 20 slots against a 19 cap, so exactly one window ends a hit short.',
        do:['Decide now which window ends short, rather than discovering it at 11 p.m.',
            'The ceiling moved by three and the gap by half an hour. Both are meant to be unremarkable.',
            'Log every hit as it happens — half-steps only work if the count is honest.']}],
     why:"Lab trials show THC suppresses withdrawal dose-dependently: the smaller each drop, the smaller the gap your receptors are asked to cover.",
     ref:"taper"},
    {days:1, cap:16, capText:"16", sessionMax:4, spacingH:4,
     rule:"Max 4 hits/session · 4h between sessions",
     desc:"The same 16 the original plan reached in one jump from 22 — arrived at in two. The ceiling matches; the landing is softer.",
     goals:["16, gap out to 4h. You got here in two small steps instead of one big one — same ceiling, softer landing."],
     plans:[
       {w:['10a','2p','6p','10p'],
        note:'Four windows × 4 hits is exactly 16 — no slack anywhere in the day.',
        do:['Every window is exactly the cap now: 4 in each, none spare.',
            'Push the first window to 10 a.m. even if the morning argues. Mornings are where the taper is won.',
            'Whichever window you needed least today is information — the next cut will want it.']}],
     why:"Lab trials show THC suppresses withdrawal dose-dependently — small steps keep the gap your receptors feel small.",
     ref:"taper"},
    {days:1, cap:14, capText:"14", sessionMax:4, spacingH:5,
     rule:"Max 4 hits/session · past 4h the gap steps by the full hour: 5h",
     desc:"Past the 4-hour mark, where the gap has gotten easier before. From here the clock cuts deeper than the ceiling does.",
     goals:["14, and the gap jumps a full hour to 5h. Past the 4-hour mark it has gotten easier before — expect the same here."],
     plans:[
       {w:['10a','3p','8p'],
        note:'Three windows × 4 hits = 12, under the 14 cap. The clock is doing more of the work than the ceiling now.',
        do:['Only three windows fit a 5-hour rhythm. Ride them; don’t engineer a fourth.',
            'The two spare hits are headroom, not a target — the plan asks for 12.',
            'Restlessness at the old window times is a cue firing, not a symptom.']}],
     why:"Cravings crest and pass in minutes — urge-delay is first-line behavioral treatment, and this stretch is where it earns its keep.",
     ref:"manage"},
    {days:1, cap:12, capText:"12", sessionMax:3, spacingH:6,
     rule:"Max 3 hits/session · 6h between sessions",
     desc:"Well under half of baseline, reached two hits at a time. Most of your waking day is now the space between sessions.",
     goals:["12 — well under half of baseline — with 6h between sessions. Most of the waking day is gap now."],
     plans:[
       {w:['10a','4p','10p'],
        note:'Three windows × 3 hits = 9, under the 12 cap. Most of the day is the space between them.',
        do:['Eat a real meal at the old session times — feeding the cue is cheaper than fighting it.',
            'The session ceiling drops to 3. A window is three hits and closed, however long you sit.',
            'Six hours is long enough that the 20-minute rule will get used. Set the timer instead of watching the clock.']}],
     why:"Cues drive use as much as chemistry. Widening the gap removes cue windows — the same target CBT and MET, the best-supported treatments, work on.",
     ref:"manage"},
    {days:1, cap:10, capText:"10", sessionMax:3, spacingH:7,
     rule:"Max 3 hits/session · 7h between sessions",
     desc:"Double digits for the last time. The daytime is thinning out, and what survives it is what was load-bearing.",
     goals:["10, gap out to 7h. Double digits for the last time — what’s left is what’s load-bearing."],
     plans:[
       {w:['10a','5p','10p'],
        note:'Three windows × 3 hits = 9 against a 10 cap — the tightest fit of the whole descent.',
        do:['Three windows still fit, barely. After this step they stop fitting.',
            'Whichever of these three you would defend hardest is the one that goes last.',
            'A mild edge in the gaps is the taper working, not failing.']}],
     why:"Lab trials show THC suppresses withdrawal dose-dependently — small steps keep the gap your receptors feel small.",
     ref:"taper"},
    {days:1, cap:8, capText:"8", sessionMax:3, spacingH:8,
     rule:"2 sessions · 8h apart · drop all daytime",
     desc:"The structural cut: no morning window at all. Keep midday and the evening wind-down, nothing between them.",
     goals:["8, and the morning window goes. Midday and the evening wind-down — nothing between them."],
     plans:[
       {w:['12p','8p'],
        note:'Two windows × 3 hits = 6 — the 8 cap is headroom, not a target.',
        do:['No morning window at all. Fill the first half of the day with anything that moves.',
            'Keep only what’s load-bearing: midday, and the evening wind-down.',
            'The morning is the part that will feel emptiest and the part that pays best.']}],
     why:"Cues drive use as much as chemistry. Dropping whole sessions removes cue windows — the same target CBT and MET, the best-supported treatments, work on.",
     ref:"manage"},
    {days:1, cap:5, capText:"5", sessionMax:3, spacingH:9,
     rule:"2 sessions · 9h apart · 3 midday, 2 evening",
     desc:"Five hits across two sittings, nine hours apart. Functionally done for most of the day, and proving it.",
     goals:["5 across two sittings, 9h apart — 3 at midday, 2 in the evening. Functionally done for most of the day."],
     plans:[
       {w:['12p','9p'],
        note:'Two windows, nine hours apart: 3 hits at midday and 2 in the evening is the entire day.',
        do:['Three at midday, two at night. Counting them out beforehand is the plan.',
            'Keep a fixed wake time tonight — a steady wake does more for sleep than any one good night.',
            'Nine hours between sittings means the afternoon has to stand on its own. It can.']}],
     why:"Sleep disturbance outlasts every other withdrawal symptom — a fixed wake time and keeping the bed for sleep are the pieces of CBT-I that actually carry the effect.",
     ref:"withdrawal"},
    {days:1, cap:3, capText:"2–3", sessionMax:3, spacingH:0, single:true,
     rule:"Evening only · one session",
     desc:"One evening sitting, and the daytime schedule is already at zero. Whatever’s left goes in the trash tonight.",
     goals:["Evening only — 2–3 in one sitting. The daytime is already at zero; tonight the stash goes."],
     plans:[
       {w:['8:30p'],
        note:'One evening sitting — 2–3 hits, then done. The daytime schedule is already at zero.',
        do:['Nothing all day. You’re functionally quit from wake to dinner — today proves it.',
            'Before bed, the ritual: whatever’s left goes in the trash. Not saved, not “just in case.”',
            'Keep the sitting small and deliberate: 2–3 hits, one window, closed.']}],
     why:"Sleep disturbance outlasts every other withdrawal symptom — a fixed wake time and keeping the bed for sleep are the pieces of CBT-I that actually carry the effect.",
     ref:"withdrawal"},
    COARSE_RUNGS[COARSE_RUNGS.length-1]   // zero is zero either way — one object, no drift
  ];
  /* ================= the gentle ladder =================
     The other axis. The finer ladder above answers "this step is too big" by
     cutting smaller and keeping the finish date; this one answers it by giving
     each level MORE TIME — about a week apiece instead of two days — which
     moves zero later, on purpose. That is the trade the standard plan and the
     finer ladder both decline, and it is the one a decade of daily use has the
     most evidence behind: the clinical review frames gradual reduction as
     happening "over an extended period (weeks)", and the heavier and longer
     the use, the further toward the slow end it points. Same ceilings as the
     standard plan (16 → 12 → 8 → 2–3), so a standard step's closing line
     ("tomorrow drops to 12") stays true across the switch and no closing
     variant is needed. One goals/plans entry each, like the finer ladder;
     the live surfaces announce the next ceiling. */
  var GENTLE_RUNGS = [
    {days:5, cap:16, capText:"16", sessionMax:4, spacingH:4,
     rule:"Max 4 hits/session · 4h between sessions",
     desc:"The same 16 the standard plan reaches in a day — held for a week. The gentle path trades speed for settling time: each ceiling gets long enough to feel normal before the next cut, which is the version of 'gradual' the evidence actually describes.",
     goals:["16, held a full week. Nothing to prove but steadiness — let this ceiling get boring before the next cut."],
     plans:[
       {w:['10a','2p','6p','10p'],
        note:'Four windows × 4 hits is exactly 16 — no slack anywhere. A week at it is the taper, not a delay.',
        do:['Run the same four windows each day until they feel automatic.',
            'A week at one ceiling is the whole idea — the evidence for tapering is about easing withdrawal, and time is what eases it.',
            'Whichever window you needed least is information the next cut will use.']}],
     why:"The clinical review frames the reduction as happening 'over an extended period (weeks)'. Holding each level about a week is what makes it gradual in the sense the evidence means.",
     ref:"taper"},
    {days:5, cap:12, capText:"12", sessionMax:3, spacingH:5.5,
     rule:"Max 3 hits/session · 5½h between sessions",
     desc:"Under half of baseline, held a week. The session ceiling drops to 3, and most of your waking day becomes the space between sittings.",
     goals:["12, a week at it — well under half of baseline. Three windows, 5½h apart, three hits each at most."],
     plans:[
       {w:['10a','3:30p','9p'],
        note:'Three windows × 3 hits = 9, under the 12 cap. Held long enough that the rhythm stops being a fight.',
        do:['Eat a real meal at the old session times — feeding the cue is cheaper than fighting it.',
            'A window is three hits and closed, however long you sit.',
            'A mild edge across a long week here is the taper working, not failing.']}],
     why:"Cravings crest and pass in minutes — urge-delay is first-line behavioral treatment, and a longer stretch at one ceiling is where it becomes habit rather than willpower.",
     ref:"manage"},
    {days:5, cap:8, capText:"8", sessionMax:3, spacingH:7,
     rule:"2 sessions · 7h apart · drop all daytime",
     desc:"The structural cut — no morning window — held a full week so the empty morning becomes ordinary before anything else changes.",
     goals:["8, a week at it. No morning window: midday and the evening wind-down, nothing between. Let the empty morning become normal."],
     plans:[
       {w:['1p','8p'],
        note:'Two windows × 3 hits = 6 — the 8 cap is headroom, not a target. A week here settles the biggest structural change of the taper.',
        do:['No morning window at all — fill the first half of the day with anything that moves.',
            'Hold a fixed wake time this week — the sleep habit that carries into zero week is a steady wake.',
            'The morning is the part that feels emptiest and the part that pays best.']}],
     why:"Cues drive use as much as chemistry. Dropping the morning window removes its cue — the same target CBT and MET, the best-supported treatments, work on; a week lets the new morning hold.",
     ref:"manage"},
    {days:4, cap:3, capText:"2–3", sessionMax:3, spacingH:0, single:true,
     rule:"Evening only · one session",
     desc:"Evening only, held several days so daytime-at-zero becomes routine and sleep gets more than one rehearsal before the counter starts.",
     goals:["Evening only — 2–3 in one sitting, several days of it. The daytime is already at zero; these nights rehearse sleep before zero does."],
     plans:[
       {w:['8:30p'],
        note:'One evening sitting — 2–3 hits, then done. Held a few days so nothing about zero is a first.',
        do:['Nothing all day. You are functionally quit from wake to dinner — these days prove it.',
            'Keep a fixed wake time each night — a steady wake is what carries sleep through zero week.',
            'The last night, the ritual: whatever is left goes in the trash. Not saved, not “just in case.”']}],
     why:"Sleep disturbance outlasts every other withdrawal symptom — a fixed wake time and keeping the bed for sleep are the pieces of CBT-I that actually carry the effect.",
     ref:"withdrawal"}
  ];
  /* ================= the landing rungs =================
     Below the evening sitting the ladders stop: every path ends 2–3 → 0, and
     for most descents that is right — the last sitting is small, and the
     ritual clears the runway. But it makes the final step the largest
     RELATIVE drop in the whole plan: everything above it cuts by a fraction,
     and then the end asks for everything at once. These two rungs exist only
     for the rebuilt landing — the move for a zero that arrived before the
     person did. They never appear in a base ladder; the landing tail is the
     one place the schedule can write an evening smaller than 2–3.
     Same single-entry constraint as the fine rungs: nothing here promises
     what tomorrow's cap will be. */
  var LANDING_RUNGS = [
    {days:2, cap:2, capText:"2", sessionMax:2, spacingH:0, single:true,
     rule:"Evening only · one sitting · 2 and closed",
     desc:"The sitting shrinks before it disappears. Two hits, one window, closed — the evening keeps its shape while the dose quietly leaves it.",
     goals:["Evening only — 2 in the one sitting, then closed. The ritual keeps its shape; the dose is what's leaving."],
     plans:[
       {w:['8:30p'],
        note:'One evening window — 2 hits, then closed. The same sitting the log already shows holding, one hit lighter.',
        do:['Nothing all day — that part is already proven. Tonight is 2, counted out before the window opens.',
            'Keep the sitting short and deliberate: two, ~20 minutes, closed. Lingering is where a third appears.',
            'Hold the fixed wake time — sleep is the symptom that outlasts the rest, and a steady wake is what settles it.']}],
     why:"Lab trials show THC suppresses withdrawal dose-dependently — the smaller the final drop, the smaller the gap your receptors are asked to cover on the way out.",
     ref:"taper"},
    {days:2, cap:1, capText:"1", sessionMax:1, spacingH:0, single:true,
     rule:"Evening only · one hit · the rehearsal for none",
     desc:"One hit, one window — the smallest dose a schedule can write. From here the step to zero is the width of a single hit, not a cliff.",
     goals:["One hit in the evening window, then closed. The step to zero is now one hit wide."],
     plans:[
       {w:['8:30p'],
        note:'One hit, one window. The evening keeps its whole ritual — wind-down, sitting, close — with almost nothing in it.',
        do:['One, counted out in advance, and the window closes behind it.',
            'Run the rest of the wind-down exactly as it will run at zero: same hour, same order, minus nothing but the hit.',
            'On this rung\'s last night, the ritual: whatever is left goes in the trash. Not saved, not "just in case." Zero starts on an empty house.']}],
     why:"Cues drive use as much as chemistry — running the evening ritual nearly empty rehearses the exact hours zero has to hold, with the smallest dose still aboard.",
     ref:"manage"}
  ];
  /* ================= the low rungs =================
     The fine ladder thins out exactly where it is hardest. Below the daytime
     cut it reads 8 → 5 → 2–3: a 37% drop, then a 40% drop, in the stretch
     where every attempt on this record has actually come apart — the first
     descent ran 8–11 against a cap of 3, the quit that followed held three
     days, and the second descent stalled again at the bottom. Higher up a
     missing rung costs a hard afternoon; down here it is the difference
     between a step and a cliff, because the same percentage is a smaller and
     smaller absolute number of hits to hold onto.
     So three rungs fill it in: 7, 6 and 4. With them the tail walks
     8 → 7 → 6 → 5 → 4 → 3 → 2 → 1 → 0 and no step below the daytime cut asks
     for more than a single hit at a time.
     They belong to the rebuilt tail only. A first descent that is walking its
     ladder fine does not need nine rungs to get from 8 to zero, and lengthening
     everyone's bottom to solve a bottom that broke would be treating the plan
     as the patient. */
  var LOW_RUNGS = [
    {days:1, cap:7, capText:"7", sessionMax:3, spacingH:8,
     rule:"2 sessions · 8h apart · one hit lighter",
     desc:"The same two sittings as 8, one hit lighter. Nothing about the day's shape changes — only the count inside it.",
     goals:["7 across the same two sittings. The shape is yesterday's; the number is one smaller."],
     plans:[
       {w:['12p','8p'],
        note:'The same two windows as 8. Four at midday and three in the evening, or three and four — the day is unchanged, the count is one lighter.',
        do:['Change nothing about when you sit. The only difference today is one hit.',
            'Decide before the first window which sitting gives up the hit, so the evening is not the one negotiating.',
            'A step this small is meant to be boring. Boring is the whole point of it.']}],
     why:"Lab trials show THC suppresses withdrawal dose-dependently — the smaller the drop, the smaller the gap your receptors are asked to cover.",
     ref:"taper"},
    {days:1, cap:6, capText:"6", sessionMax:3, spacingH:8,
     rule:"2 sessions · 8h apart · 3 and 3",
     desc:"Six, split evenly: three at midday, three in the evening. The first day the two sittings are the same size.",
     goals:["6 — three at midday, three in the evening. Even, countable, and the last day before the sittings start shrinking."],
     plans:[
       {w:['12p','8p'],
        note:'Three and three. Both windows are full at the session ceiling, which means the cap and the sitting rule now agree exactly.',
        do:['Count them out in advance: three, then three. Nothing is left to decide in the moment.',
            'This is the last rung where a sitting is still full. From here they get smaller.',
            'If one of the two feels load-bearing and the other does not, note which — that is the one that goes last.']}],
     why:"Cues drive use as much as chemistry — holding the sittings steady while the dose falls is what rehearses the ritual without it.",
     ref:"manage"},
    {days:1, cap:4, capText:"4", sessionMax:2, spacingH:9,
     rule:"2 sessions · 9h apart · 2 and 2",
     desc:"Two and two, nine hours apart. The sitting itself is shrinking now, not just the day.",
     goals:["4 — two at midday, two in the evening. The sitting is what is getting smaller from here."],
     plans:[
       {w:['12p','9p'],
        note:'Two windows of two. The session ceiling drops with the cap now — a sitting is two hits and closed, however long you sit.',
        do:['Two, then two. The session ceiling is two from here, so a third in one sitting is over the rule even under the cap.',
            'Keep the evening window where it has always been. The hour is the ritual; the dose is what is leaving it.',
            'Hold a fixed wake time — sleep settles last, and a steady wake is what settles it.']}],
     why:"Sleep disturbance outlasts every other withdrawal symptom, and a fixed wake time is the piece of CBT-I that carries the effect.",
     ref:"withdrawal"}
  ];
  /* every capped rung a rebuilt tail can walk, steepest first */
  function descentPool(){
    return FINE_RUNGS.concat(LOW_RUNGS,LANDING_RUNGS)
      .filter(function(q){return q.cap>0;})
      .sort(function(a,b){return b.cap-a.cap;});
  }
  function r2RungAt(c){
    var pool=descentPool();
    for(var i=0;i<pool.length;i++)if(pool[i].cap===c)return pool[i];
    return COARSE_RUNGS[0].cap===c?COARSE_RUNGS[0]:null;
  }
  var COARSE_CAPS={};
  COARSE_RUNGS.forEach(function(p){COARSE_CAPS[p.cap]=true;});
  /* The active ladder. Rungs at or above the switch point stay coarse (they
     are already walked, and their logged days must keep the rung they were
     logged against); everything below comes from the finer ladder. With no
     switch recorded this is exactly COARSE_RUNGS. */
  /* The rung the switch happens ON keeps its coarse length — it is already
     part-walked, and shortening it would re-file days that were logged
     against it. But its closing entry named a next step that is no longer
     next ("tomorrow goes evening-only" when tomorrow is now 5), so that one
     entry is swapped for the variant written against the halved successor.
     Cloned, never mutated: COARSE_RUNGS has to stay true for the un-switched
     descent, and these objects are shared. */
  function switchRung(p){
    var q={},k;
    for(k in p)q[k]=p[k];
    q.goals=p.goals.slice();q.plans=p.plans.slice();
    q.goals[q.goals.length-1]=p.fineClose.goal;
    q.plans[q.plans.length-1]=p.fineClose.plan;
    return q;
  }
  /* ================= the rebuilt descent =================
     The pace switches soften a step that is coming; the rebase answers a
     descent that has already come apart. When the slack is spent and the days
     are landing whole levels above the cap, the plan has stopped describing
     anything — a ceiling the days ignore is not a taper, it is a number. So
     the descent is rebuilt to meet the days where they are: re-enter at a
     ceiling the log shows actually holds, then the fine ladder down from
     there at TWO days a step instead of one. Half the drop, twice the time to
     settle — the shape the log says this person can walk.
     Everything above the rebase keeps its steps and its dates: walked days
     stay filed against the ceilings they were lived under, and only the tail
     is new. The extension budget refills for the rebuilt descent — slack
     exists to stop DRIFT, and a rebase is the opposite of drift: the
     explicit, dated choice the spent budget was designed to force. */
  function rungAtCap(c){
    for(var i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap===c)return FINE_RUNGS[i];
    for(i=0;i<COARSE_RUNGS.length;i++)if(COARSE_RUNGS[i].cap===c)return COARSE_RUNGS[i];
    return null;
  }
  /* A rebuilt rung is its fine original given two days, and marked: holdKey
     stores rb rungs under 'r'+cap, so a manual hold left on the walked
     descent's rung of the same cap can't bleed into the new one. The fine
     copy already survives multi-day life — its single goals/plans entry was
     written to make no promises about tomorrow. */
  function rebClone(p){
    var q={},k;for(k in p)q[k]=p[k];
    q.days=2;q.rb=true;
    return q;
  }
  // the re-entry rung — its own opening copy, because its predecessor is not
  // a rung but the gap between the plan and the days
  function rebEntry(c){
    var src=rungAtCap(c);if(!src)return null;
    var q=rebClone(src);
    q.desc="Re-entry. The ladder comes back to meet the days where they have actually been landing — a ceiling the log shows you can hold, then the rest of the descent in half-steps, two days each.";
    q.goals=["The descent restarts from here. Land under "+q.capText+" — the log says you can — and let two days at each step make this boring again."];
    return q;
  }
  /* ================= the seventh move: start again =================
     Every move before this one adjusts a descent that is still running. This
     one exists for after: the taper reached zero, zero did not hold, and the
     person is using again and wants the structure back. The app had no answer
     for that at all — the zero era was a one-way door. Its undos expire the
     day they are offered, the fifth move is for a landing that never took
     rather than a quit that came apart weeks later, and every other move
     requires a capped rung to still be ahead of you. So the honest reading of
     a relapse was: nothing here works for you now.
     The relapse literature is the argument for building it rather than
     against. Roughly a quarter are using again inside a month and near half by
     three months; a return is the common case, not the failure case, and an
     app that quietly has no path back is designed for the quarter it does not
     happen to. Nothing is erased — every logged day, the whole first descent
     and the clean run it reached all stay exactly as recorded, and the new
     descent is appended after them. */
  function rsClone(p){
    var q={},k;for(k in p)q[k]=p[k];
    q.days=2;q.rs=true;delete q.rb;delete q.ld;
    return q;
  }
  function rsEntry(c){
    var src=rungAtCap(c);if(!src)return null;
    var q=rsClone(src);
    q.desc="Starting again, from where the days actually are. The same ladder, re-entered at a ceiling your own log says you are holding — and every step below it half the size, two days each.";
    q.goals=["Back on the ladder at "+q.capText+". The first descent is not undone by this one; it is the reason this one starts lower than the last did."];
    /* The day's windows come from the rung and are NOT rewritten here. This
       first shipped overriding them with a single evening sitting, copied from
       the landing entry — where one sitting is the whole point, because those
       rungs are evening-only by construction. At a re-entry ceiling of 12 it
       said "one window, 8:30p" directly beneath "12 hits max · 3 a session ·
       6h between sessions", which is four sittings' worth of hits in one
       window and three rules contradicted at a glance. The rung already knows
       how its day is laid out; the restart only changes why you are on it,
       which is what desc and goals are for. Same shape as rebEntry. */
    return q;
  }
  /* The interlude: the stretch the first quit actually held, given a rung of
     its own so the walk has somewhere to file those days. It is a zero rung
     (cap 0) like the one it replaces, so every "is this a day at zero" test
     keeps answering yes for the days inside it; the walk overrides its length
     to end at the restart eve. */
  function rsInterlude(z){
    var q={},k;for(k in z)q[k]=z[k];
    q.days=null;q.zi=true;
    q.goals=["Zero, held. This stretch is closed now, and it counts — the ladder below starts from what came after it."];
    return q;
  }
  // calendar length of a descent restarted from cap c — mirrors buildLadder
  function rsLen(c){
    var n=1;
    for(var i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap>0&&FINE_RUNGS[i].cap<c)n++;
    return n*2;
  }
  /* ================= the eighth move: rebuild the second descent =================
     Every corrective in this app was written once and spent once. The pace
     switches and the rebase are gated on a descent that has never been
     rebuilt; the landing and the finish live in the zero era; the restart
     refuses to fire while a restart already exists. Walk the whole arc —
     taper, rebuild, landing, finish, quit, relapse, start again — and the
     second descent inherits none of them. It gets one shape, fixed at the
     moment of re-entry: half-steps at two days a rung, decided on the worst
     day of the relapse, and then nothing can touch it again. The engine will
     still march the ceiling down underneath days that are not moving, the
     slack will still drain in a week, and the only button left says "+1 day".
     That is the state this move exists for.
     It is the rebase, re-armed for the descent the restart created — same
     argument, same shape, one descent later. The restart already refills the
     slack budget on exactly this reasoning ("slack exists to stop drift, and
     a dated choice is the opposite of drift"); a second descent that has come
     apart deserves the same dated choice the first one got.
     Two things it does that the rebase does not:
     - The PACE is chosen, not assumed. Two days a rung is what the restart
       just tried; if the log shows the days outran it, offering it again as
       the only option is the same prescription that failed. Three and four
       are offered beside it, with the date each one lands zero on, because
       the trade is days-per-rung against the calendar and the person should
       see both halves of it.
     - The LANDING rungs come with it. A restart exists because a quit came
       apart, and the ladder's bottom step — 2–3 straight to nothing — is the
       largest relative drop in the whole plan. Rebuilding the descent that
       followed a failed quit while leaving that cliff in place rebuilds
       everything except the part that broke. */
  var R2_PACES=[
    {hold:0,name:'Paced from your record',
     note:'Bigger, shorter steps where your days have held; smaller, longer ones where they have come apart. Read off your own log.'},
    {hold:2,name:'Two days a rung',
     note:'The pace the restart was walking. Fastest to zero, and the one the log has already been tested against.'},
    {hold:3,name:'Three days a rung',
     note:'A day of margin at every ceiling — enough for one rough day inside a step without the step itself failing.'},
    {hold:4,name:'Four days a rung',
     note:'Close to the gentle pace. Each ceiling gets most of a week to become ordinary before the next cut.'},
    {hold:1,name:'One week',
     note:'A step a day, fewer steps, and the date locked — zero lands inside seven days whatever a day does. The shortest plan, and the steepest.'}
  ];
  function r2Pace(h){
    for(var i=0;i<R2_PACES.length;i++)if(R2_PACES[i].hold===h)return R2_PACES[i];
    return R2_PACES[0];
  }
  // how a pace reads in a sentence — "1 days a rung" is not one
  function r2PaceText(h){return h===0?'paced from your record':h===1?'one step a day, a week to zero':h+' days a rung';}
  /* ================= one week to zero =================
     The paces above trade days-per-rung against the calendar, and all of them
     are long: from 10, two days a rung is sixteen days and four is over a
     month. This record re-entered the ladder seven times between August and
     October, at 10–14 every time, and the days stayed there — a descent paced
     in weeks gave the days weeks to settle where they were.
     So the short plan: seven days, one step a day, zero on the eighth, with
     the date locked so an over-cap day is recorded and tomorrow is still
     tomorrow's number. Reduce-to-quit and abrupt quitting reach zero with the
     same odds or better (Cochrane; Lindson-Hawley 2016) — the slow paces buy
     comfort on the way down, and this one buys a date.
     A week can't walk every rung below 10, so it walks the ones that keep the
     cuts closest to one size: least squared log-ratio between neighbours, the
     evenest percentage descent the ladder's own rungs can make, ending on the
     landing (2, then 1) because the last step is the one every attempt here
     came apart on. 7 stays out of the pool — its copy is written as "8, one
     hit lighter", and a week that has to skip steps skips that one first. */
  var WEEK_DAYS=7;
  function weekRungs(c,n){
    n=n||WEEK_DAYS;   // days in the week, zero on the day after
    var pool=descentPool().filter(function(q){return q.cap<c&&q.cap!==7;});
    if(pool.length+1<=n)return pool;
    var caps=[c].concat(pool.map(function(q){return q.cap;})), last=caps.length-1, memo={};
    // cheapest way from caps[i] to the bottom rung using exactly k more rungs
    function walk(i,k){
      if(k===0)return i===last?{c:0,p:[]}:null;
      var key=i+':'+k;if(key in memo)return memo[key];
      var best=null;
      for(var j=i+1;j<=last&&last-j>=k-1;j++){
        var r=walk(j,k-1);if(!r)continue;
        var lr=Math.log(caps[i]/caps[j]), v=lr*lr+r.c;
        if(!best||v<best.c)best={c:v,p:[j].concat(r.p)};
      }
      return (memo[key]=best);
    }
    var w=walk(0,n-1);
    return w?w.p.map(function(j){return pool[j-1];}):pool;
  }
  // the rungs a rebuilt second descent walks below its entry, in descent order
  /* rungs: the week's caps written in by hand, below the entry, in descent
     order — outranks the even-ratio walk, which drops whichever step costs
     least and once dropped the 8 from a week the plan still promised at 8. */
  function r2TailRungs(c,hold,len,rungs){
    if(hold===1&&rungs&&rungs.length)return rungs.map(r2RungAt).filter(Boolean);
    if(hold===1)return weekRungs(c,len);
    return descentPool().filter(function(q){return q.cap<c;});
  }
  var WEEK_WORDS=['','One','Two','Three','Four','Five','Six','Seven'];
  /* The 2–3 rung was written as the last night before zero — "tonight the
     stash goes". A rebuilt second descent always walks the landing (2, then 1)
     below it, so its copy there told someone to throw the stash out two
     evenings before the plan stopped asking them to use it. The ritual
     belongs to the 1 rung, whose last night is the eve. */
  var R2_LOW3={
    desc:"One evening sitting, and the daytime is already at zero. The evening is the last thing left to shrink, and it shrinks from here.",
    goals:["Evening only — 2–3 in one sitting. The daytime is already at zero; what is left is the size of the evening."],
    plans:[
      {w:['8:30p'],
       note:'One evening sitting — 2–3 hits, then done. The daytime schedule is already at zero.',
       do:['Nothing all day. You’re functionally quit from wake to dinner — today proves it.',
           'Keep the sitting small and deliberate: 2–3 hits, one window, closed.',
           'Bring nothing new into the house. What is there now is what the last evenings run on.']}]
  };
  /* A rebuilt-restart rung keeps rs set as well as r2: every guard in the walk
     that exempts the restarted descent from the first descent's anchors
     (`!p.rs`) has to keep exempting these, and holdKey reads r2 first so a
     hold left on the restart rung of the same cap can't bleed into the new
     one. Same single-entry constraint as every other rebuilt rung — the fine
     and landing originals were written to promise nothing about tomorrow, so
     they survive being given more than one day. */
  function r2Clone(p,hold,gen){
    var q={},k;for(k in p)q[k]=p[k];
    q.days=Math.max(1,hold||2);q.rs=true;q.r2=true;q.r2i=gen||0;
    delete q.rb;delete q.ld;
    if(p.cap===3&&p.single){q.desc=R2_LOW3.desc;q.goals=R2_LOW3.goals;q.plans=R2_LOW3.plans;}
    return q;
  }
  function r2Entry(c,hold,gen,eve,n,afterZero,fromRecord){
    var src=r2RungAt(c);if(!src)return null;
    var q=r2Clone(src,hold,gen);
    if(afterZero||fromRecord){
      q.desc=afterZero
        ?"Back on a ladder after zero. Nothing before today is erased — the days that zero held stay banked — and this descent is paced from what your own record shows you can hold."
        :"The descent, rebuilt from your record: bigger steps where your days have held, smaller and longer ones where they have come apart.";
      q.goals=["Land under "+q.capText+" today. Every step from here is sized and timed from your own logged days, not a template."];
      return q;
    }
    // the day before a week that was written in to start tomorrow
    if(eve){
      q.desc="The day before the week. A looser ceiling on purpose — the change came quickly, and the week starts tomorrow at 10.";
      q.goals=["Up to "+q.capText+" today, and that is the plan, not a slip. Tomorrow 10, then a step lower every day to zero."];
      return q;
    }
    if(hold===1){
      q.desc="Day one of the week. One step a day from here, the date locked, and zero at the end of it — a day that runs over is recorded, and the next day is still the next number.";
      q.goals=[q.capText+" today, and a step lower every day after. "+(WEEK_WORDS[n]||'Seven')+" days, then zero."];
      return q;
    }
    q.desc="The second descent, rebuilt. The restart re-entered where the days were on its first night; this re-enters where they have actually been landing since — and gives every step below it more room than the last ladder did.";
    q.goals=["Back at "+q.capText+", on a ladder paced for the days in your log rather than the day you restarted on. Land under it and the schedule is describing something real again."];
    return q;
  }
  // the caps a rebuilt second descent walks below its entry, in descent order
  function r2Tail(c,hold,len){
    if(hold===0)return modelPlan(c).slice(1).map(function(r){return r.capText;});
    return r2TailRungs(c,hold,len).map(function(q){return q.capText;});
  }
  // calendar length of a second descent rebuilt from cap c — mirrors buildLadder
  function r2Len(c,hold,len){
    if(hold===0)return modelLen(c);
    return (1+r2TailRungs(c,hold,len).length)*Math.max(1,hold||2);
  }
  /* Every rebuild the restarted descent has taken, oldest first. Stored as a
     LIST rather than the single object this shipped with, and that is the whole
     point of the change: a rebuild written into one slot can only ever happen
     once, so the move built to answer "the ladder has stopped describing my
     days" answered it exactly one time and then became another spent move —
     which is the failure it exists to fix, arriving one level up.
     Each entry is its own dated re-entry that supersedes the tail before it.
     Nothing is re-filed: every rung already walked keeps its dates and its
     logged days, and only the stretch after the newest anchor is new. */
  function rebuildsOf(d){
    var rs=d&&d.replan&&d.replan.restart;
    if(!rs)return [];
    if(rs.rebuilds&&rs.rebuilds.length)return rs.rebuilds;
    return rs.rebuild?[rs.rebuild]:[];   // the single-slot shape, read forward
  }
  /* ================= what the record says =================
     Every move above re-enters on a three- or seven-day median and walks a
     template: the same rungs, the same days on each, whoever the person is.
     The record already holds the better evidence — four months of days, each
     logged against the ceiling it was lived under — so this reads it:

     - HOLD RATE per ceiling: the share of logged days at or under it. Pooled
       with the neighbouring ceilings (±2) when one has too few days to say
       anything alone.
     - THE BREAKDOWN POINT: the highest ceiling the record shows holding on
       fewer than 60% of days (n ≥ 3). Above it, steps can be bigger and
       shorter; at and below it every attempt so far has come apart, so the
       steps get small and long.
     - THE DEMONSTRATED LEVEL: the ceiling recent days met about 7 times in 9
       (the 7th-lowest of the last 9 logged days) — the percentile rule from
       shaping research (Lamb 2010): a target met most days, not a hope.
     - THE ZERO ATTEMPTS: each zero the record reached, and how many days it
       held before the first hit.

     And from it, the plan (modelPlan): each cut at most ~25% of the current
     ceiling (NSW Health's cannabis guidance is 25% a week; benzodiazepine
     consensus is proportional cuts with pauses allowed), so the steps shrink
     in absolute size as the number does. Each rung held 2–4 days by its own
     hold rate, and never fewer than 4 at or below the breakdown point —
     withdrawal after a cut peaks around days 2–6, and a cut taken before the
     last one has settled stacks the two. None of this is a trial result for
     cannabis tapering; there isn't one. It is the record, read with the
     guidance that exists, and the person still picks the pace. */
  var MODEL_N=3, MODEL_BREAK=0.6;
  function recordModel(){return rc('model',function(){
    var by={}, d=new Date(TAPER_START), recent=[], lapses=[];
    var sch=schedule();
    while(dkeyOf(d)<todayKey){
      var k=dkeyOf(d), c=countOf(k), pi=phaseIndexFor(d);
      var cp=pi>=0?BASE_PHASES[pi].cap:null;
      if(c!==null&&cp>0){
        var b=by[cp]||(by[cp]={cap:cp,n:0,held:0});
        b.n++;if(c<=cp)b.held++;
      }
      if(c!==null&&cp!==0)recent.push(c);
      d=addDays(d,1);
    }
    // each zero the record reached: days held before the first hit
    for(var i=0;i<BASE_PHASES.length;i++){
      if(BASE_PHASES[i].cap!==0||!sch[i]||!sch[i].start||sch[i].start>today)continue;
      var zd=new Date(sch[i].start), end=sch[i].end&&sch[i].end<today?sch[i].end:today, held=0, broke=false;
      while(zd<=end){
        if((countOf(dkeyOf(zd))||0)>0){broke=true;break;}
        if(dkeyOf(zd)<todayKey)held++;
        zd=addDays(zd,1);
      }
      lapses.push({at:dkeyOf(sch[i].start),held:held,broke:broke});
    }
    function rateAt(c){
      var n=0,h=0;
      if(by[c]&&by[c].n>=MODEL_N)return {r:by[c].held/by[c].n,n:by[c].n,own:true};
      for(var k in by){if(Math.abs(+k-c)<=2){n+=by[k].n;h+=by[k].held;}}
      return n>=MODEL_N?{r:h/n,n:n,own:false}:null;
    }
    var caps=Object.keys(by).map(Number).sort(function(a,b){return b-a;}), brk=null;
    for(i=0;i<caps.length;i++){
      var bc=by[caps[i]];
      if(bc.n>=MODEL_N&&bc.held/bc.n<MODEL_BREAK){brk=caps[i];break;}
    }
    var last9=recent.slice(-9).sort(function(a,b){return a-b;});
    var demo=last9.length>=3?last9[Math.min(last9.length-1,Math.ceil(last9.length*0.75)-1)]:null;
    var logged=0;for(k in by)logged+=by[k].n;
    return {by:by,caps:caps,rateAt:rateAt,breakdown:brk,demo:demo,last9:recent.slice(-9),
            lapses:lapses,logged:logged,ok:logged>=10};
  });}
  // the smallest rung at or above n — a level becomes a ceiling the ladder has
  function rungAbove(n){
    var pool=descentPool().slice().reverse();
    for(var i=0;i<pool.length;i++)if(pool[i].cap>=n)return pool[i];
    return COARSE_RUNGS[0];
  }
  // how long the record says to hold a ceiling
  function modelDays(m,c){
    var r=m.rateAt(c), dd=r==null?3:r.r>=0.75?2:r.r>=0.55?3:4;
    if(m.breakdown&&c<=m.breakdown)dd=Math.max(dd,4);
    return dd;
  }
  /* The plan from a re-entry ceiling: [{cap,capText,days}], entry first.
     Each next ceiling is the shallowest rung that cuts no more than 25% —
     or, where no rung sits inside that, the next one down. */
  function modelPlan(c){
    var m=recordModel(), pool=descentPool().filter(function(q){return q.cap<c;});
    var entry=r2RungAt(c)||rungAbove(c), out=[{cap:entry.cap,capText:entry.capText,days:modelDays(m,entry.cap)}];
    var cur=entry.cap;
    while(true){
      var below=pool.filter(function(q){return q.cap<cur;});
      if(!below.length)break;
      var floor=cur*0.75, pick=null;
      for(var i=below.length-1;i>=0;i--)if(below[i].cap>=floor){pick=below[i];break;}
      if(!pick)pick=below[0];
      out.push({cap:pick.cap,capText:pick.capText,days:modelDays(m,pick.cap)});
      cur=pick.cap;
    }
    return out;
  }
  function modelLen(c){return modelPlan(c).reduce(function(s,r){return s+r.days;},0);}
  // the rebuild entry a record-paced plan is stored as (the caller adds `at`)
  function modelEntry(c){
    var pl=modelPlan(c);
    return {cap:pl[0].cap,hold:pl[0].days,tail:pl.slice(1).map(function(r){return [r.cap,r.days];})};
  }
  function pctTxt(r){return Math.round(r*100)+'%';}
  /* The record, as three facts and a plan — the part of every rebuild offer
     that says why the steps are the size they are. */
  function recordFactsHTML(entryCap){
    var m=recordModel();
    if(!m.ok)return '';
    var facts=[], top=m.rateAt(entryCap);
    if(top)facts.push(['Held '+entryCap,pctTxt(top.r),'of '+top.n+' days at or near it']);
    if(m.breakdown){
      var br=m.rateAt(m.breakdown);
      facts.push(['Breaks at',String(m.breakdown),'held '+pctTxt(br.r)+' there']);
    }
    var lz=m.lapses.filter(function(l){return l.broke;});
    if(lz.length){
      var hs=lz.map(function(l){return l.held;});
      facts.push(['Zero held',hs.join(', '),'day'+(hs.length===1&&hs[0]===1?'':'s')+' before the first hit']);
    }
    return '<div class="rm-facts">'+facts.map(function(f){
      return '<div class="rm-f"><span class="rm-k">'+f[0]+'</span><span class="rm-v">'+f[1]+'</span><span class="rm-s">'+f[2]+'</span></div>';
    }).join('')+'</div>';
  }
  /* Journey: the model, drawn. One bar a ceiling — how often your days held
     at it — with the breakdown point named, then each zero and how long it
     held. Colour carries its word, like everywhere else. */
  function renderRecordCard(){
    var card=$('recordCard'), fold=$('recordFold');if(!card||!fold)return;
    var m=recordModel();
    if(!m.ok){fold.hidden=true;return;}
    fold.hidden=false;
    // the limit with the most days behind a ≥75% hold rate
    var best=null;
    m.caps.forEach(function(c){var b=m.by[c];if(b.n>=MODEL_N&&b.held/b.n>=0.75&&(!best||b.n>m.by[best].n))best=c;});
    $('recordSum').textContent=(best?'holds at '+best:'')+(best&&m.breakdown?' · ':'')+(m.breakdown?'breaks at '+m.breakdown:'');
    var rows=m.caps.filter(function(c){return m.by[c].n>=2;}).map(function(c){
      var b=m.by[c], r=b.held/b.n, tone=r>=0.75?'under':r>=MODEL_BREAK?'atcap':'over';
      var word=r>=0.75?'holds':r>=MODEL_BREAK?'mixed':'breaks';
      return '<div class="rc-row'+(c===m.breakdown?' brk':'')+'"><span class="rc-cap">'+((r2RungAt(c)||{capText:c}).capText)+'</span>'+
        '<span class="rc-bar"><i style="width:'+Math.max(4,Math.round(r*100))+'%;background:var(--'+tone+')"></i></span>'+
        '<span class="rc-v"><b>'+pctTxt(r)+'</b> '+b.held+'/'+b.n+'</span>'+
        '<span class="rc-w" style="color:var(--'+tone+'-t)">'+word+'</span></div>';
    }).join('');
    var zs=m.lapses.map(function(l){
      return '<span class="rc-z'+(l.broke?'':' on')+'"><b>'+l.held+'</b> day'+(l.held===1?'':'s')+'<small>'+fmtShort(dateOf(l.at))+(l.broke?'':' · running')+'</small></span>';
    }).join('');
    var nxt='';
    if(isZeroEra&&m.demo){
      nxt='<p class="rc-k">If you ever need the ladder again, it would start near <b>'+rungAbove(m.demo).capText+'</b></p>';
    }
    card.innerHTML='<p class="rc-k">How often your days held at each limit · '+m.logged+' days</p><div class="rc-rows">'+rows+'</div>'+
      (m.breakdown?'<p class="rc-note">From <b>'+m.breakdown+'</b> down is where descents have come apart, so a ladder rebuilt from this record takes smaller steps there and holds each one at least four days.</p>':'')+
      (zs?'<p class="rc-k">Each zero, and how long it held</p><div class="rc-zs">'+zs+'</div>':'')+nxt;
  }
  RENDER_HOOKS.push(renderRecordCard);
  function modelChainHTML(c){
    return '<div class="rm-chain">'+modelPlan(c).map(function(r){
      return '<span class="rm-st"><b>'+r.capText+'</b><i>'+r.days+'d</i></span>';
    }).join('<span class="rm-ar">'+icon('chev','ic-xs')+'</span>')+
      '<span class="rm-ar">'+icon('chev','ic-xs')+'</span><span class="rm-st z"><b>0</b></span></div>';
  }
  /* ================= the rebuilt landing =================
     The rebase answers a descent that has come apart; this answers the one
     that HELD — all the way down to the evening sitting — and then didn't
     survive the last step, because the last step is the only one in the plan
     that asks for everything at once. A zero day with hits on it is normally
     the record's business, not the schedule's, and the engine refuses to
     defer into the zero era for exactly that reason. This is the one dated
     exception: split the last stair instead of jumping it. Re-enter at a
     ceiling the log shows holding, then the landing rungs — 2, then 1, two
     days each — and the same zero rung at the bottom. It is offered once,
     inside the first week, and only while the ritual hasn't sealed the road:
     once the stash is out, the only prescription this app will write is
     forward. */
  function landRungAt(c){
    for(var i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap===c&&FINE_RUNGS[i].cap>0)return FINE_RUNGS[i];
    for(i=0;i<LANDING_RUNGS.length;i++)if(LANDING_RUNGS[i].cap===c)return LANDING_RUNGS[i];
    if(COARSE_RUNGS[0].cap===c)return COARSE_RUNGS[0];
    return null;
  }
  // landing clones key their holds under 'l'+cap — the walked descent can
  // already hold a rung at this ceiling (coarse or rebuilt), and a hold left
  // there must not hand the landing a phantom extra day
  function ldClone(p){
    var q={},k;for(k in p)q[k]=p[k];
    q.days=2;q.ld=true;delete q.rb;
    return q;
  }
  function landEntry(c){
    var src=landRungAt(c);if(!src)return null;
    var q=ldClone(src);
    q.desc="The landing, rebuilt. The descent held — the last stair was what didn't. So the stair splits: the same sitting the log shows holding, then smaller ones than the plan ever asked for, and the same zero at the bottom.";
    q.goals=["Re-entry at "+q.capText+" — land under it tonight and the landing is back underneath you. The last step is being resized to one the log says you can take."];
    q.plans=[
      {w:['8:30p'],
       note:'One evening sitting — under '+q.capText+', then closed. Each step from here is smaller than the one that just refused to be jumped.',
       do:['The daytime stays at zero from here — whatever this morning was, the schedule starts at tonight\'s window.',
           'Count the sitting out in advance and close the window behind it.',
           'Tonight is not the old plan failing. It is the last step, resized.']}];
    return q;
  }
  // the caps a rebuilt landing walks below its entry, in descent order
  function landTail(c){return tailCaps(FINE_RUNGS.concat(LANDING_RUNGS),c);}
  // calendar length of a landing rebuilt from cap c — mirrors buildLadder
  function landLen(c){
    var n=1;
    for(var i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap>0&&FINE_RUNGS[i].cap<c)n++;
    for(i=0;i<LANDING_RUNGS.length;i++)if(LANDING_RUNGS[i].cap<c)n++;
    return n*2;
  }
  function buildLadder(d){
    /* the gentle path: standard ceilings AT OR ABOVE the switch stay as they
       were walked; everything below is taken from GENTLE_RUNGS (same ceilings,
       held about a week each). Because the ceilings match the standard ones,
       the switch step's closing line still names the right next ceiling, so no
       closing variant is swapped in. Mutually exclusive with the finer ladder. */
    var gb=d&&d.replan&&d.replan.slowBelow, base, i, p;
    if(gb){
      base=[];
      for(i=0;i<COARSE_RUNGS.length;i++)if(COARSE_RUNGS[i].cap>=gb)base.push(COARSE_RUNGS[i]);
      for(i=0;i<GENTLE_RUNGS.length;i++)if(GENTLE_RUNGS[i].cap<gb)base.push(GENTLE_RUNGS[i]);
      base.push(COARSE_RUNGS[COARSE_RUNGS.length-1]); // zero is zero either way
    }else{
      var fb=d&&d.replan&&d.replan.fineBelow;
      if(!fb)base=COARSE_RUNGS.slice();
      else{
        base=[];
        for(i=0;i<COARSE_RUNGS.length;i++){
          p=COARSE_RUNGS[i];
          if(p.cap<fb)continue;
          if(p.cap===fb&&p.fineClose)p=switchRung(p);
          base.push(p);
        }
        for(i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap<fb)base.push(FINE_RUNGS[i]);
      }
    }
    var rb=d&&d.replan&&d.replan.rebase;
    var entry=rb?rebEntry(rb.cap):null;
    var out;
    if(!entry)out=base;
    else{
      /* the walked descent keeps every rung (its logged days stay filed where
         they were lived); the zero object comes off the end and returns after
         the rebuilt tail — zero is zero either way */
      out=base.slice(0,base.length-1);
      out.push(entry);
      for(i=0;i<FINE_RUNGS.length;i++)
        if(FINE_RUNGS[i].cap>0&&FINE_RUNGS[i].cap<rb.cap)out.push(rebClone(FINE_RUNGS[i]));
      out.push(base[base.length-1]);
    }
    /* the rebuilt landing rides on whichever descent was walked — original or
       rebased. Every walked rung stays, the zero object comes off the end and
       returns after the landing tail: zero is zero either way, and it is the
       same object the whole app compares against. */
    var ld=d&&d.replan&&d.replan.landing;
    var lEntry=ld?landEntry(ld.cap):null;
    if(!lEntry)return withRestart(out,d);
    var out2=out.slice(0,out.length-1);
    out2.push(lEntry);
    var pool=FINE_RUNGS.concat(LANDING_RUNGS);
    for(i=0;i<pool.length;i++)
      if(pool[i].cap>0&&pool[i].cap<ld.cap)out2.push(ldClone(pool[i]));
    out2.push(out[out.length-1]);
    return withRestart(out2,d);
  }
  /* The restart tail. The zero rung the first descent reached stops being the
     end of the ladder and becomes the interlude — the days that quit actually
     held — and a second descent is appended after it, ending in a zero rung of
     its own. The ladder still finishes at exactly one open-ended zero, which is
     what the rest of the app walks toward. */
  function withRestart(arr,d){
    var rs=d&&d.replan&&d.replan.restart;
    if(!rs)return arr;
    var entry=rs?rsEntry(rs.cap):null;
    if(!entry)return arr;
    var zero=arr[arr.length-1];
    var out=arr.slice(0,arr.length-1);
    out.push(rsInterlude(zero));
    out.push(entry);
    for(var i=0;i<FINE_RUNGS.length;i++)
      if(FINE_RUNGS[i].cap>0&&FINE_RUNGS[i].cap<rs.cap)out.push(rsClone(FINE_RUNGS[i]));
    /* the eighth move rides on the restarted descent the way the landing rides
       on the rebased one: every restart rung stays in the ladder so its logged
       days keep the ceiling they were lived under (the walk hands dates to the
       ones the rebuild stepped past, and no days), then the re-entry and its
       tail, then the same zero object the rest of the app compares against. */
    var rbs=rebuildsOf(d), g, r2, r2e, tail;
    for(g=0;g<rbs.length;g++){
      r2=rbs[g];
      /* a re-entry taken AFTER a zero (z): the zero the descent before it
         reached becomes an interlude of its own — the days that quit held,
         closed off on the eve of this anchor — exactly as the restart turns
         the first quit into one. Without it the last capped rung would ride
         every clean day since zero at its cap. */
      if(r2.z){var zq=rsInterlude(zero);zq.zg=g;out.push(zq);}
      /* a plan paced from the record carries its own tail: each rung with
         its own days. Otherwise one pace for every rung, as before. */
      var plan=r2.tail
        ? r2.tail.map(function(t){return {q:r2RungAt(t[0]),d:t[1]};}).filter(function(t){return t.q;})
        : r2TailRungs(r2.cap,r2.hold,r2.len,r2.rungs).map(function(q){return {q:q,d:r2.hold};});
      r2e=r2Entry(r2.cap,r2.hold,g,r2.eve,(r2.hold===1&&!r2.tail)?1+plan.length:0,r2.z,!!r2.tail);
      if(!r2e)continue;
      out.push(r2e);
      for(i=0;i<plan.length;i++)out.push(r2Clone(plan[i].q,plan[i].d,g));
    }
    out.push(zero);
    return out;
  }
  // calendar length of a descent rebuilt from cap c — mirrors buildLadder
  function rebLen(c){
    var n=1;
    for(var i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap>0&&FINE_RUNGS[i].cap<c)n++;
    return n*2;
  }
  /* Starts coarse on purpose: normData's legacy migrations walk the ladder to
     re-file old index-keyed holds, and every save that predates this feature
     was written against the coarse one. normData itself installs the real
     ladder on its way out, so every path that replaces data — boot, import,
     both restores, the cross-tab reload — relands the ladder without having
     to remember to. relader() is for the one case that mutates fineBelow in
     place rather than swapping the whole object. */
  var BASE_PHASES = COARSE_RUNGS.slice();
  function relader(){BASE_PHASES=buildLadder(data);}
  // the caps still to come below c, in either ladder, for showing the swap
  function tailCaps(rungs,c){
    var out=[];
    for(var i=0;i<rungs.length;i++)if(rungs[i].cap<c&&rungs[i].cap>0)out.push(rungs[i].capText);
    return out;
  }
  function fineTail(c){return tailCaps(FINE_RUNGS,c);}
  function coarseTail(c){return tailCaps(COARSE_RUNGS,c);}
  function capChain(lead,arr){return [lead].concat(arr,['0']).join(' → ');}
  // how many extra days the gentle path adds below cap c vs. the standard plan
  // (both share ceilings, so the caps match and only the day counts differ)
  function gentleExtraBelow(c){
    var g=0,s=0,i;
    for(i=0;i<GENTLE_RUNGS.length;i++)if(GENTLE_RUNGS[i].cap<c&&GENTLE_RUNGS[i].cap>0)g+=GENTLE_RUNGS[i].days;
    for(i=0;i<COARSE_RUNGS.length;i++)if(COARSE_RUNGS[i].cap<c&&COARSE_RUNGS[i].cap>0)s+=COARSE_RUNGS[i].days;
    return g-s;
  }
  /* Days of automatic extension the whole descent is allowed to spend. Not a
     clinical number — there isn't one — but a bound, which is the part that
     matters: five days is roughly half the original plan's length, enough to
     absorb a genuinely bad patch and not enough for zero to walk away. */
  var SLACK_TOTAL=5;
  /* The ~30/day starting point every "avoided" and money figure is measured
     against. Declared up here with the other constants because normData reads
     it to derive a cost per hit, and normData runs long before the rendering
     half of this file — left further down, the migration divided by undefined. */
  var BASELINE=30;
  /* ================= the gap ceiling =================
     The widening between-sitting gap is the taper's enforcement mechanism —
     the cap says how much, the gap says the day cannot be one long sitting.
     But a gap is only structure if it is followed, and a rung can ask for more
     hours than a person's day has shape for: someone awake twenty hours with
     six sittings in them is not going to hold 9h, and a rule broken daily
     stops being a rule and starts being evidence that the plan is fiction.
     So the gap gets a ceiling the person sets. It only ever NARROWS what the
     ladder asks — a rung whose own gap is already under the ceiling keeps it,
     because this exists to make the structure reachable, not to loosen a step
     that was already fitting. */
  var GAP_CHOICES=[3,4,5,6];
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var MS_DAY=86400000;

  /* ================= day helpers =================
     The "day" ends at 4am — a 1am session counts toward the
     evening it belongs to, not tomorrow's cap. */
  var DAY_CUTOFF_H = 4;
  function pad(n){return ('0'+n).slice(-2);}
  /* a buzz, only once the person has touched the page: a celebration drawn
     on the first paint is not a press, and the browser refuses (and logs) a
     vibration nobody's finger asked for */
  function buzz(p){
    try{
      if(!navigator.vibrate)return;
      if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;
      navigator.vibrate(p);
    }catch(e){}
  }
  /* 4am on the wall clock, not four absolute hours back: on a DST change the
     two differ by an hour, and the day rolled at 3am or 5am */
  function logicalAt(n){return new Date(n.getFullYear(),n.getMonth(),n.getDate(),n.getHours()-DAY_CUTOFF_H,n.getMinutes(),n.getSeconds());}
  function logicalNow(){return logicalAt(new Date());}
  /* the 4am day a moment belongs to — by the wall clock, the same rule as
     logicalNow. Taking four absolute hours off filed a moment an hour wrong
     on the two DST nights (3–4am on the fall-back night, 4–5am on the
     spring-forward one), so it could disagree with the day it was logged on */
  function logicalKeyOf(t){return dkeyOf(logicalAt(t instanceof Date?t:new Date(t)));}
  function dkeyOf(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function dateOf(key){var p=key.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
  /* attribute-safe text — everything we build is generated, but markup that
     rides inside an aria-label or title should never be able to break out */
  function esc(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function fmtShort(d){return MONTHS[d.getMonth()]+' '+d.getDate();}
  function fmtTime(d){
    var h=d.getHours()%12||12, ap=d.getHours()<12?'AM':'PM';
    return h+':'+pad(d.getMinutes())+' '+ap;
  }
  /* a stretch named end to end — the weekday rides along only when the
     stretch crosses a day, so "5:00 PM → 7:00 PM" can't read as two hours
     when it was really twenty-six */
  function fmtSpan(a,b){
    var same=a.toDateString()===b.toDateString();
    function s(t){return (same?'':WEEKDAYS[t.getDay()].slice(0,3)+' ')+fmtTime(t);}
    return s(a)+' → '+s(b);
  }
  // compact clock stamp for chart labels: 7:02a, 11:40p
  function fmtClk(d){
    return (d.getHours()%12||12)+':'+pad(d.getMinutes())+(d.getHours()<12?'a':'p');
  }

  /* ================= storage =================
     Rule one: never silently overwrite data that might be recoverable. */
  function validShape(d){
    return !!(d&&typeof d==='object'&&d.days&&typeof d.days==='object'&&!(d.days instanceof Array));
  }
  /* validShape only proves the envelope. The entries inside decide whether
     the app still runs: an entry without a hits ARRAY makes hits.push throw
     on the very next logged hit, which wedges logging with no way back on a
     phone. Repair what can be repaired, drop what can't, and say so — an
     import is the one moment arbitrary text becomes the whole record. */
  function repairDays(d){
    var fixed=0, dropped=0, out={};
    for(var k in d.days){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(k)){dropped++;continue;}
      var e=d.days[k];
      if(!e||typeof e!=='object'||e instanceof Array){dropped++;continue;}
      var hits=[];
      if(e.hits instanceof Array){
        e.hits.forEach(function(h){
          var t=(typeof h==='number')?h:Date.parse(h);
          if(!isNaN(t)&&t>0)hits.push(new Date(t).toISOString());
        });
        if(hits.length!==e.hits.length)fixed++;
      }else if(e.hits!==undefined){fixed++;}
      hits.sort(); // sessionsFor assumes chronological order
      var adj=Number(e.adj);
      if(!isFinite(adj)||adj<0){adj=0;if(e.adj!==undefined&&e.adj!==0)fixed++;}
      out[k]={hits:hits,adj:Math.round(adj)};
      /* the pen tags ride along: each one kept only against a hit that is
         really there, so an import can never count a pen hit twice */
      if(e.pen instanceof Array){
        var have={},pen=[];
        hits.forEach(function(h){have[h]=(have[h]||0)+1;});
        e.pen.forEach(function(h){
          var t=(typeof h==='number')?h:Date.parse(h);
          if(isNaN(t)||!(t>0))return;
          var iso=new Date(t).toISOString();
          if(have[iso]>0){have[iso]--;pen.push(iso);}
        });
        if(pen.length)out[k].pen=pen.sort();
        if(pen.length!==e.pen.length)fixed++;
      }
    }
    d.days=out;
    return {fixed:fixed,dropped:dropped};
  }
  var loadWarning=null;
  function loadData(){
    var raw=null;
    try{raw=localStorage.getItem('ttz2');}catch(e){}
    if(raw){
      try{
        var parsed=JSON.parse(raw);
        if(validShape(parsed))return parsed;
      }catch(e){}
      // the stored record is damaged: preserve the evidence before anything
      // can write over it, then try the automatic daily snapshot
      try{localStorage.setItem('ttz2-corrupt',raw);}catch(e){}
      try{
        var snap=JSON.parse(localStorage.getItem('ttz2-snap')||'null');
        if(snap&&snap.raw){
          var sd=JSON.parse(snap.raw);
          if(validShape(sd)){
            loadWarning='Your saved data was unreadable, so the automatic snapshot from '+snap.t+' was restored. Anything logged after that snapshot is missing — the damaged copy was kept under the hood.';
            return sd;
          }
        }
      }catch(e){}
      loadWarning='Your saved data was unreadable and no snapshot existed to restore. A copy of the damaged data was preserved. Starting fresh — sorry.';
    }
    /* a MISSING record gets the same protection a damaged one does: if the
       daily snapshot holds days, that is the record — an empty start here
       would be saved over it on the first paint */
    if(!raw){
      try{
        var snap0=JSON.parse(localStorage.getItem('ttz2-snap')||'null');
        if(snap0&&snap0.raw){
          var sd0=JSON.parse(snap0.raw);
          if(validShape(sd0)&&Object.keys(sd0.days).length){
            loadWarning='Your saved data was missing, so the automatic snapshot from '+snap0.t+' was restored. Anything logged after that snapshot is gone.';
            return sd0;
          }
        }
      }catch(e){}
    }
    // migrate v1 (per-day count keys, unpadded)
    var d={days:{},holds:{},holdPrompts:{},urgeStart:null};
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        var m=k && k.match(/^ttz-(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if(m){
          var n=parseInt(localStorage.getItem(k),10)||0;
          d.days[m[1]+'-'+pad(+m[2])+'-'+pad(+m[3])]={hits:[],adj:n};
        }
      }
    }catch(e){}
    return d;
  }
  // phase index by the BASE calendar only — for migrations that must not
  // depend on the (data-derived) live schedule
  function basePhaseIndexOf(day){
    var cur=new Date(TAPER_START);
    for(var i=0;i<BASE_PHASES.length;i++){
      if(!BASE_PHASES[i].days)return i;
      var nxt=addDays(cur,BASE_PHASES[i].days);
      if(day<nxt)return day>=cur?i:0;
      cur=nxt;
    }
    return BASE_PHASES.length-1;
  }
  /* the pills on the board from the first launch, so logging starts with a
     press and nothing is typed. `keys` is what a name typed in earlier is
     matched on, so a "Valium 5mg" already on the list is not doubled.
     Supplements are pressed off PILL_SUPPS and join the list when they are.
     `mgs` is the strengths the pill is made in — what the mg sheet offers,
     because that is what there is to take. Which one the person is at is
     theirs to press: nothing is preselected, and no spacing is ever built
     in. `st` is how fine the ruler behind "Other amount" starts out.
     Bump PILL_SEED when PILL_MAIN gains a pill, so saved lists pick it up.
     Seed 2 took Adderall and Lunesta off it (PILL_GONE): normData takes
     them off saved lists the same way, once. */
  var PILL_SEED=2;
  var PILL_GONE=['rx-adderall','rx-lunesta'];
  /* a press within PILL_SNAP minutes of the hour lands on the hour
     (pillSnap); PILL_SNAP_FROM is the day that came in */
  var PILL_SNAP=5,PILL_SNAP_FROM='2026-11-18';
  var PILL_MAIN=[
    {id:'rx-valium',name:'Valium',keys:['valium','diazepam'],mgs:[2,5,10],st:0.5},
    {id:'rx-clonidine',name:'Clonidine',keys:['clonidine'],mgs:[0.1,0.2,0.3],st:0.05},
    {id:'rx-hydroxyzine',name:'Hydroxyzine',keys:['hydroxyzine','vistaril','atarax'],mgs:[10,25,50,100],st:5},
    {id:'rx-prilosec',name:'Prilosec',keys:['prilosec','omeprazole'],mgs:[10,20,40],st:10}
  ];
  // the tick sizes the mg ruler can be set to, in mg
  var PILL_STEPS=[0.025,0.05,0.1,0.25,0.5,1,2.5,5,10,25,50];
  var PILL_SUPPS=['Magnesium','Melatonin','Vitamin D','Vitamin C','Vitamin B12','B-complex','Multivitamin',
    'Omega-3','Zinc','Iron','Calcium','Potassium','Probiotic','L-theanine','Electrolytes','Fiber'];
  function isKey(k){return typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&dkeyOf(dateOf(k))===k;}
  /* a plan as it must be: two or more cuts, the dates going up, the mg going
     down, and the last one 0 */
  function planOk(p){
    if(!p||typeof p!=='object'||(p.pace!=='quick'&&p.pace!=='steady')||!(p.cuts instanceof Array)||p.cuts.length<2||p.cuts.length>100)return false;
    if(!(typeof p.from==='number'&&p.from>0&&p.from<=100000))return false;
    if(!(typeof p.holds==='number'&&p.holds>=0&&p.holds%1===0))return false;
    for(var i=0;i<p.cuts.length;i++){
      var c=p.cuts[i],q=p.cuts[i-1];
      if(!c||!isKey(c.d)||typeof c.mg!=='number'||!(c.mg>=0&&c.mg<=100000))return false;
      if(q&&!(c.d>q.d&&c.mg<q.mg))return false;
    }
    return p.cuts[p.cuts.length-1].mg===0;
  }
  /* every raw data object (boot, import, snapshot, cross-tab reload) goes
     through here: missing collections get created, and old saves migrate. */
  function normData(d){
    /* the migrations below re-file holds by walking the ladder, and every
       save that predates the finer ladder was written against the coarse
       one — so read it coarse, then install the real ladder on the way out */
    BASE_PHASES=COARSE_RUNGS.slice();
    d.holds=d.holds||{};d.holdPrompts=d.holdPrompts||{};
    d.urges=d.urges||[];d.dayCheers=d.dayCheers||{};d.ritual=d.ritual||{};
    d.checkins=d.checkins||{};
    /* after-zero collections. All three are additive: an older backup that
       predates them imports clean and just starts empty, which is why they
       get no migration version — absence is a valid state, not a stale one.
       plans : if-then plans, the only place the app stores free text
       cm    : the reward ladder's settings and what's been claimed */
    d.plans=d.plans||[];d.cm=d.cm||{};
    d.cm.claimed=d.cm.claimed||{};
    // days the app actually witnessed after zero. The ladder pays a clean day
    // only against positive evidence it happened — otherwise a relapse the
    // user stops logging reads as an unbroken clean streak and pays for it.
    d.cm.seen=d.cm.seen||{};
    /* pills: additive like plans and cm — a backup that predates them imports
       clean and starts empty. The dose log sits beside the taper and nothing
       in the schedule reads it.
       list : {id,name,k?,mg?,st?,dose?,gapH?,off?} — k:'s' is a supplement
              (the smaller buttons); mg is what the pill is at right now and
              st the ruler's tick size if it was changed; `dose` is the free
              text that came before mg and survives only where it isn't one;
              `off` retires a pill without erasing the doses already logged
              against it, so history keeps its name
       log  : {id,t,mg?} per dose, t an ISO stamp, kept oldest first. Each
              dose keeps the mg it was logged at, so changing a pill's mg
              never rewrites what was taken before
       seed : which PILL_SEED this list has already been given
       gapH is a spacing the person set themselves; the app only reads it
       back to them. Anything unreadable is dropped rather than guessed at, and
       a dose whose pill is gone has nothing to name it, so it goes too. */
    if(!d.pills||typeof d.pills!=='object'||d.pills instanceof Array)d.pills={};
    var plIds=Object.create(null);
    d.pills.list=(d.pills.list instanceof Array?d.pills.list:[]).filter(function(p){
      if(!p||typeof p!=='object'||typeof p.id!=='string'||!p.id||plIds[p.id])return false;
      if(typeof p.name!=='string'||!p.name.trim())return false;
      p.name=p.name.trim().slice(0,40);
      if(p.k!==undefined&&p.k!=='s')delete p.k;
      if(p.dose!==undefined){if(typeof p.dose==='string'&&p.dose.trim())p.dose=p.dose.trim().slice(0,24);else delete p.dose;}
      if(p.mg!==undefined){var pm=Number(p.mg);if(isFinite(pm)&&pm>0&&pm<=100000)p.mg=pm;else delete p.mg;}
      // "300 mg" typed in before there was an mg becomes one
      if(p.mg===undefined&&p.dose){var dm=/^(\d+(?:\.\d+)?)\s*mg$/i.exec(p.dose);if(dm&&+dm[1]>0){p.mg=+dm[1];delete p.dose;}}
      if(p.st!==undefined&&PILL_STEPS.indexOf(p.st)<0)delete p.st;
      if(p.gapH!==undefined){var pg=Number(p.gapH);if(isFinite(pg)&&pg>0&&pg<=72)p.gapH=pg;else delete p.gapH;}
      if(p.off!==undefined&&p.off!==true)delete p.off;
      plIds[p.id]=1;
      return true;
    });
    /* a built-in pill that has since been taken off the built-in list leaves
       a saved one too, once: gone outright where nothing was ever logged
       against it, and off the board with its history kept where there was */
    if((d.pills.seed|0)<2){
      var plUsed=Object.create(null);
      (d.pills.log instanceof Array?d.pills.log:[]).forEach(function(x){if(x&&typeof x.id==='string')plUsed[x.id]=1;});
      d.pills.list=d.pills.list.filter(function(p){
        if(PILL_GONE.indexOf(p.id)<0)return true;
        if(plUsed[p.id]){p.off=true;return true;}
        delete plIds[p.id];
        return false;
      });
    }
    /* the built-in pills join the list once (`seed` says it has happened) and
       lead it. After that the list is the person's: one taken off the board
       stays off. A name already on the board by hand is not doubled. */
    if((d.pills.seed|0)<PILL_SEED){
      var plSeed=[];
      PILL_MAIN.forEach(function(m){
        if(plIds[m.id])return;
        var have=d.pills.list.some(function(p){
          var n=p.name.toLowerCase();
          return !p.off&&m.keys.some(function(k){return n.indexOf(k)>=0;});
        });
        if(!have){plSeed.push({id:m.id,name:m.name});plIds[m.id]=1;}
      });
      if(plSeed.length)d.pills.list=plSeed.concat(d.pills.list);
      d.pills.seed=PILL_SEED;
    }
    d.pills.log=(d.pills.log instanceof Array?d.pills.log:[]).filter(function(x){
      return !!x&&typeof x==='object'&&!!plIds[x.id]&&typeof x.t==='string'&&!isNaN(Date.parse(x.t));
    }).map(function(x){
      var o={id:x.id,t:new Date(Date.parse(x.t)).toISOString()},m=Number(x.mg);
      if(x.mg!==undefined&&isFinite(m)&&m>0&&m<=100000)o.mg=m;
      // how many were taken, kept only where there is no mg to say it (pillHistPlan)
      else{var c=+Number(x.n).toFixed(3);if(c>0&&c<=20&&c!==1)o.n=c;}
      return o;
    });
    d.pills.log.sort(function(a,b){return a.t<b.t?-1:a.t>b.t?1:0;});
    /* a press near the hour lands on the hour (pillSnap). The doses already
       logged on the day that came in, before it did, are put on the hour
       too, once — `snap` says it has happened, so a time set by hand after
       that is left as set. Days before it stay as they were recorded. A
       dose that would land on a stamp its pill already has goes a second
       on, as a press does. */
    if(!d.pills.snap){
      var plAt=Object.create(null);
      d.pills.log.forEach(function(x){plAt[x.id+'@'+Date.parse(x.t)]=1;});
      d.pills.log.forEach(function(x){
        var t=Date.parse(x.t),nt=pillDay(t)<PILL_SNAP_FROM?t:pillSnap(t);
        if(nt===t)return;
        delete plAt[x.id+'@'+t];
        while(plAt[x.id+'@'+nt])nt+=1000;
        plAt[x.id+'@'+nt]=1;
        x.t=new Date(nt).toISOString();
      });
      d.pills.log.sort(function(a,b){return a.t<b.t?-1:a.t>b.t?1:0;});
      d.pills.snap=1;
      pillSnapNow=true;
    }
    /* the watched pill's plan and how its days went (owner PLN): additive too.
       A plan that can't be read whole is dropped whole. */
    if(d.pills.plan!==undefined&&!planOk(d.pills.plan))delete d.pills.plan;
    var plFeel={},plF=d.pills.feel;
    if(plF&&typeof plF==='object')for(var fk in plF){
      if(isKey(fk)&&(plF[fk]==='good'||plF[fk]==='ok'||plF[fk]==='rough'))plFeel[fk]=plF[fk];
    }
    d.pills.feel=plFeel;
    /* money settings. spendPerWeek is what the user actually typed;
       costPerHit is the derived unit every money surface multiplies by. A
       stored weekly figure always wins, so a hand-edited backup can't leave
       the two disagreeing about what a day is worth. */
    if(d.spendPerWeek!==undefined){
      var spw=Number(d.spendPerWeek);
      if(isFinite(spw)&&spw>0){
        d.spendPerWeek=spw;
        if(d.costPerHit!==spw/7/BASELINE){d.costPerHit=spw/7/BASELINE;costNow=true;}
      }
      else{delete d.spendPerWeek;}
    }
    if(d.costPerHit!==undefined){
      var cph=Number(d.costPerHit);
      if(isFinite(cph)&&cph>0)d.costPerHit=cph;else{delete d.costPerHit;delete d.spendPerWeek;}
    }
    d.replan=d.replan||{};   // {lockFrom:'YYYY-MM-DD'} — the date stops moving from here
    /* replan.rebase {at:'YYYY-MM-DD',cap:N}: from `at`, the descent is rebuilt
       out of cap N in half-steps of two days each. Malformed → dropped whole:
       an anchor the ladder can't source a rung for would leave buildLadder and
       the walk disagreeing about where the new descent begins. */
    if(d.replan.rebase!==undefined){
      var rz=d.replan.rebase;
      if(!(rz&&typeof rz==='object'&&!(rz instanceof Array)&&
           typeof rz.at==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(rz.at)&&
           rz.at>dkeyOf(TAPER_START)&&
           typeof rz.cap==='number'&&!!rungAtCap(rz.cap)))delete d.replan.rebase;
    }
    /* replan.landing {at:'YYYY-MM-DD',cap:N}: from `at`, the last stair is
       split — re-entry at cap N, then the landing rungs, two days each.
       Malformed → dropped whole, same reasoning as the rebase. When a rebase
       also exists the landing must postdate it: the landing is chosen at the
       zero boundary, which the rebased descent's dates put after the anchor —
       any other ordering is a corrupt save, and keeping it would let the two
       rebuilt tails claim the same days. */
    if(d.replan.landing!==undefined){
      var lz=d.replan.landing;
      if(!(lz&&typeof lz==='object'&&!(lz instanceof Array)&&
           typeof lz.at==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(lz.at)&&
           lz.at>dkeyOf(TAPER_START)&&
           typeof lz.cap==='number'&&!!landRungAt(lz.cap)&&
           !(d.replan.rebase&&lz.at<=d.replan.rebase.at)))delete d.replan.landing;
    }
    /* replan.finish {at:'YYYY-MM-DD',on:'YYYY-MM-DD'}: zero lands on `at`, and
       every capped rung from there is one the person walked past. No cap to
       validate — this anchor adds no rungs, it ends them — but it must postdate
       both rebuild anchors for the same reason a landing must postdate a
       rebase: the walk hands each anchor the days after it, and two anchors
       claiming the same days is a corrupt save, not a schedule.
       `on` is the day the move was TAKEN, and it is the only anchor here that
       needs one: a rebuild is always anchored on the day it is chosen, while
       this one back-dates to the day after the last hit. The undo window has
       to key on the choice, not on the date it landed. A missing or malformed
       `on` drops just that field — the record survives without its undo, which
       is the safe direction to fail in. */
    if(d.replan.finish!==undefined){
      var fz=d.replan.finish;
      if(!(fz&&typeof fz==='object'&&!(fz instanceof Array)&&
           typeof fz.at==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(fz.at)&&
           fz.at>dkeyOf(TAPER_START)&&
           !(d.replan.rebase&&fz.at<d.replan.rebase.at)&&
           !(d.replan.landing&&fz.at<d.replan.landing.at)))delete d.replan.finish;
      else if(typeof fz.on!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(fz.on))delete fz.on;
    }
    /* replan.restart {at:'YYYY-MM-DD',cap:N}: from `at`, the first quit's zero
       era is closed and a second descent begins at cap N. It must postdate
       every other anchor — all of them describe the first descent, which this
       one comes after — and its cap must exist on a ladder, or buildLadder and
       the walk would disagree about where the new descent starts. */
    if(d.replan.restart!==undefined){
      var rz=d.replan.restart;
      if(!(rz&&typeof rz==='object'&&!(rz instanceof Array)&&
           typeof rz.at==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(rz.at)&&
           rz.at>dkeyOf(TAPER_START)&&
           typeof rz.cap==='number'&&!!rungAtCap(rz.cap)&&
           !(d.replan.rebase&&rz.at<=d.replan.rebase.at)&&
           !(d.replan.landing&&rz.at<=d.replan.landing.at)&&
           !(d.replan.finish&&rz.at<=d.replan.finish.at)))delete d.replan.restart;
    }
    /* replan.restart.rebuild {at:'YYYY-MM-DD',cap:N,hold:D}: from `at`, the
       restarted descent is rebuilt — re-entry at cap N, then the fine and
       landing rungs below it, D days each. Nested under the restart it
       rebuilds rather than sitting beside it, so that dropping or replacing a
       restart takes its rebuild with it and can never leave an orphan anchor
       pointing into a descent that no longer exists.
       It must postdate its own restart (it is chosen while that descent is
       being walked), its cap must exist on a ladder that can supply the rung,
       and `hold` must be one of the offered paces — an unrecognised number
       would hand buildLadder a rung length the offer never showed anyone. */
    /* gapMaxH: the ceiling on between-sitting hours, in whole hours off the
       offered list. Anything else is a hand-edited or corrupted save, and an
       unrecognised number would put a gap on screen that no control can undo. */
    if(d.gapMaxH!==undefined&&
       !(typeof d.gapMaxH==='number'&&GAP_CHOICES.indexOf(d.gapMaxH)>=0))delete d.gapMaxH;
    if(d.replan.restart){
      var rsN=d.replan.restart;
      // the single-slot shape folds into the list; both are read on the way in
      if(rsN.rebuild!==undefined&&!rsN.rebuilds){rsN.rebuilds=[rsN.rebuild];}
      delete rsN.rebuild;
      if(rsN.rebuilds!==undefined){
        if(!(rsN.rebuilds instanceof Array))delete rsN.rebuilds;
        else{
          /* Each entry must postdate the restart AND the entry before it: the
             walk hands every anchor the days after it, so two anchors out of
             order would have the later tail claiming days the earlier one is
             still walking. Anything malformed truncates the list THERE rather
             than dropping it whole — the re-entries before a bad one describe
             days that were really lived under them. */
          var okList=[],prevAt=rsN.at;
          for(var qi=0;qi<rsN.rebuilds.length;qi++){
            var qz=rsN.rebuilds[qi];
            if(!(qz&&typeof qz==='object'&&!(qz instanceof Array)&&
                 typeof qz.at==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(qz.at)&&
                 (qi?qz.at>prevAt:qz.at>=prevAt)&&
                 typeof qz.cap==='number'&&!!r2RungAt(qz.cap)&&
                 typeof qz.hold==='number'&&
                 (r2Pace(qz.hold).hold===qz.hold||(qz.tail!==undefined&&qz.hold>=1&&qz.hold<=7&&qz.hold===Math.round(qz.hold)))))break;
            /* tail: a plan paced from the record — [cap, days] pairs, descending,
               every cap a real rung below the entry, every hold 1–7 days. A bad
               tail drops the whole entry: its hold was only valid beside it. */
            if(qz.tail!==undefined){
              var tOk=qz.tail instanceof Array&&qz.tail.length>=1&&qz.tail.every(function(t,ti){
                return t instanceof Array&&typeof t[0]==='number'&&typeof t[1]==='number'&&
                  t[0]>0&&t[0]<(ti?qz.tail[ti-1][0]:qz.cap)&&!!r2RungAt(t[0])&&t[1]>=1&&t[1]<=7&&t[1]===Math.round(t[1]);});
              if(!tOk)break;
            }
            if(qz.z!==undefined&&qz.z!==1)delete qz.z;
            // len: a shorter week (days in it), only meaningful at hold 1
            if(qz.len!==undefined&&!(qz.hold===1&&typeof qz.len==='number'&&qz.len>=2&&qz.len<=WEEK_DAYS))delete qz.len;
            // rungs: the week's caps pinned by hand — descending, all below the entry, all real rungs
            if(qz.rungs!==undefined&&!(qz.hold===1&&qz.rungs instanceof Array&&qz.rungs.length>=1&&qz.rungs.length<WEEK_DAYS&&
                 qz.rungs.every(function(r,ri){return typeof r==='number'&&r>0&&r<(ri?qz.rungs[ri-1]:qz.cap)&&!!r2RungAt(r);})))delete qz.rungs;
            okList.push(qz);prevAt=qz.at;
          }
          if(okList.length)rsN.rebuilds=okList;else delete rsN.rebuilds;
        }
      }
    }
    /* legacy holds: before the schedule self-adjusted, the banner's hold
       button wrote holdPrompts[day]='held' AND bumped data.holds — and since
       the banner fired the morning AFTER, the manual day usually landed on
       the NEXT (lower) phase, stretching the new step instead of holding the
       cap the day actually broke. The auto-hold engine owns those days now:
       'held' becomes 'ack' (so the engine counts the day itself) and the
       misplaced manual day comes off. lhv 1. */
    var bi,tgt,nh,hk;
    if(d.lhv!==1){
      for(k in d.holdPrompts){
        if(d.holdPrompts[k]==='held'){
          d.holdPrompts[k]='ack';
          bi=basePhaseIndexOf(dateOf(k));
          tgt=(d.holds[bi+1]||0)>0?bi+1:((d.holds[bi]||0)>0?bi:-1);
          if(tgt>=0){d.holds[tgt]--;if(!d.holds[tgt])delete d.holds[tgt];}
        }
      }
      d.lhv=1;
    }
    /* Holds used to be keyed by rung INDEX, which was stable only for as long
       as the ladder was. Switching the rest of the descent to half-steps
       inserts rungs, and every index below the switch shifts underneath the
       stored value — the planned extra evening-only day would come back
       attached to whatever rung had moved into that slot. Re-file by cap:
       unique within either ladder, and the thing a hold actually refers to.
       Runs after the lhv pass above, which is still index-keyed. hkv 1. */
    if(d.hkv!==1){
      nh={};
      for(k in d.holds){
        hk=COARSE_RUNGS[+k];
        if(hk&&d.holds[k])nh['c'+hk.cap]=d.holds[k];
      }
      d.holds=nh;d.hkv=1;
    }
    /* craving history: dots flipped to mean intensity (5 = loud). ckv 2
       flipped values in place; ckv 3 renames the field to 'crave' so a
       write from a stale pre-update page (still keyed 'craving', still
       5 = quiet) can never be mistaken for new data. */
    var k,c;
    if(d.ckv!==3){
      for(k in d.checkins){c=d.checkins[k];
        if(c&&c.craving){c.crave=d.ckv===2?c.craving:6-c.craving;delete c.craving;}}
      d.ckv=3;
    }
    // any 'craving' key appearing after that is a stale page's write —
    // old encoding, flip it into place
    for(k in d.checkins){c=d.checkins[k];
      if(c&&c.craving){c.crave=6-c.craving;delete c.craving;}}
    /* A plan written in from here, once, rather than chosen on the phone.
       Oct 15 2026: the week moves to start tomorrow, with a looser day first —
       the change came quickly, and asking for a selection was one more thing
       to do. Today re-enters at 14 (the ladder's nearest step inside the
       12–15 asked for, floored at whatever the day has already logged), the
       week walks from 10 on Oct 16, zero lands Fri Oct 23, and the date locks
       from the week's first day.
       It runs once (the marker), only on the record it was written for (the
       restart it rebuilds), and only while nothing has been rebuilt past
       Oct 15 since — a later choice made on the phone outranks a plan written
       from here. A week started from the door on Oct 15 is replaced: this is
       the same week, moved a day. */
    d.prescribed=(d.prescribed&&typeof d.prescribed==='object'&&!(d.prescribed instanceof Array))?d.prescribed:{};
    /* zeroAt and lockTo are day keys or nothing — a malformed one would print
       "day NaN" or make dateOf throw in every zero-era card */
    if(d.zeroAt!==undefined&&!(typeof d.zeroAt==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.zeroAt)))delete d.zeroAt;
    if(d.replan.lockTo!==undefined&&!(typeof d.replan.lockTo==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.replan.lockTo)&&d.replan.lockFrom))delete d.replan.lockTo;
    /* The three Oct 15–17 writes below were for that week only. Restoring an
       older backup today must not inject a week, and a lock, into it — so
       they only run while that week was still ahead. */
    var rsP=d.replan.restart, PS={eve:'2026-10-15',at:'2026-10-16',eveCap:14,cap:10};
    var psLive=dkeyOf(logicalNow())<='2026-10-21';
    if(!psLive)rsP=null;
    if(!d.prescribed[PS.at]&&rsP&&rsP.at==='2026-08-18'&&
       !(rsP.rebuilds||[]).some(function(r){return r.at>PS.eve;})){
      var eDay=d.days[PS.eve], eCnt=eDay?Math.max(0,(eDay.hits?eDay.hits.length:0)+(eDay.adj||0)):0;
      var eNeed=Math.max(PS.eveCap,eCnt), eCap=COARSE_RUNGS[0].cap;
      descentPool().slice().reverse().some(function(q){if(q.cap>=eNeed){eCap=q.cap;return true;}});
      rsP.rebuilds=(rsP.rebuilds||[]).filter(function(r){return r.at<PS.eve;});
      rsP.rebuilds.push({at:PS.eve,cap:eCap,hold:2,eve:1},{at:PS.at,cap:PS.cap,hold:1});
      d.replan.lockFrom=PS.at;
      d.prescribed[PS.at]=1;
      prescribedNow=true;
    }
    /* Later on Oct 15: "done for sure within a week or less". A week from the
       day it was asked is Thu Oct 22, so the week above loses one rung — six
       steps from 10, then zero on the seventh day. Patches the week whether it
       was just written or already sits on the phone from the morning, and
       only while nothing has been rebuilt past it on the phone. */
    var wkP=((rsP&&rsP.rebuilds)||[]).filter(function(r){return r.at===PS.at&&r.hold===1;})[0];
    if(wkP&&wkP.len!==6&&!rsP.rebuilds.some(function(r){return r.at>PS.at;})){
      wkP.len=6;
      d.replan.lockFrom=PS.at;
      prescribedNow=true;
    }
    /* Oct 17: the six-day walk had dropped the 8, so day two read 6 where the
       plan had promised 8. The week's caps are pinned by hand instead —
       10, 8, 6, 4, 2, 1, zero still Thu Oct 22 — and the steep step moves to
       the end, where the landing was always going to be. Same guard: only
       while nothing on the phone has been rebuilt past the week. */
    var PR=[8,6,4,2,1];
    if(wkP&&wkP.len===6&&String(wkP.rungs||'')!==String(PR)&&!rsP.rebuilds.some(function(r){return r.at>PS.at;})){
      wkP.rungs=PR.slice();
      d.replan.lockFrom=PS.at;
      prescribedNow=true;
    }
    // the one place every data-replacing path funnels through, so the ladder
    // can never be left describing the previous save's descent
    BASE_PHASES=buildLadder(d);
    return d;
  }
  /* Holds are stored by cap and read by rung index — call sites keep saying
     "this rung" while storage says "this ceiling", which is what survives the
     ladder changing shape underneath them. */
  /* rb rungs key apart on purpose: after a rebase the ladder can hold two
     rungs at the same ceiling — one walked, one rebuilt — and a hold left on
     the walked one must not hand the new one a phantom extra day. Landing
     rungs ('l') key apart from both for the same reason. */
  /* "Is this rung a day at zero?" — asked by index everywhere, because while
     the ladder ended at exactly one zero rung, "the last rung" and "at zero"
     were the same question. A restart puts a second descent after the first
     quit, and then the zero the first taper actually reached sits in the
     MIDDLE of the ladder. Ask what the rung IS, not where it sits. */
  function isZeroRungAt(di){var p=di>=0?BASE_PHASES[di]:null;return !!p&&p.cap===0;}
  // r2 is read before rs: a rebuilt-restart rung carries both flags, and a
  // hold left on the restart rung of the same cap must not follow it into the
  // rebuild — the same separation 'l' and 'r' already keep from 'c'
  function holdKey(i){
    var p=BASE_PHASES[i];
    if(!p)return null;
    // generation 0 keeps the '2'+cap shape earlier saves already wrote
    var pre=p.r2?(p.r2i>0?'2'+p.r2i+'_':'2'):p.rs?'s':p.ld?'l':p.rb?'r':'c';
    return pre+p.cap;
  }
  function holdsAt(i){var k=holdKey(i);return (k&&data.holds[k])||0;}
  function setHoldsAt(i,v){
    var k=holdKey(i);if(!k)return;
    if(v)data.holds[k]=v;else delete data.holds[k];
  }
  var prescribedNow=false;   // set by normData when it writes the Oct 16 week in
  var pillSnapNow=false;     // set by normData when it puts the day's doses on the hour
  var costNow=false;         // set by normData when it works out the cost of a hit
  var data=normData(loadData());
  var saveFailed=false;
  /* per-paint memo: heavy analytics (day scans, session grouping) compute
     once per render pass instead of once per section. Cleared on every
     save and at the top of every renderAll, so it can never go stale. */
  var _rc={};
  function rc(key,fn){if(!(key in _rc))_rc[key]=fn();return _rc[key];}
  function rcClear(){_rc={};}
  function save(){
    rcClear();
    data._ts=Date.now();
    try{
      localStorage.setItem('ttz2',JSON.stringify(data));
      saveFailed=false;
    }catch(e){
      if(!saveFailed){
        saveFailed=true;
        try{alert('Heads up — this device is refusing to save right now, so new logs may not survive closing the app. Copy a backup from ⋯ (top right) → Backup & restore as soon as you can.');}catch(e2){}
      }
    }
  }
  // a plan normData wrote in is a change to the record — keep it
  if(prescribedNow){prescribedNow=false;save();}
  if(pillSnapNow){pillSnapNow=false;save();}
  // kept now, so the first pill logged is never what writes to the smoking side
  if(costNow){costNow=false;save();}
  // ask the browser to protect this origin's storage from eviction
  try{
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  }catch(e){}
  // automatic once-a-day snapshot, taken before today's changes touch it
  /* Also taken when the day rolls over in a running app — a PWA resumed from
     memory for days never cold-starts, and its "daily" snapshot went stale.
     Never replaces a snapshot that has days with a record that has none. */
  function dailySnap(){
    try{
      var sk=dkeyOf(logicalNow());
      var sn=JSON.parse(localStorage.getItem('ttz2-snap')||'null');
      if(sn&&sn.t===sk)return;
      if(sn&&sn.raw&&!Object.keys(data.days).length){
        try{if(Object.keys(JSON.parse(sn.raw).days||{}).length)return;}catch(e){}
      }
      localStorage.setItem('ttz2-snap',JSON.stringify({t:sk,raw:JSON.stringify(data)}));
    }catch(e){}
  }
  dailySnap();
  if(loadWarning){
    setTimeout(function(){try{alert(loadWarning);}catch(e){}},600);
  }

  /* ================= derived schedule =================
     Self-adjusting: every logged over-cap day automatically holds its
     phase one extra day — today included, the moment the count crosses
     the cap — stretching the phase and pushing every later phase and
     the zero date back. And a failed step-down defers, cap and all:
     when the first day of a new step runs past its (lower) cap, that
     day re-attaches to the step before it — it rides at the cap it was
     living under, and the drop retries the next day. Recomputed from
     the log on every render, so editing a count re-adjusts the whole
     descent immediately.
     Strain propagates: a rung that needed hard extra days (over-cap
     holds and deferred step-downs) was running too steep — every 2
     strain days ease the NEXT step by one extra base day, so the whole
     remaining descent slows, not just the broken rung. Manual holds are
     chosen, not strain — they don't propagate.
     'kept' on the banner declines a day's hold; legacy 'held' answers
     already live in data.holds (manual holds / early step-downs), which
     layer on top. */
  function schedule(){return rc('schedule',buildSchedule);}
  function buildSchedule(){
    // latest logical day that has started — only real days can hold
    var ln=logicalNow(), lim=new Date(ln.getFullYear(),ln.getMonth(),ln.getDate());
    var out=[], cur=new Date(TAPER_START), carry=0, causes=[];
    /* The extension budget. Every path that moved zero later used to be
       automatic and unbounded, while the only path that moved it earlier was
       a manual tap — a ratchet, and zero was the thing it pushed away. Worse,
       a total that settles anywhere above a cap re-defers every day forever:
       the step-down retries and fails, retries and fails, and zero recedes
       exactly one day per day with the engine working as designed.
       So slack is a finite resource. When it runs out the schedule stops
       extending itself and says so, and the choice becomes explicit instead
       of drifting. The lapse evidence points the same way: a first miss
       predicts nothing, while accumulating ones predict progression — an
       engine that absorbs miss six exactly like miss one is manufacturing
       the pattern that matters. */
    var slack=SLACK_TOTAL, lockKey=data.replan&&data.replan.lockFrom;
    /* a lock is bounded, not deleted, when a move replaces the dates it froze:
       the days walked under it keep the ceilings they were lived under */
    var lockTo=data.replan&&data.replan.lockTo;
    function isLocked(k){return !!(lockKey&&k>=lockKey&&(!lockTo||k<lockTo));}
    /* the rebase anchor, read off the ladder itself so the walk can never
       disagree with buildLadder about whether a rebuilt tail exists */
    var rbDate=null,rbKey=null,rebCapVal=null,rbEntered=false;
    for(var ri=0;ri<BASE_PHASES.length;ri++)if(BASE_PHASES[ri].rb){
      rbKey=data.replan.rebase.at;rbDate=dateOf(rbKey);break;
    }
    // the landing anchor, read the same way and always the later of the two
    var ldDate=null,ldKey=null,ldCapVal=null,ldEntered=false;
    for(ri=0;ri<BASE_PHASES.length;ri++)if(BASE_PHASES[ri].ld){
      ldKey=data.replan.landing.at;ldDate=dateOf(ldKey);break;
    }
    /* The finish anchor. Read straight off data, not off the ladder like the
       other two — it adds no rung to disagree about. It is the only anchor
       that shortens the descent: every capped rung from here on is one the
       person stopped needing before the calendar got to it, so the walk hands
       them no days and zero starts on this date. */
    var fnKey=(data.replan&&data.replan.finish)?data.replan.finish.at:null;
    var fnDate=fnKey?dateOf(fnKey):null;
    var fnOn=(data.replan&&data.replan.finish&&data.replan.finish.on)||null;
    /* the restart anchor: where the first quit's zero era is closed off and a
       second descent begins. Like the finish it adds no ambiguity to the walk
       — it is a date, and everything from it belongs to the new descent. */
    var rsKey=(data.replan&&data.replan.restart)?data.replan.restart.at:null;
    var rsDate=rsKey?dateOf(rsKey):null;
    var rsCapVal=null, rsEntered=false;
    /* the second descent's own rebuild anchor, read off the ladder like the
       first two so the walk can never disagree with buildLadder about whether
       a rebuilt tail exists. It is always the newest anchor on the calendar:
       it can only be taken while a restart is already running. */
    /* One anchor per rebuild generation. A rung belonging to generation g runs
       until generation g+1's anchor and no further — restart rungs are
       generation -1 and stop at the first rebuild. That is the same rule the
       rebase and landing crossings already use, applied down a list instead of
       to a single date. */
    var rbList=rebuildsOf(data);
    var r2Dates=rbList.map(function(r){return dateOf(r.at);});
    var r2Entered=rbList.map(function(){return false;});
    var r2Key=rbList.length?rbList[rbList.length-1].at:null;
    var r2Date=r2Dates.length?r2Dates[0]:null;      // where the rebuilt tail begins
    var r2Last=rbList.length?rbList[rbList.length-1]:null;
    // a record-paced rebuild reads as pace 0, whatever its entry rung's days
    var r2CapVal=null,r2Hold=r2Last?(r2Last.tail?0:(r2Last.hold||2)):null;
    // the anchor that ends a rung of generation g (-1 = the restart's own rungs)
    function nextAnchor(g){var n=(g==null?-1:g)+1;return n<r2Dates.length?r2Dates[n]:null;}
    function genOf(p){return p.r2?(p.r2i||0):-1;}
    function relbl(start,end){
      if(!end)return fmtShort(start)+' →';
      if(dkeyOf(start)===dkeyOf(end))return fmtShort(start);
      if(start.getMonth()===end.getMonth())return fmtShort(start)+'–'+end.getDate();
      return fmtShort(start)+'–'+fmtShort(end);
    }
    /* Once the zero-eve ritual is done the stash is in the trash — so an
       over-cap last evening must NOT auto-hold the rung and prescribe another
       dosing day, which for someone who has stripped their home means going to
       get more, at the highest-stakes moment in the program. The engine
       already refuses to DEFER into the zero era (nextCap is null for the zero
       rung); this extends the same principle to the last capped rung's own
       over-cap hold. renderRitual states exactly this rule for the manual
       valve — "once the ritual is done and the stash is out, the road only
       goes forward" — and the engine used to contradict it. The day is still
       recorded; it just leaves zero where the user last saw it. */
    var ritualSealed=!!(data.ritual&&data.ritual.completedAt);
    var ritualFor=ritualSealed?(data.ritual.completedFor||dkeyOf(new Date(data.ritual.completedAt))):'';
    /* One day, one charge. The boundary check below can absorb the day after a
       rung ends — and when it does it bumps `auto`, which re-opens the while
       loop over that very same date, where the in-loop check charged it a
       SECOND time against the rung's own (higher) cap. One bad day then spent
       two of five slack days, moved zero by two, and printed two rows with two
       Undos, each claiming one day. When the boundary instead records
       'noslack' the loop exits and the next rung's walk re-records the same
       date, which is where the duplicate "no slack left" rows came from.
       Recorded here, outside the rung loop, so both paths are covered. */
    var charged={};
    for(var i=0;i<BASE_PHASES.length;i++){
      var p=BASE_PHASES[i];
      /* crossing into the rebuilt descent: close any gap (the last walked rung
         rides its cap to the rebase eve), land the anchor, refill the budget.
         Slack refills because this is a NEW descent chosen on a date, not the
         old one drifting — and carry resets with it: strain in the abandoned
         tail has nothing to say about steps that were rebuilt to be smaller. */
      if(rbDate&&p.rb&&!rbEntered){
        rbEntered=true;rebCapVal=p.cap;
        if(cur<rbDate){
          var pv=out[out.length-1];
          if(pv&&pv.end){pv.end=addDays(rbDate,-1);pv.lbl=relbl(pv.start,pv.end);}
          cur=new Date(rbDate);
        }
        slack=SLACK_TOTAL;carry=0;
      }
      /* crossing into the rebuilt landing: same shape as the rebase crossing,
         for the same reasons — close the gap (the last walked rung rides its
         cap to the landing eve), land the anchor, refill the budget. A
         landing is a dated choice, not drift, and the strain of the stair it
         replaced has nothing to say about steps rebuilt to be smaller. */
      if(ldDate&&p.ld&&!ldEntered){
        ldEntered=true;ldCapVal=p.cap;
        if(cur<ldDate){
          var pl=out[out.length-1];
          if(pl&&pl.end){pl.end=addDays(ldDate,-1);pl.lbl=relbl(pl.start,pl.end);}
          cur=new Date(ldDate);
        }
        slack=SLACK_TOTAL;carry=0;
      }
      /* a rung the walk never reached — skipped by a rebuild (descent or
         landing). It stays in the ladder so every other rung keeps its index,
         but it gets no dates and no days. */
      if(p.days&&!p.ld&&!p.rs&&((rbDate&&!p.rb&&cur>=rbDate)||(ldDate&&cur>=ldDate))){
        out.push({start:null,end:null,lbl:'',skipped:true,held:0,early:0,eased:0});
        continue;
      }
      /* crossing into the restarted descent: the budget refills and the strain
         carried out of the first taper is dropped. A quit that ran weeks ago
         has nothing to say about how steep today's steps are, and a restart is
         the most explicit dated choice in the app — the opposite of the drift
         the finite budget exists to refuse. */
      if(p.rs&&rsDate&&!rsEntered){rsEntered=true;slack=SLACK_TOTAL;carry=0;}
      /* crossing into the rebuilt second descent: the same shape as the rebase
         and landing crossings, for the same reasons. The last walked restart
         rung rides its cap to the rebuild's eve, the anchor lands, and the
         budget refills — a rebuild is a dated choice, and the strain of a
         ladder that was outrunning the days has nothing to say about steps
         that were just rebuilt to be slower. */
      var pg=genOf(p), pAnchor=nextAnchor(pg);
      if(p.r2&&r2Dates[pg]&&!r2Entered[pg]){
        r2Entered[pg]=true;r2CapVal=p.cap;
        var ad=r2Dates[pg];
        if(cur<ad){
          var pr=out[out.length-1];
          if(pr&&pr.end){pr.end=addDays(ad,-1);pr.lbl=relbl(pr.start,pr.end);}
          cur=new Date(ad);
        }
        slack=SLACK_TOTAL;carry=0;
      }
      /* a rung a later rebuild stepped past. Same treatment the rebase and
         landing give the rungs they skip: it stays in the ladder so every
         other rung keeps its index, and it gets no dates and no days. */
      if(p.days&&p.rs&&pAnchor&&cur>=pAnchor){
        out.push({start:null,end:null,lbl:'',skipped:true,held:0,early:0,eased:0});
        continue;
      }
      /* the same skip, from the other end of the plan. A rebuild steps PAST
         rungs on its way to a new tail; the finish stops needing them at all.
         This one covers landing rungs too — the early finish is exactly the
         case where the rebuilt landing's own steps are the ones left unwalked,
         and the guard above deliberately exempts them. */
      if(p.days&&fnDate&&!p.rs&&cur>=fnDate){
        out.push({start:null,end:null,lbl:'',skipped:true,held:0,early:0,eased:0});
        continue;
      }
      var start=new Date(cur), end=null, auto=0, manual=holdsAt(i);
      // only a capped rung can absorb an eased day; handing one to the
      // zero phase (days:null) invents an adjustment that never happened
      /* Eased days move zero exactly as much as auto-holds do, so they spend
         from the same budget — otherwise "5 of 5 left" sits next to a date
         that slid 7, and the bound stops being a bound. */
      var eased=p.days?Math.min(carry,Math.max(0,slack)):0;
      if(p.days){slack-=eased;carry=0;}
      if(p.days){
        var dur=Math.max(1,p.days+manual+eased), done=0, d=new Date(start);
        // never defer INTO the zero era — a zero-day slip is the record's
        // business, not the schedule's
        var nextCap=(BASE_PHASES[i+1]&&BASE_PHASES[i+1].cap>0)?BASE_PHASES[i+1].cap:null;
        // a walked rung halts at the next anchor's eve: everything from an
        // anchor forward is that rebuild's business, charges and all. A base
        // rung stops at the rebase; a rebased rung stops at the landing.
        var stop=(rbDate&&!p.rb&&!p.ld&&!p.rs)?rbDate:null;
        if(ldDate&&!p.ld&&!p.rs&&(!stop||ldDate<stop))stop=ldDate;
        // and every rung halts at the finish, whichever descent it belongs to:
        // from that date the days are zero days, and a capped rung must not
        // charge, defer or hold against one
        if(fnDate&&!p.rs&&(!stop||fnDate<stop))stop=fnDate;
        // and every restarted rung halts at the next rebuild's anchor: from
        // that date the days belong to the newer tail, charges and all
        if(p.rs&&pAnchor&&(!stop||pAnchor<stop))stop=pAnchor;
        while(done<dur+auto){
          if(stop&&d>=stop)break;
          if(d<=lim){
            var dk=dkeyOf(d), c=countOf(dk), resp=data.holdPrompts[dk];
            /* every day that moved the descent — or was told not to — is
               recorded here as it is decided, so the schedule can explain
               itself without a second walk that could disagree with this one */
            if(c!==null&&c>p.cap&&!charged[dk]){
              /* the rung right before a zero, and only for the descent the
                 ritual was done for — a restart puts zeros mid-ladder, and an
                 August ritual has nothing to say about a November evening */
              var sealed=ritualSealed&&isZeroRungAt(i+1)&&ritualFor>=dkeyOf(start);
              if(resp==='kept'||resp==='held')causes.push({kind:'declined',key:dk,d:new Date(d),c:c,cap:p.cap,i:i});
              else if(sealed)causes.push({kind:'noslack',key:dk,d:new Date(d),c:c,cap:p.cap,i:i,sealed:true});
              else if(slack<=0||isLocked(dk))
                causes.push({kind:'noslack',key:dk,d:new Date(d),c:c,cap:p.cap,i:i,locked:isLocked(dk)});
              else{slack--;auto++;causes.push({kind:'over',key:dk,d:new Date(d),c:c,cap:p.cap,i:i});}
            }
          }
          done++;d=addDays(d,1);
          // the phase is out of days — but if the would-be first day of the
          // next step already ran past the NEXT cap, the step-down deferred:
          // absorb that day here at this cap and retry the drop after it
          if(done===dur+auto&&nextCap!==null&&d<=lim&&!(stop&&d>=stop)){
            var dk2=dkeyOf(d), c2=countOf(dk2), r2=data.holdPrompts[dk2];
            // a declined deferral needs no entry here: the day then falls
            // into the next phase, where the in-loop check records it once
            if(c2!==null&&c2>nextCap&&r2!=='kept'&&r2!=='held'){
              // a deferral is an extension too, and it is the one that can
              // repeat forever — it spends from the same budget
              charged[dk2]=1;   // this date is now spoken for, either way
              if(slack<=0||isLocked(dk2))
                causes.push({kind:'noslack',key:dk2,d:new Date(d),c:c2,cap:nextCap,i:i,locked:isLocked(dk2),defer:true});
              else{slack--;auto++;causes.push({kind:'defer',key:dk2,d:new Date(d),c:c2,cap:nextCap,rode:p.cap,i:i});}
            }
          }
        }
        /* done, not dur+auto: the two agree except when a walked-descent rung
           was halted at the rebase eve, where done is the days it truly got */
        end=addDays(start,Math.max(1,done)-1);
        cur=addDays(start,Math.max(1,done));
        // strain propagation: every 2 hard extra days here ease the next
        // step by one base day (the drop that follows a struggling rung
        // is the risky one). Nothing carries into the zero era — the last
        // capped rung's strain already holds itself.
        carry=Math.floor(auto/2);
      }
      /* The interlude is a zero rung with an end: the stretch the first quit
         held, closed off on the day the second descent starts. Its length is
         not in the ladder (it is however long that quit lasted), so the walk
         sets it here — the one rung whose duration only the calendar knows. */
      var ziAt=p.zi?(p.zg!=null?r2Dates[p.zg]:rsDate):null;
      if(p.cap===0&&p.zi&&ziAt){
        end=addDays(ziAt,-1);
        if(end<start)end=new Date(start);
        cur=addDays(end,1);
      }
      // the re-entry rung of a restarted descent starts ON the anchor
      if(p.rs&&rsCapVal===null){rsCapVal=p.cap;}
      var lbl=relbl(start,end);
      // net them out: an auto-hold cancelled by an early step-down is a
      // phase that ran its base length — report it as neither
      var net=auto+manual;
      out.push({start:start,end:end,lbl:lbl,held:Math.max(0,net),early:Math.max(0,-net),eased:eased});
    }
    /* causes from before the newest anchor are settled history of a descent
       that was rebuilt past them — flagged so the receipts can say so and
       keep their buttons off */
    var preKey=r2Key||ldKey||rbKey;
    if(preKey)causes.forEach(function(c){if(c.key<preKey)c.pre=true;});
    out.causes=causes;
    out.slack=slack;                    // extension days still available
                                        // (the newest rebuild's own, when rebuilt)
    out.slackTotal=SLACK_TOTAL;
    out.locked=!!lockKey&&!lockTo;
    out.rebased=rbKey;                  // 'YYYY-MM-DD' when a rebuilt descent is live
    out.rebCap=rebCapVal;               // its re-entry ceiling
    out.landed=ldKey;                   // 'YYYY-MM-DD' when a rebuilt landing is live
    out.ldCap=ldCapVal;                 // its re-entry ceiling
    out.finished=fnKey;                 // 'YYYY-MM-DD' where an early finish landed zero
    out.finishedOn=fnOn;                // and the day that choice was made
    out.restarted=rsKey;                // 'YYYY-MM-DD' when a second descent is live
    out.rsCap=rsCapVal;                 // its re-entry ceiling
    out.rebuilt=r2Key;                  // 'YYYY-MM-DD' when that descent has been rebuilt
    out.r2Cap=r2CapVal;                 // its re-entry ceiling
    out.r2Hold=r2Hold;                  // and the days-per-rung it was rebuilt at
    return out;
  }
  function phaseIndexFor(day){
    var sch=schedule();
    if(day<sch[0].start)return -1;
    for(var i=0;i<sch.length;i++){
      if(!sch[i].start)continue;   // a rung the rebuild skipped — no dates, no days
      var end=sch[i].end||new Date(2100,0,1);
      if(day>=sch[i].start && day<=end)return i;
    }
    return sch.length-1;
  }
  function zeroDate(){var s=schedule();return s[s.length-1].start;}
  /* The FROZEN zero, for everything counted after it. zeroDate() is re-derived
     from the taper log on every paint, so editing a taper-era day weeks after
     zero would otherwise jerk the days-free counter, the clean total and the
     whole reward ladder to a new anchor. Once the boundary is crossed it is
     stamped (markSeenToday) and never moves; before that it is the live date. */
  function zeroDay(){return data.zeroAt?dateOf(data.zeroAt):zeroDate();}
  /* Calendar days from today to zero — 0 on zero day, negative after. Gates
     that need "is there still time to gather something before zero" have to
     ask in days: a rung count means different amounts of time in the two
     ladders, and the finer one would quietly hand a five-night baseline
     four nights. */
  function daysToZero(){return Math.round((zeroDate()-today)/MS_DAY);}

  /* ================= counts ================= */
  function entryFor(key,create){
    if(!data.days[key] && create)data.days[key]={hits:[],adj:0};
    return data.days[key]||null;
  }
  function countOf(key){
    var e=data.days[key];
    if(!e)return null;
    return Math.max(0,(e.hits?e.hits.length:0)+(e.adj||0));
  }
  /* A declined hold was a decision about a SPECIFIC number. Correct that
     number and the decision no longer describes anything real, so it is
     dropped and the engine re-decides from the new count — otherwise a
     'kept' answered once would silently freeze that day's step forever,
     with no surface anywhere showing why the descent stopped adjusting. */
  function countChanged(key){
    if(data.holdPrompts[key])delete data.holdPrompts[key];
    penSync(data.days[key]);
  }
  /* ================= pen / vape hits =================
     A pen hit is a hit. It goes into e.hits like every other, so the count
     against the cap, the gap clock, the sittings and every timeline read it
     with nothing changed: the combined total IS the day's count. What makes
     it a pen hit is its stamp also being listed in e.pen, and that list is
     all "tracked separately" is: flower = count − pen. e.pen only exists
     on a day the pen was used, and is always a sub-list of e.hits (two hits
     can share a stamp: Earlier adds a second at the same minute). penSync
     drops a tag whose hit has gone; countChanged calls it, and every edit
     to a day's hits already ends there. */
  function penSync(e){
    if(!e||e.pen===undefined)return;
    if(!(e.pen instanceof Array)||!(e.hits instanceof Array)){delete e.pen;return;}
    var have={};
    e.hits.forEach(function(h){have[h]=(have[h]||0)+1;});
    e.pen=e.pen.filter(function(t){if(have[t]>0){have[t]--;return true;}return false;});
    if(!e.pen.length)delete e.pen;
  }
  function penOf(key){var e=data.days[key];return e&&e.pen?e.pen.length:0;}
  // push one hit onto a day, tagged if it was the pen
  function addHit(key,ts,pen){
    var e=entryFor(key,true), iso=ts.toISOString();
    e.hits.push(iso);
    if(pen)(e.pen=e.pen||[]).push(iso);
    countChanged(key);
  }
  // sessionsFor(key) again, as true/false per hit: was it the pen
  function penSessions(key){return rc('pn:'+key,function(){
    var e=data.days[key], left={};
    if(e&&e.pen)e.pen.forEach(function(t){var ms=+new Date(t);left[ms]=(left[ms]||0)+1;});
    return sessionsFor(key).map(function(ss){return ss.map(function(t){
      var ms=t.getTime();
      if(left[ms]>0){left[ms]--;return true;}
      return false;
    });});
  });}
  // "3 flower + 2 pen": how a count splits, said only where the pen was used
  function kindsTxt(n,pen){
    if(!pen)return '';
    var fl=Math.max(0,n-pen);
    return fl?fl+' flower + '+pen+' pen':(n>1?'all pen':'pen');
  }
  var PEN_TAG='<i class="pk">pen</i>';
  function setCount(key,n){
    n=Math.max(0,n);
    var e=entryFor(key,true);
    var cur=countOf(key)||0;
    if(n===cur)return;
    if(n>cur){e.adj=(e.adj||0)+(n-cur);}
    else{
      var need=cur-n;
      var adjCut=Math.min(need,Math.max(0,e.adj||0));
      e.adj=(e.adj||0)-adjCut;need-=adjCut;
      while(need>0&&e.hits.length){e.hits.pop();need--;}
    }
    countChanged(key);
    save();
  }

  /* ================= today state ================= */
  var todayKey, today, idx, isZeroEra, cap, phase;
  function computeToday(){
    var ln=logicalNow();
    today=new Date(ln.getFullYear(),ln.getMonth(),ln.getDate());
    todayKey=dkeyOf(today);
    idx=phaseIndexFor(today);
    isZeroEra=isZeroRungAt(idx);
    phase=idx>=0?BASE_PHASES[idx]:BASE_PHASES[0];
    cap=idx>=0?phase.cap:BASE_PHASES[0].cap;
  }

  /* ================= sessions ================= */
  // A sitting is short: hits more than 30 minutes apart are separate sessions.
  var SESSION_GAP=30*60000;
  // Spacing can step up daily within a phase ([day1, day2] arrays). Held
  // days run past the array and clamp to the last (widest) value, so a
  // hold never loosens the structure.
  // what the ladder itself asks for, before any ceiling
  function spacingRawOn(d,di){
    if(di<0)di=0;
    var sp=BASE_PHASES[di].spacingH;
    if(!sp)return 0;
    if(typeof sp==='number')return sp;
    var off=Math.round((d-schedule()[di].start)/MS_DAY);
    return sp[Math.max(0,Math.min(sp.length-1,off))];
  }
  // the ceiling, or 0 when none is set
  function gapMax(){
    var m=(typeof data!=='undefined'&&data)?data.gapMaxH:0;
    return (typeof m==='number'&&m>0)?m:0;
  }
  // narrows only — a rung already inside the ceiling keeps its own gap
  function gapCap(v){var m=gapMax();return (m&&v>m)?m:v;}
  function spacingHOn(d,di){return gapCap(spacingRawOn(d,di));}
  function spacingHNow(){return idx>=BASE_PHASES.length-1?0:spacingHOn(today,idx);}
  // which day within its phase a date falls on (0-based), and that day's goal
  function dayInPhase(d,di){
    if(di<0)di=0;
    return Math.max(0,Math.round((d-schedule()[di].start)/MS_DAY));
  }
  /* which entry of a phase's goals/plans a day gets: normally clamp to the
     last, but EVERY phase's closing entry makes calendar claims about the
     next step — "tomorrow is zero", "tomorrow drops all daytime use",
     "tomorrow is the halfway cut to 12", "that's the one tomorrow deletes".
     Those belong only to the phase's true last scheduled day. This guard
     used to cover the final capped phase alone, so a held day anywhere
     earlier in the descent replayed a closing entry and promised a step
     down that was no longer coming tomorrow — the one thing a self-
     adjusting schedule must never say. The closing copy moves with the end. */
  function phaseDayIdx(d,di,len){
    var i=Math.min(len-1,dayInPhase(d,di));
    if(len>1){
      var end=schedule()[di].end;
      if(end&&dkeyOf(d)!==dkeyOf(end))i=Math.min(i,len-2);
    }
    return i;
  }
  function dayGoal(d,di){
    if(di<0)di=0;
    var p=BASE_PHASES[di], g=p.goals;
    if(!g||!g.length)return p.desc;
    // the zero phase has a single goal entry written for day one — clamping
    // to it printed "The day counter starts today" on every day after
    if(di===BASE_PHASES.length-1&&dkeyOf(d)!==dkeyOf(zeroDate()))
      return 'Zero, still. The counter climbed to here and only goes one way.';
    return g[phaseDayIdx(d,di,g.length)];
  }
  // a deferred step-down day: an extension day riding its phase because it
  // ran past the NEXT step's cap — the drop retries the day after.
  // The base length includes eased days (strain carried in from the rung
  // before), or an eased in-base day would read as a deferral it isn't.
  /* A deferral is not something to re-derive — it is something the engine
     decided. Rebuilding the test from phase lengths ignored the auto-hold
     days the engine itself added, so any extension day created by an
     earlier over-cap day got called a "failed step-down" too, and the
     score then judged it against the NEXT cap instead of the one it
     actually rode. buildSchedule records each deferral as it makes it;
     ask that record instead, and the two can never disagree. */
  function deferredDay(d,di){
    if(di<0||di>=BASE_PHASES.length-1)return false;
    var cz=schedule().causes||[], k=dkeyOf(d);
    for(var i=0;i<cz.length;i++){
      if(cz[i].kind==='defer'&&cz[i].key===k)return true;
    }
    return false;
  }
  // did this day actually move the descent? ('declined' means it was told not to)
  function dayHeldTheStep(k){
    var cz=schedule().causes||[];
    for(var i=0;i<cz.length;i++){
      // 'noslack' is recorded, but by definition it moved nothing
      if(cz[i].key===k&&cz[i].kind!=='declined'&&cz[i].kind!=='noslack')return true;
    }
    return false;
  }
  // the structured plan for a given day: session windows, honest math, do-list.
  // Held days clamp to the phase's last (widest) day, same as goals.
  /* ---- window arithmetic, for a day whose gap has been narrowed ---- */
  function winMin(t){                       // '8:30p' -> minutes past midnight
    var m=/^(\d{1,2})(?::(\d{2}))?([ap])$/.exec(t);
    if(!m)return null;
    var h=(+m[1])%12;
    if(m[3]==='p')h+=12;
    return h*60+(m[2]?+m[2]:0);
  }
  function winStr(mins){
    mins=((Math.round(mins)%1440)+1440)%1440;
    var h=Math.floor(mins/60), mm=mins%60, ap=h>=12?'p':'a', hh=h%12;
    if(!hh)hh=12;
    return hh+(mm?':'+(mm<10?'0':'')+mm:'')+ap;
  }
  /* Re-space a rung's day inside the span it already used: same first window,
     same last window, as many sittings between them as the narrower gap allows.
     Keeping the SPAN is the point. Simply stepping the new gap forward from the
     first window would pull the last one hours earlier and leave the whole
     evening unplanned — and for a day that runs past midnight the evening is
     exactly where a plan is worth having. The count is still bounded by what
     the cap can fill, so a narrowed gap never writes sittings the ceiling
     cannot pay for. */
  /* Does a line of advice assert the rung's own gap length in words or
     figures? Two of them do ("Six hours is long enough…", "Nine hours between
     sittings…"), and under a narrowed ceiling they are the schedule
     contradicting itself in the same card — a rule reading 4h above a bullet
     insisting on six. Cheaper and more honest to drop the line than to leave
     it arguing with the number directly over it. */
  var HOUR_WORDS={2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',
                  8:'eight',9:'nine',10:'ten',11:'eleven',12:'twelve'};
  function namesHours(line,h){
    var w=HOUR_WORDS[h];
    return new RegExp('\\b('+(w?w+'|':'')+h+')[\\s\u2011-]?hour','i').test(line);
  }
  function regapPlan(pl,p,rawH,gapH){
    if(!pl||!pl.w||pl.w.length<2||p.single||!gapH||!(gapH<rawH))return pl;
    var a=winMin(pl.w[0]), b=winMin(pl.w[pl.w.length-1]);
    if(a===null||b===null)return pl;
    var span=b-a;
    if(span<=0)span+=1440;
    var n=Math.max(pl.w.length,Math.floor(span/(gapH*60))+1);
    var maxN=Math.max(1,Math.ceil(p.cap/p.sessionMax));
    if(n>maxN)n=maxN;
    if(n<2)return pl;
    var w=[],i;
    for(i=0;i<n;i++)w.push(winStr(a+span*i/(n-1)));
    /* A narrower ceiling does not always change the day: at a low cap the
       sitting count is what binds, and the same two windows come back out.
       Hand the original plan back untouched when that happens — its note is
       written prose, and replacing it with generated arithmetic that says the
       same thing is a downgrade. */
    if(w.join()===pl.w.join())return pl;
    var per=Math.min(p.sessionMax,Math.ceil(p.cap/n)), room=per*n;
    var q={},k;
    for(k in pl)q[k]=pl[k];
    q.w=w;
    if(pl.do&&pl.do.length){
      var kept=pl.do.filter(function(t){return !namesHours(t,rawH);});
      if(kept.length!==pl.do.length)
        kept.push(fmtGapH(gapH)+' between sittings is your number, not this rung\'s '+fmtGapH(rawH)+
          '. It is short enough that the 20-minute rule is what carries the wait — set the timer instead of watching the clock.');
      q.do=kept;
    }
    q.note=n+' window'+(n===1?'':'s')+' at '+fmtGapH(gapH)+' — your setting, narrower than the '+
      fmtGapH(rawH)+' this rung asks for. At '+per+' a sitting that is '+room+
      ' of room against a cap of '+p.capText+
      (room>p.cap?', so the cap is what ends the day, not the clock.'
       :room===p.cap?' — exactly the cap, so every window has to run short of nothing.'
       :'.');
    return q;
  }
  function dayPlanOf(d,di){
    if(di<0)di=0;
    var p=BASE_PHASES[di];
    if(!p.plans||!p.plans.length)return null;
    var pl=p.plans[phaseDayIdx(d,di,p.plans.length)];
    return regapPlan(pl,p,spacingRawOn(d,di),spacingHOn(d,di));
  }
  function winsHTML(pl){
    if(!pl||!pl.w||!pl.w.length)return '';
    return '<div class="wins">'+pl.w.map(function(t){return '<span class="win">'+t+'</span>';}).join('')+'</div>';
  }
  function doListHTML(pl){
    if(!pl||!pl.do||!pl.do.length)return '';
    return '<ul class="do-list">'+pl.do.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>';
  }
  // one-line structure for a given day: cap, session ceiling, this day's gap
  function dayStructure(d,di){
    if(di<0)di=0;
    var p=BASE_PHASES[di];
    if(p.cap<=0)return 'Zero — nothing on the schedule but the day count';
    if(p.single)return '2–3 hits · one evening session only';
    return p.capText+' hits · max '+p.sessionMax+' per session · '+fmtGapH(spacingHOn(d,di))+' between';
  }
  function fmtGapH(h){
    var m=Math.round(h*60), w=Math.floor(m/60), r=m%60;
    return r===0?w+'h':r===30?(w?w:'')+'½h':(w?w+'h ':'')+r+'m';
  }

  /* ================= how the day may feel =================
     A forecast of each day's predictable rough patches: ghost windows
     (cues still firing at deleted session times), the hard stretch of
     each gap, the evening dip, and the night — each with its
     counter-move. Pattern-mapping from the withdrawal research plus
     this taper's own logs, not a diagnosis. */
  function parseWin(t){
    var m=/^(\d{1,2})(?::(\d{2}))?(a|p)$/.exec(t);
    if(!m)return null;
    return ((+m[1])%12+(m[3]==='p'?12:0))*60+(+(m[2]||0));
  }
  function fmtMin(min){
    min=((min%1440)+1440)%1440;
    var h=Math.floor(min/60),mm=min%60;
    return (h%12||12)+(mm?':'+pad(mm):'')+(h<12?'a':'p');
  }
  /* windows that existed in the last two days' plans but not today's —
     a deleted window keeps firing its craving on schedule for a few
     days. A ghost is suppressed if a surviving window sits close by,
     or opened within the previous two hours (you're still sated). */
  function ghostWins(d,di){
    var pl=dayPlanOf(d,di);
    var twins=(pl&&pl.w?pl.w:[]).map(parseWin);
    var start=schedule()[0].start,out=[];
    for(var back=1;back<=2;back++){
      var pd=addDays(d,-back);
      if(pd<start)break;
      var pdi=phaseIndexFor(pd);
      var ppl=dayPlanOf(pd,pdi<0?0:pdi);
      if(!ppl||!ppl.w)continue;
      for(var i=0;i<ppl.w.length;i++){
        var m=parseWin(ppl.w[i]);
        if(m==null)continue;
        var near=twins.some(function(x){return x!=null&&(Math.abs(x-m)<=75||(m>x&&m-x<=120));});
        var dup=out.some(function(g){return Math.abs(g.m-m)<=60;});
        if(!near&&!dup)out.push({m:m,back:back});
      }
    }
    return out.sort(function(a,b){return a.m-b.m;});
  }
  /* The morning-wait row asserted "you already run an 8–10h gap every night" —
     a statement about the user's own record, written as a constant. The record
     was right there: dayMetrics keeps overnightMs for every logged day. Median
     rather than mean, so one 3am night doesn't set the number, and null under
     three nights rather than a confident figure drawn from one. */
  function overnightTypical(){return rc('ont',function(){
    var v=[],i,m;
    for(i=1;i<=14;i++){
      m=dayMetrics(dkeyOf(addDays(today,-i)));
      if(m&&m.overnightMs)v.push(m.overnightMs);
    }
    if(v.length<3)return null;
    v.sort(function(a,b){return a-b;});
    return v[Math.floor(v.length/2)];
  });}
  function feelForecast(d,di){
    if(di<0)return null;
    var p=BASE_PHASES[di],slots=[];
    if(p.cap<=0){
      // zero era: keyed to days off, mirroring the guide's timeline. The
      // today card keys the eyebrow/timeline note to daysFree() (the clean
      // run, which resets on a post-zero slip) — so match it here, or a slip
      // makes the two halves of the card disagree. A projected future day in
      // the schedule detail has no streak yet, so use the calendar offset.
      /* Physiology keys to the CALENDAR, never to the run. daysFree resets on
         a slip; the receptors do not — so choosing the acute-withdrawal slots
         by the run replayed the "first ripples · 24–48h" onset the morning
         after a lapse at day 12. Keyed to real days since zero, a slip that
         far in correctly shows no onset slot at all. The counter is the only
         thing that reads the run; this reads the calendar, same as the
         timeline note it sits beside. */
      var cal=Math.round((d-zeroDate())/MS_DAY)+1;
      if(cal>21||cal<1)return null;
      if(cal<=6)slots.push({s:null,t:'waves',kind:'edge',
        head:'Waves, not walls.',
        body:(cal<=2?'First ripples land in this 24–48h window':'This is the days-2–6 peak the research maps')+' — irritability, restlessness, low appetite. Each wave crests and passes in minutes, and you arrive tapered: expect the blunted version.',
        fix:'Move every day, eat at the old session times, keep the calendar boring.'});
      if(cal<=5)slots.push({s:1185,e:1320,t:'~8–9p',kind:'ghost',
        head:'The ghost window.',
        body:'The old evening sitting is the last cue standing — it fires on schedule for the first several nights'+(cal>=4?', and it’s fading now':'')+'. It crests in minutes and is gone in 20.',
        fix:'Start the 20-minute timer the moment it lands. It has never outlasted you.'});
      slots.push({s:null,t:'night',kind:'night',
        head:'Sleep, the long tail.',
        body:cal<=6?'Falling asleep may be the hardest part of the day — the sleep system is relearning to run itself. Vivid dreams are REM waking back up.'
          :'Odd sleep and vivid dreams settle last — weeks, not days. A bad night this far in means nothing.',
        fix:'Keep one fixed wake time every morning, and use the bed only for sleep — those are the CBT-I pieces that actually hold. Sleep is the symptom most often named in going back.'});
      return {intro:'',slots:slots};
    }
    var pl=dayPlanOf(d,di);
    var wins=(pl&&pl.w?pl.w:[]).map(parseWin).filter(function(x){return x!=null;}).sort(function(a,b){return a-b;});
    /* Keyed to the ceiling, not to di. Rung INDEX only meant "how far down the
       descent" while there was one ladder: halving the steps inserts rungs, so
       di=2 is cap 12 coarse and cap 16 fine, and a ten-rung ladder collapsed
       everything from cap 12 down onto "the taper's peak". The thresholds
       reproduce the coarse mapping exactly (22→0, 16→1, 12→2, 8→3, 2–3→4). */
    var intro=[
      'Mildest stretch of the plan — today is cue-fighting, not chemistry. The count is the only battle.',
      'Still mostly cue work, with the first taste of real edge late in the gaps as they stretch.',
      'First genuinely chemical day — restlessness and a shorter fuse are the taper working, not failing. Appetite may dim: eat at the old times anyway.',
      'The biggest structural cut. A foggy, unsettled afternoon and maybe a dull headache — water and movement carry today.',
      'Withdrawal-lite all day, on purpose: the taper’s peak. Edgy, restless, appetite low — all expected, all temporary, all smaller than the cliff you’re not jumping off.'
    ][p.cap>=20?0:p.cap>=15?1:p.cap>=11?2:p.cap>=7?3:4];   // by ceiling, not by rung index
    // wake → first window: the wait is habit, not withdrawal. Only when the
    // first window sits in the morning/early-afternoon — an evening-only day's
    // daytime is covered by the "long fade" row instead.
    if(!p.single&&wins.length&&wins[0]>=570&&wins[0]<=840){
      slots.push({s:Math.max(300,wins[0]-240),e:wins[0],t:'wake–'+fmtMin(wins[0]),kind:'am',
        head:'The morning wait.',
        body:'Cue, not chemistry — '+(overnightTypical()
          ?'your own nights already run about '+fmtDur(overnightTypical())+' with nothing logged'
          :'the overnight stretch you already sleep through is longer than this')+'; this only adds daylight to it.',
        fix:'Hand the morning a script — coffee, shower, out the door — so the clock isn’t the show.'});
    }
    // ghost windows from the last two days
    ghostWins(d,di).forEach(function(g){
      slots.push({s:g.m-15,e:g.m+45,t:'~'+fmtMin(g.m),kind:'ghost',
        head:'Ghost window.',
        body:(g.back===2?'Deleted two days ago and fading — one more day and it’s quiet.':'A sitting lived here yesterday, so the cue still fires on schedule.')+' It crests in minutes and is gone in 20.',
        fix:'Start the 20-minute timer the moment it lands; feed it motion or food, not negotiation.'});
    });
    // the hard stretch of each gap — past ~4h the hump is hours 3–4,
    // under it the ramp is the last hour (this taper's own logged pattern)
    if(p.single){
      slots.push({s:960,e:1200,t:'4–8p',kind:'edge',
        head:'The long fade.',
        body:'No daytime windows at all now — a foggy, restless late afternoon is chemical and expected. The evening sitting is coming; nothing needs defending.',
        fix:'Motion, water, a real dinner. This stretch is the proof, not the price.'});
    }else if(wins.length>=2){
      var gaps=[];
      for(var i=0;i<wins.length-1;i++)gaps.push({from:wins[i],to:wins[i+1],min:wins[i+1]-wins[i]});
      if(gaps.length>=3){
        slots.push({s:null,t:'each gap',kind:'edge',
          head:'The last stretch of every gap.',
          body:'Restlessness ramps in the final ~45 minutes before each window opens — that edge is the taper doing its work.',
          fix:'Park easy, physical tasks there; anything sharper is the urge timer’s job.'});
      }else{
        gaps.forEach(function(g){
          if(g.min>255){
            slots.push({s:g.from+180,e:g.from+240,t:fmtMin(g.from+180)+'–'+fmtMin(g.from+240),kind:'edge',
              head:'The hump of the '+fmtGapH(g.min/60)+' gap.',
              // said "Your own logs say" while reading nothing. The pattern is
              // real; the attribution wasn't. Claim the pattern, not the record.
              body:'Hours 3–4 of a long gap are typically its hardest stretch — then it eases before the window even opens.',
              fix:'Put motion or a meal at '+fmtMin(g.from+180)+' and the back half of the gap is downhill.'});
          }else{
            slots.push({s:g.to-60,e:g.to,t:fmtMin(g.to-60)+'–'+fmtMin(g.to),kind:'edge',
              head:'The ramp into '+fmtMin(g.to)+'.',
              body:'The last hour of the gap is where restlessness peaks.',
              fix:'Easy tasks only here — the window opens on its own.'});
          }
        });
      }
    }
    // evenings run on less than the brain budgeted
    if(di>=1&&!p.single){
      slots.push({s:1260,e:1440,t:'9p–12a',kind:'dip',
        head:'The debt hour.',
        body:'The day ran below what your brain budgeted, so patience is thinnest at night — snappishness here is scheduled, not personal.',
        fix:'Warn the house, keep the evening low-stakes, and let bed end the argument.'});
    }
    slots.push({s:null,t:'night',kind:'night',
      head:'Sleep.',
      body:di<=1?'Should mostly hold — the evening window still does its old job.'
        :di<=3?'Falling asleep may take longer and dreams start turning vivid — REM waking back up. Recovery, not a warning.'
        :'Hold a fixed wake time from here — sleep is the symptom that lasts longest, and a steady wake is what settles it.',
      fix:di<=1?'Keep the wind-down consistent anyway — it’s rehearsal for zero.'
        :di<=3?'Screens down early; a hot shower is the cheapest sleep aid there is.'
        :'Run the whole ritual even if you feel fine.'});
    // a deleted session that fell mid-gap lands right where that gap's hump
    // is — the same rough hour, named twice with conflicting advice ("20-min
    // blip" vs "hardest sustained hour"). Drop the redundant ghost; the hump
    // keeps the gap context. Ghosts that stand alone, or only fall in the
    // broad morning/evening bands, survive.
    var humps=slots.filter(function(s){return s.kind==='edge'&&s.s!=null;});
    slots=slots.filter(function(s){
      if(s.kind!=='ghost'||s.s==null)return true;
      return !humps.some(function(h){return s.s<h.e&&h.s<s.e;});
    });
    // chronological, with untimed rows anchored where they belong
    slots.sort(function(a,b){
      var ka=a.s!=null?a.s:(a.kind==='night'?1439:720);
      var kb=b.s!=null?b.s:(b.kind==='night'?1439:720);
      return ka-kb;
    });
    return {intro:intro,slots:slots};
  }
  function feelHTML(d,di,compact){
    var fc=feelForecast(d,di);
    if(!fc||!fc.slots.length)return '';
    var rows=fc.slots.map(function(sl){
      return '<div class="feel-row '+sl.kind+'"'+(sl.s!=null?' data-s="'+sl.s+'" data-e="'+sl.e+'"':'')+'>'+
        '<span class="fr-t">'+sl.t+'</span>'+
        '<div class="fr-b"><b>'+sl.head+'</b> '+sl.body+
        (sl.fix?'<span class="fr-fix">'+sl.fix+'</span>':'')+'</div></div>';
    }).join('');
    return '<div class="tp-feel"><div class="tp-day-k">'+
      (dkeyOf(d)===todayKey?'How today may feel':'How this day may feel')+'</div>'+
      (fc.intro?'<p class="feel-intro">'+fc.intro+'</p>':'')+
      '<div class="feel-rows">'+rows+'</div>'+
      (compact?'':'<p class="feel-src">Pattern-mapping, not diagnosis — a day that ignores the forecast is still a good day. <a class="dlink" href="guide.html#withdrawal">The evidence →</a></p>')+
      '</div>';
  }
  /* keep the "now" highlight honest on an idle screen — a cheap class
     toggle on the clock tick, no re-render */
  function feelLive(){
    var rows=document.querySelectorAll('.feel-row[data-s]');
    if(!rows.length)return;
    var n=new Date(),m=n.getHours()*60+n.getMinutes();
    for(var i=0;i<rows.length;i++){
      var r=rows[i];
      var isToday=!!r.closest('#todayPlan')||(dpKey===todayKey&&!!r.closest('#dpBody'));
      r.classList.toggle('live',isToday&&m>=+r.dataset.s&&m<+r.dataset.e);
    }
  }

  function sessionInfo(){
    /* the sitting you are in does not restart because the logical day did.
       Reading only todayKey meant a 1am hit — filed under yesterday — went
       invisible at 4:01am, so "no session in progress" appeared while
       renderGap, which measures from lastHitEver(), was still counting that
       same hit. Carry the previous logical day's hits in; the trailing-run
       scan below picks up only the ones still inside the 30-minute sitting. */
    var e=data.days[todayKey], pe=data.days[dkeyOf(addDays(today,-1))];
    var raw=((pe&&pe.hits)||[]).concat((e&&e.hits)||[]);
    var hits=raw.map(function(t){return new Date(t);}).sort(function(a,b){return a-b;});
    if(!hits.length)return null;
    // current session = the last run of hits within 30 min of each other
    var inSession=1;
    for(var i=hits.length-1;i>0;i--){
      if(hits[i]-hits[i-1]<=SESSION_GAP)inSession++;else break;
    }
    var last=hits[hits.length-1];
    var first=hits[hits.length-inSession];
    // The between-session gap runs from the LAST hit, not from when a sitting
    // "closes" — take two hits and stop, and the clock is already moving.
    // inSession still counts the run so we can show how many hits remain free
    // in this sitting (up to the per-session cap); leftover hits aren't banked.
    // spacing rule (how long to wait before the *next* session) is day-aware.
    var spacing=spacingHNow()*3600000;
    return {last:last,first:first,inSession:inSession,
            nextOpen:spacing>0?new Date(last.getTime()+spacing):null};
  }
  function sessionsFor(key){return rc('sf:'+key,function(){
    var e=data.days[key];
    if(!e||!e.hits||!e.hits.length)return [];
    var hits=e.hits.map(function(t){return new Date(t);}).sort(function(a,b){return a-b;});
    var out=[[hits[0]]];
    for(var i=1;i<hits.length;i++){
      if(hits[i]-hits[i-1]>SESSION_GAP)out.push([hits[i]]);
      else out[out.length-1].push(hits[i]);
    }
    return out;
  });}
  /* the most recent timed hit anywhere — the live gap runs from here,
     across midnight too: the overnight stretch counts. */
  function lastHitEver(){return rc('lhe',function(){
    var best=null;
    for(var k in data.days){
      var hits=data.days[k].hits||[];
      for(var i=0;i<hits.length;i++){
        var t=new Date(hits[i]);
        if(!best||t>best)best=t;
      }
    }
    return best;
  });}

  /* ================= rendering ================= */
  function $(id){return document.getElementById(id);}
  var lastFixTime='', fixMsg='';

  /* ---- motion helpers ---- */
  var booted=false;
  var motionOK=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lastNums={};
  function setNum(id,val,slow){
    var el=$(id),from=lastNums[id];
    lastNums[id]=val;
    if(!motionOK||from===undefined||from===val){el.textContent=val;return;}
    var t0=performance.now(),dur=slow?650:380;
    (function f(t){
      var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      el.textContent=Math.round(from+(val-from)*e);
      if(p<1)requestAnimationFrame(f);
    })(t0);
  }
  function setTxt(id,val){lastNums[id]=undefined;$(id).textContent=val;}
  function popBig(){
    if(!motionOK)return;
    var el=$('tallyCount');
    el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  }
  function plusOne(pen){
    if(!motionOK)return;
    var card=$('todayCard'),b=$(pen?'holdPen':'holdLog');
    var s=document.createElement('span');s.className='plusone';s.textContent='+1';
    var cr=card.getBoundingClientRect(),br=b.getBoundingClientRect();
    s.style.top=(br.top-cr.top-8)+'px';
    s.style.left=(br.left-cr.left+br.width/2)+'px';
    card.appendChild(s);
    setTimeout(function(){s.remove();},950);
  }
  function sparks(anchor,host){
    if(!motionOK)return;
    var card=host||$('todayCard');
    var cr=card.getBoundingClientRect(),ar=anchor.getBoundingClientRect();
    var cs=getComputedStyle(document.documentElement);
    var colors=['--under','--acc','--acc-2','--atcap'].map(function(n){return cs.getPropertyValue(n).trim()||'currentColor';});
    for(var i=0;i<14;i++){
      var p=document.createElement('span');p.className='spark';
      p.style.background=colors[i%colors.length];
      p.style.top=(ar.top-cr.top+ar.height/2)+'px';
      p.style.left=(ar.left-cr.left+16+Math.random()*Math.max(20,ar.width-32))+'px';
      var ang=Math.random()*Math.PI*2,d=32+Math.random()*48;
      p.style.setProperty('--dx',(Math.cos(ang)*d)+'px');
      p.style.setProperty('--dy',(-Math.abs(Math.sin(ang))*d-16)+'px');
      card.appendChild(p);
      (function(el){setTimeout(function(){el.remove();},850);})(p);
    }
  }

  /* ---- foundation helpers (§8.3) ---- */
  // sprite icon markup: icon('back','ic-sm'). The delta triangles
  // (down/up) are fill-only — pass 'tri' as their class.
  function icon(name,cls){
    return '<svg class="'+(name==='down'||name==='up'?'tri':'ic')+(cls?' '+cls:'')+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  }
  // entrance gate: adds .enter (CSS rise) the first time `key` is seen this
  // session, only when motion is allowed. Returns whether it did. Set --i on
  // the element first for a stagger. The class removes itself when done, so
  // a later DOM move (openDetail) can't replay it.
  var _entered={};
  function enterOnce(el,key){
    if(!el||!motionOK||_entered[key])return false;
    _entered[key]=1;
    el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter');
    var done=function(e){
      if(e&&e.target!==el)return;
      el.classList.remove('enter');el.style.removeProperty('--i');
      el.removeEventListener('animationend',done);
    };
    el.addEventListener('animationend',done);
    setTimeout(done,1400);
    return true;
  }
  /* a stroke that has drawn itself in is drawn for good: drop the class once
     its animation ends. Left on, it replays every time its view comes back
     from display:none — a CSS animation restarts on re-display — so a tab
     round-trip would redraw the dial and the contours from nothing. */
  document.addEventListener('animationend',function(e){
    var t=e.target;
    if(e.animationName==='drawIn'&&t&&t.classList&&t.classList.contains('draw-in'))t.classList.remove('draw-in');
    if(e.animationName==='thrIn'&&t&&t.classList&&t.classList.contains('thr-in'))t.classList.remove('thr-in');
  },true);
  // stagger the top-level cards of a view in, once per session per view
  var VIEW_EL={today:'vToday',plan:'vPlan',journey:'vJourney',learn:'vLearn',
    pills:'vPills',pcal:'vPcal',pprog:'vPprog',plearn:'vPlearn',more:'vMore'};
  function staggerView(v){
    var host=$(VIEW_EL[v]);
    if(!host||!motionOK)return;
    var n=0;
    Array.prototype.forEach.call(host.children,function(el){
      if(n>=7||el.hidden||!el.getClientRects().length)return;
      el.style.setProperty('--i',n);
      if(enterOnce(el,'view:'+v+':'+n))n++;
    });
  }
  // era accent + the aura's position on the descent (--p, 0 → 1)
  function applyEra(){
    var r=document.documentElement;
    r.setAttribute('data-era',isZeroEra?'zero':'taper');
    var top=BASE_PHASES[0].cap;
    var p=isZeroEra?1:Math.max(0,Math.min(1,1-cap/top));
    r.style.setProperty('--p',p.toFixed(3));
  }

  function lastUseDay(){
    var latest=null;
    for(var k in data.days){
      // keys sort as dates, so a forward-dated entry is simply skipped —
      // otherwise "days off" counts back from a day that hasn't happened
      // and lands negative, which the counter then floors to 0
      if(k<=todayKey && countOf(k)>0 && (!latest||k>latest))latest=k;
    }
    return latest?dateOf(latest):null;
  }
  function daysFree(){
    var since=lastUseDay(), z=zeroDay();
    var from=(since&&since>=addDays(z,-1))?addDays(since,1):z;
    // round, not floor: two local midnights differ by N*24h ±1h across a DST
    // change, and floor turns the minus case into a day the counter repeats
    return Math.round((today-from)/MS_DAY)+1;
  }
  // calendar days since zero day (1-based) — unlike daysFree, never resets
  function zeroCalDay(){return Math.round((today-zeroDay())/MS_DAY)+1;}

  /* slip-resilient zero-era counters: a slip resets the current run,
     but total clean days and the best run are banked for good */
  function zeroStats(){return rc('zs',function(){
    var z=zeroDay();
    if(today<z)return null;
    var clean=0,run=0,best=0,slips=0,d=new Date(z);
    while(d<=today){
      if((countOf(dkeyOf(d))||0)>0){slips++;run=0;}
      else{clean++;run++;if(run>best)best=run;}
      d=addDays(d,1);
    }
    return {clean:clean,run:run,best:best,slips:slips};
  });}

  /* ================= after zero: if-then plans =================
     Forming an if-then plan ("if CUE, then RESPONSE") is the one behaviour-
     change move here with meta-analytic support at essentially no cost.
     The effect comes from naming a CONCRETE cue, so a generic do-list is
     the version that doesn't work. The cues are therefore mined out of the
     record instead of invented: ten days of timestamps already say exactly
     when this particular person reaches, and that is the sentence worth
     pre-committing against. */
  function cueBands(){return rc('cue',function(){
    var hrs=[],i;
    for(i=0;i<24;i++)hrs.push(0);
    var tot=0;
    for(var k in data.days){
      var e=data.days[k];
      if(!e||!(e.hits instanceof Array))continue;
      e.hits.forEach(function(h){
        var t=new Date(h);
        if(isNaN(t))return;
        hrs[t.getHours()]++;tot++;
      });
    }
    if(tot<12)return [];   // too thin a record to call anything a pattern
    /* A band is a run of adjacent hours each carrying more than its even
       share. Merging adjacent hours matters: a 4pm/5pm pair is one habit,
       and offering it as two plans is asking the same promise twice. */
    var avg=tot/24, bands=[], cur=null;
    for(i=0;i<24;i++){
      if(hrs[i]>avg*1.3){
        if(cur&&cur.h2===i-1){cur.h2=i;cur.n+=hrs[i];}
        else{cur={h1:i,h2:i,n:hrs[i]};bands.push(cur);}
      }else cur=null;
    }
    /* A band has to be narrow enough to BE a cue. Heavy even use produces
       one ten-hour run that is technically the peak and useless as a plan —
       "if it's 9am–7pm" is a day, not a trigger. But collapsing a wide band to
       its single busiest HOUR threw away the habit and lied about its size: a
       six-hour evening block holding 46% of every hit was offered as "6pm ·
       8%". Keep the densest contiguous three-hour sub-run instead — narrow
       enough to pre-commit against, and its share is the share of that run. */
    bands.forEach(function(b){
      if(b.h2-b.h1>=4){
        var w=3, bestS=b.h1, bestN=-1;
        for(var s=b.h1;s<=b.h2-w+1;s++){
          var sum=0;for(var j=s;j<s+w;j++)sum+=hrs[j];
          if(sum>bestN){bestN=sum;bestS=s;}
        }
        b.h1=bestS;b.h2=bestS+w-1;b.n=bestN;
      }
      b.share=Math.round(b.n/tot*100);
    });
    bands.sort(function(a,b){return b.n-a.n;});
    return bands.slice(0,4);
  });}
  function bandLabel(b){
    function h12(h){return (h%12||12)+(h<12?'am':'pm');}
    return b.h1===b.h2?('around '+h12(b.h1)):(h12(b.h1)+'–'+h12((b.h2+1)%24));
  }
  // a plan the record suggests but the user hasn't written a response to yet
  function planSuggestions(){
    var have={};
    (data.plans||[]).forEach(function(p){if(p.band)have[p.band]=1;});
    return cueBands().filter(function(b){return !have[b.h1+'-'+b.h2];});
  }

  /* ================= after zero: the reward ladder =================
     Contingency management is the intervention with the best evidence base
     for cannabis use disorder, and its design rules are specific: the
     reinforcement has to be immediate, concrete, escalating with each
     consecutive success, and reset by a lapse. Marker days at 30/60/90 are
     none of those things in the early weeks, which is where the risk is —
     so the ladder pays daily and climbs.
     The honest caveat is stated in the card, not buried here: the trials
     that produced this evidence verified abstinence externally. Paying
     yourself on your own say-so is the weak form of it, which is why the
     card asks for a person rather than assuming one. */
  /* The trial schedule is $2.50 for a first clean sample, +$1.25 for each
     consecutive one, reset by a positive, running to roughly $1,000 over
     twelve weeks. Those are per URINE SAMPLE at three a week — a constraint
     of testing, not a finding about timing, and the evidence favours
     reinforcement as immediate as it can be had. Paid daily, the trial's own
     numbers would total about $4,500, which is neither affordable nor what
     was tested. So the shape is kept exactly — escalating, reset on lapse,
     periodic bonus — and the magnitude is scaled to land a perfect twelve
     weeks near the trials' ceiling rather than four times past it. */
  var CM_START=1;        // value of a first clean day
  var CM_INC=0.25;       // added for each further consecutive clean day
  var CM_BONUS=10;       // paid on top every CM_EVERY consecutive days
  var CM_EVERY=7;        // 84 clean days ≈ $1,076 — Higgins' schedule tops out near $997.50
  function cmValueOn(n){ // value earned by the nth consecutive clean day
    if(n<=0)return 0;
    return CM_START+CM_INC*(n-1)+(n%CM_EVERY===0?CM_BONUS:0);
  }
  /* Positive evidence a past day was witnessed clean: the app was open that
     day (seen) or a nightly check-in exists. A day with neither is not a slip
     and not a paid day — it is unaccounted for, and it breaks the run because
     "consecutive clean" can only mean consecutive OBSERVED clean. */
  function cmObserved(dk){return !!(data.cm.seen[dk]||data.checkins[dk]);}
  function cmLadder(){return rc('cm',function(){
    var z=zeroDay();
    if(today<z)return null;
    /* Two fixes live here. (1) Settle through YESTERDAY only: a day still in
       progress has not "held", and paying it let a morning claim be banked
       before an evening slip, which then pinned owed to 0 for a week. Today is
       reported as pending instead. (2) Pay only observed days: walking to today
       and crediting `!hits` counted every un-opened day as clean, so a relapse
       the user stopped logging paid out real money — the exact behaviour the
       ladder exists to prevent. */
    var run=0,earned=0,resets=0,unaccounted=0,d=new Date(z);
    while(dkeyOf(d)<todayKey){
      var dk=dkeyOf(d);
      if((countOf(dk)||0)>0){if(run)resets++;run=0;}
      else if(cmObserved(dk)){run++;earned+=cmValueOn(run);}
      else{run=0;unaccounted++;}
      d=addDays(d,1);
    }
    var claimed=0;
    for(var k in data.cm.claimed){
      if(k<dkeyOf(z))continue;   // a claim from an earlier quit is not owed against this one
      var v=Number(data.cm.claimed[k]);
      if(isFinite(v)&&v>0)claimed+=v;
    }
    var todayClean=(countOf(todayKey)||0)===0;
    var displayRun=run+(todayClean?1:0);
    var tp=taperProgress();
    return {run:run,displayRun:displayRun,earned:Math.round(earned*100)/100,claimed:Math.round(claimed*100)/100,
            owed:Math.max(0,Math.round((earned-claimed)*100)/100),resets:resets,unaccounted:unaccounted,
            todayClean:todayClean,pending:todayClean?cmValueOn(run+1):0,
            next:cmValueOn(displayRun+1),
            toBonus:displayRun>0?(CM_EVERY-(displayRun%CM_EVERY))%CM_EVERY:CM_EVERY,
            funded:tp.money};
  });}
  // witness today, once, whenever the app is open after zero — the evidence
  // cmObserved reads back. Written straight to storage; no re-render needed.
  function markSeenToday(){
    if(!isZeroEra){
      // a late-logged eve can hold the last rung a day: the stamp must follow.
      // Outside the zero era a stamp is always stale — the live date is the date.
      if(data.zeroAt){delete data.zeroAt;save();}
      return;
    }
    // nothing has ever been logged: there is no quit to stamp
    if(!data.zeroAt&&!Object.keys(data.days).length)return;
    var dirty=false;
    // freeze the zero anchor the first time we render past it (H12)
    if(!data.zeroAt){data.zeroAt=dkeyOf(zeroDate());dirty=true;}
    if(!data.cm.seen[todayKey]){data.cm.seen[todayKey]=1;dirty=true;}
    if(dirty)save();
  }

  /* ================= after zero: the twelve weeks that matter =================
     The app used to end its real work on zero day and hand over a counter.
     The risk runs the other way: in outpatient samples roughly a quarter
     are back inside a month, near half by three months. So zero opens a
     structured stretch of the same length as the risk it covers, and the
     emphasis moves as the reason people go back moves — withdrawal first,
     then sleep, then the ordinary life the habit used to be wired into. */
  var ZERO_PHASES=[
    {d1:1,d2:7,t:'The peak week',
     f:'Withdrawal crests days 2–6 and passes. Nothing here needs fixing — it needs outlasting.'},
    {d1:8,d2:21,t:'The fade',
     f:'Symptoms flatten out across weeks 2–3. Sleep is the one still moving — expect odd nights and vivid dreams, and don\'t read into any single one.'},
    {d1:22,d2:42,t:'Maintenance',
     f:'The receptor adjustment is largely done. What is left is habit, and habit lives in specific hours of specific days.'},
    {d1:43,d2:84,t:'Consolidation',
     f:'Past the window where most returns happen. The plans keep their hours and the ladder keeps paying.'}
  ];
  function zeroPhaseFor(n){
    for(var i=0;i<ZERO_PHASES.length;i++){
      if(n>=ZERO_PHASES[i].d1&&n<=ZERO_PHASES[i].d2)return ZERO_PHASES[i];
    }
    return n>0?null:null;   // past week 12 the program has graduated
  }

  /* zero-era note keyed to the withdrawal timeline the research maps:
     onset 24–48h, peak days 2–6, fading over 2–3 weeks, sleep last.
     Past the adjustment window the marker days carry the story — each one
     a contingency-management stop: clean time pays for something real. */
  /* How long the lapse reassurance stays on screen, in days of the new run.
     One week, matching ckSlipWatch's window — the stretch the evidence calls
     riskiest after a lapse, and the only stretch that line is written for. */
  var SLIP_ECHO_D=7;
  var MARKERS=[
    [30,'One month. The loops that ran ten years are running on you now.'],
    [60,'Two months — the habit isn’t holding its breath anymore, and neither are you.'],
    [90,'Ninety days — the marker treatment programs graduate on.'],
    [180,'Half a year clean.'],
    [365,'One year. The story card was written for this day.']];
  /* ================= the acute window, timed from the last dose =================
     Every number in the withdrawal literature is anchored to the last DOSE:
     onset 24–48h after cessation, symptoms peaking across days 2–6, most of it
     resolved inside two to three weeks, and sleep and dreams the last to
     settle. (Connor et al., Addiction 2022 — the same review the taper's pace
     comes from.)
     This app read those windows off the day counter instead, which is a
     CALENDAR count: "day 1" is the whole of the first logical day whether the
     last hit landed at 12:05am or 11:55pm. So a last hit at 11pm on zero eve
     got told "symptoms start about now" one hour in, and a log like this one —
     last hit 5pm, zero dated the following day — ran the timeline half a day
     ahead of the body it was describing. An early finish widens the same gap,
     because zero is deliberately back-dated to a whole day.
     Hours since the last hit is the honest clock, and it is the one the
     research is written in. The day counter still owns the milestones (day 30,
     60, 90 are counted in days, and mean days), so both live here, each
     answering the question it is actually the right unit for. */
  var ACUTE=[
    {to:24,  k:'Quiet',    sub:'before onset',
     n:'Withdrawal usually starts <strong>24–48h</strong> after the last dose, so this stretch is mostly habit rather than chemistry — which is not the same as easy.'},
    {to:48,  k:'Onset',    sub:'the 24–48h window',
     n:'The window where symptoms usually begin. You arrive tapered, so expect the blunted version of it.'},
    {to:144, k:'Peak',     sub:'days 2–6',
     n:'<strong>Days 2–6</strong> is the crest, timed from your last hit. It does not get worse than this, and it passes.'},
    {to:336, k:'Fading',   sub:'days 7–14',
     n:'The peak is behind you and the grade flattens across weeks 2–3. Sleep and vivid dreams settle last.'},
    {to:504, k:'Settling', sub:'weeks 2–3',
     n:'The climb back to baseline. Odd sleep can run past a month — that is recovery finishing, not relapse starting.'},
    {to:1/0, k:'Settled',  sub:'past the acute window',
     n:'Past the acute window the research tracks. What is left is habit, and habit lives in particular hours of particular days.'}
  ];
  /* null when nothing is logged — there is no last dose to time from, and the
     day counter is then the only honest clock we have. */
  function acuteWindow(){
    var last=lastHitEver();
    /* a slip entered as a count (no timestamps) is invisible to lastHitEver;
       date the clock from the end of that day instead of the older stamp */
    var lu=lastUseDay();
    if(lu&&(!last||logicalKeyOf(last)<dkeyOf(lu))){
      var lend=new Date(lu.getFullYear(),lu.getMonth(),lu.getDate()+1,DAY_CUTOFF_H);
      last=lend>new Date()?new Date():lend;
    }
    if(!last)return null;
    var h=(Date.now()-last.getTime())/3600000;
    if(h<0)h=0;                                  // a forward-dated import
    /* The clock and the phase are two different questions, and a lapse is
       where they come apart. Time since the last hit stays exactly that — it
       is the run, and the ring says so. But the acute WINDOW is receptor
       adaptation, and one hit on day five does not restart it: the physiology
       has been adjusting since the quit began. So once a slip has broken the
       run, the phase is measured from the zero boundary instead, which is the
       same rule the timeline copy already keeps ("a lapse costs a run, never
       the physiology"). Without this the hero announced a fresh days-2–6 peak
       directly above a card explaining that withdrawal was not restarting. */
    var ph=h;
    if(isZeroEra&&zeroCalDay()>Math.max(0,daysFree()))
      ph=Math.max(h,(Date.now()-zeroDay().getTime())/3600000);
    for(var i=0;i<ACUTE.length;i++)if(ph<ACUTE[i].to)
      return {h:h,ms:h*3600000,phase:ACUTE[i].k,sub:ACUTE[i].sub,note:ACUTE[i].n,
              full:Math.floor(h/24),last:last,i:i};
    return null;
  }
  function zeroTimelineNote(n,cd,noClock){
    // cd = calendar days since zero, passed only by today's call sites.
    // A slip resets n (the run) but not the physiology — once the
    // adjustment window has closed by the calendar, a young run must not
    // replay the withdrawal timeline as if it were starting over.
    /* A slip resets the run (n) but never the receptors. The guard used to
       fire only for a slip AFTER day 21 (cd>21), so a lapse anywhere in the
       first three weeks — the densest slice of the lapse window — fell through
       to the onset/peak copy below and told the user acute withdrawal was
       starting over. It fires on ANY reset now: cd>n means the calendar has
       run ahead of the run, which only happens after a slip. Reads the real
       calendar day so the physiology stays anchored to zero, not to the run. */
    var slipped=!!(cd&&cd>n);
    /* ...but it belongs to the days right AFTER the lapse, not to the rest of
       the person's life. As an unconditional early return it owned everything
       that followed: cd stays ahead of n for good once a run has been broken,
       so one slip on day three replaced the entire post-zero narrative
       permanently — no marker countdown at day 30, 90 or 365, no maintenance
       framing, just the same lapse reassurance every morning forever, while
       the person who never slipped got the whole ladder. The line itself says
       a first lapse predicts nothing; the code was making it predict
       everything. It echoes for the first week of the new run — the same
       window the check-in tightens for — and then the ordinary timeline
       resumes. */
    if(slipped&&n<=SLIP_ECHO_D)
      return 'Day '+cd+' since zero · day '+n+' of a new run — withdrawal isn’t restarting, '+(cd>21?'that adjustment closed '+(cd>35?'weeks':(cd-21)+' day'+(cd-21===1?'':'s'))+' ago':'that adjustment is '+(cd-1)+' day'+(cd-1===1?'':'s')+' in, and one hit does not reset it')+'. A lapse costs a run, never the physiology, and a first lapse predicts nothing — it’s the pattern that matters. The counter climbs again from here.';
    /* Past the echo, both clocks keep running and each keeps its own job: the
       physiology follows the calendar since zero, which no lapse restarted,
       and the milestones follow the run, because "30 days clean" can only mean
       thirty consecutive ones. Naming the run in the lead is what stops the
       two from being read as the same number. */
    var lead=slipped?'Day '+n+' of this run':'Day '+n;
    /* The acute rows read the clock the research is written in — hours since
       the last dose — and only fall back to the day count when nothing is
       logged to time from. The lapse guard above still runs first: after a
       slip the hours reset but the receptors do not, and being dragged back to
       "peak" by one hit is exactly the thing that copy exists to refuse. */
    // after a lapse the hours run from the lapse, not from the quit — the one
    // clock these rows must never be given
    var aw=(slipped||noClock)?null:acuteWindow();   // only today may read the live clock
    if(aw&&n<=21){
      var hh=Math.floor(aw.h);
      // plain text only: one of this function's two call sites writes it into
      // textContent, where markup would show up as markup
      if(aw.i===0)return 'Hour '+hh+' · the first day is usually the quiet one — cannabis withdrawal typically starts 24–48h after the last dose, so what you feel now is mostly the habit, not the chemistry. It is still the stretch where the reaching happens.';
      if(aw.i===1)return 'Hour '+hh+' · the 24–48h onset window, where symptoms usually begin — and you arrive tapered, so expect the blunted version. Waves, not walls.';
      if(aw.i===2)return 'Hour '+hh+' · the days-2–6 peak, measured from your last hit rather than the date — already shaved down by the step-down you did. This is as hard as it gets, and it passes.';
      /* whole days ELAPSED, phrased as a duration — "day 6" beside a counter
         reading "day 7 off" looks like a contradiction, when in fact six full
         days done and being inside the seventh are the same fact in two units */
      if(aw.i===3)return aw.full+' full days since the last dose · past the peak. Withdrawal fades across 2–3 weeks — the grade flattens from here.';
      return aw.full+' full days since the last dose · weeks 2–3, the climb back to baseline. Odd sleep and vivid dreams settle last, and can run past a month — that’s recovery, not relapse risk.';
    }
    /* the withdrawal rows only ever describe an unbroken stretch — after a
       lapse the receptors are on the calendar's clock, which the row below
       states outright rather than dressing the run up as physiology */
    if(!slipped){
      if(n<=2)return 'Days 1–2 · if symptoms come, they start about now — and you arrive tapered, so expect the blunted version. Waves, not walls.';
      if(n<=6)return 'Day '+n+' · the days-2–6 peak window — already shaved down by the step-down you did. This is as hard as it gets, and it passes.';
      if(n<=13)return 'Day '+n+' · past the peak window. Withdrawal fades over 2–3 weeks — the grade flattens from here.';
      if(n<=21)return 'Day '+n+' · weeks 2–3, the climb back to baseline. Odd sleep and vivid dreams settle last — that’s recovery, not relapse risk.';
    }else if(cd<=21){
      return lead+' · '+cd+' days since zero, and the adjustment is still tracking that date — the lapse cost the run, not the progress underneath it. Odd sleep and vivid dreams settle last.';
    }
    if(n<=29)return lead+' · past the three-week mark'+(slipped?' since zero':'')+' — the receptor adjustment the research tracks is largely done. Mood still consistently low from here deserves a professional look; sleep alone gets until week four — it settles last. First marker ahead: day 30.';
    for(var i=0;i<MARKERS.length;i++){
      if(n===MARKERS[i][0])return lead+' · a marker day. '+MARKERS[i][1]+' If a reward was planned for this one, today it gets claimed.';
      if(n<MARKERS[i][0]){
        var t=taperProgress();
        var out=MARKERS[i][0]-n;
        return lead+' · maintenance now, not withdrawal. Next marker: day '+MARKERS[i][0]+', '+
          (out===1?'tomorrow':out+' days out')+' — worth deciding now what it earns'+(t.money?' (~$'+t.money+' already banked)':'')+'.';
      }
    }
    return lead+' · past every marker on the map. The counter only climbs.';
  }

  /* the header's data line: compact facts, not a sentence.
     taper: "Thu Jul 16 · Day 5 of 10 · zero Wed Jul 22 · 6 days"
     zero:  "Day 28 off · 44 clean · best run 28 · day 45 since zero" */
  function renderCountdown(){
    if(noRecord()){$('countdown').textContent='No record on this phone yet';return;}
    var z=zeroDate(), wd=function(d){return WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d);};
    if(isZeroEra){
      var n=daysFree();
      var zs=zeroStats();
      // exact first, ordinal second — "Day 2 off" above a clock reading 41h
      // reads as the app rounding a day and three quarters up to two
      var x=zeroExact(), slipToday=(countOf(todayKey)||0)>0;
      var head=slipToday?'Run restarts <strong>tomorrow</strong>'
        :x?'<strong>'+x+'</strong> since the last hit · day '+Math.max(0,n)
        :'Day <strong>'+Math.max(0,n)+'</strong>';
      $('countdown').innerHTML=head+
        (zs&&zs.slips?' · '+zs.clean+' clean · best run '+zs.best:' · zero was '+wd(z));
    }else{
      /* the date, the zero date, the distance. "Day N of M" came off: it
         counts from the first taper's day one, so on a restarted descent it
         read "Day 80 of 80" the day before a zero that was still ahead. The
         step-down card on Plan keeps its own day count. */
      var tp=taperProgress(), left=tp.daysToZero, start=schedule()[0].start;
      $('countdown').innerHTML=wd(today)+(today<start?' · starts '+wd(start):'')+' · zero <strong>'+wd(z)+
        '</strong> · '+left+' day'+(left===1?'':'s')+' to go';
    }
  }

  /* ---- the taper spectrum: warm amber at a high cap → sage at zero.
     One meaningful colour journey the whole app can lean on. ---- */
  function _lerp(a,b,t){return Math.round(a+(b-a)*t);}
  // ratio 1 = the starting cap, 0 = zero. The Afterglow descent ramp:
  // ember (0) · honey (.40) · citrine (.72) · jade (1) along p = 1 - ratio,
  // light/dark values matching the --r-* tokens.
  function capRGB(ratio){
    ratio=Math.max(0,Math.min(1,ratio));
    var dark=document.documentElement.classList.contains('dark');
    var st=dark?[[255,162,76],[242,201,76],[181,222,106],[79,221,160]]
               :[[201,103,15],[179,133,0],[94,138,28],[21,136,92]];
    var at=[0,.40,.72,1], p=1-ratio, i=0;
    while(i<2&&p>at[i+1])i++;
    var t=(p-at[i])/(at[i+1]-at[i]), a=st[i], b=st[i+1];
    return [_lerp(a[0],b[0],t),_lerp(a[1],b[1],t),_lerp(a[2],b[2],t)];
  }
  // the canvas the staircase sits on (--bg), per theme
  function _paper(){return document.documentElement.classList.contains('dark')?[10,12,17]:[242,243,246];}
  function mixPaper(rgb,amt){var p=_paper();return [_lerp(rgb[0],p[0],amt),_lerp(rgb[1],p[1],amt),_lerp(rgb[2],p[2],amt)];}
  function rgbStr(a){return 'rgb('+a[0]+','+a[1]+','+a[2]+')';}

  /* ================= Plan hero: the staircase contour =================
     One stepped path, tread per rung, drawn as a function of the schedule:
     walked treads solid, the rest dotted, today's tread lit with a knob where
     today sits inside it, and every walked day's logged total stamped under
     its tread (over-cap days tick above it, in clay, with their number).
     Widths follow each rung's real length in days, so a held rung reads
     longer; past ~8 steps the chart scrolls inside the card, parked on today. */
  var stDrawn=false;
  function stWidth(){
    var vw=document.documentElement.clientWidth||393;
    return Math.max(260,Math.min(vw,512)-2*16-2*18);
  }
  /* Both horizontal strips — the contour and the day strip — live on the
     ladder pane, which is display:none until shown; a hidden element measures
     every offset as zero. setPlanPane calls this once the pane is laid out. */
  function centreStrips(){
    var st=$('stairs'), sd=$('schedStrip');
    if(st&&st.clientWidth&&st.querySelector('.st-scroll.wide')&&typeof stCenter==='function'){stCenter();st.dataset.parked='1';}
    if(sd&&sd.clientWidth&&typeof sdCenter==='function'){if(sdCenter())sd.dataset.parked='1';}
  }
  function stGapTxt(p){
    if(p.cap<=0)return 'free';
    if(p.single)return 'evening';
    // through the ceiling: a step labelled 8h under a rule reading 4h is the
    // schedule disagreeing with itself on one screen
    var g0=gapCap(typeof p.spacingH==='number'?p.spacingH:p.spacingH[0]);
    var g1=gapCap(typeof p.spacingH==='number'?p.spacingH:p.spacingH[p.spacingH.length-1]);
    return g0===g1?fmtGapH(g0)+' gap':fmtGapH(g0)+'→'+fmtGapH(g1);
  }
  function stCenter(){
    var sc=document.querySelector('#stairs .st-scroll');
    if(!sc||!sc.clientWidth||sc.scrollWidth<=sc.clientWidth+1)return;
    var hx=+sc.dataset.here||0;
    sc.scrollLeft=Math.max(0,hx-sc.clientWidth/2);
  }
  function renderStairs(){
    var box=$('stairs');if(!box)return;
    var sch=schedule(), maxCap=BASE_PHASES[0].cap, last=sch.length-1;
    var steps=[];
    sch.forEach(function(s,i){
      if(s.skipped||!s.start)return;   // never walked — the rebuild stepped past it
      var p=BASE_PHASES[i];
      var n=i===last?0:Math.max(1,Math.round(((s.end||s.start)-s.start)/MS_DAY)+1);
      steps.push({i:i,s:s,p:p,n:n,u:i===last?1.5:n});
    });
    if(!steps.length){box.innerHTML='';return;}
    var W=stWidth(), units=0,topCap=30;
    steps.forEach(function(st){units+=st.u;topCap=Math.max(topCap,st.p.cap);});
    var dayPx=Math.max(W/units,22);
    /* a one-day tread at 22px is narrower than its own number, so a run of
       them — the week plan's 4 · 2–3 · 2 — printed as one string. Each tread
       is at least as wide as its label; time inside it is spread to match. */
    var CW=0;
    steps.forEach(function(st){
      var lw=st.p.capText.length*(st.i===idx?15.6:11.5)+8;
      st.w=Math.max(st.u*dayPx,lw);st.dpx=st.w/st.u;CW+=st.w;
    });
    CW=Math.round(CW);
    var H=200, yTop=30, base=152, k=(base-4-yTop)/topCap;
    function yv(v){return base-4-Math.min(v,topCap+2)*k;}
    function f1(v){return Math.round(v*10)/10;}
    var x=0;
    steps.forEach(function(st){st.x0=x;x+=st.w;st.x1=x;st.y=yv(st.p.cap);st.cx=(st.x0+st.x1)/2;});
    // where today sits: inside its rung, by day
    var cur=null, hereX=0, zeroEra=isZeroEra;
    steps.forEach(function(st){if(st.i===idx)cur=st;});
    if(cur){
      if(zeroEra)hereX=cur.cx;
      else{
        var off=Math.round((today-cur.s.start)/MS_DAY);
        hereX=cur.x0+Math.min(cur.u,Math.max(0,off)+.5)*cur.dpx;
      }
    }
    var cut=zeroEra?CW:hereX;
    // the stepped contour: 9px corners, either direction (a rebuild climbs)
    var d='M0 '+f1(steps[0].y);
    steps.forEach(function(st,j){
      var nx=steps[j+1];
      if(!nx){d+=' L'+f1(st.x1)+' '+f1(st.y);return;}
      var dy=nx.y-st.y;
      if(Math.abs(dy)<.5){d+=' L'+f1(st.x1)+' '+f1(st.y);return;}
      var sg=dy>0?1:-1, r=Math.min(9,Math.abs(dy)/2,(st.x1-st.x0)/3,(nx.x1-nx.x0)/3);
      d+=' L'+f1(st.x1-r)+' '+f1(st.y)+' Q'+f1(st.x1)+' '+f1(st.y)+' '+f1(st.x1)+' '+f1(st.y+sg*r)+
         ' L'+f1(st.x1)+' '+f1(nx.y-sg*r)+' Q'+f1(st.x1)+' '+f1(nx.y)+' '+f1(st.x1+r)+' '+f1(nx.y);
    });
    // the ramp follows the caps themselves: each tread wears its own colour
    var stops='';
    steps.forEach(function(st){
      stops+='<stop offset="'+(st.cx/CW).toFixed(4)+'" stop-color="'+rgbStr(capRGB(st.p.cap/maxCap))+'"/>';
    });
    var draw=motionOK&&!stDrawn&&document.body.dataset.view==='plan';
    if(draw)stDrawn=true;
    var svg='<svg class="st-svg" width="'+CW+'" height="'+H+'" viewBox="0 0 '+CW+' '+H+'" role="img" aria-label="'+
      steps.map(function(st){return st.p.capText;}).join(', ')+' — zero '+fmtShort(zeroDate())+'">'+
      '<defs><linearGradient id="stRamp" gradientUnits="userSpaceOnUse" x1="0" x2="'+CW+'" y1="0" y2="0">'+stops+'</linearGradient>'+
      '<linearGradient id="stFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>'+
      '<mask id="stMask" maskUnits="userSpaceOnUse" x="0" y="0" width="'+CW+'" height="'+H+'"><rect x="0" y="'+yTop+'" width="'+CW+'" height="'+(base-yTop)+'" fill="url(#stFade)"/></mask>'+
      '<clipPath id="stWalk"><rect x="-6" y="0" width="'+f1(cut+6)+'" height="'+H+'"/></clipPath>'+
      '<clipPath id="stAhead"><rect x="'+f1(cut)+'" y="0" width="'+f1(CW-cut+6)+'" height="'+H+'"/></clipPath></defs>';
    // where it started: the old ~30 a day, dashed, labelled on the far side from today
    var farLeft=hereX>CW/2;
    svg+='<line class="st-old" x1="0" x2="'+CW+'" y1="'+f1(yv(BASELINE))+'" y2="'+f1(yv(BASELINE))+'"/>'+
      '<text class="st-ax" x="'+(farLeft?0:CW)+'" y="'+f1(yv(BASELINE)-7)+'" text-anchor="'+(farLeft?'start':'end')+'">old ~'+BASELINE+' a day</text>';
    svg+='<path class="st-fill'+(draw?' st-in':'')+'" d="'+d+' L'+CW+' '+base+' L0 '+base+'Z" fill="url(#stRamp)" mask="url(#stMask)"/>'+
      '<line class="st-axis" x1="0" x2="'+CW+'" y1="'+base+'" y2="'+base+'"/>';
    svg+='<path class="st-walk'+(draw?' draw-in':'')+'" d="'+d+'"'+(draw?' pathLength="1"':'')+' clip-path="url(#stWalk)"/>';
    if(cut<CW-1)svg+='<path class="st-ahead" d="'+d+'" clip-path="url(#stAhead)"/>';
    // today's tread, lit
    if(cur){
      var r0=Math.min(9,(cur.x1-cur.x0)/3);
      var ta=f1(cur.x0+r0+1), tb=f1(Math.max(cur.x0+r0+2,cur.x1-r0-1));
      svg+='<line class="st-glow breathe" x1="'+ta+'" x2="'+tb+'" y1="'+f1(cur.y)+'" y2="'+f1(cur.y)+'"/>'+
        '<line class="st-lit" x1="'+ta+'" x2="'+tb+'" y1="'+f1(cur.y)+'" y2="'+f1(cur.y)+'"/>';
    }
    // logged actuals on walked treads, and the date + gap rule under each step
    var labels=[];
    steps.forEach(function(st){
      var isNow=st===cur, walked=zeroEra||st.i<idx, capCls=isNow?'now':st.i===last?'zero':walked?'past':'ahead';
      svg+='<text class="st-capn '+capCls+'" x="'+f1(st.cx)+'" y="'+f1(st.y-(isNow?13:11))+'" text-anchor="middle">'+st.p.capText+'</text>';
      if(st.i!==last&&st.n){
        var nums=[],ticks='',dd=new Date(st.s.start);
        for(var j=0;j<st.n;j++,dd=addDays(dd,1)){
          if(dd>=today)break;
          var c=countOf(dkeyOf(dd));
          if(c===null){nums.push('<tspan class="nl">·</tspan>');continue;}
          var ov=c>st.p.cap;
          nums.push('<tspan class="'+(ov?'ov':c===st.p.cap?'at':'un')+'">'+c+'</tspan>');
          if(ov){
            var tx=st.x0+(j+.5)*st.dpx;
            ticks+='<line class="st-tick" x1="'+f1(tx-5)+'" x2="'+f1(tx+5)+'" y1="'+f1(yv(c))+'" y2="'+f1(yv(c))+'"/>';
          }
        }
        if(nums.length){
          var sy=Math.min(st.y+16,base-3);
          svg+=ticks+'<text class="st-act" x="'+f1(st.cx)+'" y="'+f1(sy)+'" text-anchor="middle">'+nums.join(' ')+'</text>';
        }
      }
      var dl=st.i===last?(zeroEra?'zero':WEEKDAYS[st.s.start.getDay()].slice(0,3)+' '+st.s.start.getDate()):fmtShort(st.s.start);
      var gl=st.i===last?(zeroEra?'day '+Math.max(1,zeroCalDay()):'free'):stGapTxt(st.p);
      var wEst=Math.max(dl.length,gl.length)*5.9+6;
      labels.push({st:st,cls:capCls,dl:dl,gl:gl,a:st.cx-wEst/2,b:st.cx+wEst/2,keep:isNow});
    });
    // collision pass: today's label always stays, the rest only where they fit
    var kept=labels.filter(function(l){return l.keep;});
    labels.forEach(function(l){
      if(l.keep)return;
      if(l.a<-2||l.b>CW+2)return;
      for(var q=0;q<kept.length;q++)if(!(l.b+4<kept[q].a||l.a-4>kept[q].b))return;
      kept.push(l);
    });
    kept.forEach(function(l){
      var anc='middle',lx=l.st.cx;
      if(l.a<0){anc='start';lx=Math.max(0,l.st.x0);}else if(l.b>CW){anc='end';lx=Math.min(CW,l.st.x1);}
      svg+='<text class="st-dl '+l.cls+'" x="'+f1(lx)+'" y="'+(base+19)+'" text-anchor="'+anc+'">'+l.dl+'</text>'+
        '<text class="st-gl '+l.cls+'" x="'+f1(lx)+'" y="'+(base+34)+'" text-anchor="'+anc+'">'+l.gl+'</text>';
    });
    // you are here: a knob on the tread, and a pill above today's cap
    if(cur){
      var pill=zeroEra?'Day '+Math.max(0,daysFree())+' off':'Today';
      var pw=pill.length*6.2+18, px=Math.max(pw/2,Math.min(CW-pw/2,cur.cx)), py=cur.y-(zeroEra?33:44);
      svg+='<g class="st-pill"><rect x="'+f1(px-pw/2)+'" y="'+f1(py-11)+'" width="'+f1(pw)+'" height="18" rx="9"/>'+
        '<text x="'+f1(px)+'" y="'+f1(py+2)+'" text-anchor="middle">'+pill+'</text></g>'+
        '<circle class="st-halo" cx="'+f1(hereX)+'" cy="'+f1(cur.y)+'" r="11"/>'+
        '<circle class="st-knob'+(draw?' popin':'')+'"'+(draw?' style="--dl:900ms"':'')+' cx="'+f1(hereX)+'" cy="'+f1(cur.y)+'" r="6"/>';
    }
    // hit areas last: tap a step, open its phase
    steps.forEach(function(st){
      svg+='<rect class="st-hit" data-i="'+st.i+'" x="'+f1(st.x0)+'" y="0" width="'+f1(st.x1-st.x0)+'" height="'+H+'" role="button" tabindex="0" aria-label="'+
        esc(st.s.lbl||fmtShort(st.s.start))+' · cap '+st.p.capText+' — open its step"/>';
    });
    svg+='</svg>';

    // header + the baseline progress track under the chart
    var tpr=taperProgress(), pos=0, visN=steps.length;
    steps.forEach(function(st,j){if(st===cur)pos=j+1;});
    var head='<div class="card-h st-h"><div class="label"><b>The step-down</b> · '+
      (zeroEra?'walked in '+tpr.totalD+' days':today<sch[0].start?'starts '+fmtShort(sch[0].start):'day '+tpr.dayN+' of '+tpr.totalD)+'</div>'+
      (zeroEra?'<span class="chip sm clean"><span class="dot"></span>Landed</span>'
        :'<span class="chip sm acc">Step '+Math.max(1,pos)+' of '+visN+'</span>')+'</div>';
    var pct=zeroEra?100:Math.max(0,Math.min(100,tpr.dropBase));
    var mid=zeroEra?'At zero · '+Math.max(0,daysFree())+' day'+(Math.max(0,daysFree())===1?'':'s')+' off'
      :pct+'% below · zero in '+tpr.daysToZero+' day'+(tpr.daysToZero===1?'':'s');
    var track='<div class="st-base"><div class="st-track" style="--k:'+pct+'%"><span class="st-veil"></span><span class="st-kn"></span></div>'+
      '<div class="st-bl"><span>~'+BASELINE+' baseline</span><b>'+mid+'</b><span>Zero</span></div></div>';
    var prevSc=box.querySelector('.st-scroll'), prevLeft=prevSc?prevSc.scrollLeft:null;
    box.innerHTML=head+'<div class="st-scroll'+(CW>W+1?' wide':'')+'" data-here="'+Math.round(hereX)+'">'+svg+'</div>'+track;
    var sc=box.querySelector('.st-scroll');
    if(CW>W+1){
      // keep a user's scroll across re-renders; park on today the first time
      if(prevLeft!==null&&box.dataset.parked)sc.scrollLeft=prevLeft;
      else if(sc.clientWidth){stCenter();box.dataset.parked='1';}
    }
  }
  (function(){
    var box=$('stairs');if(!box)return;
    function go(i){
      setPlanPane('ladder');
      var t=$('phase-'+i);
      if(!t)return;
      t.open=true;   // a jump to a rung that stays shut has landed on nothing
      // inline:'nearest' or this scrolls the horizontal ancestors too
      t.scrollIntoView({block:'start',inline:'nearest',behavior:motionOK?'smooth':'auto'});
    }
    box.addEventListener('click',function(ev){
      var h=ev.target.closest('.st-hit');if(h)go(h.getAttribute('data-i'));
    });
    box.addEventListener('keydown',function(ev){
      if(ev.key!=='Enter'&&ev.key!==' ')return;
      var h=ev.target.closest('.st-hit');if(!h)return;
      ev.preventDefault();go(h.getAttribute('data-i'));
    });
    // a hidden tab has no width: park on today once the chart can be seen
    if('ResizeObserver' in window)new ResizeObserver(function(){
      if(!box.dataset.parked&&box.clientWidth){stCenter();box.dataset.parked='1';}
    }).observe(box);
  })();

  /* ---- every step, laid out: compact step cards behind a fold ---- */
  function renderPhases(){
    var sch=schedule(), last=sch.length-1;
    var wrap=$('phases');wrap.innerHTML='';
    var n=0,held=0;
    sch.forEach(function(s,i){
      if(s.skipped)return;   // never walked — the rebuild stepped past it
      n++;held+=(s.held||0)+(s.eased||0);
      var p=BASE_PHASES[i];
      /* One rung, one disclosure. Expanded, twenty-odd of these were a wall you
         could only read by scrolling through it, when what the list is for is
         finding a rung. The summary carries what you scan by (ceiling, dates,
         rule); everything else waits for a tap. The step you are on opens
         itself. Zero-ness is the rung's cap, not its position: a restart puts
         a zero interlude in the middle of the ladder. */
      var st=p.cap<=0?'zero':i<idx?'past':i===idx?'now':'ahead';
      var el=document.createElement('details');
      el.className='phase '+st;
      el.id='phase-'+i;
      if(i===idx)el.open=true;
      var chips='';
      if(i===idx)chips+='<span class="chip sm acc">'+(p.cap<=0?'Now':'Today')+'</span>';
      if(s.eased)chips+='<span class="chip sm adjust">Eased +'+s.eased+' day'+(s.eased>1?'s':'')+'</span>';
      if(s.held)chips+='<span class="chip sm adjust">Held +'+s.held+' day'+(s.held>1?'s':'')+'</span>';
      else if(s.early)chips+='<span class="chip sm under">Finished '+s.early+' day'+(s.early>1?'s':'')+' early</span>';
      var why=s.eased?'<p class="ph-note">Eased: the step before ran hard.</p>':'';
      // each scheduled day gets its own row: date, planned windows, that day's gap
      var dayRows='';
      if(s.end){
        var dd=new Date(s.start);
        while(dd<=s.end){
          var dpl=dayPlanOf(dd,i);
          var rowCls='pd-row'+(dd<today?' past':'')+(dkeyOf(dd)===todayKey?' on':'');
          dayRows+='<div class="'+rowCls+'">'+
            '<span class="pd-date">'+WEEKDAYS[dd.getDay()].slice(0,3)+' '+dd.getDate()+'</span>'+
            '<span class="pd-wins">'+(dpl&&dpl.w?dpl.w.join(' · '):'—')+'</span>'+
            '<span class="pd-gap">'+(p.cap<=0?'zero':p.single?'evening':fmtGapH(spacingHOn(dd,i))+' gap')+'</span></div>';
          dd=addDays(dd,1);
        }
        if(dayRows)dayRows='<div class="phase-days">'+dayRows+'</div>';
      }
      el.innerHTML=
        '<summary class="ph-sum"><span class="ph-top"><span class="ph-cap">'+p.capText+'<small>'+(p.cap>0?' a day':' — zero')+'</small></span>'+
        '<span class="ph-dates">'+s.lbl+'</span>'+(chips?'<span class="ph-chips">'+chips+'</span>':'')+'</span>'+
        '<span class="ph-rule">'+p.rule+'</span>'+icon('expand','ph-chev')+'</summary>'+
        '<div class="ph-body">'+why+'<p class="ph-desc">'+p.desc+'</p>'+
        dayRows+
        (p.why?'<p class="phase-evid">'+p.why+' <a class="dlink" href="guide.html#'+p.ref+'">Sources →</a></p>':'')+
        '</div>';
      wrap.appendChild(el);
    });
    var lv=$('phasesFoldLive');
    if(lv){
      lv.textContent=n+' steps · '+(isZeroEra?'all walked':idx<0?'starts at '+BASE_PHASES[0].capText:'on '+phase.capText)+
        (held?' · '+held+' day'+(held>1?'s':'')+' added':'')+' · zero '+fmtShort(zeroDate());
    }
  }

  /* ================= the schedule control =================
     The engine re-derives the whole descent from the log on every render,
     so the dates are always a FUNCTION of the record — never a stored
     answer. That makes them correct, but it also made them opaque: an
     adjustment that silently didn't happen looked identical to one that
     did. This card is the derivation, written out — every day that held a
     step, every hold that was declined, every day added by hand — and it
     is the one place any of them can be reversed. Nothing here is a new
     source of truth; every button edits the record the engine already
     reads, and the whole app repaints from it. */
  function baseZeroDate(){
    var d=new Date(TAPER_START);
    for(var i=0;i<BASE_PHASES.length;i++){if(BASE_PHASES[i].days)d=addDays(d,BASE_PHASES[i].days);}
    return d;
  }
  /* Where a rebuilt descent would re-enter: the smallest rung that clears the
     median of the last three fully-logged days. Median, not mean — one clean
     outlier day should not drag re-entry to a ceiling the other two days
     disprove — and the plan meets the days, never the other way around. */
  function rebSuggest(){
    var vals=[], d=addDays(today,-1), tries=0, startD=schedule()[0].start;
    while(vals.length<3&&tries<14&&d>=startD){
      var c=countOf(dkeyOf(d));
      if(c!==null)vals.push(c);
      d=addDays(d,-1);tries++;
    }
    if(vals.length<3)return null;
    var s=vals.slice().sort(function(a,b){return a-b;}), med=s[1];
    var rungs=[],i;
    for(i=0;i<FINE_RUNGS.length;i++)if(FINE_RUNGS[i].cap>0)rungs.push(FINE_RUNGS[i]);
    rungs.push(COARSE_RUNGS[0]);   // the ladder's top is the last resort
    rungs.sort(function(a,b){return a.cap-b.cap;});
    for(i=0;i<rungs.length;i++)if(rungs[i].cap>=med)
      return {cap:rungs[i].cap,capText:rungs[i].capText,med:med,last:vals.slice().reverse()};
    var top=rungs[rungs.length-1];
    return {cap:top.cap,capText:top.capText,med:med,last:vals.slice().reverse()};
  }
  /* The rebuilt landing's offer. Narrow on purpose — every guard is a reason
     the move would be the wrong prescription:
     zero era only (before zero the other four moves exist for this);
     never twice (a landing that can be rebuilt forever is zero receding
       one mercy at a time — the ratchet the slack budget exists to refuse);
     ritual unsealed (once the stash is out, prescribing another dosing day
       means prescribing a purchase — the road only goes forward);
     first week only, and only when the landing never held — hits on the zero
       day or its morrow, and no two-day clean run since. A run that reached
       two days means zero HELD and then slipped: that is the lapse copy's
       territory ("a first lapse predicts nothing"), and rebuilding the taper
       under it would trade a working quit for more dosing days. */
  function landSuggest(){
    if(!isZeroEra)return null;
    if(data.replan.landing)return null;
    /* not after an early finish. The fifth move is for a zero the calendar
       imposed before the person was ready; an early finish is a zero they
       chose ahead of it, with days of evidence behind it. A slip on that is a
       lapse on a quit that had already started — the counter's business, the
       territory the lapse copy already covers — and rebuilding a taper under
       it would trade a working quit for more dosing days. It also keeps the
       two tails from claiming the same days: one anchor ends the descent, the
       other extends it, and they cannot both own the calendar from here. */
    if(data.replan.finish)return null;
    if(data.replan.restart)return null;   // a first-descent anchor can't postdate a restart
    if(data.ritual&&data.ritual.completedAt)return null;
    if(zeroCalDay()>7)return null;
    var z=zeroDay();
    if(!((countOf(dkeyOf(z))||0)>0||(countOf(dkeyOf(addDays(z,1)))||0)>0))return null;
    var run=0,best=0,dd=new Date(z);
    while(dkeyOf(dd)<todayKey){
      if(!countOf(dkeyOf(dd))){run++;best=Math.max(best,run);}else run=0;   // no entry is a clean day too
      dd=addDays(dd,1);
    }
    if(best>=2)return null;
    // entry: the smallest rung that clears the median of the last three
    // fully-logged days (rebSuggest's reasoning), floored at today's count
    // so the re-entry day is not born over its own ceiling
    var vals=[],d=addDays(today,-1),tries=0,startD=schedule()[0].start;
    while(vals.length<3&&tries<14&&d>=startD){
      var c=countOf(dkeyOf(d));
      if(c!==null)vals.push(c);
      d=addDays(d,-1);tries++;
    }
    var med=vals.length<3?3:vals.slice().sort(function(a,b){return a-b;})[1];
    var tc=countOf(todayKey)||0, need=Math.max(med,tc,1);
    var pool=FINE_RUNGS.concat(LANDING_RUNGS).filter(function(p){return p.cap>0;})
      .sort(function(a,b){return a.cap-b.cap;});
    var rung=null;
    for(var i=0;i<pool.length;i++)if(pool[i].cap>=need){rung=pool[i];break;}
    if(!rung)rung=COARSE_RUNGS[0];
    return {cap:rung.cap,capText:rung.capText,med:med,last:vals.slice().reverse(),
            todayC:tc,newZero:addDays(today,landLen(rung.cap))};
  }
  /* the offer, as a decision block rather than an essay: what the record
     says (the last three full days), what the move does (re-entry, the
     split stair, the zero it lands on), one iris action, then the two
     footnotes and the decline stated before the choice is made. Renders on
     Today (#landCard) and inside the Plan cards — width-agnostic. */
  /* the why-fold survives the re-renders (every hit and tick rebuilds the
     offer's markup): its open state is remembered here. toggle doesn't
     bubble, so it is caught on the way down. */
  var loWhyOpen=false;
  document.addEventListener('toggle',function(e){
    var t=e.target;if(t&&t.classList&&t.classList.contains('lo-why'))loWhyOpen=t.open;
  },true);
  function landOfferHTML(sug){
    var nz=sug.newZero, tail=landTail(sug.cap);
    var steps='<span class="lo-st now">'+sug.capText+'</span>'+
      tail.map(function(c){return '<span class="lo-ar">'+icon('chev','ic-xs')+'</span><span class="lo-st">'+c+'</span>';}).join('')+
      '<span class="lo-ar">'+icon('chev','ic-xs')+'</span><span class="lo-st z">0</span>';
    return '<div class="lo">'+
      '<p class="lo-lede"><b>Zero came before the landing did.</b> Today holds <b>'+sug.todayC+'</b> against a ceiling of nothing, and the record is the only thing this schedule listens to.</p>'+
      '<div class="lo-facts">'+
        '<div class="lo-f"><span class="lo-k">Last 3 full days</span><span class="lo-v">'+(sug.last.length?sug.last.join(' · '):'—')+'</span></div>'+
        '<div class="lo-f"><span class="lo-k">Re-enter tonight</span><span class="lo-v">'+sug.capText+'</span></div>'+
        '<div class="lo-f"><span class="lo-k">Zero lands '+WEEKDAYS[nz.getDay()]+'</span><span class="lo-v">'+fmtShort(nz)+'</span></div>'+
      '</div>'+
      '<div class="lo-chain" aria-label="'+esc(capChain(sug.capText,tail))+', two days each">'+steps+'<span class="lo-each">2 days each</span></div>'+
      '<details class="lo-why"'+(loWhyOpen?' open':'')+'><summary>Read it plainly · why split the stair</summary>'+
      '<p class="lo-p">The descent held — '+
        (sug.last.length?'the last three full days landed <b>'+sug.last.join(', ')+'</b>':'the sitting was holding')+
        ' — and what broke was the final step, the only one in the plan that asks for everything at once. '+
        'So the fifth move, kept for exactly this boundary: <b>rebuild the landing</b>. Split the last stair instead of jumping it — '+
        're-enter tonight at <b>'+sug.capText+'</b>, then <b>'+capChain(sug.capText,tail)+'</b>, two days each. '+
        'Today re-reads as '+sug.todayC+' under a ceiling that exists instead of over one that doesn\'t, and no day on the way down asks for anything the log hasn\'t already watched you do.</p></details>'+
      '<button class="btn iris lo-go" data-sc="land" data-cap="'+sug.cap+'">Rebuild the landing · zero '+fmtShort(nz)+'</button>'+
      '<ul class="lo-fine">'+
        '<li>A softer landing eases the withdrawal — it does not raise the odds, which get made after zero either way.</li>'+
        '<li>This move exists once. After this landing, zero is zero, and a slip there is the counter\'s business, not the schedule\'s.</li>'+
        '<li>Leaving this untouched is also an answer: today stays a lapse on the quit\'s first stretch — recorded, survivable, and the counter climbs from tomorrow.</li>'+
      '</ul></div>';
  }
  /* ================= the sixth move: finished early =================
     Every other move in this app answers a descent that is behind its plan.
     This one answers the opposite, and until it existed the app had no way to
     hear it: the person stopped before the schedule did. The log goes quiet,
     the caps keep coming, and the Today card goes on prescribing an evening
     sitting to someone who has already had their last one — the plan stating
     a fact instead of reading one, which is the failure this whole card
     exists to prevent.
     The date it lands on is not a choice. Withdrawal is timed from the last
     dose, so the day after the last logged hit IS day one whatever the
     calendar says; leaving zero three days out doesn't postpone anything, it
     just mis-dates the counter, the twelve-week arc and every marker hung off
     them. The move renames the day to the true one.
     The one-day valve on the morning banner is the small version of this and
     could never reach here: it takes a single day off the current rung, it
     needs yesterday's count logged to fire at all, and no number of taps can
     shorten a rung below one day — so a person two whole days past their last
     hit has no path down. */
  function finishSuggest(){
    if(isZeroEra)return null;                         // there is nothing left to end
    if(data.replan.finish)return null;                // taken; the schedule card owns the undo
    if(data.replan.restart)return null;               // would postdate the restart: normData drops it
    if(idx<0||idx>=BASE_PHASES.length-1)return null;
    if((countOf(todayKey)||0)>0)return null;          // today has a hit in it — not finished
    var last=lastUseDay();
    if(!last)return null;                             // nothing logged: no last dose to date this from
    var first=addDays(last,1);
    /* A day still in progress has not held — the same rule the morning banner
       keeps ("exclude today so the banner never promises a day not yet held").
       The evening is the hard part and it hasn't happened yet, so the earliest
       honest zero day is one that has finished. */
    if(dkeyOf(first)>=todayKey)return null;
    var z=zeroDate();
    if(first>=z)return null;                          // would move zero later, or not at all
    var sch=schedule(), steps=[], i;
    for(i=idx;i<BASE_PHASES.length-1;i++){
      if(!sch[i].start||sch[i].skipped)continue;
      if(sch[i].end&&sch[i].end<first)continue;       // a rung already fully walked
      steps.push(BASE_PHASES[i].capText);
    }
    return {at:dkeyOf(first),first:first,
            clear:Math.round((today-first)/MS_DAY),   // COMPLETE days at zero behind today
            pulled:Math.round((z-first)/MS_DAY),      // how far the date comes in
            lastHit:lastHitEver(),lastDay:last,steps:steps,z:z};
  }
  function finishOfferHTML(sug){
    var f=sug.first, lh=sug.lastHit;
    return '<div class="sc-fine"><p class="sc-note"><b>You got there before the schedule did.</b> '+
      'The last hit on the record is '+(lh?fmtTime(lh)+' on ':'')+fmtShort(sug.lastDay)+'. Since then the log holds <b>'+
      sug.clear+' complete day'+(sug.clear===1?'':'s')+' with nothing in '+(sug.clear===1?'it':'them')+'</b>, and today is at zero too — '+
      'while the schedule still has '+(sug.steps.length?'<b>'+sug.steps.join(' → ')+'</b> to hand out':'capped days to hand out')+
      ' and zero sitting on '+fmtShort(sug.z)+'. That is the plan describing a taper you have already finished walking.</p>'+
      /* .sc-fine zeroes the top margin on its notes so the first one sits flush
         under the rule; a second paragraph has to put it back */
      '<p class="sc-note" style="margin-top:10px">So the sixth move, and the only one here that pulls the date toward you: <b>finish early</b>. '+
      'Zero moves to <b>'+WEEKDAYS[f.getDay()]+', '+fmtShort(f)+'</b> — the day after your last hit, '+sug.pulled+' day'+(sug.pulled===1?'':'s')+
      ' in from '+fmtShort(sug.z)+' — and the steps still on the calendar close unwalked, because they were dosing days and you have stopped needing them. '+
      'Nothing about the withdrawal changes: that clock started at the last hit either way. What changes is that the counter, the twelve weeks and every marker after them start counting from the day your body actually did.</p>'+
      '<div class="sc-hand"><button class="pri" data-sc="finish" data-k="'+sug.at+'">Finish early — zero '+fmtShort(f)+'</button></div>'+
      '<p class="sc-note">Read the dates before you tap: this counts days the log left <em>empty</em> as days at zero. If anything belongs on one of them, log it from its day page first and this will re-read the record. Reversible today — after that the boundary is stamped and the road goes forward.</p></div>';
  }
  /* The restart's offer. Deliberately NOT gated on a heuristic deciding
     whether your relapse counts: the last thing this app should do to someone
     already using again is make them argue with a threshold. It is available
     the whole time a quit is running, from the schedule card — quiet when
     things are fine, there when they are not — and it leads the Today screen
     only once the log itself shows a pattern rather than a single night,
     because a first lapse is the counter's business and the copy has said so
     from the beginning.
     Re-entry is read the same way every other rebuild reads it: the median of
     the last three logged days, snapped up to a ceiling the ladder has. The
     plan meets the days. */
  function restartSuggest(){
    if(!isZeroEra)return null;
    /* After a restart the zero era used to be a dead end: this move was spent,
       and every other one needs a capped rung still ahead. A later zero that
       came apart now re-enters the ladder as a dated rebuild (z) — the quit
       it closes off becomes an interlude, like the first one did. Only from
       the open-ended zero at the end of the ladder, and not twice in a day. */
    var again=!!data.replan.restart;
    if(again){
      if(idx!==BASE_PHASES.length-1)return null;
      var rbz=rebuildsOf(data);
      if(data.replan.restart.at===todayKey||(rbz.length&&rbz[rbz.length-1].at===todayKey))return null;
    }
    var zb=dkeyOf(zeroDay());
    if(todayKey===zb)return null;   // zero day itself: one hit is a lapse, not a relapse
    /* Only the CURRENT run of using days: walk back from yesterday and stop at
       the first clean one. Reaching further crosses the stretch the quit
       actually held and starts picking up days from the taper before it, which
       is how a re-entry ceiling came out BELOW what the log shows happening
       now — three clean days in the middle, and a median of "2, 15, 5" reads
       5 while yesterday was 15. A ceiling the day is already over by lunchtime
       is not the plan meeting the days, it is the plan setting them up. */
    var run=[],d=addDays(today,-1),tries=0;
    while(tries<21){
      // never across the zero line: the taper's last days are not a relapse
      if(dkeyOf(d)<zb)break;
      var c=countOf(dkeyOf(d));
      if(c===null||c===0)break;
      run.push(c);d=addDays(d,-1);tries++;
    }
    var tc=countOf(todayKey)||0;
    if(!run.length&&tc<=0)return null;
    /* Complete days set the ceiling; today can only raise it. A day still
       being lived has no business arguing the ceiling DOWN — it is not
       finished — but it must not be born over its own ceiling either, which is
       the same floor the rebuilt landing's re-entry keeps. */
    var med=run.length>=3?run.slice(0,3).sort(function(a,b){return a-b;})[1]
           :run.length?Math.max.apply(null,run):0;
    var need=Math.max(med,tc,1);
    var pool=FINE_RUNGS.concat(COARSE_RUNGS).filter(function(q){return q.cap>0;})
      .sort(function(a,b){return a.cap-b.cap;});
    var rung=null;
    if(again)rung=rungAbove(need);   // the second time round, the fuller pool (7, 6, 4…)
    for(var i=0;!rung&&i<pool.length;i++)if(pool[i].cap>=need){rung=pool[i];break;}
    if(!rung)rung=COARSE_RUNGS[0];
    // a return is days, not a night: today counts toward the pattern, but on
    // its own it is still the lapse the counter already handles
    var using=run.length+(tc>0?1:0);
    return {cap:rung.cap,capText:rung.capText,med:med,run:run.slice(0,3).reverse(),
            todayC:tc,days:using,pattern:using>=2,
            newZero:addDays(today,again?modelLen(rung.cap):rsLen(rung.cap)),
            banked:(zeroStats()||{}).clean||0,again:again};
  }
  /* Every ceiling the ladder can start from, at or above what today already
     holds. The log picks a recommendation; it does not get to pick FOR you.
     A re-entry ceiling is the one number in this move that decides how the
     next fortnight feels, and the person choosing it knows things the record
     does not — whether this was a week or a night, whether they want to walk
     back down gently or cut hard. The floor is today's own count, because a
     rung the day has already passed is a day born over its own cap. */
  function restartRungs(floor){
    var seen={},out=[],pool=FINE_RUNGS.concat(COARSE_RUNGS),i,q;
    for(i=0;i<pool.length;i++){
      q=pool[i];
      if(q.cap<=0||q.cap<floor||seen[q.cap])continue;
      seen[q.cap]=1;
      out.push({cap:q.cap,capText:q.capText,zero:addDays(today,rsLen(q.cap))});
    }
    out.sort(function(a,b){return a.cap-b.cap;});
    return out;
  }
  /* Back on a ladder after a later zero. Three paces, the record's first:
     the plan read off the log, two days a rung, or a week. The ceiling and
     pace are transient picks; nothing is written until the button. */
  var rzSel='rec', rzCap=null;
  function rzPlanFor(c,pace){
    if(pace==='rec')return modelPlan(c);
    var h=+pace, tail=r2TailRungs(c,h);
    return [{cap:c,capText:(r2RungAt(c)||{capText:String(c)}).capText,days:h}].concat(tail.map(function(q){return {cap:q.cap,capText:q.capText,days:h};}));
  }
  function reentryOfferHTML(sug){
    var c=(rzCap&&r2RungAt(rzCap))?rzCap:sug.cap;
    var paces=[['rec','From your record'],['2','Two days a step'],['1','One week']];
    function zOf(p){return addDays(today,rzPlanFor(c,p).reduce(function(s,r){return s+r.days;},0));}
    var z=zOf(rzSel);
    var picks=restartRungs(Math.max(sug.todayC,1)).filter(function(r){return r.cap<=Math.max(16,sug.cap);});
    var m=recordModel();
    return '<div class="rz">'+
      '<p class="rz-lede">'+(sug.run.length?'The last '+(sug.run.length===1?'day':sug.run.length+' days')+': <b>'+sug.run.join(', ')+'</b>'+(sug.todayC?', today <b>'+sug.todayC+'</b>':'')+'. ':'Today: <b>'+sug.todayC+'</b>. ')+
        'The '+sug.banked+' clean day'+(sug.banked===1?'':'s')+' stay banked. Back on a ladder from <b>'+(r2RungAt(c)||{capText:c}).capText+'</b>:</p>'+
      recordFactsHTML(c)+
      '<div class="rz-row"><span class="rz-l">Start at</span><div class="gap-picks">'+picks.map(function(r){
        return '<button class="gap-pick'+(r.cap===c?' on':'')+'" data-sc="rzcap" data-cap="'+r.cap+'">'+r.capText+'</button>';}).join('')+'</div></div>'+
      '<div class="rz-row"><span class="rz-l">Pace</span><div class="gap-picks">'+paces.map(function(p){
        return '<button class="gap-pick'+(p[0]===rzSel?' on':'')+'" data-sc="rzpace" data-p="'+p[0]+'">'+p[1]+'<small>'+fmtShort(zOf(p[0]))+'</small></button>';}).join('')+'</div></div>'+
      (rzSel==='rec'?modelChainHTML(c):'<div class="rm-chain">'+rzPlanFor(c,rzSel).map(function(r){return '<span class="rm-st"><b>'+r.capText+'</b><i>'+r.days+'d</i></span>';}).join('<span class="rm-ar">'+icon('chev','ic-xs')+'</span>')+'<span class="rm-ar">'+icon('chev','ic-xs')+'</span><span class="rm-st z"><b>0</b></span></div>')+
      '<button class="r2-go" data-sc="rez" data-cap="'+c+'" data-p="'+rzSel+'">Start — zero '+WEEKDAYS[z.getDay()]+', '+fmtShort(z)+'</button>'+
      '<details class="sc-why"><summary>Why these steps</summary>'+
        '<p class="sc-note">Each cut is at most about a quarter of the ceiling it leaves, so the steps shrink as the number does. Each ceiling is held 2–4 days by how often your own days held at it'+
        (m.breakdown?', and at least 4 from <b>'+m.breakdown+'</b> down, where your record has come apart most':'')+
        ' — withdrawal after a cut peaks around days 2–6, and stacking a second cut on the first is where steps fail.</p>'+
        '<p class="sc-note">There is no cannabis tapering trial; this is your record read against the guidance that exists (NSW Health: about 25% a week). Tapering eases withdrawal — it does not change the odds of staying stopped. That is decided in the weeks after zero.</p></details>'+
      '<p class="r2-undo">Nothing is erased, and you can undo it today. If this was one night rather than a change of direction, leave it — the counter restarts tomorrow on its own.</p></div>';
  }
  function restartOfferHTML(sug){
    if(sug.again)return reentryOfferHTML(sug);
    var nz=sug.newZero;
    return '<div class="sc-fine"><p class="sc-note"><b>Using again, and the ladder is behind you.</b> '+
      (sug.run.length?'The last '+(sug.run.length===1?'full day':sug.run.length+' full days')+' of it came in at <b>'+sug.run.join(', ')+
        '</b>'+(sug.todayC?', and today is at <b>'+sug.todayC+'</b> already':'')
       :'Today is at <b>'+sug.todayC+'</b>')+
      ', against a plan that has nothing left to hand out — the descent finished, and what is on the other side of it is not a schedule, it is a counter. '+
      'That is the one thing this app could not do for you until now: a return had no move, only a smaller number.</p>'+
      '<p class="sc-note" style="margin-top:10px">So the seventh move: <b>start again</b>, from where the days actually are. '+
      'Re-enter at a ceiling you can actually hold and take the rest in half-steps, two days each — from <b>'+sug.capText+
      '</b>, the one your log reads, that is <b>'+capChain(sug.capText,fineTail(sug.cap))+'</b>, with zero on <b>'+
      WEEKDAYS[nz.getDay()]+', '+fmtShort(nz)+'</b>. The extension budget refills either way. '+
      'Nothing is erased and nothing is overwritten: the first descent, every day of it, and the '+sug.banked+' clean day'+(sug.banked===1?'':'s')+
      ' it reached all stay exactly as logged. The new ladder starts below where the last one did <em>because</em> of them.</p>'+
      '<p class="sc-note" style="margin-top:11px"><b>Pick the ceiling you actually want.</b> '+
        sug.capText+' is what the log reads, not a verdict — every rung the ladder has is here, and each one shows where zero lands if you start there. '+
        'Lower is a harder first week and a nearer zero; higher is a gentler re-entry and a later one. Below '+
        (sug.todayC>0?'today\'s '+sug.todayC:'one')+' is not offered, because that is a day already over its own cap.</p>'+
      '<div class="rs-picks">'+restartRungs(Math.max(sug.todayC,1)).map(function(r){
        return '<button class="rs-pick'+(r.cap===sug.cap?' on':'')+'" data-sc="restart" data-cap="'+r.cap+'">'+
          '<b>'+r.capText+'</b><span>zero '+fmtShort(r.zero)+'</span></button>';
      }).join('')+'</div>'+
      '<p class="sc-note">A return inside the first months is the common case, not the failure case — near half of quits see one, which is exactly why this move exists instead of an empty screen. If today was one night rather than a change of direction, leave this alone: the counter already handles a lapse, and it restarts on its own tomorrow.</p></div>';
  }
  /* The eighth move's offer. Every guard is the third answer's guard, one
     descent later — this IS the rebase, re-armed for the descent a restart
     created, and it is offered on exactly the evidence the rebase is offered
     on:
     a second descent, still running (before zero the counter is not the
       subject yet, and at zero the restart is the move that applies);
     never twice (a descent that can be rebuilt forever is zero receding one
       mercy at a time — the ratchet the finite budget exists to refuse);
     not while the date is locked (the lock is the explicit choice to stop
       moving the date, and this move moves it);
     the budget spent (while the schedule is still absorbing days it is still
       describing them, and a hold is the cheaper answer);
     and the log landing a whole rung above today's ceiling — the one
       condition none of the smaller answers can fix. */
  /* Where a rebuilt tail re-enters: the smallest rung clearing the median of
     the last three fully-logged days. Same rule as the rebase's, over the
     fuller pool — with 7, 6 and 4 in it the ceiling it lands on can be one the
     coarse ladder could not express, which is the point of having them. */
  /* SEVEN logged days, not three. The three-day window is right for the
     restart, where the last three days ARE the situation — a relapse is
     current events. It is wrong here, and wrong in the expensive direction.
     A descent mid-walk has weeks of evidence about what this person can
     actually hold, and three days catches whichever end of it happened last:
     a log reading 7, 7, 7, 7, 13, 12, 15 is someone who held seven for most of
     a week and then had three bad days when the ceiling dropped below it, and
     the three-day median calls that 13 and prescribes a re-entry at 14 —
     throwing away the best evidence in the record because it is four days old.
     The seven-day median reads the same log as 7, which is the number that was
     demonstrated. It only diverges from the short window when there is a mix,
     and a mix means the lower number was proven; when a person has genuinely
     escalated, every day in the window is high and both windows agree.
     Still floored by today's own count, for the reason the restart's picker
     is: a rung the day has already passed is a day born over its own cap. */
  function r2Suggest(){
    var vals=[], d=addDays(today,-1), tries=0, startD=schedule()[0].start;
    while(vals.length<7&&tries<21&&d>=startD){
      var c=countOf(dkeyOf(d));
      if(c!==null)vals.push(c);
      d=addDays(d,-1);tries++;
    }
    if(vals.length<3)return null;
    var sorted=vals.slice().sort(function(a,b){return a-b;});
    var med=sorted[Math.floor(sorted.length/2)];
    var need=Math.max(med,countOf(todayKey)||0);
    var pool=descentPool().slice().reverse();       // shallowest first
    var out={med:med,days:vals.length,last:vals.slice(0,3).reverse(),held:sorted[0]};
    for(var i=0;i<pool.length;i++)if(pool[i].cap>=need){
      out.cap=pool[i].cap;out.capText=pool[i].capText;return out;
    }
    out.cap=COARSE_RUNGS[0].cap;out.capText=COARSE_RUNGS[0].capText;
    return out;
  }
  function restart2Suggest(){
    if(isZeroEra)return null;
    var sch=schedule();
    if(!sch.restarted)return null;
    /* Not once-only any more, and that is the fix. The guard here used to be
       `sch.rebuilt`, copied from the moves above it on the reasoning that a
       descent rebuildable forever is zero receding one mercy at a time. That
       reasoning holds for moves that BUY TIME and it does not hold for this
       one, which buys a reachable ceiling: the re-entry is read off the log
       and can never be argued upward, and the evidence gate below — budget
       spent, days landing a whole rung above the cap — is not a thing a person
       can want their way into. Spending it once and then having no answer the
       second time the ladder outran the days was the exact failure this move
       was written for, arriving one level up.
       What the budget still bounds is the drift; what stays bounded here is
       the day: one re-entry per day, so a rung gets a night before it is
       judged. */
    if(sch.rebuilt===todayKey)return null;
    if(sch.locked||sch.slack>0)return null;
    var sug=r2Suggest();
    if(!sug||sug.cap<=cap)return null;
    // how the restarted descent has actually gone: logged days since the
    // re-entry, and how many of them landed over the ceiling they were given
    var over=0,total=0,d=dateOf(sch.restarted);
    while(dkeyOf(d)<todayKey){
      var c=countOf(dkeyOf(d));
      if(c!==null){
        total++;
        var pi=phaseIndexFor(d);
        if(pi>=0&&BASE_PHASES[pi].cap>0&&c>BASE_PHASES[pi].cap)over++;
      }
      d=addDays(d,1);
    }
    return {cap:sug.cap,capText:sug.capText,med:sug.med,last:sug.last,days:sug.days,
            rsCap:sch.rsCap,since:sch.restarted,over:over,total:total};
  }
  /* The transient pick. Not stored in data — nothing has been chosen until the
     commit button is pressed, and a half-made choice has no business surviving
     a reload. Defaults to three: two days a rung is the pace this descent has
     been walking, so it is the one option the log has already argued against. */
  var r2Sel=0;   // the record's pace leads
  /* The ceiling to re-enter at. Null follows the recommendation; a tap pins
     one. Transient like the pace — nothing is chosen until the commit. */
  var r2SelCap=null;
  /* Manual mode. The automatic offer fires on evidence: budget spent, days
     landing a whole rung above the cap. That is the right trigger for a plan
     that has already broken, and it is the wrong one — the only one — for a
     person who can see the next step coming and knows they cannot hold it.
     Complying and miserable produces no evidence at all, so the app had
     nothing to say to "this is not realistic" until it had already stopped
     being true. This is that sentence, given a button. */
  var r2Open=false;
  // ceilings a person can re-enter at by hand: above today's, and no higher
  // than the descent already started from — this move rebuilds a ladder, it
  // does not undo the decision to be on one
  function r2ManualRungs(sugCap){
    var sch=schedule(), top=Math.max(sch.rsCap||0,sugCap||0,COARSE_RUNGS[0].cap===undefined?0:0), out=[];
    if(!top)top=COARSE_RUNGS[0].cap;
    descentPool().forEach(function(q){
      if(q.cap>cap&&q.cap<=top)out.push(q);
    });
    return out.sort(function(a,b){return a.cap-b.cap;});
  }
  function restart2OfferHTML(sug,manual){
    var rsRung=rungAtCap(sug.rsCap), rsText=rsRung?rsRung.capText:sug.rsCap;
    var entryCap=(r2SelCap&&r2RungAt(r2SelCap))?r2SelCap:sug.cap;
    var entryRung=r2RungAt(entryCap)||{capText:String(entryCap)};
    var sel=r2Pace(r2Sel).hold, selZ=addDays(today,r2Len(entryCap,sel));
    // the week walks fewer rungs than the other paces, so each option carries its own chain
    function chainFor(h){return capChain(entryRung.capText,r2Tail(entryCap,h));}
    var chain=chainFor(sel);
    var picks=r2ManualRungs(sug.cap);
    var lede=manual
      ? '<p class="sc-note" style="font-size:13px;color:var(--ink)"><b>Pick a ceiling you can actually hold.</b> '+
        'Today\'s is <b>'+cap+'</b>'+(sug.last?', and your last three full days were <b>'+sug.last.join(', ')+'</b>':'')+'. '+
        'You do not have to blow a ceiling to be allowed to say it is too low — a step you can see you cannot take is worth changing before it is a day you failed rather than a number you fixed.</p>'
      : '<p class="sc-note" style="font-size:13px;color:var(--ink)"><b>This schedule has stopped describing your days.</b> '+
        'Your last three full days: <b>'+sug.last.join(', ')+'</b>'+
        (sug.days>3?' (median of the last '+sug.days+': <b>'+sug.med+'</b>)':'')+'. Today\'s cap: <b>'+cap+'</b>. '+
        (sug.total?sug.over+' of the '+sug.total+' days since you restarted landed over their ceiling, and the':'The')+
        ' extension days are spent — so the ceiling will keep dropping and nothing will stop it.</p>';
    var capRow=picks.length
      ? '<p class="sc-note" style="font-size:13px;color:var(--ink);margin-top:9px"><b>Re-enter at</b>'+
        (manual?'':' — <b>'+sug.capText+'</b> is what your log reads, and you can take a different one')+':</p>'+
        '<div class="gap-picks">'+picks.map(function(q){
          return '<button class="gap-pick'+(q.cap===entryCap?' on':'')+'" data-sc="r2cap" data-cap="'+q.cap+'">'+q.capText+'</button>';
        }).join('')+'</div>'
      : '<p class="sc-note" style="font-size:13px;color:var(--ink);margin-top:9px">Re-entering at <b>'+entryRung.capText+'</b>.</p>';
    return '<div class="sc-fine">'+lede+capRow+
      '<p class="sc-note" style="font-size:13px;color:var(--ink);margin-top:11px">'+
      'Every day you have already logged keeps the ceiling it was lived under. Pick the pace:</p>'+
      '<div class="r2-opts">'+R2_PACES.map(function(p){
        var z=addDays(today,r2Len(entryCap,p.hold));
        var len=r2Len(entryCap,p.hold);
        return '<button class="r2-opt'+(p.hold===sel?' on':'')+'" data-sc="r2pick" data-hold="'+p.hold+'">'+
          '<span class="r2-opt-h"><span class="r2-opt-n">'+p.name+'</span>'+
          '<span class="r2-opt-z">'+len+' days · zero '+fmtShort(z)+'</span></span>'+
          '<span class="r2-opt-l">'+chainFor(p.hold)+'</span>'+
          '<span class="r2-opt-w">'+p.note+'</span></button>';
      }).join('')+'</div>'+
      '<button class="r2-go" data-sc="r2" data-cap="'+entryCap+'" data-hold="'+sel+'">'+
        'Start this schedule — zero '+WEEKDAYS[selZ.getDay()]+', '+fmtShort(selZ)+'</button>'+
      '<p class="r2-undo">Nothing is erased, and you can undo it for the rest of today.'+
      (manual?' <button class="sc-act" data-sc="r2close">Never mind</button>':'')+'</p>'+
      '<details class="sc-why"><summary>Why this, and what it changes</summary>'+
      '<p class="sc-note">This descent re-entered at <b>'+rsText+'</b> on '+fmtShort(dateOf(sug.since))+
      '. Holding a step for one more day cannot close a gap of whole rungs, and it cannot lower a ceiling that is simply too high a bar — that is what this move is for, and it can be taken as often as the ladder needs it.</p>'+
      (sel===1?weekWhyHTML(chain)
      :'<p class="sc-note">The tail runs <b>'+chain+'</b>. Below the daytime cut it steps one hit at a time — 8, 7, 6, 5, 4, 3, then the evenings — because that is the stretch where every attempt on this record has actually come apart, and the same percentage down there is a smaller and smaller number of hits to hold onto. The extension budget refills, so the new ladder has its own five days of give.</p>'+
      '<p class="sc-note">For daily use of this length the evidence leans slower: gradual reduction “over weeks”, and slower the heavier and longer the use. <a class="dlink" href="guide.html#taper">Why →</a></p>')+
      '</details></div>';
  }
  /* ---- one week to zero: the door, and the week written out ----
     Its own door rather than only a fourth row in the pace picker, because
     the picker opens from "this ceiling is too high" and this is the opposite
     sentence: the ladder is too long. Transient like r2Open — nothing is
     chosen until the commit, which writes an ordinary rebuild entry (hold 1)
     and locks the date from today. */
  var wkOpen=false;
  function weekWhyHTML(chain){
    return '<p class="sc-note">The week runs <b>'+chain+'</b> — fewer steps than the ladder has, picked so each cut is close to the same size, and always ending on 2 and then 1, so the last step is a single hit wide.</p>'+
      '<p class="sc-note">The date is locked from the first day. A day that runs over is recorded, and tomorrow is still tomorrow\'s number — the date is the plan. "Let it move" on the lock gives back five days of give if you decide you want them.</p>'+
      '<p class="sc-note">Tapering down eases withdrawal; it does not change the odds of staying stopped, and quitting on a fixed date does as well or better than a slow taper. The weeks after zero are where it is decided — sleep settles last, and a fixed wake time is what settles it. <a class="dlink" href="guide.html#taper">Why →</a></p>';
  }
  // where the week starts: what the log reads, never under today's own count
  function weekEntry(){
    var sug=r2Suggest();
    var c=sug?sug.cap:cap;
    var rung=r2RungAt(c)||{capText:String(c)};
    return {cap:c,capText:rung.capText,last:sug?sug.last:null};
  }
  function weekDoorHTML(){
    var e=weekEntry(), z=addDays(today,r2Len(e.cap,1));
    if(!wkOpen){
      return '<div class="sc-fine"><p class="sc-note"><b>Done in a week?</b> '+
        'This ladder lands zero <b>'+scDate(zeroDate())+'</b>. One step a day from <b>'+e.capText+'</b> lands it <b>'+scDate(z)+'</b>, with the date locked.</p>'+
        '<div class="sc-hand"><button class="pri" data-sc="wkopen">See the week</button></div></div>';
    }
    var tail=r2TailRungs(e.cap,1), rungs=[r2RungAt(e.cap)||{cap:e.cap,capText:e.capText}].concat(tail);
    var total=0, rows='';
    rungs.forEach(function(q,j){
      var d=addDays(today,j);
      total+=q.cap;
      rows+='<div class="sc-row"><span class="sc-d">'+scDate(d)+'</span>'+
        '<span class="sc-k"><span class="sc-n">'+q.capText+'</span>'+
        '<span class="sc-w">'+(q.single?'evening only · one sitting':'up to '+q.sessionMax+' a sitting')+'</span></span></div>';
    });
    rows+='<div class="sc-row wk-zero"><span class="sc-d">'+scDate(z)+'</span>'+
      '<span class="sc-k"><span class="sc-n">0</span><span class="sc-w">zero</span></span></div>';
    var chain=capChain(e.capText,r2Tail(e.cap,1));
    return '<div class="sc-fine">'+
      '<p class="sc-note" style="font-size:13px;color:var(--ink)"><b>Seven days, one step a day, then zero.</b> '+
      (e.last?'Your last three full days were <b>'+e.last.join(', ')+'</b>, so the week starts at <b>'+e.capText+'</b>. ':'')+
      'The whole week is <b>'+total+'</b> hits at most.</p>'+
      '<div class="wk-days">'+rows+'</div>'+
      '<button class="r2-go" data-sc="r2" data-cap="'+e.cap+'" data-hold="1">'+
        'Start the week — zero '+WEEKDAYS[z.getDay()]+', '+fmtShort(z)+'</button>'+
      '<p class="r2-undo">Nothing is erased, and you can undo it for the rest of today. '+
        '<button class="sc-act" data-sc="wkclose">Never mind</button></p>'+
      '<details class="sc-why"><summary>Why a week, and what it changes</summary>'+weekWhyHTML(chain)+'</details></div>';
  }
  /* mini contour for a move: the current plan as a ghost, the move's descent in
     the accent, both from today to the later of the two zero dates. segs are
     [{cap,d}] (d = days, weights); each list is stretched to its stated end. */
  function capNum(t){var m=String(t).match(/(\d+)(?:[–-](\d+))?/);return m?(m[2]?(+m[1]+ +m[2])/2:+m[1]):0;}
  function scCurSegs(extraNow){
    var sch=schedule(), last=sch.length-1, out=[];
    for(var i=Math.max(0,idx);i<last;i++){
      var s=sch[i];if(s.skipped||!s.start||!s.end)continue;
      var a=Math.max(today,s.start), n=Math.round((s.end-a)/MS_DAY)+1+(i===idx?(extraNow||0):0);
      if(n>0)out.push({cap:BASE_PHASES[i].cap,d:n});
    }
    return out;
  }
  function scTailSegs(lead,rungs){
    var out=[{cap:lead,d:2}];
    rungs.forEach(function(r){if(r.cap>0&&r.cap<lead)out.push({cap:r.cap,d:r.days||2});});
    return out;
  }
  function scThumb(opt,optEnd,lock){
    var cur=scCurSegs(0), curEnd=Math.round((zeroDate()-today)/MS_DAY);
    var span=Math.max(1,curEnd,optEnd), W=88, H=44, top=6, base=H-6, maxC=1;
    cur.concat(opt).forEach(function(s){maxC=Math.max(maxC,s.cap);});
    function path(segs,end){
      var tot=0;segs.forEach(function(s){tot+=s.d;});
      if(!tot)return '';
      var x=0,d='',sc=end/tot;
      segs.forEach(function(s,j){
        var y=(base-(base-top)*s.cap/maxC).toFixed(1), x0=(x/span*W).toFixed(1);
        x+=s.d*sc;var x1=(x/span*W).toFixed(1);
        d+=(j?' L':'M')+x0+' '+y+' L'+x1+' '+y;
      });
      return d+' L'+(x/span*W).toFixed(1)+' '+base+' L'+W+' '+base;
    }
    var g=path(cur,curEnd), o=path(opt,optEnd);
    var ex=(optEnd/span*W).toFixed(1);
    return '<svg class="mv-th" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+
      '<line class="th-ax" x1="0" x2="'+W+'" y1="'+base+'" y2="'+base+'"/>'+
      (g?'<path class="th-cur" d="'+g+'"/>':'')+(o?'<path class="th-opt" d="'+o+'"/>':'')+
      (lock?'<line class="th-lock" x1="'+ex+'" x2="'+ex+'" y1="'+(top-2)+'" y2="'+base+'"/>':'')+
      '<circle class="th-end" cx="'+ex+'" cy="'+base+'" r="3"/></svg>';
  }
  function scDate(d){return WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d);}
  var scOpen=null;   // the ledger fold: null = follow the engine, else the user's choice
  function renderSchedCtl(){
    var box=$('schedCtl');if(!box)return;
    var hd=$('schedHead');
    if(idx<0){box.hidden=true;if(hd)hd.hidden=true;return;}
    box.hidden=false;if(hd)hd.hidden=false;
    /* In the zero era the boundary the whole app counts from is the STAMPED
       one (zeroDay), not the live derivation — correcting a taper day later
       must not leave this card announcing one date while the header counts
       from another. Show what is counted from; say so when they differ. */
    var sch=schedule(), causes=sch.causes||[], liveZ=zeroDate(), bz=baseZeroDate();
    var z=isZeroEra?zeroDay():liveZ;
    var drift=isZeroEra&&dkeyOf(liveZ)!==dkeyOf(z);
    var moved=Math.round((z-bz)/MS_DAY);
    var rows='', nAdj=0, nLive=0;
    // after zero the descent is history — its rows explain what happened but
    // are no longer live decisions, so their Undo/Apply buttons come off (an
    // edit here would rewrite a finished record). The zero anchor is frozen
    // regardless (zeroDay), so the counters wouldn't move, but the record
    // should read as settled.
    var settled=isZeroEra;
    function stChip(c,cp){
      return c>cp?'<span class="chip sm over"><span class="dot"></span>Over</span>'
        :c===cp?'<span class="chip sm atcap"><span class="dot"></span>At cap</span>'
        :'<span class="chip sm under"><span class="dot"></span>Under</span>';
    }
    function row(cls,date,num,chip,txt,act){
      if(cls.indexOf('adj')>=0)nAdj++;
      return '<div class="sc-row '+cls+'"><span class="sc-d">'+date+'</span>'+
        '<span class="sc-k">'+(num?'<span class="sc-n">'+num+'</span>':'')+chip+'<span class="sc-w">'+txt+'</span></span>'+
        ((settled?'':act)||'')+'</div>';
    }
    function undoBtn(attrs,lbl){nLive++;return '<button class="btn sm ghost sc-act" '+attrs+'>'+icon('undo','ic-sm')+(lbl||'Undo')+'</button>';}
    causes.forEach(function(h){
      var num=h.c+' <small>of '+h.cap+'</small>', ch=stChip(h.c,h.cap), dt=fmtShort(h.d);
      /* days from before the rebuild: settled history of the descent that was
         abandoned. Stated, muted, and without buttons — undoing one would
         re-cut dates that no longer exist. */
      if(h.pre){
        rows+=row('pre',dt,num,ch,(h.kind==='over'?'held its cap a day longer'
          :h.kind==='defer'?'the step-down deferred'
          :h.kind==='noslack'?'recorded; the dates stayed'
          :'hold declined')+' · before the rebuild','');
        return;
      }
      if(h.kind==='over')rows+=row('adj',dt,num,ch,'held the '+h.cap+' cap a day longer',
        undoBtn('data-sc="decline" data-k="'+h.key+'"'));
      else if(h.kind==='defer')rows+=row('adj',dt,num,ch,'step-down deferred — rode the '+h.rode+' cap, the drop retried after it',
        undoBtn('data-sc="decline" data-k="'+h.key+'"'));
      else if(h.kind==='noslack')rows+=row('kept',dt,num,ch,h.sealed
        ?'ritual done, stash out — zero stayed; the road only goes forward'
        :h.locked
        ?'date locked — this day did not move it'
        :'no slack left — the date stayed','');
      else rows+=row('kept',dt,num,ch,'hold declined, dates left alone',
        '<button class="btn sm ghost sc-act warn" data-sc="apply" data-k="'+h.key+'">Apply it</button>');
    });
    for(var i=0;i<BASE_PHASES.length;i++){
      if(sch[i].skipped)continue;   // never walked — nothing of it to explain
      var m=holdsAt(i), e=sch[i].eased||0, ct='Cap '+BASE_PHASES[i].capText;
      if(m>0)rows+=row('adj','By hand','',
        '<span class="chip sm adjust">'+icon('hold')+'+'+m+' day'+(m>1?'s':'')+'</span>',ct+' · added by hand',
        undoBtn('data-sc="unhold" data-i="'+i+'"'));
      if(m<0)rows+=row('adj','By hand','',
        '<span class="chip sm adjust">'+(-m)+' day'+(m<-1?'s':'')+' early</span>',ct+' · ended early',
        undoBtn('data-sc="unhold" data-i="'+i+'"'));
      if(e>0)rows+=row('adj','Eased','',
        '<span class="chip sm adjust">+'+e+' day'+(e>1?'s':'')+'</span>',ct+' · eased in — the step before ran hard','');
    }

    /* ---- the moves: every answer the engine offers right now, each with
       where zero lands and a mini contour against the current plan ---- */
    var moves='', canMove=!isZeroEra&&idx<BASE_PHASES.length-1, zOff=Math.round((z-today)/MS_DAY);
    function move(cls,thumb,title,out,sub,btns){
      return '<div class="sc-mv '+cls+(thumb?'':' nt')+'">'+(thumb||'')+
        '<div class="mv-tx"><b>'+title+'</b><span class="mv-out">'+out+'</span>'+(sub?'<span class="mv-sub">'+sub+'</span>':'')+'</div>'+
        '<div class="mv-btns">'+btns+'</div></div>';
    }
    if(canMove){
      var hz=addDays(z,1);
      moves+=move('hold',scThumb(scCurSegs(1),zOff+1),'Hold a day',
        phase.capText+' one day longer · zero <b>'+scDate(hz)+'</b>','',
        '<button class="btn sm iris" data-sc="hold" data-i="'+idx+'">'+icon('hold')+'Hold</button>'+
        (holdsAt(idx)>0?'<button class="btn sm ghost" data-sc="unhold" data-i="'+idx+'">'+icon('undo')+'Undo the extra day</button>':''));
      moves+=sch.locked
        ?move('lock on',scThumb(scCurSegs(0),zOff,true),'Date locked',
          'zero stays <b>'+scDate(z)+'</b> whatever holds','over-cap days are recorded and leave the dates alone',
          '<button class="btn sm ghost" data-sc="unlock">'+icon('undo')+'Let it move</button>')
        :move('lock',scThumb(scCurSegs(0),zOff,true),'Lock the date',
          'zero stays <b>'+scDate(z)+'</b> whatever holds','',
          '<button class="btn sm ghost" data-sc="lock">'+icon('lock')+'Lock</button>');
    }
    /* Two answers to "this step is too big": take smaller cuts (the finer
       ladder — same finish date, because two one-day steps cost what one
       two-day step did) or take more time at each (the gentle ladder — zero
       moves later, which for a long daily habit is the trade the evidence
       leans toward). Both are offered from a standard ceiling; each reverses
       while you are still on the step you switched on. */
    /* after a rebuild — descent or landing — the pace switches are moot: the
       rebuilt tail is half-steps at two days by construction, and the walked
       descent's pace survives only as history, which re-filing would falsify */
    var paceNote='';
    if(canMove&&!sch.rebased&&!sch.landed){
      var fb=data.replan.fineBelow, gb=data.replan.slowBelow;
      if(gb&&cap>=gb){
        moves+=move('on',scThumb(scCurSegs(0),zOff),'The gentle pace is on',
          'each ceiling from '+phase.capText+' held ~a week · zero <b>'+scDate(z)+'</b>',
          'later on purpose; can go back while you are still on the '+phase.capText+' step',
          '<button class="btn sm ghost" data-sc="coarse">'+icon('undo')+'Standard pace</button>');
      }else if(fb&&cap>=fb){
        moves+=move('on',scThumb(scCurSegs(0),zOff),'Smaller steps are on',
          '<span class="mono">'+capChain(phase.capText,fineTail(fb))+'</span>',
          'can go back while you are still on the '+phase.capText+' step — once a smaller step is walked, undoing it would re-file days against a ceiling they were never held to',
          '<button class="btn sm ghost" data-sc="coarse">'+icon('undo')+'Full steps</button>');
      }else if(!fb&&!gb&&COARSE_CAPS[cap]){
        if(phase.fineClose&&fineTail(cap).length>coarseTail(cap).length){
          moves+=move('soft',scThumb(scTailSegs(cap,FINE_RUNGS),zOff),'Smaller steps',
            '<span class="mono">'+capChain(phase.capText,fineTail(cap))+'</span>',
            'zero stays <b>'+scDate(z)+'</b> — two one-day steps cost what one two-day step did (now '+capChain(phase.capText,coarseTail(cap))+')',
            '<button class="btn sm ghost" data-sc="fine">Take smaller steps</button>');
        }
        var extra=gentleExtraBelow(cap);
        if(extra>0){
          var gz=addDays(z,extra);
          moves+=move('soft',scThumb(scTailSegs(cap,GENTLE_RUNGS),zOff+extra),'Take it slower',
            '<span class="mono">'+capChain(phase.capText,coarseTail(cap))+'</span> · ~a week each',
            'zero moves to <b>'+scDate(gz)+'</b> (+'+extra+' days). For a decade of daily use the evidence leans this way: gradual reduction “over weeks”, slower the heavier and longer the use. <a class="dlink" href="guide.html#taper">Why →</a>',
            '<button class="btn sm ghost" data-sc="slow">Take the rest slower</button>');
        }
      }
    }
    /* The third answer, offered only at the moment it is true: the budget is
       spent, the schedule has stopped adjusting, and the last three full days
       sit above today's cap — the plan has stopped describing anything. A
       hold buys a day, the pace switches soften steps still to come, but none
       of them can close a gap of whole levels that has already opened. Shown
       as the arithmetic, like every card here: what the days actually were,
       where re-entry lands, what zero becomes. */
    /* The gap ceiling — a hand on the schedule rather than a move that
       rebuilds it, and a standing preference rather than a dated one-off, so
       it carries no undo of its own: pick another value, or put it back. */
    if(!isZeroEra&&idx>=0&&idx<BASE_PHASES.length-1&&!phase.single&&spacingRawOn(today,idx)>0){
      var rawNow=spacingRawOn(today,idx), curMax=gapMax(), effNow=spacingHOn(today,idx);
      moves+='<div class="sc-mv gapctl nt"><div class="mv-tx"><b>Hours between sittings</b>'+
        '<span class="mv-out">this step asks <b>'+fmtGapH(rawNow)+'</b>'+
        (curMax&&effNow<rawNow?' · narrowed to <b>'+fmtGapH(effNow)+'</b> by your ceiling':curMax?' · already inside your '+fmtGapH(curMax)+' ceiling':'')+'</span>'+
        '<span class="mv-sub">The widening gap is what the taper enforces — the cap says how much, the gap says the day can\'t be one long sitting. If it asks more hours than your day has shape for, set a ceiling: it only ever narrows.</span>'+
        '<div class="gap-picks">'+
          '<button class="gap-pick'+(!curMax?' on':'')+'" data-sc="gapmax" data-h="0">As planned</button>'+
          GAP_CHOICES.map(function(h){
            return '<button class="gap-pick'+(curMax===h?' on':'')+'" data-sc="gapmax" data-h="'+h+'">'+fmtGapH(h)+'</button>';
          }).join('')+'</div>'+
        (curMax?'<span class="mv-sub">The day\'s windows re-space inside the hours this step already used, and every step below narrows the same way.</span>':'')+
        '</div></div>';
    }
    var reb='', rebLive=false, landLive=false;
    if(!isZeroEra&&!sch.rebased&&!sch.landed&&!sch.restarted&&!sch.locked&&sch.slack<=0){
      var sug=rebSuggest();
      if(sug&&sug.cap>cap){
        rebLive=true;
        var nz=addDays(today,rebLen(sug.cap));
        reb=move('reb',scThumb(scTailSegs(sug.cap,FINE_RUNGS),Math.round((nz-today)/MS_DAY)),'Rebuild the descent',
          'last 3 days <b>'+sug.last.join(', ')+'</b> vs cap '+cap+' · zero <b>'+scDate(nz)+'</b>',
          'The plan and the days have come apart, and the slack is spent — the dates above no longer describe what is happening. '+
          'Re-enter at <b>'+sug.capText+'</b>, a ceiling your log shows holding, then half-steps, two days each: <span class="mono">'+capChain(sug.capText,fineTail(sug.cap))+'</span>. '+
          'Later than the date above, and honestly reachable, which the date above is not. Every logged day keeps its record, and the extension budget refills for the new descent.',
          '<button class="btn sm iris" data-sc="reb" data-cap="'+sug.cap+'">Rebuild from '+sug.capText+'</button>');
      }
    }else if(sch.rebased===todayKey){
      reb=move('on',null,'Descent rebuilt today',
        're-entering at <b>'+sch.rebCap+'</b>',
        'It can still go back — tomorrow the rebuilt steps will have logged days against them, and undoing it then would re-file those days against ceilings they were never held to.',
        '<button class="btn sm ghost" data-sc="unreb">'+icon('undo')+'Back to the old descent</button>');
    }
    /* the eighth move sits with the rest, offered and reversed in the same
       place. Its undo is same-day like every other rebuild: by tomorrow the
       rebuilt rungs have logged days against them, and unwinding would re-file
       those days under ceilings they were never held to. */
    var r2='';
    var r2g=restart2Suggest();
    if(r2g)r2=restart2OfferHTML(r2g,false);
    else if(sch.restarted&&!isZeroEra&&idx>=0&&idx<BASE_PHASES.length-1&&sch.rebuilt!==todayKey&&r2ManualRungs().length){
      /* the manual door. Always present on a restarted descent that still has
         a rung above today's — because "I can't hold this" is a thing a person
         knows before the log does, and the automatic offer above only ever
         speaks after the fact. */
      var man=r2Suggest()||{cap:cap,capText:phase.capText,last:null};
      man.rsCap=sch.rsCap;man.since=sch.restarted;
      r2=r2Open
        ? restart2OfferHTML(man,true)
        : '<div class="sc-fine"><p class="sc-note"><b>Is this ceiling too low?</b> '+
          'Today asks for <b>'+cap+'</b>. If that is not a number you can hold, the ladder can be rebuilt from one you can — '+
          'as often as it needs to be, and without waiting for a day you went over to prove it.</p>'+
          '<div class="sc-hand"><button data-sc="r2open">Rebuild from a higher ceiling</button></div></div>';
    }
    else if(sch.rebuilt===todayKey){
      var r2r=landRungAt(sch.r2Cap);
      r2='<div class="sc-fine"><p class="sc-note">This descent was rebuilt today, re-entering at <b>'+
        (r2r?r2r.capText:sch.r2Cap)+'</b>, <b>'+r2PaceText(sch.r2Hold)+'</b>. '+
        'It can still go back to the restarted ladder as it stood — tomorrow the rebuilt steps will have logged days against them.</p>'+
        '<div class="sc-hand"><button data-sc="unr2">Undo — back to the ladder as it stood</button></div></div>';
    }
    /* the sixth move, offered and reversed in the same place as the rest.
       Its undo stays available only on the day it was TAKEN — which is not the
       date it landed on, so it keys off finishedOn. By tomorrow the zero anchor
       is stamped and the counter has been paying against it. */
    /* the seventh move sits with the rest. Its undo is same-day like the
       others; after that the second descent has logged days against it, and
       unwinding would re-file them under ceilings they were never held to. */
    var rst='';
    var rsg=restartSuggest();
    if(rsg)rst=restartOfferHTML(rsg);
    else if(sch.restarted===todayKey){
      rst='<div class="sc-fine"><p class="sc-note">The ladder was restarted today, re-entering at <b>'+
        (rungAtCap(sch.rsCap)?rungAtCap(sch.rsCap).capText:sch.rsCap)+'</b>. '+
        'It can still go back to the zero era as it stood — tomorrow the new steps will have logged days against them.</p>'+
        '<div class="sc-hand"><button data-sc="unrestart">Undo — back to the counter</button></div></div>';
    }
    var fin='';
    var fsg=finishSuggest();
    if(fsg)fin=finishOfferHTML(fsg);
    else if(sch.finishedOn===todayKey){
      fin='<div class="sc-fine"><p class="sc-note">The descent was closed out today — zero moved back to <b>'+
        fmtShort(dateOf(sch.finished))+'</b>, the day after the last hit on the record. '+
        'It can still go back to the schedule as it stood; tomorrow the counter will have been paying against this boundary.</p>'+
        '<div class="sc-hand"><button data-sc="unfinish">Undo — back to the schedule as it stood</button></div></div>';
    }
    /* the fifth move lives here too — the schedule card is where every other
       move is offered and reversed, and the zero-era Today card carries the
       same offer where the moment actually finds you */
    var land='';
    if(isZeroEra){
      var lsg=landSuggest();
      if(lsg){land='<div class="sc-landing">'+landOfferHTML(lsg)+'</div>';landLive=true;}
    }else if(sch.landed===todayKey){
      var lr=landRungAt(sch.ldCap);
      land=move('on',null,'Landing rebuilt today',
        're-entering at <b>'+(lr?lr.capText:sch.ldCap)+'</b>',
        'It can still go back — tomorrow the landing steps will have logged days against them, and undoing it then would re-file those days against ceilings they were never held to.',
        '<button class="btn sm ghost" data-sc="unland">'+icon('undo')+'Back to zero as it stood</button>');
    }

    /* Slack is shown as a depleting resource rather than reported after the
       fact, because the whole point is that it is spendable and finite. */
    var pips='';
    for(var q=0;q<sch.slackTotal;q++)pips+='<i'+(q<sch.slack?' class="on"':'')+'></i>';
    var ext=sch.locked
      ?'<div class="sc-ext"><div class="label">Extension days</div><span class="chip sm ghost sc-lockchip">'+icon('lock')+'Date locked</span></div>'
      :'<div class="sc-ext"><div class="label">Extension days</div><div class="n-md">'+sch.slack+'<small> of '+sch.slackTotal+' left</small></div>'+
        '<div class="sc-pips" aria-hidden="true">'+pips+'</div></div>';
    var slackLine;
    if(sch.locked)slackLine='<b>Date locked.</b> Over-cap days from the lock forward are recorded, and leave the dates alone.';
    else if(sch.slack>0)slackLine=(sch.rebuilt||sch.restarted||sch.landed||sch.rebased
        ?'The budget refilled at the '+(sch.restarted&&!sch.rebuilt?'restart':'rebuild')+' — slack exists to stop drift, and a dated choice is the opposite of drift. '
        :'')+'When they are gone the schedule stops moving zero and the choice becomes yours.';
    else slackLine='<b>Slack spent.</b> An over-cap day now gets recorded and the date holds. That is the design, not a failure: tapering eases withdrawal, it does not improve the odds of stopping, and a date that keeps moving spends the part that does.';
    var sub=sch.rebuilt&&sch.rebuilt>todayKey?'the week starts '+scDate(dateOf(sch.rebuilt))+' at '+sch.r2Cap+', one step a day'
      :sch.rebuilt?'rebuilt '+fmtShort(dateOf(sch.rebuilt))+' · re-entered at '+(landRungAt(sch.r2Cap)?landRungAt(sch.r2Cap).capText:sch.r2Cap)+', '+r2PaceText(sch.r2Hold)
      :sch.restarted?'restarted '+fmtShort(dateOf(sch.restarted))+' · re-entered at '+(rungAtCap(sch.rsCap)?rungAtCap(sch.rsCap).capText:sch.rsCap)
      :sch.finished?'finished early '+fmtShort(dateOf(sch.finished))+' · the day after the last hit'
      :sch.landed?'landing rebuilt '+fmtShort(dateOf(sch.landed))+' · re-entered at '+(landRungAt(sch.ldCap)?landRungAt(sch.ldCap).capText:sch.ldCap)
      :sch.rebased?'descent rebuilt '+fmtShort(dateOf(sch.rebased))+' · re-entered at '+sch.rebCap
      :moved>0?moved+' day'+(moved>1?'s':'')+' later than the original plan'
      :moved<0?(-moved)+' day'+(moved<-1?'s':'')+' earlier than the original plan'
      :'exactly the original plan';
    if(isZeroEra)sub+=' · stamped, and everything counts from here';
    var subCls=sch.rebuilt||sch.restarted||sch.finished||sch.landed||sch.rebased||moved?'adj':'';
    var driftNote=drift?'<p class="sc-note sc-drift">Correcting a taper day since then re-derives the descent to <b>'+fmtShort(liveZ)+
      '</b>, but the boundary above is the one already stamped and paid against, so it stands — the counters would otherwise jump every time an old day was edited. The record below still reflects the correction.</p>':'';
    var top='<div class="sc-top"><div class="sc-zero"><div class="label">'+(isZeroEra?'Zero was':'Zero date')+'</div>'+
        '<div class="n-lg">'+scDate(z)+'</div><div class="sc-sub '+subCls+'">'+sub+'</div></div>'+ext+'</div>';
    var nRows=(rows.match(/class="sc-row/g)||[]).length;
    var count='<div class="sc-count"><span class="chip sm '+(nAdj?'adjust':'ghost')+'">'+nAdj+' adjustment'+(nAdj===1?'':'s')+'</span>'+
      '<span>'+(isZeroEra?'the descent, settled':nAdj?'every one undoable':'nothing has moved the descent')+'</span></div>';
    var ledger=rows
      ?'<div class="sc-ledger" aria-label="Adjustments ledger"><div class="sc-lh">Re-derived from your log each paint</div>'+rows+'</div>'
      :'<p class="sc-empty">'+(isZeroEra?'The descent ran exactly as drawn — every logged day landed at or under its cap.'
        :'Every logged day landed at or under its cap, and no hold was ever offered. If one runs over, the engine holds that cap a day — it lands here, with Undo.')+'</p>';
    var nMoves=(moves.match(/class="sc-mv/g)||[]).length;
    var moveBlock=moves?'<div class="sc-moves"><div class="sc-lh">'+(sch.locked||sch.rebased||sch.landed||sch.restarted?'Moves':'If a step is too big')+
        ' <span>'+icon('undo','ic-xs')+'every move can be undone</span></div>'+moves+'</div>':'';
    var foot=isZeroEra?''
      :'<p class="sc-note">A day only holds its step when its <em>logged total</em> goes over that day\'s cap. A rough day that still landed under won\'t move anything on its own — hold it above if the step needs room, or correct the day\'s count from its day page and the whole descent re-adjusts.</p>';
    /* Order of business: a pending choice outranks settled history, so the
       live offers lead the card, the moves follow, and the record folds in
       behind them. The record opens by itself only when it is short and
       nothing is waiting to be decided. */
    /* the week door sits beside the manual one, on a restarted descent whose
       ladder still runs past a week. Not while the automatic offer is up — its
       pace picker already carries the week as a row — and not once the
       newest rebuild is a week, which is the door already walked through. */
    var wk='';
    if(!r2g&&sch.restarted&&!isZeroEra&&idx>=0&&idx<BASE_PHASES.length-1&&
       sch.rebuilt!==todayKey&&sch.r2Hold!==1&&
       r2Len(weekEntry().cap,1)<daysToZero())wk=weekDoorHTML();
    var lead=rst+fin+wk+r2+reb+land;
    /* What the Plan tab's dot is for. Only a live OFFER counts — the same
       strings also carry the same-day undo of a move already taken, and a
       receipt is not something to decide. */
    planDecision=!!(r2g||rsg||fsg||rebLive||landLive);
    var auto=!lead&&!isZeroEra&&nRows>0&&nRows<=4;
    var open=scOpen===null?auto:scOpen;
    var sumTxt=nRows?nRows+' entr'+(nRows===1?'y':'ies')+' · '+nAdj+' moved the descent':'nothing moved it';
    box.innerHTML=top+driftNote+count+
      (lead?'<div class="sc-lead">'+lead+'</div>':'')+
      '<p class="sc-slack">'+slackLine+'</p>'+moveBlock+
      '<details class="sc-more"'+(open?' open':'')+'><summary><span class="sc-mt">The record</span><span class="sc-ml">'+sumTxt+'</span></summary>'+
      '<div class="sc-body">'+ledger+foot+'</div></details>';
    var det=box.querySelector('.sc-more');
    det.querySelector('summary').addEventListener('click',function(){scOpen=!det.open;});
  }

  /* ---- the focal "where I'm at today" plan card ---- */
  var tpFold={feel:false,dol:false};   // inner folds survive the re-render
  function lmin(t){var m=t.getHours()*60+t.getMinutes();return m<DAY_CUTOFF_H*60?m+1440:m;}
  function wmin(t){var m=parseWin(t);if(m==null)return null;return m<DAY_CUTOFF_H*60?m+1440:m;}
  /* one-line data for the feel fold: "wait till 10a · hump 1p & 6p · debt 9p" */
  function feelSum(d,di){
    var fc=feelForecast(d,di);
    if(!fc||!fc.slots.length)return '';
    var am='',humps=[],dip='',ghost='',waves=false;
    fc.slots.forEach(function(sl){
      if(sl.kind==='am'&&sl.e!=null)am='wait till '+fmtMin(sl.e);
      else if(sl.kind==='edge'&&sl.s!=null)humps.push(fmtMin(sl.s));
      else if(sl.kind==='edge')waves=true;
      else if(sl.kind==='dip'&&sl.s!=null)dip='debt '+fmtMin(sl.s);
      else if(sl.kind==='ghost'&&sl.s!=null&&!ghost)ghost='ghost '+fmtMin(sl.s);
    });
    var out=[];
    if(am)out.push(am);
    if(humps.length)out.push('hump '+humps.slice(0,2).join(' & '));
    else if(waves)out.push('waves, not walls');
    if(ghost)out.push(ghost);
    if(dip)out.push(dip);
    if(!out.length)out.push(fc.slots.length+' patches mapped');
    return out.slice(0,3).join(' · ');
  }
  function tpFoldHTML(key,ic,title,live,body){
    return '<details class="tp-fold" data-f="'+key+'"'+(tpFold[key]?' open':'')+'><summary>'+
      '<span class="tf-ic" aria-hidden="true">'+icon(ic)+'</span><span class="tf-t">'+title+'</span>'+
      (live?'<span class="tf-l">'+live+'</span>':'')+'</summary><div class="tf-b">'+body+'</div></details>';
  }
  function rulesHTML(p,d,di,pl){
    if(p.single){
      var w=pl&&pl.w&&pl.w[0];
      return '<div class="tp-rules"><div><span class="n-xl">'+p.capText+'</span><span>hits max</span></div>'+
        '<div><span class="n-xl">1</span><span>session</span></div>'+
        '<div><span class="n-xl">'+(w?w.replace(/([ap])$/,'<span class="unit">$1</span>'):'eve')+'</span><span>evening only</span></div></div>';
    }
    return '<div class="tp-rules"><div><span class="n-xl">'+p.capText+'</span><span>hits max</span></div>'+
      '<div><span class="n-xl">'+p.sessionMax+'</span><span>a session</span></div>'+
      '<div><span class="n-xl">'+fmtGapH(spacingHOn(d,di)).replace('h','<span class="unit">h</span>')+'</span><span>between</span></div></div>';
  }
  /* today's rail, 6a → 2a: the plan's windows as capsules holding the
     session's hit dots (done ✓ with the real first-hit time, next dashed in
     the accent), the gap between each, and the now tick */
  function dayRailSVG(pl,p){
    var W=325,ty=40,a0=360,a1=1560;
    function X(m){return Math.max(0,Math.min(W,(m-a0)/(a1-a0)*W));}
    var wins=(pl&&pl.w?pl.w:[]).map(function(t){return {t:t,m:wmin(t)};}).filter(function(w){return w.m!=null;});
    if(!wins.length)return '';
    wins.sort(function(a,b){return a.m-b.m;});
    var ses=sessionsFor(todayKey).map(function(s){return {m:lmin(s[0]),first:s[0],n:s.length,w:null};});
    // match each sitting to its nearest window (within 2½h), once
    ses.forEach(function(s){
      var best=null,bd=151;
      wins.forEach(function(w){if(!w.s&&Math.abs(w.m-s.m)<bd){bd=Math.abs(w.m-s.m);best=w;}});
      if(best){best.s=s;s.w=best;}
    });
    var nowM=lmin(new Date()), si=sessionInfo(), nextW=null, lastDone=-1;
    wins.forEach(function(w,j){if(w.s)lastDone=j;});
    for(var j=lastDone+1;j<wins.length;j++){nextW=wins[j];break;}
    var mx=p.sessionMax||3;
    var s='<svg class="tp-rail" viewBox="0 0 '+W+' 86" role="img" aria-label="Windows '+
      wins.map(function(w){return w.t+(w.s?' done, '+w.s.n+' hits':w===nextW?' next':'');}).join(', ')+'">';
    s+='<line class="rl-track" x1="3" x2="'+(W-3)+'" y1="'+ty+'" y2="'+ty+'"/>';
    if(ses.length&&nowM>ses[0].m)s+='<line class="rl-so" x1="'+X(ses[0].m).toFixed(1)+'" x2="'+X(nowM).toFixed(1)+'" y1="'+ty+'" y2="'+ty+'"/>';
    // ends + each planned window time, under the track
    s+='<text class="rl-ax" x="0" y="80" text-anchor="start">6a</text><text class="rl-ax" x="'+W+'" y="80" text-anchor="end">2a</text>';
    wins.forEach(function(w){s+='<text class="rl-ax" x="'+X(w.m).toFixed(1)+'" y="80" text-anchor="middle">'+w.t+'</text>';});
    var nowX=X(nowM);
    // gap labels between windows
    for(var g=1;g<wins.length;g++){
      var gx=(X(wins[g-1].m)+X(wins[g].m))/2;
      if(Math.abs(gx-nowX)<24&&nowM>a0&&nowM<a1)continue;
      s+='<text class="rl-gap" x="'+gx.toFixed(1)+'" y="'+(ty+23)+'" text-anchor="middle">'+fmtGapH((wins[g].m-wins[g-1].m)/60)+'</text>';
    }
    // sittings that matched no window: small neutral beads
    ses.forEach(function(x){if(!x.w)s+='<circle class="rl-off" cx="'+X(x.m).toFixed(1)+'" cy="'+ty+'" r="4"/>';});
    wins.forEach(function(w){
      var cx=X(w.m), k=w.s?'done':w===nextW?'next':'plan', cw=Math.max(30,mx*8+6);
      cx=Math.max(cw/2+1,Math.min(W-cw/2-1,cx));
      s+='<rect class="rl-win '+k+'" x="'+(cx-cw/2).toFixed(1)+'" y="'+(ty-13)+'" width="'+cw+'" height="26" rx="13"/>';
      var n=w.s?w.s.n:0;
      for(var i=0;i<mx;i++){
        s+='<circle class="rl-dot'+(i<n?' on':'')+'" cx="'+(cx-(mx-1)*4+i*8).toFixed(1)+'" cy="'+ty+'" r="2.8"/>';
      }
      if(n>mx)s+='<text class="rl-more" x="'+(cx+cw/2+3).toFixed(1)+'" y="'+(ty+4)+'">+'+(n-mx)+'</text>';
      var lbl;
      if(w.s)lbl=fmtTime(w.s.first).replace(/\s?[AP]M$/i,'');
      else if(w===nextW){
        var nm=si&&si.nextOpen?Math.max(w.m,lmin(si.nextOpen)):w.m;
        lbl='~'+fmtMin(nm%1440);
      }else lbl='';
      if(lbl){
        s+='<text class="rl-lbl '+k+'" x="'+(cx-(w.s?6:0)).toFixed(1)+'" y="'+(ty-20)+'" text-anchor="middle">'+lbl+'</text>';
        if(w.s)s+='<use href="#i-check" class="rl-ck" x="'+(cx+lbl.length*3.3-3).toFixed(1)+'" y="'+(ty-31)+'" width="12" height="12"/>';
      }
    });
    if(nowM>a0&&nowM<a1){
      s+='<line class="rl-now" x1="'+nowX.toFixed(1)+'" x2="'+nowX.toFixed(1)+'" y1="'+(ty-10)+'" y2="'+(ty+10)+'"/>'+
        '<circle class="rl-nowk" cx="'+nowX.toFixed(1)+'" cy="'+ty+'" r="5"/>'+
        '<text class="rl-nowt" x="'+nowX.toFixed(1)+'" y="'+(ty+23)+'" text-anchor="middle">now</text>';
    }
    return s+'</svg>';
  }
  function renderTodayPlan(){
    var box=$('todayPlan');if(!box)return;
    // remember the inner folds, then rebuild (className writes → classList, so wrappers keep their classes)
    box.querySelectorAll('details.tp-fold').forEach(function(d){tpFold[d.dataset.f]=d.open;});
    var sch=schedule(), start=sch[0].start, z=zeroDate();
    box.classList.add('tplan','card');
    if(today<start){
      box.classList.remove('zero');
      var pl0=dayPlanOf(start,0), p0=BASE_PHASES[0];
      box.innerHTML='<div class="card-h tp-h"><div class="label"><b>Day one</b> · '+WEEKDAYS[start.getDay()].slice(0,3)+' '+fmtShort(start)+'</div>'+
        '<span class="chip sm acc">Starts in '+Math.round((start-today)/MS_DAY)+'d</span></div>'+
        '<p class="tp-goal">'+dayGoal(start,0)+'</p>'+rulesHTML(p0,start,0,pl0)+
        (pl0?winsHTML(pl0)+(pl0.note?'<p class="tp-note">'+pl0.note+'</p>':''):'')+
        (pl0&&pl0.do&&pl0.do.length?tpFoldHTML('dol','check','Ways through day one',pl0.do.length+' moves',doListHTML(pl0)):'')+
        tpFoldHTML('feel','wave','How day one may feel',feelSum(start,0),feelHTML(start,0,false));
      return;
    }
    var totalD=Math.max(1,Math.round((z-start)/MS_DAY));

    if(isZeroEra){
      var n=Math.max(0,daysFree()), zs=zeroStats(), tc=countOf(todayKey)||0;
      // the fifth move meets its moment here — the card the failed landing
      // is actually being read on — as well as on the schedule card
      var lsg=landSuggest();
      box.classList.add('zero');
      box.innerHTML=
        '<div class="card-h tp-h"><div class="label"><b>Zero era</b> · day '+n+' off</div>'+
          (tc>0?'<span class="chip sm slip"><span class="dot"></span>Slip · '+tc+'</span>'
               :'<span class="chip sm clean"><span class="dot"></span>Clean so far</span>')+'</div>'+
        '<p class="tp-goal">'+dayGoal(today,BASE_PHASES.length-1)+'</p>'+
        '<p class="tp-note">'+zeroTimelineNote(n,zeroCalDay())+'</p>'+
        (lsg?'<div class="tp-landing">'+landOfferHTML(lsg)+'</div>':'')+
        '<div class="tp-kv">'+
          (zs&&zs.slips?'<div><span class="chip sm clean">Banked</span><span><b>'+zs.clean+'</b> clean days total · best run <b>'+zs.best+'</b> — a slip never wipes the total</span></div>':'')+
          '<div><span class="chip sm ghost">Walked</span><span><b>'+BASE_PHASES[0].capText+' → 0</b> in '+totalD+' days · the counter only climbs now</span></div>'+
        '</div>'+
        (function(){var fh=feelHTML(today,BASE_PHASES.length-1,false);return fh?tpFoldHTML('feel','wave','How today may feel',feelSum(today,BASE_PHASES.length-1),fh):'';})();
      return;
    }
    box.classList.remove('zero');
    var pl=dayPlanOf(today,idx);

    // ---- comparison to yesterday: the plan delta + what you actually logged ----
    var yd=addDays(today,-1), headChip='', ceil='';
    if(yd>=start){
      var tM=dayMetrics(todayKey), yM=dayMetrics(dkeyOf(yd));
      var ylog='';
      if(yM.eff!==null){
        var yc=yM.eff>yM.cap?'over':yM.eff===yM.cap?'atcap':'under', yw=yM.eff>yM.cap?'Over':yM.eff===yM.cap?'At cap':'Under';
        ylog=' · yday <b>'+yM.eff+'</b>/'+yM.capText+' <span class="chip sm '+yc+'"><span class="dot"></span>'+yw+'</span>';
      }
      if(cap>yM.cap){
        // only a rebuild can raise the ceiling — say so, or "holding" lies
        headChip='<span class="chip sm adjust">Rebuilt at '+phase.capText+'</span>';
        ceil=yM.capText+' → <b>'+phase.capText+'</b> · re-entered where the days hold'+ylog;
      }else if(cap<yM.cap){
        headChip='<span class="chip sm under">'+icon('down')+(yM.cap-cap)+' fewer than yesterday</span>';
        ceil='<s>'+yM.capText+'</s> → <b>'+phase.capText+'</b>'+ylog;
      }else if(!phase.single&&tM.reqGapH>yM.reqGapH){
        headChip='<span class="chip sm acc">Gap '+fmtGapH(yM.reqGapH)+' → '+fmtGapH(tM.reqGapH)+'</span>';
        ceil='<b>'+phase.capText+'</b> held · gap '+fmtGapH(yM.reqGapH)+' → <b>'+fmtGapH(tM.reqGapH)+'</b>'+ylog;
      }else{
        headChip='<span class="chip sm ghost">Holding at '+phase.capText+'</span>';
        ceil='<b>'+phase.capText+'</b> held · same as yesterday'+ylog;
      }
    }else{
      headChip='<span class="chip sm acc">Day one</span>';
    }

    // tomorrow's move — the schedule always says what comes next
    var tm=addDays(today,1),nxt='';
    if(dkeyOf(tm)===dkeyOf(z)){
      nxt='<b>Zero day</b> · tonight the ritual clears the runway';
    }else if(tm<z){
      var nM=dayMetrics(dkeyOf(tm)), npl=dayPlanOf(tm,nM.di), nw=npl&&npl.w?' · '+npl.w.join(' · '):'';
      if(nM.cap<cap){
        nxt='<b>'+nM.capText+'</b>'+(nM.single?' · one evening session':' · gap <b>'+fmtGapH(nM.reqGapH)+'</b>'+nw);
      }else if(!nM.single&&!phase.single&&nM.reqGapH>spacingHNow()){
        nxt='same <b>'+nM.capText+'</b> · gap stretches to <b>'+fmtGapH(nM.reqGapH)+'</b>'+nw;
      }else{
        nxt='same <b>'+nM.capText+'</b>'+(nM.single?' · evening only':' · gap '+fmtGapH(nM.reqGapH)+nw);
      }
    }
    var kv=(ceil?'<div><span class="chip sm ghost">Ceiling</span><span>'+ceil+'</span></div>':'')+
      (nxt?'<div><span class="chip sm acc">Tomorrow</span><span>'+nxt+'</span></div>':'');

    var rail=pl?dayRailSVG(pl,phase):'';
    box.innerHTML=
      '<div class="card-h tp-h"><div class="label"><b>Today</b> · '+WEEKDAYS[today.getDay()].slice(0,3)+' '+fmtShort(today)+'</div>'+headChip+'</div>'+
      '<p class="tp-goal">'+dayGoal(today,idx)+'</p>'+
      rulesHTML(phase,today,idx,pl)+
      (rail||(pl?winsHTML(pl):''))+
      (pl&&pl.note?'<p class="tp-note">'+pl.note+'</p>':'')+
      (kv?'<div class="tp-kv">'+kv+'</div>':'')+
      (pl&&pl.do&&pl.do.length?tpFoldHTML('dol','check','Ways through today',pl.do.length+' moves for the gaps',doListHTML(pl)):'')+
      tpFoldHTML('feel','wave','How today may feel',feelSum(today,idx),feelHTML(today,idx,false));
  }

  /* ---- interactive day-by-day schedule strip: every chip opens its day page ---- */
  function sdCenter(){
    var el=$('schedStrip');if(!el||!el.clientWidth)return false;
    var focus=el.querySelector('.sday.today');
    if(focus)el.scrollLeft=focus.offsetLeft-el.clientWidth/2+focus.offsetWidth/2;
    return true;
  }
  function renderSchedStrip(){
    var el=$('schedStrip');if(!el)return;
    var sch=schedule(),z=zeroDate();
    var last=today>z?today:z;
    var html='',d=new Date(sch[0].start);
    while(d<=last){
      var k=dkeyOf(d),di=phaseIndexFor(d),p=BASE_PHASES[di<0?0:di];
      var isZ=isZeroRungAt(di);
      var st=dayStatus(d);
      var cls='sday';
      if(d<today)cls+=' past '+st.cls;
      if(k===todayKey)cls+=' today';
      if(isZ)cls+=' zeroday';
      var gap=isZ?'zero':(p.single?'evening':fmtGapH(spacingHOn(d,di))+' gap');
      var stl='';
      if(d<today||k===todayKey){
        var word={under:'Under',at:'At cap',over:'Over',clean:'Clean',slip:'Slip',nolog:'No log'}[st.cls]||st.stat;
        if(k===todayKey&&!isZ)stl='<span class="sd-st now">'+(st.c||0)+' so far</span>';
        else if(isZ)stl='<span class="sd-st '+st.cls+'">'+(st.cls==='slip'?'Slip · '+st.c:word)+'</span>';
        else stl='<span class="sd-st '+st.cls+'">'+(st.c!==null?st.c+' · ':'')+word+'</span>';
      }
      html+='<div class="'+cls+'" data-k="'+k+'" role="button" tabindex="0" aria-label="'+fmtShort(d)+' details">'+
        '<span class="sd-dow">'+WEEKDAYS[d.getDay()].slice(0,3)+' '+(d.getMonth()+1)+'/'+d.getDate()+'</span>'+
        '<span class="sd-cap">'+(isZ?'0':p.capText)+'</span>'+
        '<span class="sd-gap">'+gap+'</span>'+stl+'</div>';
      d=addDays(d,1);
    }
    el.innerHTML=html;
    if(sdCenter())el.dataset.parked='1';else delete el.dataset.parked;
  }
  // parked on today even when first painted inside a closed fold or a hidden tab
  if('ResizeObserver' in window)new ResizeObserver(function(){
    var el=$('schedStrip');
    if(el&&!el.dataset.parked&&sdCenter())el.dataset.parked='1';
  }).observe($('schedStrip'));
  $('schedStrip').addEventListener('click',function(ev){
    var c=ev.target.closest('.sday');if(!c)return;
    ev.stopPropagation();
    openDayPage(c.dataset.k);
  });
  $('schedStrip').addEventListener('keydown',function(ev){
    if(ev.key!=='Enter'&&ev.key!==' ')return;
    var c=ev.target.closest('.sday');if(!c)return;
    ev.preventDefault();
    openDayPage(c.dataset.k);
  });

  /* ================= TODAY HERO (TH) =================
     One card: the 24-hour day dial (drawn from the engine's own day data —
     sessionsFor/dayMetrics/sessionInfo/lastHitEver), then the count against
     the cap as pips grouped by sitting, then hold-to-log. The dial's time
     domain is the logical day: [04:00 of today, 04:00 tomorrow), midnight at
     the top, clockwise. Nothing here re-walks the schedule. */
  /* ================= the hero ring =================
     One ring, one meaning. On a taper day it fills from the last hit toward
     the moment the next window opens — full means the gap has been kept.
     After zero it fills toward the next marker day. The 24-hour dial this
     replaces tried to carry every hit, yesterday, the longest gap and the
     next window at once; all of that lives on the cards below it, where it
     can actually be read. */
  var TH_C=148, TH_RR=120;
  var thDrawn=false, thDialMin=null, thLastCnt=null;
  function thF(n){return n.toFixed(1);}
  function thClk(t){var d=new Date(t);return (d.getHours()%12||12)+':'+pad(d.getMinutes());}
  // the exact elapsed since the last hit ("27d 22h 14m") for the clean centre
  function thExactText(){var aw=acuteWindow();return aw?splitClean(aw.ms).plain:'';}
  function thDurHTML(ms){
    var m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);
    return h?h+'<span class="u">h</span>'+pad(m%60)+'<span class="u">m</span>':m+'<span class="u">m</span>';
  }
  function thDayBounds(d){
    return [new Date(d.getFullYear(),d.getMonth(),d.getDate(),DAY_CUTOFF_H).getTime(),
            new Date(d.getFullYear(),d.getMonth(),d.getDate()+1,DAY_CUTOFF_H).getTime()];
  }
  function thNextWindow(cnt,now,de){
    if(idx<0||cnt>=cap)return null;
    if(phase.single){
      if(cnt)return null;
      var pl=dayPlanOf(today,idx);
      var w=(pl&&pl.w?pl.w:[]).map(parseWin).filter(function(x){return x!=null;}).sort(function(a,b){return a-b;});
      if(!w.length)return null;
      var mid=new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime();
      var t=mid+(w[0]<DAY_CUTOFF_H*60?w[0]+1440:w[0])*60000;
      return t<de?t:null;
    }
    var si=sessionInfo();
    return si&&si.nextOpen&&si.nextOpen.getTime()<de?si.nextOpen.getTime():null;
  }
  // where the ring stands: {pct 0–100, tone, next}
  function thRingState(){
    var cnt=countOf(todayKey)||0, now=Date.now();
    if(isZeroEra){
      if(cnt>0)return {pct:0,tone:'clean'};   // a slip empties the ring; the banked total never resets
      var n=Math.max(0,daysFree()), prev=0, next=null;
      for(var i=0;i<MARKERS.length;i++){if(MARKERS[i][0]===n)return {pct:100,tone:'clean',next:n};if(MARKERS[i][0]>n){next=MARKERS[i][0];break;}prev=MARKERS[i][0];}
      if(!next)return {pct:100,tone:'clean'};
      return {pct:Math.max(1.5,(n-prev)/(next-prev)*100),tone:'clean',next:next};
    }
    var last=lastHitEver();
    if(idx<0||!last)return {pct:0,tone:'acc'};
    var since=now-last.getTime(), full=cnt>=cap?'done':'open';
    if(phase.single){
      var nx=thNextWindow(cnt,now,thDayBounds(today)[1]);
      if(nx&&nx>last.getTime()){var sp=Math.min(100,since/(nx-last.getTime())*100);return {pct:sp,tone:sp>=100?full:'acc'};}
      return {pct:100,tone:full};
    }
    var req=spacingHNow()*3600000;
    if(!(req>0))return {pct:100,tone:full};
    var pc=since/req*100;
    return {pct:Math.min(100,pc),tone:pc>=100?full:'acc'};
  }
  function thRingSVG(st){
    var pct=Math.max(0,Math.min(100,st.pct||0)), C=TH_C, R=TH_RR;
    var s='<defs><linearGradient id="thAg" x1="0" y1="0" x2="1" y2="1">'+
      '<stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:var(--th-g2)"/></linearGradient></defs>'+
      '<circle class="thr-trk" cx="'+C+'" cy="'+C+'" r="'+R+'"/>';
    if(pct>0){
      s+='<circle class="thr-arc '+st.tone+(!thDrawn&&motionOK?' thr-in':'')+'" cx="'+C+'" cy="'+C+'" r="'+R+'" pathLength="100"'+
        ' stroke-dasharray="'+pct.toFixed(2)+' 100" transform="rotate(-90 '+C+' '+C+')"/>';
      if(pct<100){
        var a=pct/100*2*Math.PI-Math.PI/2;
        s+='<circle class="thr-knob '+st.tone+'" cx="'+thF(C+R*Math.cos(a))+'" cy="'+thF(C+R*Math.sin(a))+'" r="8"/>';
      }
    }
    return s;
  }
  function thDrawDial(){
    var svg=$('thDial');if(!svg)return;
    var st=thRingState();
    svg.innerHTML=thRingSVG(st);
    svg.setAttribute('aria-label',isZeroEra
      ?(st.next?'Day '+Math.max(0,daysFree())+' of the way to day '+st.next:'Clean-time ring')
      :'Gap ring, '+Math.round(st.pct)+'% of the way to the next window');
    thDialMin=Math.floor(Date.now()/60000);
    thDrawn=true;
  }
  // the ring moves once a minute — never a continuous tween
  function thDialTick(){if(Math.floor(Date.now()/60000)!==thDialMin)thDrawDial();}
  /* the landscape cockpit keeps its own yesterday-over-today tape rather than
     a second copy of this ring (it already has a next-window tile of its own);
     renderDash falls back to the tape whenever this comes back empty */
  function dashDialSVG(){return '';}
  /* pips: one per allowed hit, grouped by sitting (a wider gap between
     sittings); the next sitting's allowance outlined in the accent; hits
     past the cap appended in clay after the cap run — never a ring. */
  function thPips(cnt,capN,plan,pop){
    var groups=sessionsFor(todayKey).map(function(ss){return ss.length;});
    var T=groups.reduce(function(a,b){return a+b;},0);
    if(cnt>T)groups.push(cnt-T);
    else if(cnt<T){var cut=T-cnt;while(cut>0&&groups.length){var g=groups.length-1,d=Math.min(cut,groups[g]);groups[g]-=d;cut-=d;if(!groups[g])groups.pop();}}
    var h='',i=0,st=cnt>capN?'u':cnt===capN?'a':'u';
    // the timed hits in clock order, each one pen or not (untimed ones trail, never pen)
    var pf=[].concat.apply([],penSessions(todayKey));
    groups.forEach(function(n,gi){
      for(var j=0;j<n;j++,i++){
        var c=i>=capN?'o':st;
        h+='<i class="tp '+c+(pf[i]?' pn':'')+(j===0&&gi>0?' g':'')+(i===pop?' popin':'')+'"></i>';
      }
    });
    var empty=Math.max(0,capN-cnt);
    for(var e=0;e<empty;e++)h+='<i class="tp'+(e<plan?' pl':'')+((e===0&&cnt>0)||(e===plan&&plan>0)?' g':'')+'"></i>';
    return h;
  }
  /* The one-step-a-day week, if the descent is on one: the newest rebuild at
     hold 1. Shown on Today as a row of days so the whole objective is in view
     every time the app opens — the ceiling for each day ahead, what each day
     behind actually did, zero at the end. */
  function weekPlan(){
    var rbs=rebuildsOf(data);
    if(!rbs.length)return null;
    var w=rbs[rbs.length-1];
    return w.hold===1?w:null;
  }
  function renderWeekStrip(){
    var el=$('weekStrip'), w=isZeroEra?null:weekPlan();
    if(!w){el.hidden=true;return;}
    var z=zeroDate(), start=dateOf(w.at), zk=dkeyOf(z), html='', d, k, m, past, isT, isZ, cls, n, sub;
    for(d=new Date(start);d<=z;d=addDays(d,1)){
      k=dkeyOf(d); m=dayMetrics(k); past=d<today; isT=k===todayKey; isZ=k===zk;
      cls='wks-d'+(isT?' now':'')+(past?' past '+m.cls:'')+(isZ?' zero':'');
      if(past&&m.eff!==null){n=m.eff;sub='of '+(isZ?'0':m.capText);}
      else{n=isZ?'0':m.capText;sub=isZ?'zero':isT?'today':past?'no log':'cap';}
      html+='<span class="'+cls+'"><span>'+WEEKDAYS[d.getDay()].slice(0,3)+'</span><b>'+n+'</b><i>'+sub+'</i></span>';
    }
    el.hidden=false;
    el.innerHTML='<p class="wks-kick">'+(today<start?'<b>Starts '+WEEKDAYS[start.getDay()]+'</b> · ':'')+'a step a day to zero</p>'+
      '<div class="wks-row">'+html+'</div>';
  }
  /* An offer's markup is rebuilt on every 30-second tick; writing it only
     when it changed keeps an opened fold inside it open. */
  function setHTML(el,html){if(el.__h!==html){el.__h=html;el.innerHTML=html;}}
  function renderToday(){
    var card=$('todayCard');
    var count=countOf(todayKey)||0;
    renderWeekStrip();
    $('heroCard').hidden=false;
    if(isZeroEra){
      card.classList.add('free');
      $('streakChip').hidden=true;
      $('thScore').hidden=true;
      $('thCount').hidden=true;
      $('thKinds').hidden=true;
      $('thPips').hidden=true;
      $('tallyBtns').hidden=true;
      $('statRow').hidden=true;
      $('btnEarlier').hidden=true;
      $('earlierRow').hidden=true;
      $('todaySched').hidden=true;
      $('thClean').hidden=false;
      // the fifth move, surfaced where the boundary is actually being lived
      var lo=landSuggest();
      $('landCard').hidden=!lo;
      if(lo)setHTML($('landCardBody'),landOfferHTML(lo));
      $('finishCard').hidden=true;   // its whole condition is a taper still running
      $('rebuildCard').hidden=true;  // likewise — it rebuilds a descent still being walked
      /* the seventh move leads Today only on a pattern — a single night is the
         counter's business, and the cards below already say so kindly */
      var rso=restartSuggest();
      $('restartCard').hidden=!(rso&&rso.pattern);
      if(rso&&rso.pattern)setHTML($('restartCardBody'),restartOfferHTML(rso));
      // "Day", not "Days off" — the ordinal being lived; the exact elapsed
      // beside it says how far into it you are
      $('todayEyebrow').textContent='Day';
      var nFree=Math.max(0,daysFree());
      setNum('tallyCount',nFree,true);
      $('tallyCount').style.color='';
      var zs0=zeroStats();
      $('capLabel').textContent=zeroCapLabel();
      // the program's week, as a chip in the header row
      var zcd=Math.max(1,zeroCalDay()), zp=zeroPhaseFor(zcd), ph=$('thPhase'), aw0=acuteWindow();
      ph.hidden=false;
      /* inside the acute window the phase that matters is the body's, timed
         from the last dose (acuteWindow keeps a lapse from restarting it);
         past it — and on a day with a hit, which is not a withdrawal day —
         the program's week */
      ph.innerHTML=(rso&&rso.pattern)
        ?icon('wave','ic-xs')+'Using again · '+rso.days+' days'
        :(aw0&&aw0.i<ACUTE.length-1&&!count)
        ?icon('wave','ic-xs')+'Withdrawal · '+esc(aw0.phase)+' · '+esc(aw0.sub)
        :icon('spark','ic-xs')+(zp?esc(zp.t)+' · week '+Math.min(12,Math.ceil(zcd/7))+' of 12':'12 weeks done · day '+zcd);
      var gg=$('ghGains');
      var med=$('thMedal');med.hidden=false;
      if(count>0){
        $('thCK').textContent='Clean days banked';
        setTxt('thCN',zs0?zs0.clean:0);
        $('thCS').innerHTML='the run restarts <b>tomorrow</b>';
        var pnZ=penOf(todayKey);
        med.innerHTML='<span class="chip sm slip"><span class="dot"></span>Slip</span><span><b>'+count+'</b> logged today'+(pnZ?' · '+kindsTxt(count,pnZ):'')+' · data, not doom</span>';
        $('barFill').style.width='100%';$('barFill').style.background='var(--clay)';
        $('barNote').textContent='Slip logged. Data, not doom — every clean day stays banked ('+(zs0?zs0.clean:0)+' so far). Tomorrow the run restarts; the total never resets.';
        $('btnSlip').textContent='Logged '+count+' today — tap to add another';
        if(gg)gg.hidden=true;
        $('btnSlipUndo').hidden=false;
      }else{
        $('thCK').textContent='Day';
        setNum('thCN',nFree,!booted);
        /* the day number stays the headline — markers, the ladder and the
           twelve weeks count calendar days — but never alone: the exact
           elapsed rides directly under it, ticking (renderGap's 1Hz clock) */
        var ex0=thExactText();
        $('thCS').innerHTML=ex0?'<span class="th-exact" id="thExact">'+ex0+'</span> clean':'clean since <b>'+fmtShort(zeroDay())+'</b>';
        if(gg){var awg=acuteWindow();gg.hidden=!awg;if(awg)gg.innerHTML=gainsHTML(cleanGains(awg.ms));}
        // the medallion line: where this run stands, and the next marker
        var best=zs0?zs0.best:nFree, nm=null;
        for(var mi=0;mi<MARKERS.length;mi++){if(MARKERS[mi][0]>nFree){nm=MARKERS[mi][0];break;}}
        var bits=[];
        bits.push(best>nFree?'best run '+best:(zs0&&zs0.slips?'your best run':'longest run yet'));
        if(nm){var md=addDays(today,nm-nFree);bits.push('<b>'+nm+'</b> on '+WEEKDAYS[md.getDay()].slice(0,3)+' '+fmtShort(md));}
        med.innerHTML='<span class="chip sm clean">'+icon('medal','ic-xs')+nFree+' day'+(nFree===1?'':'s')+'</span><span>'+bits.join(' · ')+'</span>';
        $('barFill').style.width='100%';$('barFill').style.background='var(--sage)';
        $('barNote').textContent=zeroTimelineNote(nFree,zeroCalDay());
        $('barNote').className='bar-note';
        $('btnSlip').textContent='Slipped? Log it honestly';
        $('btnSlipUndo').hidden=true;
      }
      if(count>0)$('barNote').className='bar-note th-n over';
      var ldl=$('thDial');ldl.setAttribute('aria-label','Clean-time dial: '+(count?count+' logged today':'clean today so far')+'; '+(zs0?zs0.clean:0)+' clean days in total; week '+Math.min(12,Math.ceil(zcd/7))+' of the 12-week consolidation');
      thDrawDial();
      thLastCnt=count;
      return;
    }
    card.classList.remove('free');
    $('landCard').hidden=true;
    /* the sixth move, surfaced above a hero still counting down to a date the
       log has already passed; the eighth, where the gap between the plan and
       the days is actually being lived — not only on the tab you have to go
       looking on */
    $('restartCard').hidden=true;
    var fo=finishSuggest();
    $('finishCard').hidden=!fo;
    if(fo)setHTML($('finishCardBody'),finishOfferHTML(fo));
    var r2o=restart2Suggest();
    $('rebuildCard').hidden=!r2o;
    if(r2o)setHTML($('rebuildCardBody'),restart2OfferHTML(r2o));
    var ggt=$('ghGains');if(ggt)ggt.hidden=true;
    $('thPhase').hidden=true;
    $('thMedal').hidden=true;
    $('thClean').hidden=true;
    $('thCount').hidden=false;
    $('thPips').hidden=false;
    $('tallyBtns').hidden=false;
    $('statRow').hidden=false;
    $('btnEarlier').hidden=false;
    /* header: the streak only. The score chip was a second verdict on a card
       whose ring and status chip already give one; it still leads the
       landscape cockpit, where a dashboard is the point. */
    var sc=scoreToday(), sch0=$('thScore');
    sch0.hidden=true;
    setNum('heroScore',sc.total,!booted);
    var hg=$('heroGrade');
    hg.textContent=sc.label;
    hg.style.color='';
    sch0.classList.toggle('good',sc.total>=70);
    var tps=taperProgress(),chip=$('streakChip');
    if(tps.streak>1){chip.hidden=false;chip.innerHTML=icon('spark','ic-xs')+'<span>'+tps.streak+'-day streak</span>';}
    else chip.hidden=true;
    var sch=schedule();
    $('todayEyebrow').textContent=idx>=0?'Hits today':'Starts '+fmtShort(sch[0].start);
    $('thCount').classList.toggle('th-pre',idx<0);
    setNum('tallyCount',count,!booted);
    $('capLabel').textContent='of '+cap+' hits today';
    /* the count as its two kinds: said only on a day the pen was used, so a
       flower-only day reads exactly as it always has */
    var pnT=penOf(todayKey), kdEl=$('thKinds'), flT=Math.max(0,count-pnT);
    kdEl.hidden=!pnT;
    if(pnT)setHTML(kdEl,(flT?'<span class="kd"><i class="kd-sw"></i><b>'+flT+'</b> flower</span><span class="kd-plus">+</span>':'')+
      '<span class="kd"><i class="kd-sw pn"></i>'+(flT?'<b>'+pnT+'</b> pen':(count>1?'all pen':'pen'))+'</span>');
    // the day's structure, spelled out where the count lives — and what changes tomorrow
    var schedTxt=phase.single
      ?'One evening session only'
      :'Max '+phase.sessionMax+' a session · '+fmtGapH(spacingHNow())+' between sessions';
    var zNext=zeroDate(),tmr=addDays(today,1);
    if(dkeyOf(tmr)===dkeyOf(zNext)){schedTxt+=' · tomorrow: zero';}
    else if(today>=sch[0].start&&tmr<zNext){
      var tmi=phaseIndexFor(tmr),tmp=BASE_PHASES[tmi<0?0:tmi];
      if(tmp.cap<cap)schedTxt+=' · tomorrow: cap '+tmp.capText;
      else if(!tmp.single&&!phase.single&&spacingHOn(tmr,tmi)>spacingHNow())
        schedTxt+=' · tomorrow: gap '+fmtGapH(spacingHOn(tmr,tmi));
    }
    $('todaySched').textContent=schedTxt;
    $('todaySched').hidden=false;
    var pct=cap>0?Math.min(100,(count/cap)*100):0;
    $('barFill').style.width=pct+'%';
    $('barFill').style.background=count>cap?'var(--clay)':count===cap?'var(--amber)':'var(--sage)';
    $('tallyCount').style.color='';
    // status always carries its word
    var stc=$('thStatus');
    stc.hidden=idx<0;
    stc.className='chip '+(count>cap?'over':count===cap?'atcap':'under');
    stc.innerHTML='<span class="dot"></span>'+(count>cap?'Over cap':count===cap?'At cap':'Under cap');
    // advice only when it's needed — a calm day earns a quiet card
    var bn=$('barNote'),bnc='';
    if(count>cap){
      /* asserting the adjustment happened is only safe if it did. The
         schedule card can decline a hold on ANY day now, today included,
         so this line could claim an adjustment the engine had been told
         not to make. Ask the engine's own record. */
      bn.textContent=dayHeldTheStep(todayKey)
        ?'Over the cap — the schedule already adjusted: this step runs one day longer, then the descent resumes.'
        :'Over the cap, and this day is set to keep the original dates — the schedule has not moved. You can hand it back its extra day in The step-down → The schedule, and why.';
      bnc='over';
    }
    else if(count===cap){bn.textContent='At the cap. That’s the ceiling — you’re done for today.';bnc='atcap';}
    else if(cap>0&&count>=cap*0.8){bn.textContent='Close to the ceiling — make the rest of the day about space.';}
    else if(deferredDay(today,idx)){bn.textContent='Today ran past the '+BASE_PHASES[idx+1].capText+' step, so the drop deferred — today rides at '+cap+', and the step down retries tomorrow.';bnc='adjust';}
    else{bn.textContent='';}
    bn.className='bar-note th-n'+(bnc?' '+bnc:'');
    setNum('stLeft',Math.max(0,cap-count),!booted);
    // pace vs the same clock time yesterday — a triangle, a number, and the words
    var pvT=paceVsYesterday(),vs=$('thVs');
    if(!pvT){setTxt('stVs','–');vs.hidden=true;}
    else{
      vs.hidden=false;
      var dY=pvT.y-pvT.t;
      setTxt('stVs',dY>0?dY:dY<0?-dY:'Even');
      $('stVs').style.color='';
      vs.className='delta th-vs '+(dY>0?'good':'flat');
      $('thVsIc').innerHTML=dY>0?icon('down'):dY<0?icon('up'):'';
      $('thVsL').textContent=dY===0?'with yesterday by now':'vs yesterday by now';
      vs.setAttribute('aria-label',dY===0?'Even with yesterday by now':(dY>0?dY+' fewer':(-dY)+' more')+' than yesterday by now');
    }
    var si=sessionInfo(), plan=0, left=Math.max(0,cap-count);
    var sT=$('stSession'), sL=$('stSessionLbl');
    if(!si){
      sT.className='sv';
      setNum('stSession',phase.single?1:phase.sessionMax);
      sL.textContent=phase.single?'evening sitting':'per sitting';
      plan=phase.sessionMax;
      // No hit today yet — the "last hit" stat still stamps the most recent
      // one anywhere rather than sitting blank. A prior-day hit tacks on its
      // date so the bare time can't misread as this morning; a hit inside
      // today's logical day (before the 4am roll) shows just the time.
      var le=lastHitEver();
      if(!le){setTxt('stLast','–');}
      else if(logicalKeyOf(le)===todayKey){
        setTxt('stLast',fmtTime(le));
      }else{
        lastNums['stLast']=undefined;
        $('stLast').innerHTML=fmtTime(le)+' <small>'+fmtShort(le)+'</small>';
      }
    }else if(logicalKeyOf(si.last)!==todayKey){
      lastNums['stLast']=undefined;
      $('stLast').innerHTML=fmtTime(si.last)+' <small>'+fmtShort(si.last)+'</small>';
    }else{
      setTxt('stLast',fmtTime(si.last));
      var room=si.inSession<phase.sessionMax&&(Date.now()-si.last.getTime())<=SESSION_GAP;
      if(phase.single){
        setTxt('stSession','—');
        sT.className='sv th-nil';
        sL.textContent='evening only';
        plan=count?(room?phase.sessionMax-si.inSession:0):phase.sessionMax;
      }else if(si.nextOpen&&Date.now()<si.nextOpen.getTime()){
        // The gap runs from the last hit — surface the next window straight
        // away rather than waiting out the sitting's 30-min span. (How many
        // hits are still free in this sitting lives in the dial's centre.)
        setTxt('stSession',fmtTime(si.nextOpen));
        sT.className='sv time';
        sL.textContent='next';
        plan=room?phase.sessionMax-si.inSession:phase.sessionMax;
      }else{
        // the gap has elapsed — a fresh sitting is available
        sT.className='sv';
        setNum('stSession',phase.sessionMax);
        sL.textContent='this sitting';
        plan=phase.sessionMax;
      }
    }
    if(idx<0)plan=0;
    plan=Math.min(plan,left);
    // pips + the sittings under them, with their raw clock times
    var pop=(booted&&thLastCnt!==null&&count===thLastCnt+1&&motionOK)?count-1:-1;
    var pp=$('thPips'),ss=sessionsFor(todayKey);
    pp.innerHTML=thPips(count,cap,plan,pop);
    var T=0,sits=ss.map(function(x){T+=x.length;var t=x[0];return '<span class="th-st"><b>'+thClk(t)+'</b>'+(t.getHours()<12?'a':'p')+(x.length>1?' <i>×'+x.length+'</i>':'')+'</span>';});
    if(count>T)sits.push('<span class="th-st"><i>+'+(count-T)+' untimed</i></span>');
    $('thSits').innerHTML=sits.length?sits.join('<span class="th-sep" aria-hidden="true">·</span>'):'<span class="th-st"><i>Nothing yet today</i></span>';
    pp.setAttribute('aria-label',count+' of '+cap+' hits'+(pnT?' ('+kindsTxt(count,pnT)+')':'')+(ss.length?': '+ss.map(function(x){return x.length+' at '+fmtTime(x[0]);}).join(', '):'')+
      (count>cap?', '+(count-cap)+' over the cap':', '+left+' left')+(plan?', next sitting up to '+plan:''));
    thLastCnt=count;
    var dl=$('thDial');
    dl.setAttribute('aria-label','24-hour dial: '+(ss.length?'hits at '+ss.map(function(x){return fmtTime(x[0])+(x.length>1?' ('+x.length+')':'');}).join(', '):'no hits yet today')+
      (dayMetrics(todayKey).gapMaxMs!==null?'; longest gap '+fmtDur(dayMetrics(todayKey).gapMaxMs):'')+'; now '+fmtTime(new Date()));
    thDrawDial();
  }

  /* ================= yesterday vs today, on the Today screen =================
     The same two clocks, yesterday on the left and today on the right all
     the way down the card:
       1. the lead — the longest stretch, yesterday's mark and today so far
          against it, each with its endpoints (taper era only: after zero
          the hero's clean clock is that number);
       2. the twin rails — sitting by sitting, raw minute stamps, per-gap
          deltas against yesterday's matching gap. Always on the page: they
          were a fold, then (Nov 12) hidden outright, and the side-by-side
          was the part being looked for. Each column's head opens that day,
          which is what the two buttons under the fold used to do.
     A 32h tape and a 5-day sparkline used to sit between 1 and 2, drawing the
     same stamps the rails spell out; they went in the Sep 29 declutter.
     The card shows whenever either day has anything on its clock, in either
     era; two clean days after zero have no timeline to draw and the hero
     already says they held. Every number is dayMetrics'; the renders only
     read. The 30s tick rebuilds it all, the 20s gap tick the lead only. */
  function ydayKey(){return dkeyOf(addDays(today,-1));}
  function ydWk(d){return WEEKDAYS[d.getDay()].slice(0,3);}
  // "8:49 PM Tue → 10:10 AM": the weekday rides only on an end that sits on
  // another calendar day than the other end, so a 26h stretch can't read as 2h
  function ydEnds(from,to){
    if(!to)return fmtTime(from)+(from.toDateString()!==new Date().toDateString()?' '+ydWk(from):'')+' <span class="nw">→ now</span>';
    var same=from.toDateString()===to.toDateString();
    return fmtTime(from)+(same?'':' '+ydWk(from))+' <span class="nw">→ '+fmtTime(to)+'</span>';
  }
  // 11h 25m with the units small — the mockup's big-number grammar
  function ydDurBig(ms){
    var mm=Math.max(0,Math.floor(ms/60000)),h=Math.floor(mm/60);
    return h?h+'<small>h</small> '+pad(mm%60)+'<small>m</small>':mm+'<small>m</small>';
  }
  // a clock time as the rails set it: 10:10 with a small AM
  function ydClk(t){
    return (t.getHours()%12||12)+':'+pad(t.getMinutes())+'<small>'+(t.getHours()<12?'AM':'PM')+'</small>';
  }
  // every hit's minute, mono — ":10 :14 :19", the hour spelled out when it turns
  function ydRaw(sess,pf){
    var h0=sess[0].getHours();
    return sess.map(function(t,i){
      return (t.getHours()===h0?'':(t.getHours()%12||12))+':'+pad(t.getMinutes())+(pf&&pf[i]?PEN_TAG:'');
    }).join(' ');
  }
  function ydStatChip(mm,soFar){
    if(mm.isZ)return mm.eff>0
      ?'<span class="chip sm slip"><span class="dot"></span>Slip</span>'
      :'<span class="chip sm clean">'+icon('check')+'Clean'+(soFar?' so far':'')+'</span>';
    if(mm.cls==='nolog')return '<span class="chip sm ghost">No log</span>';
    var w={under:'Under cap',at:'At cap',over:'Over cap'}[mm.cls];
    return '<span class="chip sm '+(mm.cls==='at'?'atcap':mm.cls)+'"><span class="dot"></span>'+w+'</span>';
  }
  /* today's longest so far — the stretch still running counts once it has
     outgrown every closed gap (the same rule the old live line used: a
     stretch is plausibly today's while it's under 48h old) */
  function ydTodayBest(tm){
    var r=tm.gapMax?{ms:tm.gapMaxMs,from:tm.gapMax.from,to:tm.gapMax.to,running:false}:null;
    var last=lastHitEver();
    if(last){
      var since=Date.now()-last.getTime();
      if(since>60000&&since<48*3600000&&(!r||since>r.ms))r={ms:since,from:last,to:null,running:true};
    }
    return r;
  }
  /* ---- 1. the lead: the longest gap, today against yesterday, and the mark
     to beat. It used to read three days four ways (two big numbers, a chip on
     each, three bars on one scale, a 5-day sparkline); the two numbers and the
     one chip that tells you what to do next are the part anyone looked at. */
  function ydLeadHTML(m,tm){
    var tb=ydTodayBest(tm), ym=m.gapMaxMs;
    if(ym===null&&!tb)return '';
    var tChip='';
    if(tb&&ym!==null){
      var d=tb.ms-ym;
      tChip=d>=60000
        ?'<span class="chip sm under">'+icon('up')+fmtDur(d)+' past</span>'
        :'<span class="chip sm acc">'+icon('timer')+(-d<60000?'under 1m':fmtDur(-d))+' to beat</span>';
    }
    var tEnds=tb?(tb.running?ydEnds(tb.from,null):ydEnds(tb.from,tb.to)):'no gap yet';
    var yEnds=m.gapMax?ydEnds(m.gapMax.from,m.gapMax.to)
      :(m.sessions.length?'one sitting — no gap':'no timed hits');
    // yesterday left, today right — the same order as the rails under it
    return '<div class="lg2">'+
      '<div class="lg2-c"><span class="lg2-k">Yesterday · '+ydWk(m.date)+'</span>'+
        '<span class="lg2-n">'+(ym!==null?ydDurBig(ym):'–')+'</span>'+
        '<span class="lg2-e">'+yEnds+'</span></div>'+
      '<div class="lg2-c"><span class="lg2-k">Today so far'+(tb&&tb.running?' <span class="lg2-run">running</span>':'')+'</span>'+
        '<span class="lg2-n">'+(tb?ydDurBig(tb.ms):'–')+'</span>'+tChip+
        '<span class="lg2-e">'+tEnds+'</span></div></div>';
  }
  /* ---- 2. the twin rails: sitting by sitting ---- */
  function ydRailHTML(mm,isT,ref){
    var h='', tb=isT?ydTodayBest(mm):null, runWins=!!(tb&&tb.running);
    var refOn=ref?ref.gapSpans.filter(function(g){return g.on;}):[];
    var refIn=ref?ref.gapSpans.filter(function(g){return !g.on;}):[];
    mm.sessions.forEach(function(sess,si){
      mm.gapSpans.forEach(function(g,gi){
        if(g.si!==si)return;
        var isMax=gi===mm.gapMaxIdx&&mm.gaps.length>1&&!runWins;
        var dl='';
        if(isT){
          // the same gap yesterday: overnight↔overnight, nth between↔nth between
          var rg=g.on?refOn[0]:refIn[g.si-1];
          if(rg){
            var d=g.ms-rg.ms;
            dl=d>=300000?'<span class="chip sm under">'+icon('up')+fmtDur(d)+'</span>'
              :d<=-300000?'<span class="chip sm ghost">'+icon('down')+fmtDur(-d)+'</span>'
              :'<span class="chip sm ghost">level</span>';
          }
        }
        h+='<div class="yr-g'+(isMax?' max':'')+'" title="'+esc(ydEnds(g.from,g.to).replace(/<[^>]+>/g,''))+'"><span class="yr-d">'+fmtDur(g.ms)+'</span>'+
          (g.on?'<span class="yr-s">overnight</span>':'')+(isMax?'<span class="yr-s lg">longest</span>':'')+dl+'</div>';
      });
      h+='<div class="yr-sit'+(isT?'':' y')+'"><i class="yr-n"></i><div class="yr-tm">'+ydClk(sess[0])+
        (sess.length>1?'<span class="x">×'+sess.length+'</span>':'')+'</div>'+
        '<div class="yr-raw">'+ydRaw(sess,mm.penBy[si])+'</div></div>';
    });
    if(mm.adj>0)h+='<div class="yr-sit hol"><i class="yr-n"></i><div class="yr-tm sm">+'+mm.adj+'</div><div class="yr-raw ui">logged without times</div></div>';
    if(isT&&!mm.isZ){
      var last=lastHitEver();
      if(last&&Date.now()-last.getTime()<48*3600000&&Date.now()-last.getTime()>60000){
        h+='<div class="yr-g run"><span class="yr-d">'+fmtDur(Date.now()-last.getTime())+'</span><span class="chip sm acc">running</span></div>';
      }
      var si=sessionInfo(), ph=mm.di>=0?BASE_PHASES[mm.di]:null;
      if(si&&si.nextOpen&&si.nextOpen.getTime()>Date.now()){
        h+='<div class="yr-sit nx"><i class="yr-n"></i><div class="yr-tm">~'+ydClk(si.nextOpen)+'</div>'+
          '<div class="yr-raw ui">next window'+(ph&&!ph.single?' · max '+ph.sessionMax:'')+'</div></div>';
      }
    }
    if(!h)h='<p class="yd-none">'+(isT?'Nothing on the clock yet.':'Nothing on the clock.')+'</p>';
    return h;
  }
  /* a column's head: the day, its count and its status — and the way into
     that day's page (the click is delegated on #ydCols) */
  function ydHeadHTML(mm,isT){
    var n=mm.isZ?(mm.eff>0?mm.eff+'<span> hit'+(mm.eff===1?'':'s')+'</span>':'0<span> hits</span>')
      :(mm.eff||0)+'<span> of '+mm.cap+(isT?' so far':'')+'</span>';
    return '<button class="vh" type="button" data-day="'+mm.key+'" aria-label="'+(isT?'Today':'Yesterday')+', '+fmtShort(mm.date)+', '+
        n.replace(/<[^>]+>/g,'')+' — open in full">'+
      '<span class="vh-d">'+ydWk(mm.date)+' · '+fmtShort(mm.date)+(isT?'<span class="vh-t"> · today</span>':'')+'</span>'+
      '<span class="vh-n">'+n+'</span>'+ydStatChip(mm,isT)+
      (mm.pen?'<span class="vh-k">'+kindsTxt(mm.eff||0,mm.pen)+'</span>':'')+icon('chev','ic-sm')+'</button>';
  }
  function ydGridHTML(){
    var z=zeroDay(), n=Math.round((today-z)/MS_DAY)+1;
    if(n<1)return '';
    // the 12-week program in 4-week blocks: show through the end of this block
    var WIN=84, from=n>WIN?n-WIN+1:1, to=n>WIN?n:Math.min(WIN,Math.ceil(n/28)*28), cells='', clean=0, slips=[];
    for(var i=from;i<=to;i++){
      var d=addDays(z,i-1), k=dkeyOf(d), cls, c=0, tt;
      if(i>n){cls='f';tt='Day '+i+' · ahead';}
      else{
        c=countOf(k)||0;
        if(c>0){cls='s';slips.push({d:d,c:c});tt=ydWk(d)+' '+fmtShort(d)+' · slip · '+c+' hit'+(c===1?'':'s');}
        else{cls='c';clean++;tt=ydWk(d)+' '+fmtShort(d)+' · clean';}
      }
      if(i===n)cls+=' t';
      cells+='<i class="yg-c '+cls+'" title="'+tt+'">'+(c>0?c:'')+'</i>';
    }
    var wk=Math.floor((n-1)/7)+1;
    var slipTxt=slips.length?slips.slice(-3).map(function(s){
      return '<span class="yg-sl"><i></i>Slip · '+ydWk(s.d)+' '+fmtShort(s.d)+' · '+s.c+' hit'+(s.c===1?'':'s')+'</span>';}).join(''):'';
    return '<div class="yg">'+
      '<div class="yg-h"><span class="label"><b>Every day since zero</b></span><span class="yg-hd">day '+n+(n<=WIN?' · week '+wk+' of 12':'')+'</span></div>'+
      '<div class="yg-grid" role="img" aria-label="'+clean+' clean days and '+slips.length+' slip day'+(slips.length===1?'':'s')+' since zero">'+cells+'</div>'+
      '<div class="yg-leg"><span><i class="c"></i>clean '+clean+'</span><span><i class="s"></i>slip '+slips.length+'</span><span><i class="t"></i>today</span>'+
        (n>WIN?'<span>last 12 weeks</span>':'<span><i class="f"></i>ahead</span>')+'</div>'+
      (slipTxt?'<div class="yg-slips">'+slipTxt+'</div>':'')+'</div>';
  }
  function renderYday(){
    var card=$('ydayCard');
    if(!card)return;
    var yd=addDays(today,-1);
    if(yd<schedule()[0].start){card.hidden=true;return;}
    var k=ydayKey(), m=dayMetrics(k), tm=dayMetrics(todayKey);
    /* the card is the two clocks side by side, so it is there whenever
       either day has anything on its clock — in either era. Nothing on
       both (two clean days after zero, or a day nothing was logged before
       today's first hit) leaves no timeline to draw. */
    function clocked(x){return !!(x.sessions.length||x.adj);}
    if(!clocked(m)&&!clocked(tm)){card.hidden=true;return;}
    card.hidden=false;
    card.classList.toggle('zero',isZeroEra);
    /* the lead's two numbers are longest gaps; the header says so once.
       After zero the stretch that matters is the hero's clean clock, so
       the lead steps aside and the rails are the whole card. */
    $('ydHead').innerHTML=isZeroEra?'':'<span class="yd-hr-l">longest gap</span>';
    $('ydLead').innerHTML=isZeroEra?'':ydLeadHTML(m,tm);
    /* rebuilt only when it reads differently: the 30s tick lands here, and
       swapping the heads out from under a finger would eat the tap */
    var cols=$('ydCols'), html='<div class="vs-head">'+ydHeadHTML(m,false)+ydHeadHTML(tm,true)+'</div>'+
      '<div class="vs"><div class="vs-c">'+ydRailHTML(m,false,null)+'</div><div class="vs-c">'+ydRailHTML(tm,true,m)+'</div></div>';
    if(cols._h!==html){cols.innerHTML=html;cols._h=html;}
  }
  /* the 20s gap tick: only the lead moves between full renders (the running
     stretch grows), so it alone is rebuilt */
  function ydLiveTick(){
    var card=$('ydayCard'),el=$('ydLead');
    if(!card||!el||card.hidden||isZeroEra)return;
    el.innerHTML=ydLeadHTML(dayMetrics(ydayKey()),dayMetrics(todayKey));
  }
  $('ydCols').addEventListener('click',function(ev){
    var b=ev.target.closest('.vh[data-day]');
    if(b)openDayPage(b.dataset.day);
  });

  /* ================= Journey (owner J) =================
     Small shared pieces for the Journey tab's cards. Status always ships with
     its word; colour is only ever a second channel. */
  var JN_STAT={under:['under','Under cap'],at:['atcap','At cap'],over:['over','Over cap'],
    clean:['clean','Clean'],slip:['slip','Slip'],nolog:['ghost','No log']};
  function jnChip(m,sm,word){
    var s=JN_STAT[m.cls]||JN_STAT.nolog;
    return '<span class="chip'+(sm?' sm':'')+' '+s[0]+'">'+(s[0]==='ghost'?'':'<span class="dot"></span>')+(word||s[1])+'</span>';
  }
  var JN_BAR={under:'var(--under)',at:'var(--atcap)',over:'var(--over)',slip:'var(--over)',clean:'var(--under)'};
  var JN_TXT={under:'var(--under-t)',at:'var(--atcap-t)',over:'var(--over-t)',slip:'var(--over-t)',clean:'var(--under-t)'};
  function jnWk(d){return WEEKDAYS[d.getDay()].slice(0,3);}
  // 4am of a logical day, in ms — every Journey clock is anchored there
  function jnDay4(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate(),DAY_CUTOFF_H).getTime();}
  // "13h 20m" when there's room, "13h20" when there isn't
  function jnDurTight(ms){
    var m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);
    return h?h+'h'+pad(m%60):m+'m';
  }
  function jnT(x,y,cls,s,anchor,extra){
    return '<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" class="'+cls+'"'+
      (anchor?' text-anchor="'+anchor+'"':'')+(extra||'')+'>'+s+'</text>';
  }
  /* The first time the Journey tab is actually on screen this session, its
     charts draw in (bars grow, the cap line traces). The class lives on the
     persistent view node and comes off once the motion is done, so the
     re-renders renderAll and the 30s tick do afterwards stay still. */
  var jnIntroDone=false;
  function jnIntro(){
    if(jnIntroDone||!motionOK||document.body.dataset.view!=='journey')return;
    jnIntroDone=true;
    var v=$('vJourney');if(!v)return;
    v.classList.add('jn-intro');
    setTimeout(function(){v.classList.remove('jn-intro');},1700);
  }
  if(typeof MutationObserver==='function')
    new MutationObserver(function(){safe(jnIntro);}).observe(document.body,{attributes:true,attributeFilter:['data-view']});
  RENDER_HOOKS.push(jnIntro);

  /* the descent contour: every day from day one to zero (or today, if later)
     as a status bar under the stepped cap, the old ~30/day line on top. It
     fits the whole record in one width — at 77+ days the bars thin to
     slivers and the axis switches to week ticks, so the shape still reads
     as one glance. Tap any day to open it (hit rects stay last). */
  function renderTrend(){
    var el=$('trendChart');
    var sch=schedule(), z=zeroDate(), start=sch[0].start, tp=taperProgress();
    if(today<start){el.innerHTML='<p class="hempty">The chart starts with day one, '+fmtShort(start)+'.</p>';return;}
    var endD=today>z?today:z;
    var days=[], maxV=BASELINE, d=new Date(start);
    while(d<=endD){
      var dm=dayMetrics(dkeyOf(d));
      days.push(dm);
      if(dm.eff!==null&&dm.eff>maxV)maxV=dm.eff;
      if(dm.cap>maxV)maxV=dm.cap;
      d=addDays(d,1);
    }
    var n=days.length, W=325, H=216, top=30, base=190;
    var sw=W/n, wide=sw>=18;
    function yv(v){return base-(v/maxV)*(base-top);}
    var zKey=dkeyOf(z), zi=-1, ti=-1;
    days.forEach(function(m,i){if(m.key===zKey)zi=i;if(m.isToday)ti=i;});
    var zeroX=zi>=0?zi*sw:W;
    var pv=(!isZeroEra&&ti>=0)?paceVsYesterday():null;
    var svg='<svg class="jn-svg jn-descent" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="The descent: '+
      n+' days from '+fmtShort(start)+', every day against its cap and the old '+BASELINE+'-a-day line. Tap a day to open it.">';
    svg+='<defs>'+
      '<linearGradient id="jnRamp" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+Math.max(40,zeroX).toFixed(1)+'" y2="0">'+
        '<stop offset="0" stop-color="var(--r-ember)"/><stop offset=".4" stop-color="var(--r-honey)"/>'+
        '<stop offset=".72" stop-color="var(--r-citrine)"/><stop offset="1" stop-color="var(--r-jade)"/></linearGradient>'+
      '<linearGradient id="jnFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
      '<mask id="jnFm" maskUnits="userSpaceOnUse" x="0" y="'+top+'" width="'+W+'" height="'+(base-top)+'"><rect x="0" y="'+top+'" width="'+W+'" height="'+(base-top)+'" fill="url(#jnFade)"/></mask>'+
      '</defs>';
    // the floor, and where the whole descent hangs from
    svg+='<line x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'" class="jn-floor"/>';
    var yb=yv(BASELINE).toFixed(1);
    svg+='<line x1="0" y1="'+yb+'" x2="'+W+'" y2="'+yb+'" class="jn-base"/>'+
      jnT(0,yv(BASELINE)-7,'jn-ax','where you started · ~'+BASELINE+' a day');
    // the stepped cap, soft corners, ramp stroke over a fading ramp fill
    var r=Math.min(6,sw*0.45), p='M0 '+yv(days[0].cap).toFixed(1);
    days.forEach(function(m,i){
      var y=yv(m.cap), x1=(i+1)*sw, nx=days[i+1];
      if(!nx||nx.cap===m.cap){p+=' L'+x1.toFixed(1)+' '+y.toFixed(1);return;}
      var y2=yv(nx.cap), dy=y2-y, rr=Math.min(r,Math.abs(dy)/2), sg=dy>0?1:-1;
      p+=' L'+(x1-rr).toFixed(1)+' '+y.toFixed(1)+' Q'+x1.toFixed(1)+' '+y.toFixed(1)+' '+x1.toFixed(1)+' '+(y+sg*rr).toFixed(1)+
        ' L'+x1.toFixed(1)+' '+(y2-sg*rr).toFixed(1)+' Q'+x1.toFixed(1)+' '+y2.toFixed(1)+' '+(x1+rr).toFixed(1)+' '+y2.toFixed(1);
    });
    svg+='<path d="'+p+' L'+W+' '+base+' L0 '+base+' Z" fill="url(#jnRamp)" mask="url(#jnFm)" class="jn-fill"/>';
    svg+='<path d="'+p+'" pathLength="1" fill="none" stroke="url(#jnRamp)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="jn-cap"/>';
    // today's room left: a dashed box from the floor up to the cap
    var bw=Math.max(2,Math.min(13,sw*0.62)), brx=Math.min(4,bw/2);
    if(ti>=0&&!isZeroEra&&days[ti].cap>0){
      var tcx=ti*sw+sw/2;
      svg+='<rect x="'+(tcx-bw/2-1.5).toFixed(1)+'" y="'+yv(days[ti].cap).toFixed(1)+'" width="'+(bw+3).toFixed(1)+'" height="'+(base-yv(days[ti].cap)).toFixed(1)+
        '" rx="'+(brx+1).toFixed(1)+'" class="jn-room"/>';
    }
    // clean runs at zero: one band per unbroken run, the run's length on it
    if(zi>=0){
      var runS=-1;
      for(var i=zi;i<=n;i++){
        var cm=days[i], clean=cm&&!cm.future&&cm.isZ&&cm.eff===0;
        if(clean&&runS<0)runS=i;
        if(!clean&&runS>=0){
          var x0=runS*sw+Math.min(1.5,sw*.2), x1=i*sw-Math.min(1.5,sw*.2), len=i-runS;
          svg+='<rect x="'+x0.toFixed(1)+'" y="'+(base-7)+'" width="'+Math.max(2,x1-x0).toFixed(1)+'" height="7" rx="3.5" class="jn-clean"/>';
          if(x1-x0>=46)svg+=jnT((x0+x1)/2,base-12,'jn-vl jn-t-under',len+' clean','middle');
          runS=-1;
        }
      }
    }
    // yesterday's count by this hour (a floor-level 0 says nothing, so skip it)
    var ghY=(pv&&ti>=0&&pv.y>0)?yv(pv.y):null;
    // the days, as bars in their status colour
    var firstLogged=-1;
    days.forEach(function(m,i){if(firstLogged<0&&m.eff!==null&&m.eff>0&&!m.isZ)firstLogged=i;});
    renderTrend._sx=-99;
    days.forEach(function(m,i){
      if(m.eff===null||m.eff<=0)return;
      var cx=i*sw+sw/2, x=cx-bw/2, yt=yv(m.eff), h=Math.max(2.5,base-yt);
      svg+='<rect x="'+x.toFixed(1)+'" y="'+(base-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+brx.toFixed(1)+
        '" fill="'+(JN_BAR[m.cls]||'var(--ghost)')+'" class="jn-bar" style="--dl:'+Math.min(900,120+i*(700/n)).toFixed(0)+'ms"/>';
      var show=wide||m.isToday||i===firstLogged||m.cls==='slip';
      if(!show)return;
      if(!wide&&m.cls==='slip'&&!m.isToday&&i!==firstLogged){
        if(cx-(renderTrend._sx||-99)<14)return;   // one label a cluster
        renderTrend._sx=cx;
      }
      var inside=wide&&h>=19&&m.cls!=='at'&&!m.isToday;
      // today's figure steps aside when yesterday's by-now tick sits on it
      if(m.isToday&&ghY!==null&&ghY<base-h+2&&base-h-9-ghY<11){
        svg+=h>=16?jnT(cx,base-h+13,'jn-vl jn-in',m.eff,'middle')
          :jnT(x-3,base-h+4,'jn-vl',m.eff,'end');
        return;
      }
      svg+=inside
        ?jnT(cx,base-h+13,'jn-vl jn-in',m.eff,'middle')
        :jnT(cx,base-h-5,'jn-vl'+(wide?'':' jn-t-'+(m.cls==='at'?'at':m.cls==='under'?'under':'over')),m.eff,'middle');
    });
    // caps on the treads still ahead, and the zero at the end
    var runs=[], rs=0;
    for(var j=1;j<=n;j++){
      if(j===n||days[j].cap!==days[rs].cap){runs.push({a:rs,b:j-1,m:days[rs]});rs=j;}
    }
    runs.forEach(function(ru){
      if(ru.m.cap<=0||ti<0||ru.b<=ti)return;
      var a=Math.max(ru.a,ti+1), cx=(a+ru.b+1)/2*sw;
      svg+=jnT(cx,yv(ru.m.cap)-7,'jn-cl',esc(ru.m.capText||String(ru.m.cap)),'middle');
    });
    if(zi>=0&&!isZeroEra)svg+=jnT(zi*sw+sw/2,base-7,'jn-cl jn-t-under','0','middle');
    // yesterday's count by this hour, a dashed ghost on today's bar
    // (labelled in the legend, so it never fights the cap labels ahead)
    if(ghY!==null){
      var gx=ti*sw+sw/2;
      svg+='<line x1="'+(gx-bw/2-5).toFixed(1)+'" y1="'+ghY.toFixed(1)+'" x2="'+(gx+bw/2+5).toFixed(1)+'" y2="'+ghY.toFixed(1)+'" class="jn-yday"/>';
    }
    // today, marked on its tread (or on the floor, at zero)
    if(ti>=0){
      var hx=ti*sw+sw/2, hy=isZeroEra?base-3.5:yv(days[ti].cap);
      svg+='<circle cx="'+hx.toFixed(1)+'" cy="'+hy.toFixed(1)+'" r="9" class="jn-halo"/>'+
        '<circle cx="'+hx.toFixed(1)+'" cy="'+hy.toFixed(1)+'" r="4.3" class="jn-now"/>';
    }
    // the x axis: day one, today and zero always; the rest thinned to fit
    var labs=[{i:0,t:fmtShort(start),c:'',p:2}];
    if(ti>0)labs.push({i:ti,t:'Today',c:' jn-ax-today',p:3});
    else if(ti===0)labs[0]={i:0,t:'Today',c:' jn-ax-today',p:3};
    if(zi>=0&&zi!==ti)labs.push({i:zi,t:'Zero',c:' jn-ax-zero',p:3});
    var k=n<=12?2:n<=21?3:n<=35?7:14, lastM=start.getMonth();
    for(var q=k;q<n;q+=k){
      var qd=days[q].date, t=qd.getMonth()!==lastM?fmtShort(qd):String(qd.getDate());
      lastM=qd.getMonth();
      labs.push({i:q,t:t,c:'',p:1});
    }
    labs.sort(function(a,b){return b.p-a.p;});
    var taken=[];
    labs.forEach(function(l){
      var w=l.t.length*6.1+4, cx=l.i*sw+sw/2, a='middle';
      if(cx-w/2<0){cx=0;a='start';}else if(cx+w/2>W){cx=W;a='end';}
      var L=a==='start'?cx:a==='end'?cx-w:cx-w/2, R=L+w;
      for(var s=0;s<taken.length;s++)if(L<taken[s][1]+4&&R>taken[s][0]-4)return;
      taken.push([L,R]);
      svg+=jnT(cx,H-6,'jn-ax'+l.c,l.t,a);
    });
    // full-height hit zones last, so every day is easy to tap
    days.forEach(function(m,i){
      svg+='<rect x="'+(sw*i).toFixed(1)+'" y="0" width="'+sw.toFixed(1)+'" height="'+H+'" fill="transparent" data-k="'+m.key+'" style="cursor:pointer"/>';
    });
    svg+='</svg>';
    // header + legend
    var zs=isZeroEra?zeroStats():null;
    var chip=isZeroEra
      ?(zs?(zs.clean?'<span class="chip sm clean"><span class="dot"></span>'+zs.clean+' clean since zero</span>':'<span class="chip sm ghost">No clean day yet</span>'):'')
      :(tp.logged?'<span class="chip sm '+(tp.under===tp.logged?'under':'ghost')+'">'+(tp.under===tp.logged?'<span class="dot"></span>':'')+tp.under+' of '+tp.logged+' within cap</span>':'');
    var sub='<span class="jn-nw">'+fmtShort(start)+' → '+(isZeroEra?'zero was ':'zero ')+'<b>'+jnWk(z)+' '+fmtShort(z)+'</b></span><br><span class="jn-nw">'+tp.tot.toLocaleString()+' logged · '+n+' days</span>';
    var key='<span><i class="jk-ramp"></i>Cap</span><span><i style="background:var(--under)"></i>Under</span>'+
      '<span><i style="background:var(--atcap)"></i>At cap</span><span><i style="background:var(--over)"></i>'+(zi>=0&&zi<=ti?'Over or slip':'Over')+'</span>'+
      (zi>=0&&zi<=ti?'<span><i class="jk-clean"></i>Clean run</span>':'')+
      (ti>=0&&!isZeroEra?'<span><i class="jk-room"></i>Room left</span>':'')+
      (ghY!==null?'<span><i class="jk-dash"></i>Yday by now · '+pv.y+'</span>':'');
    el.innerHTML='<div class="jn-h"><div class="jn-ht"><p class="label">The descent</p><p class="jn-sub">'+sub+'</p></div>'+chip+'</div>'+
      svg+'<div class="jn-key">'+key+'</div>';
  }
  $('trendChart').addEventListener('click',function(ev){
    var r=ev.target.closest('[data-k]');if(!r)return;
    ev.stopPropagation();
    openDayPage(r.dataset.k);
  });

  /* the Journey headline: today against yesterday at this same clock time,
     one big delta, the facts under it, and the day so far drawn as a step
     line over yesterday's (dashed). Re-rendered by the 30s tick, so the
     now line steps with the clock. Zero era: the clean record instead. */
  function renderDayHead(){
    var el=$('ddSum');if(!el)return;
    var t=taperProgress(), start=schedule()[0].start;
    if(today<start){
      el.innerHTML='<p class="label">Day one lands '+jnWk(start)+' '+fmtShort(start)+'</p>'+
        '<div class="jh-row"><span class="n-hero jh-num">'+t.totalD+'<span class="unit">days</span></span>'+
        '<span class="chip ghost">'+esc(BASE_PHASES[0].capText)+' a day → 0</span></div>'+
        '<p class="jh-facts">The comparison starts on day two — each day read against the one before, hour by hour.</p>';
      return;
    }
    if(isZeroEra){
      var zs=zeroStats()||{clean:0,run:0,best:0,slips:0}, c0=countOf(todayKey)||0, zc=Math.max(1,zeroCalDay());
      var h;
      if(c0>0){
        h='<p class="label">Slip today · the record stands</p>'+
          '<div class="jh-row"><span class="n-hero jh-num">'+c0+'<span class="unit">logged today</span></span>'+
          '<span class="chip slip"><span class="dot"></span>Slip</span></div>'+
          '<p class="jh-facts"><b>'+zs.clean+'</b> clean of '+zc+' day'+(zc===1?'':'s')+' since zero · best run <b>'+zs.best+'</b> · the run restarts tomorrow</p>';
      }else{
        h='<p class="label">Since zero · '+jnWk(zeroDay())+' '+fmtShort(zeroDay())+'</p>'+
          '<div class="jh-row"><span class="n-hero jh-num jh-good">'+zs.clean+'<span class="unit">of '+zc+' days clean</span></span></div>'+
          '<p class="jh-facts">This run <b>'+Math.max(1,zs.run)+'</b> · best <b>'+zs.best+'</b> · '+
          (zs.slips?zs.slips+' slip'+(zs.slips>1?'s':'')+', banked and past':'not one slip')+'</p>';
      }
      el.innerHTML=h+'<div class="jh-foot"><span class="chip ghost">~'+t.avoided.toLocaleString()+' not smoked vs ~'+BASELINE+'/day</span></div>';
      return;
    }
    var pv=paceVsYesterday(), tc=countOf(todayKey)||0;
    var yM=dayMetrics(dkeyOf(addDays(today,-1)));
    var nowTxt=fmtTime(new Date());
    var label, num, facts;
    if(!pv){
      label='Day '+t.dayN+' of '+t.totalD+' · nothing yesterday to read against';
      num='<span class="n-hero jh-num">'+tc+'<span class="unit">of '+cap+' so far</span></span>';
      facts='Tomorrow reads against today, hour by hour.';
    }else{
      if(pv.t===pv.y){
        label='Even with yesterday by '+nowTxt;
        num='<span class="n-hero jh-num">±0</span>';
      }else{
        var good=pv.t<pv.y, diff=Math.abs(pv.t-pv.y);
        label=(good?'Fewer':'More')+' than yesterday by '+nowTxt;
        num='<span class="n-hero jh-num '+(good?'jh-good':'jh-up')+'">'+icon(good?'down':'up')+
          (pv.y>0?Math.round(diff/pv.y*100)+'<span class="unit">%</span>':diff+'<span class="unit">more</span>')+'</span>';
      }
      facts='<b>'+tc+'</b> so far · yesterday had <b>'+pv.y+'</b> by now'+(yM.eff!==null?', closed at <b>'+yM.eff+'</b>':'');
    }
    // the secondary figure: yesterday's close (or today's cap) against the old baseline
    var ref=pv&&yM.eff!==null?yM.eff:cap, bp=Math.round((ref-BASELINE)/BASELINE*100);
    var side='<span class="jh-side"><span class="n-md">'+(bp<0?'−':'+')+Math.abs(bp)+'<span class="unit">%</span></span>'+
      '<small>'+(pv&&yM.eff!==null?'yesterday':'today’s cap')+' vs<br>the old ~'+BASELINE+'/day</small></span>';
    /* the headline and its facts, no chart: an hour-by-hour step line of the
       same two counts sat under this, a graph restating the sentence above
       it. The descent below is the one chart this tab leads with. */
    el.innerHTML='<p class="label">'+label+'</p>'+
      '<div class="jh-row">'+num+side+'</div>'+
      '<p class="jh-facts">'+facts+'</p>';
  }

  /* a plain-words description of the day's clock, for screen readers and for
     the tooltip on any surface that wants one */
  function daylineText(key){
    var m=dayMetrics(key);
    if(!m.sessions.length)return 'No timed hits.';
    var parts=m.sessions.map(function(sess){
      return fmtTime(sess[0])+(sess.length>1?' ×'+sess.length:'');
    });
    return 'Hits at '+parts.join(', ')+
      (m.gapMaxMs!==null?'. Longest gap '+fmtDur(m.gapMaxMs)+', '+fmtSpan(m.gapMax.from,m.gapMax.to)+'.':'.');
  }
  /* the day's clock: hour scale above, the line with a dot per hit, every
     sitting's stamp below it, and the day's longest stretch lit across the
     span it actually covers. */
  function daylineSVG(key){
    var e=data.days[key];
    if(!e||!e.hits||!e.hits.length)return '';
    var b=dateOf(key);
    var day4=new Date(b.getFullYear(),b.getMonth(),b.getDate(),DAY_CUTOFF_H).getTime();
    var X0=6,XW=328,AX=34;
    function xAt(ms){
      var hrs=(ms-day4)/3600000;
      if(hrs<0)hrs=0;if(hrs>24)hrs=24;
      return X0+hrs/24*XW;
    }
    var m=dayMetrics(key);
    // lay the stamps out first: every sitting gets one, dropping to another
    // row when the clock crowds, and the drawing grows to fit however many
    // rows that takes — a busy day must never lose a timestamp
    var stamps=[], rowEnd=[];
    m.sessions.forEach(function(sess){
      var st=fmtClk(sess[0])+(sess.length>1?' ×'+sess.length:'');
      var w=st.length*4.9, x=xAt(sess[0].getTime()), row=0;
      // resolve the anchor first: a stamp clamped to the edge occupies a
      // different box than one centred on its dot, and the packing has to
      // reserve the box that actually gets drawn
      var anch='middle', tx=x, L=x-w/2;
      if(L<1){anch='start';tx=1;L=1;}
      else if(x+w/2>339){anch='end';tx=339;L=339-w;}
      while(rowEnd[row]!==undefined&&L<=rowEnd[row]+4)row++;
      rowEnd[row]=L+w;
      stamps.push({t:st,tx:tx,anch:anch,row:row});
    });
    var H=50+Math.max(0,rowEnd.length-1)*8;
    var svg='<svg viewBox="0 0 340 '+H+'" width="100%" role="img" aria-label="'+esc(daylineText(key))+'">';
    // the hour scale rides above the line, leaving the space below for stamps
    [[8,'8a'],[12,'12p'],[16,'4p'],[20,'8p'],[24,'12a']].forEach(function(t){
      var x=X0+((t[0]-DAY_CUTOFF_H)/24)*XW;
      svg+='<text x="'+x.toFixed(1)+'" y="11" font-size="7.5" fill="var(--ink-3)" text-anchor="middle">'+t[1]+'</text>';
      svg+='<line x1="'+x.toFixed(1)+'" y1="'+(AX-4)+'" x2="'+x.toFixed(1)+'" y2="'+(AX+4)+'" stroke="var(--line)" stroke-width="1"/>';
    });
    svg+='<line x1="'+X0+'" y1="'+AX+'" x2="'+(X0+XW)+'" y2="'+AX+'" stroke="var(--line)" stroke-width="2"/>';
    for(var hh=1;hh<24;hh++){
      var hx=X0+(hh/24)*XW;
      svg+='<line x1="'+hx.toFixed(1)+'" y1="'+(AX-1.5)+'" x2="'+hx.toFixed(1)+'" y2="'+(AX+1.5)+'" stroke="var(--line)" stroke-width="1" stroke-opacity=".55"/>';
    }
    // the longest stretch of the day, drawn where it happened
    var gx=m.gapMax;
    if(gx&&gx.ms>=20*60000){
      var x1=xAt(gx.from.getTime()), x2=xAt(gx.to.getTime());
      if(x2-x1>=4){
        svg+='<line x1="'+x1.toFixed(1)+'" y1="'+AX+'" x2="'+x2.toFixed(1)+'" y2="'+AX+'" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" stroke-opacity=".28"/>'+
          '<line x1="'+x1.toFixed(1)+'" y1="'+(AX-7)+'" x2="'+x1.toFixed(1)+'" y2="'+(AX+7)+'" stroke="var(--accent)" stroke-width="1.3" stroke-opacity=".7"/>'+
          '<line x1="'+x2.toFixed(1)+'" y1="'+(AX-7)+'" x2="'+x2.toFixed(1)+'" y2="'+(AX+7)+'" stroke="var(--accent)" stroke-width="1.3" stroke-opacity=".7"/>';
        var lbl=fmtDur(gx.ms)+' longest'+(gx.on?' · overnight':'');
        var mid=Math.min(340-lbl.length*2.9,Math.max(lbl.length*2.9,(x1+x2)/2));
        svg+='<text x="'+mid.toFixed(1)+'" y="24" font-size="8.5" font-weight="700" fill="var(--acc-t)" text-anchor="middle">'+lbl+'</text>';
      }
    }
    // a dot per hit — neutral on a taper day, clay on a zero-era slip day
    // (the day's status chip carries the word; the hue only agrees with it)
    var dotFill=m.cls==='slip'?'var(--over)':'var(--ink-2)';
    m.sessions.forEach(function(sess){
      sess.forEach(function(hd){
        svg+='<circle cx="'+xAt(hd.getTime()).toFixed(1)+'" cy="'+AX+'" r="4" fill="'+dotFill+'" fill-opacity=".85"/>';
      });
    });
    // then the stamps, in the rows laid out above
    stamps.forEach(function(s){
      svg+='<text x="'+s.tx.toFixed(1)+'" y="'+(46+s.row*8)+'" font-size="8" fill="var(--ink-2)" text-anchor="'+s.anch+'">'+s.t+'</text>';
    });
    return svg+'</svg>';
  }

  /* a day's timeline stacked against the day before and the day after —
     the visual proof under the day page's move grid */
  function dayTimelinesHTML(key){
    var d0=dateOf(key), start=schedule()[0].start;
    var specs=[{off:-1,lbl:'Day before'},{off:0,lbl:'This day'},{off:1,lbl:'Next day'}];
    var html='<div class="daycmp">';
    specs.forEach(function(sp){
      var dd=addDays(d0,sp.off);
      if(dd<start||dd>today)return;
      var k=dkeyOf(dd), m=dayMetrics(k);
      var countTxt=(!m.isZ&&m.cap>0)?(m.eff===null?'—':m.eff)+'<small> of '+m.cap+'</small>'
        :(m.eff||0)+'<small> hit'+((m.eff||0)===1?'':'s')+'</small>';
      var line=daylineSVG(k)||'<p class="dc-none">No timed hits</p>';
      html+='<div class="dc-row'+(sp.off===0?' cur':'')+'">'+
        '<div class="dc-hd"><span class="dc-l"><b>'+sp.lbl+'</b> · '+WEEKDAYS[dd.getDay()].slice(0,3)+' '+fmtShort(dd)+'</span>'+
        '<span class="dc-n">'+countTxt+'</span>'+dpStatusChip(m,true)+'</div>'+line+'</div>';
    });
    return html+'</div>';
  }

  /* ================= the journey deck =================
     The deck of day tiles used to sit above the day rows and say the same
     thing twice. The rows below carry every day now (sitting times, status,
     deltas), so the deck stays parked: #journey hidden, #jdeck empty, its
     tap contract (.jday[data-jd] → day page) kept for anything that builds
     tiles into it. */
  var jdPosT=null;
  var JD_WINDOW=90;
  function jdDeckKeys(){
    var start=schedule()[0].start,ks=[];
    if(today<start)return ks;
    var first=addDays(today,-(JD_WINDOW-1));
    var d=new Date(start>first?start:first);
    while(d<=today){ks.push(dkeyOf(d));d=addDays(d,1);}
    return ks;
  }
  function jdCardHTML(m,i){
    var d=m.date, eff=m.eff;
    return '<div class="jday'+(m.isToday?' is-today':'')+'" data-jd="'+m.key+'" role="button" tabindex="0" aria-label="'+
      jnWk(d)+' '+fmtShort(d)+' — '+(eff===null?'no log':eff+(m.isZ?'':' of '+m.cap))+', '+m.stat+'. Open this day.">'+
      '<span class="jt-dow">'+jnWk(d)+'</span><span class="jt-big">'+d.getDate()+'</span>'+jnChip(m,true)+'</div>';
  }
  function jdTomorrowHTML(){
    var d=addDays(today,1),m=dayMetrics(dkeyOf(d));
    return '<div class="jday future" data-jd="'+dkeyOf(d)+'" role="button" tabindex="0" aria-label="Tomorrow — open the plan">'+
      '<span class="jt-dow">'+jnWk(d)+'</span><span class="jt-big">'+d.getDate()+'</span>'+
      '<span class="chip sm ghost">'+(m.isZ?'zero day':'cap '+esc(m.capText))+'</span></div>';
  }
  function jdReposition(){
    var deck=$('jdeck');
    if(!deck||deck.hidden||!deck.firstElementChild)return;
    if(deck.clientWidth===0){
      clearTimeout(jdPosT);
      jdPosT=setTimeout(jdReposition,450);
      return;
    }
    deck.scrollLeft=deck.scrollWidth;
  }
  function renderJourney(){
    var wrap=$('journey'),deck=$('jdeck');
    if(!wrap||!deck)return;
    wrap.hidden=true;
    if(deck.firstElementChild)deck.innerHTML='';
  }
  $('jdeck').addEventListener('click',function(ev){
    var c=ev.target.closest('.jday[data-jd]');if(!c)return;
    openDayPage(c.dataset.jd);
  });
  $('jdeck').addEventListener('keydown',function(ev){
    if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('jday')){
      ev.preventDefault();openDayPage(ev.target.dataset.jd);
    }
  });
  window.addEventListener('resize',function(){
    clearTimeout(jdPosT);jdPosT=setTimeout(jdReposition,220);
  });

  /* ================= Day by day =================
     One row per day, newest first, each read against the day before it (the
     engine's vs — the previous LOGGED day): the date block, "15 of 16"
     (the status chip carries the verdict, so no pips restate it), every
     sitting's raw clock time (wrapping, never cut), the
     longest stretch with its delta, and on the right the status in words and
     the count delta. The main page builds the newest JN_ROWS; the full
     record is built only once the card is opened (.expanded). Zero-era days
     read as clean or slip and are never graded across the zero line. */
  var JN_ROWS=5;
  function jnSittings(m){
    var out=m.sessions.map(function(s){
      return '<b>'+fmtClk(s[0])+(s.length>1?'<i>×'+s.length+'</i>':'')+'</b>';
    });
    if(m.adj>0)out.push('<span>+'+m.adj+' untimed</span>');
    return out;
  }
  // today's next opening, the same arithmetic the gap clock runs on
  function jnNextOpen(m){
    if(!m.isToday||isZeroEra||idx<0||phase.single)return '';
    var c=countOf(todayKey)||0, g=spacingHNow(), last=lastHitEver();
    if(c>=cap||!g||!last)return '';
    var at=last.getTime()+g*3600000;
    return at>Date.now()?'<b class="jr-next">next ~'+fmtClk(new Date(at))+'</b>':'<b class="jr-next">open now</b>';
  }
  function jnLongest(m){
    var live=m.isToday?liveGapNow(m):null, lw=!!(live&&live.wins);
    var cur=lw?live.ms:m.gapMaxMs;
    if(cur===null||cur===undefined)return '';
    var d='';
    if(!m.vs){
      d='<span class="jr-soft">first day</span>';
    }else{
      var pm=dayMetrics(m.vs.key);
      if(pm.gapMaxMs!==null&&!pm.isZ){
        var df=cur-pm.gapMaxMs;
        // a stretch short of the day before is a fact, not a failure
        d=df>=60000?'<span class="delta good">+'+fmtDur(df)+'</span>'
          :df<=-60000?'<span class="delta flat">'+fmtDur(-df)+' short</span>'
          :'<span class="delta flat">even</span>';
      }
    }
    var span=lw?'running since '+fmtTime(live.from):(m.gapMax?fmtSpan(m.gapMax.from,m.gapMax.to):'');
    return '<p class="jr-long"'+(span?' title="'+esc(span)+'"':'')+'>Longest <b>'+fmtDur(cur)+'</b>'+
      (lw?'<span class="jr-soft">running</span>':'')+d+'</p>';
  }
  function jnDate(m){
    return '<span class="jr-dt"><small>'+jnWk(m.date)+'</small><b>'+m.date.getDate()+'</b></span>';
  }
  function jnRowHTML(m,run){
    var d=m.date, mid='', rt='', cls='hrow jr', aria;
    if(m.isToday)cls+=' is-today';
    if(m.isZ){
      cls+=' jr-z';
      if(m.eff>0){
        var st=jnSittings(m);
        mid='<p class="jr-top"><span class="jr-n jn-t-over">'+m.eff+'</span><span class="jr-of">logged'+(m.isToday?' today':'')+'</span>'+
          (m.pen?'<span class="jr-pen">· '+m.pen+' pen</span>':'')+'</p>'+
          (st.length?'<p class="jr-times">'+st.join(' · ')+'</p>':'');
        rt=jnChip(m,true)+'<small>run restarts<br>'+(m.isToday?'tomorrow':'the next day')+'</small>';
        aria='slip, '+m.eff+' logged';
      }else{
        mid='<p class="jr-top"><span class="jr-n jn-t-under">'+run+'</span><span class="jr-of">day'+(run===1?'':'s')+' clean'+(m.isToday?' so far':'')+'</span></p>'+
          '<p class="jr-soft jr-line">'+(m.isToday?'Nothing logged yet today':'Nothing logged — the run holds')+'</p>';
        rt=jnChip(m,true,m.isToday?'Clean so far':'Clean');
        aria='clean, day '+run+' of the run';
      }
    }else if(m.count===null&&!m.isToday){
      cls+=' jr-nolog';
      mid='<p class="jr-top"><span class="jr-of">Nothing logged this day</span></p>';
      rt=jnChip(m,true);
      aria='no log';
    }else{
      var eff=m.eff||0, sits=jnSittings(m), nx=jnNextOpen(m);
      if(nx)sits.push(nx);
      mid='<p class="jr-top"><span class="jr-n">'+eff+'</span><span class="jr-of">of '+esc(m.capText)+(m.isToday?' so far':'')+'</span>'+
        (m.pen?'<span class="jr-pen">· '+m.pen+' pen</span>':'')+'</p>'+
        (sits.length?'<p class="jr-times">'+sits.join(' <span class="jr-sep">·</span> ')+'</p>'
          :'<p class="jr-soft jr-line">Nothing logged yet today</p>')+
        jnLongest(m);
      rt=jnChip(m,true);
      if(m.isToday){
        var pv=paceVsYesterday();
        if(pv){
          rt+=pv.t===pv.y?'<span class="delta flat">even</span>'
            :'<span class="delta '+(pv.t<pv.y?'good':'bad')+'">'+icon(pv.t<pv.y?'down':'up')+Math.abs(pv.t-pv.y)+'</span>';
          rt+='<small>by now<br>vs '+pv.y+'</small>';
        }
      }else if(m.vs&&!dayMetrics(m.vs.key).isZ){
        rt+=hitsPill(m)+'<small>vs '+m.vs.prevEff+'</small>';
      }else if(eff<BASELINE){
        rt+='<span class="delta good">'+icon('down')+(BASELINE-eff)+'</span><small>vs ~'+BASELINE+'<br>baseline</small>';
      }
      aria=eff+' of '+m.capText+', '+m.stat;
    }
    return '<div class="'+cls+'" data-key="'+m.key+'" role="button" tabindex="0" aria-label="'+
      jnWk(d)+' '+fmtShort(d)+' — '+aria+'. Open this day.">'+
      jnDate(m)+'<div class="jr-mid">'+mid+'</div><div class="jr-rt">'+rt+'</div></div>';
  }
  function renderHistory(){
    var rowsEl=$('historyRows');
    var sch=schedule(), start=sch[0].start;
    if(today<start){
      rowsEl.innerHTML='<p class="hempty">Your days stack up here from '+jnWk(start)+' '+fmtShort(start)+' — each one read against the day before.</p>';
      return;
    }
    var expanded=$('dayCard').classList.contains('expanded');
    var total=Math.round((today-start)/MS_DAY)+1;
    // the clean run each zero-era day stood on — one pass, zero to today
    // every zero-era stretch has its own run — the first quit's interlude too
    var runOf={}, z=zeroDay();
    (function(){
      var r=0,zd=new Date(start);
      while(zd<=today){var zk=dkeyOf(zd),zm=dayMetrics(zk);
        if(!zm.isZ)r=0;else{r=(countOf(zk)||0)>0?0:r+1;runOf[zk]=r;}
        zd=addDays(zd,1);}
    })();
    var zKey=isZeroEra?dkeyOf(z):null;
    var rows='', shown=0, d=new Date(today);
    while(d>=start){
      if(!expanded&&shown>=JN_ROWS)break;
      var m=dayMetrics(dkeyOf(d));
      // a month line where the calendar turns, so a long list keeps its bearings
      if(shown&&d.getDate()===new Date(d.getFullYear(),d.getMonth()+1,0).getDate())
        rows+='<p class="jr-month" role="separator">'+MONTHS[d.getMonth()]+' '+d.getFullYear()+'</p>';
      rows+=jnRowHTML(m,runOf[m.key]||0);
      shown++;
      // the zero line: nothing below it is graded against anything above it
      if(m.key===zKey&&d>start&&(expanded||shown<JN_ROWS))
        rows+='<div class="jr-zero" role="separator"><span>'+icon('check','ic-xs')+'Zero · '+jnWk(d)+' '+fmtShort(d)+'</span><small>the cap ends here</small></div>';
      d=addDays(d,-1);
    }
    if(!expanded&&total>JN_ROWS)
      rows+='<button class="hall">All '+total+' days<span class="jr-soft">every sitting, every gap</span>'+icon('chev','ic-sm')+'</button>';
    rowsEl.innerHTML=rows||'<p class="hempty">Your days will stack up here as you go.</p>';
  }

  /* ---- the longest-gap trend (new card, owner J) ----
     The number the taper actually moves: each day's longest stretch as a
     bar, that day's gap rule ticked across it, the best closed day lit, and
     today (live, if the stretch running now already leads) in the accent
     with a dashed box up to the mark to beat. Taper era only — at zero the
     gap is the whole day. Rides the 30s tick, so today's bar keeps growing. */
  var GT_DAYS=7;
  function gtDay(dt){return (today-dt)/MS_DAY<7?jnWk(dt):fmtShort(dt);}
  function renderGapTrend(){
    var card=$('gapTrend');if(!card)return;
    var start=schedule()[0].start;
    if(isZeroEra||today<start){if(!card.hidden){card.hidden=true;card.innerHTML='';}return;}
    var all=[], d=new Date(start);
    while(d<=today){var m=dayMetrics(dkeyOf(d));if(!m.isZ)all.push(m);d=addDays(d,1);}
    function gOf(m){
      if(m.isToday){var lv=liveGapNow(m);if(lv&&lv.wins)return lv.ms;}
      return m.gapMaxMs;
    }
    var best=null, tM=null, tG=null;
    all.forEach(function(m){
      var g=gOf(m);
      if(m.isToday){tM=m;tG=g;return;}
      if(g!==null&&g!==undefined&&(!best||g>best.g))best={m:m,g:g};
    });
    if(!best&&(tG===null||tG===undefined)){card.hidden=true;card.innerHTML='';return;}
    card.hidden=false;
    var todayBest=tG!==null&&tG!==undefined&&(!best||tG>best.g);
    // the headline: the best stretch so far and how far it moved
    var hm=todayBest?tM:best.m, hg=todayBest?tG:best.g, lbl, chip='', vs='';
    if(todayBest){
      lbl='Longest gap · a new best, today';
      if(best){chip='<span class="chip under">'+icon('up')+fmtDur(hg-best.g)+' past it</span>';
        vs='vs '+gtDay(best.m.date)+' '+fmtDur(best.g);}
    }else{
      lbl='Longest gap · best so far';
      var pm=hm.vs?dayMetrics(hm.vs.key):null;
      if(pm&&!pm.isZ&&pm.gapMaxMs){
        var df=hg-pm.gapMaxMs, pc=Math.round(df/pm.gapMaxMs*100);
        if(df>=60000)chip='<span class="chip under">'+icon('up')+fmtDur(df)+' · +'+pc+'%</span>';
        vs='vs '+gtDay(pm.date)+' '+fmtDur(pm.gapMaxMs);
      }
    }
    var hh=Math.floor(hg/3600000), mm=Math.floor(hg%3600000/60000);
    var head='<div class="jn-h gt-h"><div class="jn-ht"><p class="label">'+lbl+'</p>'+
      '<p class="n-lg gt-num">'+(hh?hh+'<span class="unit">h</span> ':'')+mm+'<span class="unit">m</span>'+
      '<span class="gt-when">'+(hm.isToday?'today':gtDay(hm.date))+'</span></p></div>'+
      ((chip||vs)?'<div class="gt-side">'+chip+(vs?'<small>'+vs+'</small>':'')+'</div>':'')+'</div>';
    // the bars: the last GT_DAYS taper days, today last
    var win=all.slice(-GT_DAYS), n=win.length;
    var W=325, H=156, top=22, base=128, gut=22;
    var maxG=0;
    win.forEach(function(m){var g=gOf(m);if(g>maxG)maxG=g;if(m.reqGapH*3600000>maxG)maxG=m.reqGapH*3600000;});
    if(best&&best.g>maxG)maxG=best.g;
    var maxH=Math.max(12,Math.ceil(maxG/3600000/4)*4), gStep=maxH>16?8:4;
    if(maxH%gStep)maxH+=gStep-maxH%gStep;
    function yh(ms){return base-(ms/3600000/maxH)*(base-top);}
    var slot=(W-gut)/Math.max(n,5), x0=gut+((W-gut)-slot*n)/2, bw=Math.min(30,slot*.56);
    var s='<svg class="jn-svg gt-chart" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Longest gap per day, last '+n+' day'+(n===1?'':'s')+': '+
      win.map(function(m){var g=gOf(m);return jnWk(m.date)+' '+(g===null||g===undefined?'no gap':fmtDur(g));}).join(', ')+'.">';
    for(var q=gStep;q<=maxH;q+=gStep){
      var gy=yh(q*3600000);
      s+='<line x1="'+gut+'" y1="'+gy.toFixed(1)+'" x2="'+W+'" y2="'+gy.toFixed(1)+'" class="gt-grid"/>'+jnT(0,gy+3.5,'jn-ax',q+'h');
    }
    s+='<line x1="'+gut+'" y1="'+base+'" x2="'+W+'" y2="'+base+'" class="jn-floor"/>';
    win.forEach(function(m,i){
      var g=gOf(m), cx=x0+slot*i+slot/2, x=cx-bw/2;
      var isBest=best&&m.key===best.m.key&&!todayBest, kind=m.isToday?'today':isBest?'best':'past';
      if(g===null||g===undefined){
        s+='<rect x="'+x.toFixed(1)+'" y="'+(base-3)+'" width="'+bw.toFixed(1)+'" height="3" rx="1.5" class="gt-bar gt-none"/>'+
          jnT(cx,base-9,'jn-ax','—','middle');
      }else{
        var yt=yh(g), bh=Math.max(4,base-yt);
        // the mark to beat, boxed in dashes above today's bar
        if(m.isToday&&best&&!todayBest){
          var by=yh(best.g);
          s+='<rect x="'+(x-1).toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+(bw+2).toFixed(1)+'" height="'+Math.max(2,(base-bh)-by).toFixed(1)+'" rx="7" class="gt-beat"/>';
        }
        s+='<rect x="'+x.toFixed(1)+'" y="'+(base-bh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="'+Math.min(8,bw/2).toFixed(1)+
          '" class="gt-bar gt-'+kind+'" style="--dl:'+(260+i*60)+'ms"/>';
        /* values ride only on the two bars the card is about — today and the
           best. Every other day's figure is in its Day by day row below, and
           seven labels over seven bars read as a table, not a trend. */
        if(kind!=='past'){
          var ly=(m.isToday&&best&&!todayBest)?Math.min(yt,yh(best.g)):yt;
          s+=jnT(cx,ly-7,'jn-vl gt-v gt-v-'+kind,jnDurTight(g),'middle');
        }
      }
      if(m.reqGapH>0){
        var ry=yh(m.reqGapH*3600000);
        s+='<line x1="'+(x-5).toFixed(1)+'" y1="'+ry.toFixed(1)+'" x2="'+(x+bw+5).toFixed(1)+'" y2="'+ry.toFixed(1)+'" class="gt-rule"/>';
      }
      s+=jnT(cx,H-6,'jn-ax'+(m.isToday?' jn-ax-today':''),m.isToday?'Today':jnWk(m.date),'middle');
    });
    s+='</svg>';
    var key='<div class="jn-key"><span><i style="background:var(--acc)"></i>Today, so far</span>'+
      (best&&!todayBest?'<span><i style="background:var(--under)"></i>Best</span>':'')+
      '<span><i class="jk-rule"></i>Gap rule that day</span></div>';
    card.innerHTML=head+s+key;
  }
  RENDER_HOOKS.push(renderGapTrend);
  TICK_HOOKS.push(renderGapTrend);

  /* the session editor — extracted from the old inline row flow; it lives
     on the day page now. Same data-act contract, same save path. */
  function sessionEditorHTML(key){
    var e=data.days[key];
    var detail='';
    var sessions=sessionsFor(key);
    sessions.forEach(function(sess,si){
      var block='<div class="hsession"><div class="hsession-head">'+
        '<span class="sn">Sitting '+(si+1)+'</span>'+
        '<span class="stot">'+sess.length+' hit'+(sess.length>1?'s':'')+'</span></div>';
      // a row a minute and a kind, so a pen hit can be taken off on its own
      var groups={},order=[],pf=penSessions(key)[si]||[];
      sess.forEach(function(hd,hi){
        var hm=pad(hd.getHours())+':'+pad(hd.getMinutes()), pn=!!pf[hi], gk=hm+(pn?'p':'');
        if(!groups[gk]){groups[gk]={t:hd,n:0,hm:hm,pen:pn};order.push(gk);}
        groups[gk].n++;
      });
      order.forEach(function(gk){
        var g=groups[gk], one=g.pen?'pen hit':'hit';
        block+='<div class="hgroup"><span class="ht">'+fmtTime(g.t)+'</span>'+
          '<span class="hn">'+g.n+' '+one+(g.n>1?'s':'')+'</span>'+
          '<button class="ed-minus" data-act="gdec" data-hm="'+g.hm+'"'+(g.pen?' data-pen="1"':'')+' aria-label="Remove one '+one+' at '+fmtTime(g.t)+'">'+MINUS_IC+'</button></div>';
      });
      detail+=block+'</div>';
    });
    var adj=e?(e.adj||0):0;
    if(adj>0){
      detail+='<div class="hnotime"><span class="ht">No time</span>'+
        '<span class="hn">'+adj+' hit'+(adj>1?'s':'')+' — re-add below with a time</span>'+
        '<button class="ed-minus" data-act="adjdec" aria-label="One less untimed hit">'+MINUS_IC+'</button></div>';
    }
    if(!detail)detail='<p class="ed-empty">Nothing logged this day yet.</p>';
    detail+='<div class="timefix two"><label class="ed-time"><span>Time</span><input type="time" value="'+lastFixTime+'" aria-label="Time the hit happened"></label>'+
            '<button class="btn acc" data-act="addat">'+icon('plus')+'Add hit</button>'+
            '<button class="btn ghost" data-act="addat" data-pen="1">'+icon('pen')+'Add pen hit</button></div>';
    if(fixMsg)detail+='<p class="ed-msg" role="status">'+fixMsg+'</p>';
    return '<section class="card dp-card hdetail dp-editor" data-key="'+key+'">'+
      '<div class="hedit"><span class="ed-ic" aria-hidden="true">'+icon('earlier')+'</span>'+
      '<span class="ed-tt"><b>Adjust this day</b><span>Fix the record — every change saves at once</span></span>'+
      '<button data-act="done" class="btn sm hdone">Done</button></div>'+detail+'</section>';
  }

  /* ---- hold-the-phase banner ---- */
  /* an engine move, so it wears iris (.banner.adjust): it states what moved —
     the cap that runs a day longer and the zero date it pushed — and offers
     the Undo (keep the original dates). When nothing could move (no slack,
     or a locked date) there is nothing to undo, so only "Got it" stays. */
  function renderHoldBanner(){
    var b=$('holdBanner');
    b.classList.remove('show');
    if(isZeroEra||idx<0)return;
    var yDate=addDays(today,-1);
    if(yDate<schedule()[0].start)return;
    var yKey=dkeyOf(yDate);
    var yIdx=phaseIndexFor(yDate);
    if(yIdx<0||isZeroRungAt(yIdx))return;
    var yCount=countOf(yKey);
    if(yCount===null||yCount<=BASE_PHASES[yIdx].cap)return;
    if(data.holdPrompts[yKey])return;
    var z=zeroDate(), yCapT=BASE_PHASES[yIdx].capText;
    var zTxt=WEEKDAYS[z.getDay()].slice(0,3)+' '+fmtShort(z);
    /* Asserting the adjustment happened is only safe if it did — the same fix
       the hero bar note already carries. Slack is finite and the date can be
       locked, so an over-cap day can be recorded while moving nothing, and
       this banner would then contradict the schedule card on the same screen. */
    /* One sentence and the date it leaves. The why (two hard days ease the
       next step; a spent budget holds the date on purpose) lives on the
       schedule card and in the guide, where it can be read at leisure. */
    var moved=dayHeldTheStep(yKey);
    if(moved){
      $('holdText').innerHTML='<b>Yesterday ran '+yCount+' of '+BASE_PHASES[yIdx].cap+'.</b> Cap '+yCapT+' runs one more day, and the rest moves back to match.'+
        '<span class="tc-moved"><span class="chip sm ghost">'+icon('cal','ic-xs')+'Zero now '+zTxt+'</span></span>';
    }else{
      var yc=null,cz=schedule().causes||[];
      for(var ci=0;ci<cz.length;ci++)if(cz[ci].key===yKey){yc=cz[ci];break;}
      $('holdText').innerHTML='<b>Yesterday ran '+yCount+' of '+BASE_PHASES[yIdx].cap+'.</b> '+
        (yc&&yc.locked?'The date is locked, so it holds.':'No extension days are left, so the date holds.')+
        '<span class="tc-moved"><span class="chip sm ghost">'+icon((yc&&yc.locked)?'lock':'cal','ic-xs')+'Zero stays '+zTxt+'</span></span>';
    }
    $('btnKeep').hidden=!moved;
    b.classList.add('show');
    b.dataset.ykey=yKey;
    enterOnce(b,'hold:'+yKey);
  }

  /* ---- day-held banner: restraint gets the celebration ---- */
  /* Three honest variants share the host: .celebrate (a day held under its
     cap, a clean day banked — the medallion pops, once), .adjust (the
     step-down deferred: an engine move, stated plainly) and .slip (the
     morning after a zero-era slip: quiet, never animated). */
  var cheeredKeys={};
  function renderDayHeld(){
    var b=$('heldBanner');
    b.classList.remove('show');
    var yDate=addDays(today,-1);
    if(yDate<schedule()[0].start)return;
    var yKey=dkeyOf(yDate);
    if(data.dayCheers[yKey])return;
    var yIdx=phaseIndexFor(yDate);
    if(yIdx<0)return;
    var isZ=isZeroRungAt(yIdx);
    var c=countOf(yKey);
    var title,body,dropOK=false,quiet=false,deferred=false,ic='check',okTxt='Onward';
    if(isZ){
      if(c!==null&&c>0){
        /* the morning after a slip is the highest-risk window — "already
           blew it" does its damage in the next 48h. One informational
           line, no shame: the banked record survives, today restarts. */
        var zsb=zeroStats();
        // zeroStats counts today-in-progress as clean; banked means LIVED —
        // exclude today so the banner never promises a day not yet held
        var banked=zsb?zsb.clean-(((countOf(todayKey)||0)>0)?0:1):0;
        if(banked<0)banked=0;
        if((countOf(todayKey)||0)>0)return;   // today already has hits: "restarts today" would be false
        title='The run restarts today';
        body='Yesterday slipped — '+c+' hit'+(c===1?'':'s')+'. Data, not doom. '+
          (banked>0
            ?'Nothing banked was lost: <b>'+banked+' clean day'+(banked===1?'':'s')+'</b> still count'+(banked===1?'s':'')+', best run <b>'+zsb.best+'</b>. '
            :'The whole step-down still stands — that work is done and banked. ')+
          'Today has one job: outlast the evening window, and the counter climbs again.';
        quiet=true;ic='slip';okTxt='Got it';
      }else{
        title='Clean day banked';
        body='Yesterday stayed at zero. The counter only climbs — and so does every urge you outlasted.';
        ic='medal';
      }
    }else{
      if(c===null)return;
      var yCap=BASE_PHASES[yIdx].cap;
      if(c>yCap)return; // over — the hold banner owns that conversation
      var margin=yCap-c;
      deferred=deferredDay(yDate,yIdx);
      if(deferred){
        // honest, not celebratory: the step-down didn't take, so the day rode
        // the old cap and the whole descent moved back a day with it
        title='Step-down deferred';
        body='Yesterday ran past the <b>'+BASE_PHASES[yIdx+1].capText+'</b> step, so it stayed at <b>'+yCap+'</b> and zero moved back a day.';
        ic='cal';okTxt='Got it';
      }else{
        title='Day held';
        body='Yesterday: <b>'+c+' of '+yCap+'</b>'+
          (margin>0?' — <b>'+margin+' under cap</b>.':' — right at the ceiling, and the ceiling won.');
      }
      if(!isZeroEra&&idx>yIdx)body+=(BASE_PHASES[idx].cap<yCap?' Today the cap steps down to <b>':' Today the ladder re-enters at <b>')+BASE_PHASES[idx].capText+'</b>.';
      // the inverse of the hold: a day already lived at the next cap can
      // end this step early and pull the zero date a day closer
      if(!isZeroEra&&yIdx===idx&&idx<BASE_PHASES.length-1){
        var pend=schedule()[idx].end,nxt=BASE_PHASES[idx+1];
        if(pend&&pend>=today&&c<=nxt.cap&&(countOf(todayKey)||0)<=nxt.cap){
          dropOK=true;
          /* ending the step early takes ONE day off it, so the next cap
             starts on what is currently the phase's last day — not
             necessarily tomorrow. The line names no day for that reason;
             the step card on Plan shows the dates once it's taken. */
          body+=' That’s already within the next cap of <b>'+nxt.capText+'</b> — if it felt solid, step down a day early and zero moves a day closer.';
        }
      }
    }
    var variant=quiet?'slip':deferred?'adjust':'celebrate';
    b.classList.remove('celebrate','adjust','slip');
    b.classList.add(variant);
    $('heldIcon').setAttribute('href','#i-'+ic);
    $('heldDrop').hidden=!dropOK;
    $('heldOk').textContent=okTxt;
    $('heldTitle').textContent=title;
    $('heldBody').innerHTML=body;
    b.dataset.ykey=yKey;
    b.classList.add('show');
    // slip mornings never animate — not even the entrance fade
    if(!quiet)enterOnce(b,'held:'+yKey);
    if(!cheeredKeys[yKey]&&!deferred&&!quiet){ // deferred and slip-morning banners inform, they don't celebrate
      cheeredKeys[yKey]=1;
      // the medallion's pop: the one --pop animation on the screen, and once
      var md=$('heldMedal');
      if(motionOK&&md){
        md.classList.remove('pop');void md.offsetWidth;md.classList.add('pop');
        var mdDone=function(e){if(e&&e.target!==md)return;md.classList.remove('pop');md.removeEventListener('animationend',mdDone);};
        md.addEventListener('animationend',mdDone);
        setTimeout(mdDone,1200);
      }
      setTimeout(function(){sparks(b,b);},400);
      buzz([10,50,14]);
    }
  }

  /* ---- zero-eve ritual: strip the environment the night before ---- */
  /* the friend line names the day it is read on — on zero day itself
     "tomorrow is zero day" would be describing yesterday's plan */
  var RITUAL_ITEMS=[
    {k:'flower',t:'The flower — in the trash, out of the house'},
    {k:'pieces',t:'Pieces, papers, grinder — gone or given away'},
    {k:'friend',t:'Friend reminded: tomorrow is zero day',tZ:'Friend reminded: today is zero day'},
    {k:'backup',t:'Backup copied out to Notes — the record survives the phone'}
  ];
  function ritRowsHTML(r,onZ){
    return RITUAL_ITEMS.map(function(it){
      var on=r.done&&r.done[it.k];
      return '<button class="rit-row'+(on?' on':'')+'" data-k="'+it.k+'" aria-pressed="'+(!!on)+'">'+
        '<span class="rit-check">'+icon('check')+'</span><span class="rit-t">'+((onZ&&it.tZ)?it.tZ:it.t)+'</span></button>';
    }).join('');
  }
  // the list's progress, drawn: one segment per line, lit as it's ticked
  function ritProgHTML(r){
    return RITUAL_ITEMS.map(function(it){return '<i'+(r.done&&r.done[it.k]?' class="on"':'')+'></i>';}).join('');
  }
  function renderRitual(){
    var card=$('ritualCard');
    var z=zeroDate();
    var onEve=todayKey===dkeyOf(addDays(z,-1));
    var onZ=todayKey===dkeyOf(z);
    /* An early finish back-dates zero, so both of those can be false on the
       first morning of a quit that has already begun — and the one card whose
       job is to get the stash out of the house would never render at all. The
       ritual is about the room, not the date: while a finish is live and the
       list has never been completed, it stays open. It is also the reason the
       finish can't simply be treated as "zero happened, move on" — the whole
       point of the eve is that it is done before the first unmedicated night,
       and finishing early skips the calendar slot it used to live in. */
    var owed=isZeroEra&&!!data.replan.finish&&!(data.ritual&&data.ritual.completedAt);
    if(!(onEve||onZ||owed)){card.hidden=true;return;}
    if(owed)onZ=true;    // zero is already here; the copy should say so
    card.hidden=false;
    $('ritEyebrow').textContent=onZ?'The zero-day ritual':'The night-before ritual';
    var r=data.ritual;
    /* the completion belongs to the eve it was done for. zeroDate() is
       derived live, so an over-cap log or a manual hold slides the eve to a
       new day — and an undated completedAt made that fresh eve render
       "clean runway for tomorrow" with all five lines ticked, while the
       stash it describes was back in the house. Re-open it for the new day. */
    if(r.completedAt&&r.completedFor&&r.completedFor!==todayKey&&
       !(onZ&&r.completedFor===dkeyOf(addDays(z,-1)))){
      delete r.completedAt; r.done={}; delete r.completedFor;
      setTimeout(save,0);
    }
    var nDone=RITUAL_ITEMS.filter(function(it){return r.done&&r.done[it.k];}).length;
    var chip=$('ritChip');
    $('ritProg').innerHTML=ritProgHTML(r);
    if(r.completedAt){
      card.classList.add('done');
      chip.className='chip sm under';
      chip.innerHTML=icon('check')+'Sealed';
      /* the rows stay on the card, ticked — completing the list is a
         milestone, not a trapdoor. A mis-tapped fifth line used to seal
         the ritual permanently and take the planned-extra-day valve with
         it, with nothing left on screen to tap. */
      $('ritRows').innerHTML=ritRowsHTML(r,onZ);
      $('ritExtend').hidden=false;
      $('ritExtend').textContent='Tap any line to reopen it.';
      $('ritLede').innerHTML=onZ
        ?'<b>Ritual complete</b> — zero day starts on a clean runway.'
        :'<b>Ritual complete</b> — clean runway for tomorrow. Sleep well.';
      return;
    }
    card.classList.remove('done');
    chip.className='chip sm ghost';
    chip.textContent=nDone+' of '+RITUAL_ITEMS.length;
    $('ritLede').innerHTML=(owed
      ?'Zero is already behind you — which means this list never got its night. It is the one piece the early finish skipped, and the only one that is about the room rather than the date: whatever is still in the house is still a loaded cue. '
      :onZ
      ?'Zero day. Before anything else, finish stripping the environment — home shouldn’t be a loaded cue during the peak window. '
      :'Tomorrow the counter flips to days off. Tonight, strip the environment — cues drive use as much as chemistry. ')+
      '<a class="dlink" href="guide.html#relapse">The research →</a>';
    $('ritRows').innerHTML=ritRowsHTML(r,onZ);
    /* not ready is allowed — but only while the stash still exists: a
       PLANNED extra evening-only day beats an unplanned zero-day slip.
       Once the ritual is done and the stash is out, the road only goes
       forward. Uses the manual-hold machinery the engine already honors. */
    /* one planned extra day, once: the guide promises exactly one, and a
       nightly re-offer would turn a pressure valve into an endless snooze */
    var xt=$('ritExtend'), xli=BASE_PHASES.length-2;
    if(onEve&&holdsAt(xli)<1){
      xt.hidden=false;
      xt.innerHTML='<span class="rit-x-t"><b>Not ready?</b> A planned extra day beats an unplanned slip. One planned day is the valve; after that the date stands.</span>'+
        '<button class="btn sm iris" id="extendEve">'+icon('cal')+'Hold evening-only one more day · zero '+fmtShort(addDays(z,1))+'</button>';
    }else{xt.hidden=true;}
  }
  /* ---- nightly check-in: sleep · mood · cravings, 1–5. Dots count what
     there was — solid sleep and steady mood score high, and cravings are
     an intensity scale, so a loud night IS the high number (bad:true
     flips which trend direction reads as good).
     Opens in the final taper phase — the diary baseline is gathered
     before zero — so zero week has a baseline, then runs the whole tail. ---- */
  var CK_METRICS=[
    {k:'sleep',t:'Sleep',hint:'rough → solid'},
    {k:'mood',t:'Mood',hint:'heavy → steady'},
    {k:'crave',t:'Cravings',hint:'quiet → loud',bad:true}
  ];
  // a zero-era slip inside the last week tightens monitoring back to
  // nightly — the days right after a lapse are the riskiest stretch
  function ckSlipWatch(){
    if(!isZeroEra)return false;
    for(var b=0;b<7;b++){
      var d2=addDays(today,-b);
      if(d2<zeroDate())break;
      if((countOf(dkeyOf(d2))||0)>0)return true;
    }
    return false;
  }
  function ckActive(){
    // last capped rung, or zero within two days — the rung term alone meant
    // one night's lead instead of two once that rung could be a single day
    if(idx<BASE_PHASES.length-2&&daysToZero()>2)return false;
    if(!isZeroEra)return true;
    var n=zeroCalDay();
    if(n<=21)return true;
    if(ckSlipWatch())return true;
    // past the adjustment window the nightly reading turns weekly — enough
    // signal to catch a drift, not enough to decay into noise
    return (n-21)%7===0;
  }
  function ckComplete(e){return !!e&&CK_METRICS.every(function(m){return e[m.k]>0;});}
  function renderCheckin(){
    var card=$('checkinCard');if(!card)return;
    if(!ckActive()){card.hidden=true;return;}
    card.hidden=false;
    var e=data.checkins[todayKey]||{};
    // last night's reading rides under the same dots — vs yesterday, always
    var ye=data.checkins[dkeyOf(addDays(today,-1))]||{};
    var ckN=isZeroEra?zeroCalDay():0;
    $('ckLede').textContent=!isZeroEra
      ?'Start the nightly reading now, before zero — so zero week has a baseline to measure against.'
      :ckN>21&&ckSlipWatch()
      ?'Nightly again for this week — the days right after a lapse are the ones worth watching.'
      :ckN>21
      ?'The weekly reading now — one honest snapshot a week, to catch a drift before it becomes a slide.'
      :'One honest reading a night. This is the record that shows the adjustment window closing — sleep is the one the research says settles last.';
    var nSet=0;
    $('ckRows').innerHTML=CK_METRICS.map(function(m){
      var v=Math.max(0,Math.min(5,(+e[m.k])|0)),yv=Math.max(0,Math.min(5,(+ye[m.k])|0)),dots='';
      if(v)nSet++;
      for(var i=1;i<=5;i++){
        // .ck-dot stays a DIRECT child of the [data-k] row — the tap handler reads parentNode
        dots+='<button class="ck-dot'+(i<v?' lo':'')+(i===v?' on':'')+(i===yv?' yv':'')+'" data-v="'+i+'" aria-label="'+m.t+' '+i+' of 5'+(i===yv?' (last night)':'')+'"'+(i===v?' aria-pressed="true"':'')+'>'+i+'</button>';
      }
      var ends=m.hint.split(' → ');
      return '<div class="ck-row'+(v?' set':'')+'">'+
        '<div class="ck-top"><span class="ck-lbl">'+m.t+'</span>'+
          '<span class="ck-val">'+(v?'<b>'+v+'</b> of 5':'not yet')+'</span>'+
          (yv?'<span class="ck-y"><i></i>last night '+yv+'</span>':'')+'</div>'+
        '<div class="ck-dots" data-k="'+m.k+'">'+dots+'</div>'+
        '<div class="ck-ends"><span>1 · '+(ends[0]||'')+'</span><span>'+(ends[1]||'')+' · 5</span></div></div>';
    }).join('');
    var chip=$('ckChip'),note=$('ckNote'),done=ckComplete(e),open=!done||ckEditKey===todayKey;
    chip.className='chip sm '+(done?'under':'ghost');
    chip.innerHTML=done?icon('check')+'Logged tonight':nSet+' of '+CK_METRICS.length;
    card.classList.toggle('done',done);
    /* a finished reading folds to its three numbers — fifteen buttons stay on
       screen only while there's something left to answer, or on request */
    card.classList.toggle('open',open);
    if(done&&!open){
      note.className='ck-note done';
      note.innerHTML=icon('check','ic-sm')+'<span>'+CK_METRICS.map(function(m){return m.t+' <b>'+(Math.max(0,Math.min(5,(+e[m.k])|0)))+'</b>';}).join(' · ')+'</span>'+
        '<button class="ck-edit" data-ck="edit">Edit</button>';
    }else if(done){
      note.className='ck-note done';
      note.innerHTML=icon('check','ic-sm')+'<span>Logged for tonight — tap any dot to adjust.</span><button class="ck-edit" data-ck="close">Done</button>';
    }else{note.className='ck-note';note.textContent='';}
  }
  var ckEditKey=null;   // the day the finished check-in was reopened on
  $('ckNote').addEventListener('click',function(ev){
    var b=ev.target.closest('[data-ck]');if(!b)return;
    ckEditKey=b.dataset.ck==='edit'?todayKey:null;
    renderCheckin();
  });
  function ckSeries(){return rc('ck',function(){
    var ks=Object.keys(data.checkins||{}).sort(),out=[];
    ks.forEach(function(k){
      var e=data.checkins[k];
      if(ckComplete(e))out.push({k:k,sleep:e.sleep,mood:e.mood,crave:e.crave});
    });
    return out;
  });}
  /* the three check-in series wear their own non-status hues (defined on
     .cv-ck): cravings are not a failure, so they never borrow clay */
  var CK_SER=[['sleep','Sleep','var(--ck-sleep)'],['mood','Mood','var(--ck-mood)'],['crave','Cravings','var(--ck-crave)']];
  function checkinChartSVG(ser){
    var n=Math.min(ser.length,21),s=ser.slice(-n);
    var W=340,H=116,padL=20,padR=10,padT=12,padB=24;
    /* Spacing by array index made every reading equidistant, so once the
       check-in turns weekly past zero day 21 a 7-day step drew the same
       width as a 1-day step and the line read as an unbroken nightly
       record. Space by DATE. It also fixes n===1, where i/(n-1) was 0/0
       and put NaN into every coordinate — a chart that silently blanks. */
    var t0=n?dateOf(s[0].k).getTime():0, span=n>1?dateOf(s[n-1].k).getTime()-t0:0;
    function X(i){
      if(n<2||!span)return padL+(W-padL-padR)/2;
      return padL+((dateOf(s[i].k).getTime()-t0)/span)*(W-padL-padR);
    }
    function Y(v){return padT+(1-(v-1)/4)*(H-padT-padB);}
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Nightly check-ins: sleep, mood, cravings">';
    [1,3,5].forEach(function(g){
      svg+='<line x1="'+padL+'" y1="'+Y(g).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(g).toFixed(1)+'" stroke="var(--line)" stroke-width="1"'+(g===3?' stroke-dasharray="2 4"':'')+'/>'+
        txt(padL-7,Y(g)+3.5,10.5,'var(--ink-3)','end',g);
    });
    // readings are whole numbers, so the three lines often share a value:
    // a small lane offset per series lets a shared stretch read as three
    // parallel strands instead of one line overdrawn
    CK_SER.forEach(function(mc,si){
      var off=(si-1)*2.6;
      var pts=s.map(function(x,i){return X(i).toFixed(1)+','+(Y(x[mc[0]])+off).toFixed(1);}).join(' ');
      if(n>1)svg+='<polyline class="draw" pathLength="1" points="'+pts+'" fill="none" stroke="'+mc[2]+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg+='<circle cx="'+X(n-1).toFixed(1)+'" cy="'+(Y(s[n-1][mc[0]])+off).toFixed(1)+'" r="3.6" fill="'+mc[2]+'" stroke="var(--s1)" stroke-width="1.6"/>';
    });
    svg+=txt(padL,H-6,10.5,'var(--ink-3)',null,fmtShort(dateOf(s[0].k)))+
      txt(W-padR,H-6,10.5,'var(--ink-3)','end',fmtShort(dateOf(s[n-1].k)));
    return svg+'</svg>';
  }
  function ckInsightFigs(ser){
    function avg(a){var t=0;a.forEach(function(v){t+=v;});return Math.round(t/a.length*10)/10;}
    var figs=[];
    if(ser.length>=5){
      CK_METRICS.forEach(function(m){
        var vals=ser.map(function(x){return x[m.k];});
        var l3=avg(vals.slice(-3)),p=vals.length>=6?avg(vals.slice(-6,-3)):avg(vals.slice(0,-3));
        var word;
        if(l3>p)word=m.k==='crave'?'louder — waves, not walls':'climbing';
        else if(l3<p)word=m.k==='crave'?'quieting'
          :m.k==='sleep'?'dipped — settles last':'dipped';
        else word='steady';
        // which direction is good depends on the metric: cravings falling
        // is the win, sleep and mood climbing are. A dip stays neutral ink —
        // a rough night is not a status.
        var good=l3===p?null:(m.bad?l3<p:l3>p);
        figs.push({v:l3+'<small>/5</small>',l:m.t,s:'last 3 · '+word+(l3!==p?' · was '+p:''),
          c:good?'var(--sage)':null});
      });
    }else{
      figs.push({v:ser.length,l:'night'+(ser.length>1?'s':'')+' logged',s:'trends appear after a few more'});
    }
    return figs;
  }
  function checkinBlockHTML(){
    var ser=ckSeries();if(!ser.length)return '';
    var html=xh('The nights',ser.length+' logged');
    if(ser.length>=2){
      html+='<div class="cv-ck">'+zoomable('nights',checkinChartSVG(ser))+
        cvLegend(CK_SER.map(function(m){return ['line',m[2],m[0]==='crave'?'Cravings · 5 is loud':m[1]];}))+'</div>';
    }
    html+=figsHTML(ckInsightFigs(ser));
    return html;
  }

  /* ---- the why: one sentence from a calmer hour, surfaced when it counts —
     during a running urge timer, and on rough-score days. MET in miniature. ---- */
  function renderWhy(){
    var t=$('whyText'),b=$('whySet'),l=$('whyLine');
    if(b){
      b.textContent=data.why?'Edit':'Write it';
      if(t)t.textContent=data.why
        ?'“'+data.why+'”'
        :'One honest sentence, written before you need it — it surfaces when a wave hits.';
    }
    if(!l)return;
    var rough=false;
    try{rough=scoreToday().total<55;}catch(e){}
    var show=!!data.why&&(!!data.urgeStart||rough);
    l.hidden=!show;
    if(show)l.textContent='“'+data.why+'” — your words, from a calmer hour.';
  }

  /* ---- stale-backup nudge: the record lives only on this phone, and the
     record is the product — a quiet line when no copy has left it lately.
     data.lastBackupAt is stamped on a confirmed copy, share, or import. ---- */
  function renderBackupNudge(){
    var el=$('backupNudge');if(!el)return;
    var last=data.lastBackupAt;
    var days=last?Math.floor((Date.now()-last)/MS_DAY):null;
    if(last&&days<=7){el.hidden=true;return;}
    el.hidden=false;
    el.innerHTML='<span class="tc-nudge-ic">'+icon('archive')+'</span>'+
      '<span class="tc-nudge-t">'+(last
        ?'<b>Last backup: '+days+' days ago.</b> Everything since lives only on this phone.'
        :'<b>No backup yet.</b> The record lives only on this phone.')+'</span>'+
      '<button class="btn sm ghost" id="backupGo">Copy one</button>';
  }
  /* ---- urge timer: every completed 20 minutes is BANKED, permanently ---- */
  var URGE_MS=20*60000, urgeTick=null, urgeBankedUntil=0;
  function urgeStats(){
    var u=data.urges||[];
    if(!u.length)return null;
    var now=Date.now(),today0=0,last7=0,prev7=0;
    u.forEach(function(iso){
      var t=new Date(iso).getTime();
      if(logicalKeyOf(t)===todayKey)today0++;
      var age=now-t;
      if(age<7*MS_DAY)last7++;else if(age<14*MS_DAY)prev7++;
    });
    return {total:u.length,today:today0,last7:last7,prev7:prev7};
  }
  function urgeBlockHTML(){
    var us=urgeStats();
    if(!us)return '';
    var note,chip='';
    if(us.prev7>0){
      note=us.last7<us.prev7
        ?'Down from <strong>'+us.prev7+'</strong> the week before — the waves are thinning, right on the research’s curve.'
        :us.last7>us.prev7
        ?'Up from '+us.prev7+' the week before — more waves came, and you outlasted them.'
        :'Even with the week before — and every one outlasted.';
      // fewer waves is the win; more waves, all outlasted, is never a failure
      var dd=us.last7-us.prev7;
      chip=dv(dd===0?'even with last week':(dd<0?'▾':'▴')+Math.abs(dd)+' vs last week',dd<0?true:null);
    }else{
      note='Each one is a hit that never happened.';
    }
    return xh('Urges outlasted')+
      '<div class="cv-head"><span class="cv-big" style="color:var(--under-t)">'+us.total+'</span>'+
      '<span class="cv-big-l">all time</span>'+chip+'</div>'+
      figsHTML([{v:us.last7,l:'last 7 days'},{v:us.today,l:'today'}])+
      '<p class="chart-note">'+note+'</p>';
  }
  /* A timer left running is not a wave outlasted. The tick banks any
     elapsed>20min the moment the app is reopened, so a timer started
     before a hit and abandoned for two days used to hand back a "banked"
     win on next launch — the one counter in here that must never be
     inflated, because its whole worth is that it is true. Anything this
     stale was abandoned, not survived: it is dropped, not counted. */
  var URGE_STALE_MS=2*3600000;
  function dropStaleUrge(){
    if(data.urgeStart&&Date.now()-data.urgeStart>URGE_STALE_MS){
      // renderUrge runs deep inside renderAll's pass; saving here would
      // rcClear() the memo the earlier renderers just built and make every
      // later one recompute the whole day scan. Defer past the paint.
      data.urgeStart=null;setTimeout(save,0);return true;
    }
    return false;
  }
  function renderUrge(){
    var chip=$('urgeChip');
    var hn=$('helpNote');if(hn)hn.hidden=!isZeroEra;
    renderWhy();
    dropStaleUrge();
    if(urgeTick){clearInterval(urgeTick);urgeTick=null;}
    if(!data.urgeStart){
      if(Date.now()<urgeBankedUntil){
        chip.className='delay-chip done';
        chip.innerHTML='<span class="u-ic">'+icon('check')+'</span><span class="u-tx"><b>Outlasted · '+data.urges.length+' banked</b><span>A hit that never happened. Tap for another.</span></span>';
        return;
      }
      chip.className='delay-chip';
      var n=data.urges.length;
      chip.innerHTML='<span class="u-ic">'+icon('timer')+'</span><span class="u-tx"><b>'+(isZeroEra?'Urge? 20-minute timer':'Urge? 20-min timer')+'</b><span>'+
        (isZeroEra?'It’s the loop firing, not a need':(n?n+' outlasted':'It crests and passes'))+'</span></span>'+
        (isZeroEra&&n?'<span class="u-n"><b>'+n+'</b>outlasted</span>':'');
      return;
    }
    function tick(){
      if(data.urgeStart&&Date.now()-data.urgeStart>URGE_STALE_MS){
        data.urgeStart=null;save();if(urgeTick){clearInterval(urgeTick);urgeTick=null;}renderUrge();return;
      }
      var left=URGE_MS-(Date.now()-data.urgeStart);
      if(left<=0){
        var wasRunning=chip.classList.contains('running');
        // bank the survived urge — this counter only climbs
        data.urges.push(new Date(data.urgeStart+URGE_MS).toISOString());
        data.urgeStart=null;
        save();
        urgeBankedUntil=Date.now()+9000;
        if(urgeTick){clearInterval(urgeTick);urgeTick=null;}
        if(wasRunning){sparks(chip);buzz([15,60,15,60,25]);}
        renderUrge();
        if(!$('detailOverlay').hidden)renderXtras();
        return;
      }
      var m=Math.floor(left/60000),s=Math.floor((left%60000)/1000);
      chip.className='delay-chip running';
      // the disc fills toward the end of the wave — here filling is good
      chip.innerHTML='<span class="u-ic u-ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="ur-t" cx="20" cy="20" r="16"/>'+
        '<circle class="ur-p" cx="20" cy="20" r="16" pathLength="100" transform="rotate(-90 20 20)" style="stroke-dashoffset:'+(left/URGE_MS*100).toFixed(1)+'"/></svg></span>'+
        '<span class="u-tx"><b>Wave passing · <span class="u-cd">'+m+':'+pad(s)+'</span></b><span>Tap to cancel</span></span>';
    }
    tick();
    if(data.urgeStart)urgeTick=setInterval(tick,1000);
  }

  /* ---- session-window chip: counts down to the next window, then counts
     UP — stretching the gap past the mark is the taper mechanism itself.
     These lines live in the dial's centre, so each is two short lines. */
  var gapTick=null;
  var winTimer=null, lastAlertedOpen=null;
  /* "Try to stretch it a little longer" is meant to fire once, when a window
     first opens. lastAlertedOpen was a plain var, so every app launch began
     with no memory of it and re-fired the nudge for a window that had opened
     hours earlier — the alert arrived on open, every open, all evening.
     Remember it with the record; the save is deferred so it cannot clear the
     per-paint memo in the middle of the render pass that called it. */
  function alertWindowOnce(openTs){
    if(lastAlertedOpen===openTs||data.lastWinAlert===openTs)return false;
    lastAlertedOpen=openTs;
    data.lastWinAlert=openTs;
    setTimeout(save,0);
    return Date.now()-openTs<90000;
  }
  function notifOK(){return data.notifyWindows&&'Notification' in window&&Notification.permission==='granted';}
  function windowAlert(){
    buzz([20,90,20,90,20]);
    var wrap=$('gapHero');
    if(wrap){wrap.classList.remove('flash');void wrap.offsetWidth;wrap.classList.add('flash');}
    if(!notifOK())return;
    var body='The window’s open — but the taper lives in the waiting. Craving waves pass in minutes, and every extra minute you hold is banked.';
    try{
      if(navigator.serviceWorker&&navigator.serviceWorker.ready){
        navigator.serviceWorker.ready.then(function(reg){
          reg.showNotification('Try to stretch it a little longer',
            {body:body,tag:'ttz-window',renotify:true,icon:'icons/icon-192.png',badge:'icons/icon-192.png'});
        }).catch(function(){});
      }else{new Notification('Try to stretch it a little longer',{body:body});}
    }catch(e){}
  }
  /* The old r=60 gap ring (GH_CIRC/setGhRing) is gone: the running gap is
     drawn on the day dial now, so the centre only carries the readout. */
  /* One place writes the ring's clock, so the two lines can never disagree
     about which instant they are showing. Writes only on change: at 1Hz an
     unconditional textContent set is a layout thrash a second, forever. */
  function setClock(sp){
    var a=$('ghSince'), b=$('ghSub');
    if(a&&a.textContent!==sp.big)a.textContent=sp.big;
    if(!b)return;
    if(sp.small){
      if(b.textContent!==sp.small)b.textContent=sp.small;
      if(b.hidden)b.hidden=false;
    }else if(!b.hidden)b.hidden=true;
  }
  var zLastMin=-1;   // last minute the once-a-minute zero-era surfaces painted

  function renderGap(){
    if(gapTick){clearInterval(gapTick);gapTick=null;}
    if(winTimer){clearTimeout(winTimer);winTimer=null;}
    var wrap=$('gapHero'),bell=$('gapBell');
    if(idx<0){wrap.hidden=true;$('gapNote').hidden=true;bell.style.display='none';return;}
    if(isZeroEra){
      /* After zero the dial's centre is the clean-time readout (renderToday).
         What ticks here, once a second, is the exact elapsed since the last
         hit — the number this whole era is about — and what that clock is
         buying. Writes only on change; the header repaints on the minute. */
      wrap.hidden=true;$('gapNote').hidden=true;bell.style.display='none';
      var lastG='';
      var zTick=function(){
        if(document.hidden)return;
        safe(thDialTick);
        var ex=$('thExact'), gg=$('ghGains'), aw=acuteWindow();
        if(!aw||(countOf(todayKey)||0)>0){if(gg&&!gg.hidden)gg.hidden=true;return;}
        var t=thExactText();
        if(ex&&ex.textContent!==t)ex.textContent=t;
        if(gg){
          var gh=gainsHTML(cleanGains(aw.ms));
          if(gh!==lastG){lastG=gh;gg.innerHTML=gh;}
          if(gg.hidden)gg.hidden=false;
        }
        var mn=Math.floor(aw.ms/60000);
        if(mn!==zLastMin){zLastMin=mn;safe(renderCountdown);}
      };
      zTick();
      gapTick=setInterval(zTick,1000);
      return;
    }
    wrap.hidden=false;
    var count=countOf(todayKey)||0;
    var gapH=phase.single?0:spacingHNow();
    var reqMs=gapH*3600000;
    var last=lastHitEver();
    var openTs=(last&&reqMs>0)?last.getTime()+reqMs:0;
    /* The taper clock ticks every second too — the stretch since the last hit
       IS the taper, and a number moving in twenty-second jumps reads as
       stalled. Only the clock runs at 1Hz: the sticky bar's window and
       yesterday's live rail re-read day metrics, so they keep the twenty-
       second cadence. Writes are guarded on change. */
    var beat=0, lastDH='';
    function tick(){
      if(document.hidden)return;
      if(beat%20===0){renderGlassWin();safe(ydLiveTick);}
      beat++;
      safe(thDialTick);
      wrap.classList.remove('open','done','fresh');
      $('ghRule').textContent='';
      if(!last){
        wrap.classList.add('fresh');
        $('ghLbl').textContent='Nothing logged yet';
        $('stLast').hidden=true;
        $('ghSince').textContent='Ready';lastDH='';
        $('ghSub').hidden=true;
        $('ghNote').textContent='The clock starts at the first hit';
        return;
      }
      $('ghLbl').textContent='Since';
      $('stLast').hidden=false;
      // a hit stamped ahead of the clock (the phone's time was set back) reads 0, never minus
      var since=Math.max(0,Date.now()-last.getTime());
      var dh=thDurHTML(since);
      if(dh!==lastDH){lastDH=dh;$('ghSince').innerHTML=dh;}
      // seconds ride small beside the big units
      var gs=$('ghSub'), sec=pad(Math.floor(since/1000)%60)+'s';
      if(gs){if(gs.textContent!==sec)gs.textContent=sec;if(gs.hidden)gs.hidden=false;}
      if(count>=cap){
        wrap.classList.add('open','done');
        $('ghNote').innerHTML=(count>cap?'<b>Over the cap</b>':'<b>At the cap</b>')+'<br>done for today';
        return;
      }
      if(phase.single){
        var nxS=thNextWindow(count,Date.now(),thDayBounds(today)[1]);
        $('ghNote').innerHTML=nxS?'Tonight’s sitting <b>'+fmtTime(new Date(nxS))+'</b>':'<b>One evening sitting</b> tonight';
        if(!nxS||nxS<=Date.now())wrap.classList.add('open');
        return;
      }
      var si=sessionInfo();
      // The gap always runs from the LAST hit — a sitting never freezes the
      // clock. If you took two hits and stopped, the countdown is already
      // moving; you don't wait out the 30-min window first. While the sitting
      // can still take more hits (within 30 min of your last one and under the
      // per-session cap), say so — but keep counting either way.
      var sittingRoom=si&&si.inSession<phase.sessionMax&&(Date.now()-si.last.getTime())<=SESSION_GAP;
      var diff=openTs-Date.now();
      if(diff>0){
        $('ghNote').innerHTML=sittingRoom
          ?'Sitting open · <b>'+(phase.sessionMax-si.inSession)+'</b> more'
          :'Next window <b>'+fmtTime(new Date(openTs))+'</b>';
      }else{
        wrap.classList.add('open');
        $('ghNote').innerHTML='<b>Window open</b>';
        // the note already says the window is open; the rule line would be a
        // fifth line in the centre, and it runs into the ring's arc labels
        $('ghRule').textContent='';
        // fire the "try to wait" alert once per window, when it first opens
        if(alertWindowOnce(openTs))windowAlert();
      }
    }
    tick();
    gapTick=setInterval(tick,1000);
    // precise foreground alert at the moment the window opens
    var untilOpen=openTs-Date.now();
    if(count<cap&&untilOpen>0&&untilOpen<24*3600000){
      winTimer=setTimeout(function(){
        if(alertWindowOnce(openTs))windowAlert();
        renderGap();
      },untilOpen+400);
    }
    // bell: opt in to a nudge-to-wait when the window opens
    if(!('Notification' in window)){bell.style.display='none';$('gapNote').hidden=true;return;}
    bell.style.display='';
    var on=notifOK();
    bell.classList.toggle('on',on);
    bell.innerHTML=icon(on?'bell':'bell-off','ic-sm');
    bell.setAttribute('aria-label',on?'Window reminders on — tap to turn off':'Remind me to wait when the window opens');
    // honesty note: there is no server, so nothing can ring while the app is closed
    $('gapNote').hidden=!on;
  }

  /* ---- pattern analytics (from timed hits) ---- */
  function timedHits(){return rc('timedHits',function(){
    var out=[];
    for(var k in data.days){
      (data.days[k].hits||[]).forEach(function(iso){out.push(new Date(iso));});
    }
    return out;
  });}
  function logicalHourOf(t){return (t.getHours()-DAY_CUTOFF_H+24)%24;}
  function fmtHourLbl(lh){
    var h=(lh+DAY_CUTOFF_H)%24;
    return (h%12||12)+(h<12?'a':'p');
  }
  function hourHist(hits){
    var arr=[];for(var i=0;i<24;i++)arr.push(0);
    hits.forEach(function(t){arr[logicalHourOf(t)]++;});
    return arr;
  }
  function peakWindow(hist,total){
    var best=0,bi=-1;
    for(var i=0;i<23;i++){var s=hist[i]+hist[i+1];if(s>best){best=s;bi=i;}}
    if(bi<0||!best)return null;
    return {from:fmtHourLbl(bi),to:fmtHourLbl(bi+2),share:Math.round(best/total*100)};
  }
  /* compact hour histogram: other hours in ghost, the heaviest two-hour
     window in the accent gradient with its one annotation above it */
  function hourChartSVG(hist){
    var max=1,tot=0;hist.forEach(function(v){if(v>max)max=v;tot+=v;});
    var best=0,bi=-1;
    for(var i=0;i<23;i++){var s2=hist[i]+hist[i+1];if(s2>best){best=s2;bi=i;}}
    var W=340,H=106,padT=26,base=82,bw=W/24,gid=cvId('hg');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Hits by time of day">'+
      '<defs>'+vGrad(gid,'var(--acc-2)','var(--acc)')+'</defs>';
    if(bi>=0)svg+='<rect x="'+(bi*bw).toFixed(1)+'" y="'+(padT-4)+'" width="'+(bw*2).toFixed(1)+'" height="'+(base-padT+4)+'" rx="7" fill="var(--acc-bg)"/>';
    hist.forEach(function(v,j){
      var x=j*bw+2.2,w=bw-4.4;
      if(v>0){
        var hh=Math.max(4,(v/max)*(base-padT)),pk=bi>=0&&(j===bi||j===bi+1);
        svg+='<path class="grow" style="--dl:'+(j*14)+'ms" d="'+rbar(x,base-hh,w,hh,3)+'" fill="'+(pk?'url(#'+gid+')':'var(--ghost)')+'"/>';
      }else{
        svg+='<rect x="'+x.toFixed(1)+'" y="'+(base-2)+'" width="'+w.toFixed(1)+'" height="2" rx="1" fill="var(--s3)"/>';
      }
    });
    if(bi>=0&&tot){
      var cx=Math.max(64,Math.min(242,(bi+1)*bw));
      svg+=txt(cx,13,11,'var(--acc-t)','middle','Peak '+fmtHourLbl(bi)+'–'+fmtHourLbl(bi+2)+' · '+Math.round(best/tot*100)+'%',true);
    }
    [[0,'4a'],[4,'8a'],[8,'12p'],[12,'4p'],[16,'8p'],[20,'12a']].forEach(function(t){
      svg+=txt(t[0]===0?2:t[0]*bw+bw/2,H-6,10.5,'var(--ink-3)',t[0]===0?null:'middle',t[1]);
    });
    return svg+'</svg>';
  }
  function sessionStatsAll(){return rc('ssa',function(){
    var totS=0,totHits=0,gaps=[],firsts=[],lasts=[];
    taperProgress().days.forEach(function(m){
      if(!m.sessN)return;
      totS+=m.sessN;
      m.sessions.forEach(function(x){totHits+=x.length;});
      m.gaps.forEach(function(g){gaps.push(g/3600000);});
      firsts.push(m.first);
      lasts.push(m.last);
    });
    function avgTime(arr){
      if(!arr.length)return null;
      var m=0;
      arr.forEach(function(t){m+=((t.getHours()-DAY_CUTOFF_H+24)%24)*60+t.getMinutes();});
      m=Math.round(m/arr.length);
      var h=(Math.floor(m/60)+DAY_CUTOFF_H)%24;
      return fmtTime(new Date(2000,0,1,h,m%60));
    }
    return {
      sessions:totS,
      perSession:totS?Math.round(totHits/totS*10)/10:0,
      avgGap:gaps.length?Math.round(gaps.reduce(function(a,b){return a+b;},0)/gaps.length*10)/10:null,
      firstAvg:avgTime(firsts),
      lastAvg:avgTime(lasts)
    };
  });}
  /* time-between-sessions analytics, each gap judged against that day's rule */
  function gapAnalytics(){return rc('ga',function(){
    var recs=[],best=null;
    taperProgress().days.forEach(function(m){
      if(m.isZ)return;   // no rule after zero: those spans don't belong in a taper's averages
      m.gapSpans.forEach(function(g){
        var gapH=g.ms/3600000;
        // a zero-era day has no gap rule, so its spans are unscored (null), not passes
        var r={h:gapH,ok:m.reqGapH>0?gapH>=m.reqGapH:null,k:m.key,req:m.reqGapH,on:g.on};
        recs.push(r);
        if(!best||gapH>best.h)best=r;
      });
    });
    if(!recs.length)return null;
    /* Only gaps that HAVE a rule can pass or fail one. The numerator already
       knew that — r.ok is null on a day with no required gap — but the
       denominator was recs.length, so every unscorable gap read as a miss.
       An evening-only rung (single:true, spacingH:0) has no rule at all, so
       the last days before zero drove this percentage down while the user
       complied perfectly: a compliance number falling because the plan
       deleted the thing it measures. Same for every zero-era night. */
    var sum=0,okc=0,scored=0;
    recs.forEach(function(r){sum+=r.h;if(r.ok!==null){scored++;if(r.ok)okc++;}});
    var half=Math.floor(recs.length/2),early=null,recent=null;
    if(recs.length>=4){
      var e=recs.slice(0,half),r=recs.slice(-half);
      early=e.reduce(function(a,b){return a+b.h;},0)/e.length;
      recent=r.reduce(function(a,b){return a+b.h;},0)/r.length;
    }
    return {count:recs.length,avg:sum/recs.length,scored:scored,
      adherence:scored?Math.round(okc/scored*100):null,
      early:early,recent:recent,widening:(early!==null&&recent>early+0.15),recs:recs,best:best};
  });}
  function sessionRhythmHTML(){
    var g=gapAnalytics();
    if(!g)return '';
    // no scored gaps at all (evening-only rungs, zero era) — the tile drops
    // out rather than printing a percentage of nothing
    var col=g.adherence>=70?'var(--sage)':g.adherence>=50?'var(--amber)':'var(--clay)';
    return xh('Time between sessions')+
      figsHTML([
        g.best?{v:fmtDur(g.best.h*3600000),l:'longest yet',mid:true,c:'var(--accent)',
          s:fmtShort(dateOf(g.best.k))}:null,
        {v:fmtDur(g.avg*3600000),l:'avg gap',mid:true},
        g.adherence!==null?{v:g.adherence+'<small>%</small>',l:'met the rule',
          s:'of '+g.scored+' with a rule',c:col}:null,
        {v:g.count,l:'gaps logged',s:'nights included'},
        g.early!==null?{v:fmtDur(g.recent*3600000),l:'lately',mid:true,
          s:g.widening?'widening as designed':'early avg '+fmtDur(g.early*3600000),
          c:g.widening?'var(--sage)':null}:null
      ])+
      cvLink('gaps','See every gap, charted','wave');
  }
  /* recent days side by side: columns = days, top→bottom = 4am→4am, dots =
     hits, a soft capsule per sitting. The compact face keeps the last three
     weeks readable; the full record lives in the big chart. */
  var _pcWin='';
  function punchcardSVG(){
    var sch=schedule(),all=[];
    var d=new Date(sch[0].start);
    while(d<=today){
      var k=dkeyOf(d),e=data.days[k];
      all.push({d:new Date(d),k:k,di:phaseIndexFor(d),n:(e&&e.hits?e.hits.length:0)});
      d=addDays(d,1);
    }
    _pcWin='';
    if(!all.length)return '';
    var lastHit=-1;
    all.forEach(function(x,i){if(x.n)lastHit=i;});
    if(lastHit<0)return '';
    var N=21,end=all.length-1;
    // nothing timed in the recent window (a clean run at zero): show the
    // last stretch that has hits instead of an empty grid
    if(lastHit<end-N+1)end=lastHit;
    var days=all.slice(Math.max(0,end-N+1),end+1);
    var n=days.length;
    _pcWin=n<all.length?(end===all.length-1?'last '+n+' days':fmtShort(days[0].d)+'–'+fmtShort(days[n-1].d)):'';
    var W=340,padL=28,padR=4,padT=8,padB=24,H=190,plotH=H-padT-padB;
    var colW=(W-padL-padR)/n;
    var r=Math.max(1.9,Math.min(3.3,colW*.23));
    function Y(lh){return padT+(lh/24)*plotH;}
    function lh(t){return ((t.getHours()-DAY_CUTOFF_H+24)%24)+t.getMinutes()/60;}
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Recent days side by side — when you smoked">';
    [[4,'8a'],[8,'12p'],[12,'4p'],[16,'8p'],[20,'12a']].forEach(function(t){
      var y=Y(t[0]);
      svg+='<line x1="'+padL+'" y1="'+y.toFixed(1)+'" x2="'+(W-padR)+'" y2="'+y.toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>'+
        txt(0,y+3.5,10.5,'var(--ink-3)',null,t[1]);
    });
    var step=n<=8?1:n<=14?2:3,dots='';
    days.forEach(function(day,i){
      var x0=padL+colW*i,cx=x0+colW/2,isZ=isZeroRungAt(day.di),isT=day.k===todayKey;
      if(isT)svg+='<rect x="'+(x0+1).toFixed(1)+'" y="'+(padT-4)+'" width="'+Math.max(2,colW-2).toFixed(1)+'" height="'+(plotH+8)+'" rx="6" fill="var(--acc-bg)"/>';
      var col=isZ?'var(--over)':'var(--r-ember)';
      sessionsFor(day.k).forEach(function(run){
        var y1=Y(lh(run[0])),y2=Y(lh(run[run.length-1]));
        if(y2-y1>1)svg+='<rect x="'+(cx-r-1).toFixed(1)+'" y="'+(y1-r-1).toFixed(1)+'" width="'+(2*r+2).toFixed(1)+'" height="'+(y2-y1+2*r+2).toFixed(1)+'" rx="'+(r+1).toFixed(1)+'" fill="'+col+'" fill-opacity=".18"/>';
        run.forEach(function(h){
          dots+='<circle cx="'+cx.toFixed(1)+'" cy="'+Y(lh(h)).toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+col+'"/>';
        });
      });
      var last=i===n-1&&colW<30;
      if((n-1-i)%step===0)svg+=txt(last?W-padR:cx,H-6,10,isT?'var(--acc-t)':'var(--ink-3)',last?'end':'middle',isT?'Today':(day.d.getMonth()+1)+'/'+day.d.getDate(),isT);
    });
    return svg+'<g class="pop">'+dots+'</g></svg>';
  }
  function paceVsYesterday(){
    // deliberately a raw 24h slice, not logical hours — "by this time yesterday"
    var yM=dayMetrics(dkeyOf(addDays(today,-1)));
    // eff===0 is a logged, perfect day — the best one possible. Testing it
    // for falsiness made it indistinguishable from "never logged" and put
    // every pace surface into its empty state the morning after a clean day.
    if(yM.eff===null)return null;
    var ye=data.days[yM.key];
    // untimed hits yesterday can't be placed before "now": no honest comparison
    if(ye&&(ye.adj||0)>0)return null;
    var yCut=Date.now()-MS_DAY,yCount=0;
    ((ye&&ye.hits)||[]).forEach(function(iso){if(new Date(iso).getTime()<=yCut)yCount++;});
    return {y:yCount,t:countOf(todayKey)||0};
  }
  /* dayTotals()/progressStats() lived here — absorbed into taperProgress() */
  /* Oura-style daily score: weighted contributors, all from logged data */
  function scoreToday(){
    var count=countOf(todayKey)||0;
    if(isZeroEra){
      var n=Math.max(0,daysFree());
      var total=count>0?40:Math.min(100,80+n);
      return {total:total,label:count>0?'Slip day — data, not doom':n>=21?'Clear':'Holding zero',parts:[
        {name:'Clean today',score:count>0?30:100},
        {name:'Streak',score:Math.min(100,Math.round(n/21*100))}
      ]};
    }
    // the cap is a ceiling, not a target: at-or-under earns full credit,
    // so the score never rewards racing below the plan. A deferred day
    // rides the old cap on the schedule, but the score judges it against
    // the cap it was meant to step down to — the deferral is real, and
    // the day shouldn't read as locked in.
    var scap=deferredDay(today,idx)?BASE_PHASES[idx+1].cap:cap;
    var capS=count<=scap?100:Math.max(0,60-20*(count-scap));
    var tM=dayMetrics(todayKey);
    var sess=tM.sessions;
    var maxSess=0;
    sess.forEach(function(s){if(s.length>maxSess)maxSess=s.length;});
    var sessS=!sess.length?100
      :phase.single?(sess.length<=1?100:40)
      :maxSess<=phase.sessionMax?100:Math.max(0,100-25*(maxSess-phase.sessionMax));
    var req=spacingHNow()*3600000,minGap=tM.gapMinMs;
    var spaceS=(req<=0||minGap===null)?100:Math.min(100,Math.round(minGap/req*100));
    var pv=paceVsYesterday();
    var paceS=!pv?80:pv.t<pv.y?100:pv.t===pv.y?75:Math.max(40,75-10*(pv.t-pv.y));
    var total2=Math.round(capS*0.4+spaceS*0.25+sessS*0.2+paceS*0.15);
    /* A day with nothing logged scores ~97 and used to be labelled "Locked
       in" — a verdict on a day that has not happened. Every component reads
       full marks from an empty record (nothing over cap, no session too big,
       no gap too short), so the number is at its highest when it knows least,
       and a 9am check-in got congratulated before the first window even
       opened. The score still runs — it is a live compliance reading and that
       is fine — but until the record has something in it the label says so
       rather than passing judgement. */
    var unread=!tM.sessions.length;
    return {total:total2,
      /* em-dash split on purpose: the cockpit ring prints label.split(' — ')[0]
         into a 140-wide SVG, where anything past ~10 characters runs off the
         edge, so the short half leads and the explanation rides behind it —
         the same shape 'Rough day — data, not doom' already uses. */
      label:unread?'Nothing yet — nothing logged today'
        :total2>=85?'Locked in':total2>=70?'On track':total2>=55?'Holding':'Rough day — data, not doom',
      parts:[
        {name:'Cap margin',score:capS},
        {name:'Session gaps',score:spaceS},
        {name:'Session size',score:sessS},
        {name:'Pace vs yesterday',score:paceS}
      ]};
  }
  function scoreColor(v){return v>=70?'var(--sage)':v>=55?'var(--amber)':'var(--clay)';}
  /* the four parts of the score as short labelled bars; the number beside
     each bar carries the value, the fill carries the verdict */
  function contribHTML(parts){
    return '<div class="contrib">'+parts.map(function(p){
      var c=p.score>=70?'var(--under)':p.score>=55?'var(--atcap)':'var(--over)';
      return '<div class="contrib-row"><span class="cn">'+p.name+'</span>'+
        '<span class="cb"><i style="width:'+p.score+'%;background:'+c+'"></i></span>'+
        '<span class="cv">'+p.score+'</span></div>';
    }).join('')+'</div>';
  }
  function hitTimes(key){
    var e=data.days[key];
    return (e&&e.hits?e.hits:[]).map(function(t){return new Date(t);}).sort(function(a,b){return a-b;});
  }
  function cumPoints(key){
    var hits=hitTimes(key);
    var b=dateOf(key);
    var day4=new Date(b.getFullYear(),b.getMonth(),b.getDate(),DAY_CUTOFF_H).getTime();
    return hits.map(function(h,i){
      var x=(h-day4)/3600000;
      return {x:x<0?0:x>24?24:x,y:i+1};
    });
  }
  /* ================= the chart language (owner C) =================
     Rounded tabular chart text (svg text inherits --f-round), status
     colours only beside a label or legend, the accent for time / today /
     the peak, the descent ramp for every cap line, one or two faint guides
     plus a single annotated point instead of gridlines. Entrance motion is
     gated (cvFirst / czWrap) — renderAll rebuilds these every paint. */
  var _cvGid=0;
  function cvId(p){return 'cv'+p+(++_cvGid);}
  // a bar with rounded top corners, square on its baseline
  function rbar(x,y,w,h,r){
    if(!(h>0)||!(w>0))return '';
    r=Math.max(0,Math.min(r,w/2,h));
    function f(v){return (+v).toFixed(1);}
    return 'M'+f(x)+' '+f(y+h)+'V'+f(y+r)+'Q'+f(x)+' '+f(y)+' '+f(x+r)+' '+f(y)+
      'H'+f(x+w-r)+'Q'+f(x+w)+' '+f(y)+' '+f(x+w)+' '+f(y+r)+'V'+f(y+h)+'Z';
  }
  // the descent ramp, laid along x in user space (a horizontal cap line has
  // a zero-height bbox, so objectBoundingBox would paint nothing)
  function rampGrad(id,x1,x2){
    return '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+(+x1).toFixed(1)+'" y1="0" x2="'+(+x2).toFixed(1)+'" y2="0">'+
      '<stop offset="0" stop-color="var(--r-ember)"/><stop offset=".4" stop-color="var(--r-honey)"/>'+
      '<stop offset=".72" stop-color="var(--r-citrine)"/><stop offset="1" stop-color="var(--r-jade)"/></linearGradient>';
  }
  // vertical gradient: top colour → bottom colour (optionally fading)
  function vGrad(id,top,bot,o1,o2){
    return '<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0" stop-color="'+top+'"'+(o1!=null?' stop-opacity="'+o1+'"':'')+'/>'+
      '<stop offset="1" stop-color="'+bot+'"'+(o2!=null?' stop-opacity="'+o2+'"':'')+'/></linearGradient>';
  }
  // a rounded label plate + text, for annotations that sit over marks
  function tag(x,y,s,fill,anchor,plate){
    var w=s.replace(/<[^>]*>/g,'').length*6.1+14,x0=anchor==='end'?x-w:anchor==='middle'?x-w/2:x;
    return '<rect x="'+x0.toFixed(1)+'" y="'+(y-12).toFixed(1)+'" width="'+w.toFixed(1)+'" height="17" rx="8.5" fill="'+(plate||'var(--s1)')+'" stroke="var(--line)" stroke-width="1"/>'+
      txt(x0+w/2,y+.5,10.5,fill,'middle',s,true);
  }
  // section header inside a detail page: title + optional one-line data
  function xh(t,sub){return '<h3 class="xtra-h"><span>'+t+'</span>'+(sub?'<span class="xh-sub">'+sub+'</span>':'')+'</h3>';}
  // a chevron row that opens a big chart (the [data-big] delegate catches it)
  function cvLink(key,label,ic){
    return '<button class="cv-link" data-big="'+key+'">'+icon(ic||'wave','ic-sm')+'<span>'+label+'</span>'+icon('chev','ic-sm')+'</button>';
  }
  /* legend: every coloured mark gets a word. items: [kind,colour,label]
     kind: dot | sq | line | dash | ramp | ring */
  function cvLegend(items){
    return '<div class="cv-legend">'+items.filter(Boolean).map(function(it){
      var st=it[0]==='ring'?'border-color:'+it[1]:it[0]==='ramp'?'':'background:'+it[1];
      return '<span class="lg"><i class="lg-'+it[0]+'"'+(st?' style="'+st+'"':'')+'></i>'+it[2]+'</span>';
    }).join('')+'</div>';
  }
  // status fills (graphics) and their text-safe inks
  var STAT_COL={under:'var(--under)',at:'var(--atcap)',over:'var(--over)',clean:'var(--under)',slip:'var(--over)',nolog:'var(--ink-3)'};
  var STAT_TXT={under:'var(--under-t)',at:'var(--atcap-t)',over:'var(--over-t)',clean:'var(--under-t)',slip:'var(--over-t)',nolog:'var(--ink-3)'};
  // a figure's colour is a graphic token; its number needs the text ink
  var _TCOL={'var(--sage)':'var(--under-t)','var(--under)':'var(--under-t)','var(--clean)':'var(--under-t)',
    'var(--amber)':'var(--atcap-t)','var(--atcap)':'var(--atcap-t)',
    'var(--clay)':'var(--over-t)','var(--over)':'var(--over-t)','var(--slip)':'var(--over-t)',
    'var(--accent)':'var(--acc-t)','var(--acc)':'var(--acc-t)','var(--faint)':'var(--ink-3)','var(--muted)':'var(--ink-2)','var(--sand)':'var(--ink)'};
  function tcol(c){return _TCOL[c]||c;}
  // entrance gates: once per session per key (detail pages), and once per
  // opening of a chart page (a live re-render of the same page stays still)
  var _cvSeen={};
  function cvFirst(key){if(!motionOK||_cvSeen[key])return false;_cvSeen[key]=1;return true;}
  function czWrap(key,html){
    // fresh = first paint of this chart since the theatre opened (a page
    // turn, or an opening); the 30s live re-render of the same page is not
    var b=$('czBody'),ov=$('czOverlay'),
      fresh=motionOK&&(!ov||ov.hidden||!(b&&b.querySelector('[data-czc="'+key+'"]')));
    return '<div class="cv-cz'+(fresh?' cv-anim':'')+'" data-czc="'+key+'">'+html+'</div>';
  }
  // wide charts scroll; their y-axis is pinned beside the scroller
  function wideChart(svg,axis,hint){
    return roChart('<div class="cv-wide">'+axis+'<div class="cz-scroll">'+svg+'</div></div>',hint);
  }
  function pinAxis(H,rows){
    var s='<svg class="cv-yax" viewBox="0 0 34 '+H+'" width="34" height="'+H+'" aria-hidden="true">';
    rows.forEach(function(r){
      s+='<rect x="1" y="'+(r[0]-8.5).toFixed(1)+'" width="30" height="17" rx="8.5" fill="var(--s1)" fill-opacity=".94" stroke="var(--line)" stroke-width="1"/>'+
        txt(16,r[0]+3.6,10,r[2]||'var(--ink-2)','middle',r[1],r[3]);
    });
    return s+'</svg>';
  }

  /* today's cumulative line vs yesterday's, under the cap line */
  function paceChartSVG(){
    var W=340,H=160,padL=10,padR=10,padT=30,padB=24;
    var tPts=cumPoints(todayKey);
    var yDate=addDays(today,-1);
    var yPts=yDate>=schedule()[0].start?cumPoints(dkeyOf(yDate)):[];
    var tTot=tPts.length?tPts[tPts.length-1].y:0;
    var yTot=yPts.length?yPts[yPts.length-1].y:0;
    var maxY=Math.max(cap||1,tTot,yTot,1)*1.1;
    var nowX=(Date.now()-new Date(today.getFullYear(),today.getMonth(),today.getDate(),DAY_CUTOFF_H).getTime())/3600000;
    if(nowX<0)nowX=0;if(nowX>24)nowX=24;
    function X(h){return padL+(h/24)*(W-padL-padR);}
    function Y(v){return padT+(1-v/maxY)*(H-padT-padB);}
    function stepPath(pts,endH){
      var d='M'+X(pts[0].x).toFixed(1)+' '+Y(0).toFixed(1),cur=0;
      pts.forEach(function(p){
        d+=' L'+X(p.x).toFixed(1)+' '+Y(cur).toFixed(1)+' L'+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1);
        cur=p.y;
      });
      if(endH>pts[pts.length-1].x)d+=' L'+X(endH).toFixed(1)+' '+Y(cur).toFixed(1);
      return d;
    }
    var rg=cvId('pr'),ag=cvId('pa');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Cumulative hits today versus yesterday, under the cap line">'+
      '<defs>'+rampGrad(rg,X(0),X(24))+vGrad(ag,'var(--acc)','var(--acc)',.24,0)+'</defs>';
    svg+='<line x1="'+X(0).toFixed(1)+'" y1="'+Y(0).toFixed(1)+'" x2="'+X(24).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1"/>';
    [0,4,8,12,16,20,24].forEach(function(g){
      svg+=txt(X(g),H-6,10.5,'var(--ink-3)',g===0?null:g===24?'end':'middle',fmtHourLbl(g%24));
    });
    if(cap>0){
      svg+='<line x1="'+X(0).toFixed(1)+'" y1="'+Y(cap).toFixed(1)+'" x2="'+X(24).toFixed(1)+'" y2="'+Y(cap).toFixed(1)+'" stroke="url(#'+rg+')" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>'+
        txt(X(0),Y(cap)-7,10.5,'var(--ink-2)',null,'Cap '+cap,true);
    }
    if(yPts.length){
      svg+='<path class="draw" pathLength="1" d="'+stepPath(yPts,24)+'" fill="none" stroke="var(--ghost)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      var ly=Y(yTot)-7;if(ly<30||Math.abs(ly-(Y(cap)-7))<12)ly=Y(yTot)+15;
      svg+=txt(X(24),ly,10.5,'var(--ink-2)','end','Yesterday '+yTot,true);
    }
    if(tPts.length){
      var pd=stepPath(tPts,nowX);
      svg+='<path d="'+pd+' L'+X(nowX).toFixed(1)+' '+Y(0).toFixed(1)+' Z" fill="url(#'+ag+')" stroke="none"/>'+
        '<path class="draw" pathLength="1" d="'+pd+'" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    var nx=X(nowX),ny=Y(tTot);
    svg+='<circle cx="'+nx.toFixed(1)+'" cy="'+ny.toFixed(1)+'" r="4.5" fill="var(--acc)" stroke="var(--s1)" stroke-width="2"/>'+
      (nx>W-70?txt(nx-9,ny+4,10.5,'var(--acc-t)','end','Today '+tTot,true):txt(nx+9,ny+4,10.5,'var(--acc-t)',null,'Today '+tTot,true));
    return svg+'</svg>';
  }
  /* progress ring — only where more is better (the taper score, the 21-day
     adjustment). Also drawn by the landscape cockpit (#dhRing): keep the
     signature; labels arrive uppercase from callers and are set in sentence case. */
  function ringSVG(pct,center,label,color){
    pct=Math.max(0,Math.min(1,pct||0));
    var lbl=String(label||'');lbl=lbl.charAt(0).toUpperCase()+lbl.slice(1).toLowerCase();
    return '<svg class="cv-ring" viewBox="0 0 140 140" width="150" style="display:block;margin:4px auto" role="img" aria-label="'+center+' '+lbl+'">'+
      '<circle cx="70" cy="70" r="57" fill="none" stroke="var(--s3)" stroke-width="12"/>'+
      (pct>0?'<circle class="ring-arc" cx="70" cy="70" r="57" fill="none" stroke="'+color+'" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="'+(pct*100).toFixed(2)+' 100" transform="rotate(-90 70 70)"/>':'')+
      '<text x="70" y="78" text-anchor="middle" font-size="40" font-weight="700" letter-spacing="-1.2" fill="var(--ink)">'+center+'</text>'+
      '<text x="70" y="98" text-anchor="middle" font-size="11" font-weight="650" fill="var(--ink-2)">'+lbl+'</text></svg>';
  }
  var MILESTONES=[10,25,50,100,250,500,1000,2500,5000,10000,25000];
  function milestoneUnder(v){var m=0;MILESTONES.forEach(function(x){if(x<=v*.88)m=x;});return m;}
  /* cumulative hits-not-smoked vs the ~30/day baseline — only ever rises */
  function avoidedChartSVG(){
    var sch=schedule(),pts=[],cum=0;
    var d=new Date(sch[0].start);
    while(d<=today){
      var c=countOf(dkeyOf(d));
      if(dkeyOf(d)===todayKey){}   // today is credited once it has closed
      else if(c!==null)cum+=Math.max(0,BASELINE-c);
      else if(isZeroRungAt(phaseIndexFor(d)))cum+=BASELINE; // clean zero day
      pts.push(cum);
      d=addDays(d,1);
    }
    var maxV=pts[pts.length-1];
    if(!pts.length||maxV<=0)return '';
    var W=340,H=124,padL=6,padR=12,padT=36,padB=22,n=pts.length;
    function X(i){return padL+(n===1?1:(i/(n-1)))*(W-padL-padR);}
    function Y(v){return padT+(1-v/maxV)*(H-padT-padB);}
    var line='M'+X(0).toFixed(1)+' '+Y(pts[0]).toFixed(1);
    for(var i=1;i<n;i++)line+=' L'+X(i).toFixed(1)+' '+Y(pts[i]).toFixed(1);
    var ag=cvId('aa');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Cumulative hits not smoked versus baseline">'+
      '<defs>'+vGrad(ag,'var(--under)','var(--under)',.26,.02)+'</defs>';
    var ms=milestoneUnder(maxV);
    if(ms)svg+='<line x1="'+padL+'" y1="'+Y(ms).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(ms).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1" stroke-dasharray="2 4"/>'+
      txt(padL,Y(ms)-5,10.5,'var(--ink-3)',null,ms);
    svg+='<path d="'+line+' L'+X(n-1).toFixed(1)+' '+(H-padB)+' L'+X(0).toFixed(1)+' '+(H-padB)+' Z" fill="url(#'+ag+')"/>';
    svg+='<path class="draw" pathLength="1" d="'+line+'" fill="none" stroke="var(--under)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    svg+='<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(maxV).toFixed(1)+'" r="4.5" fill="var(--under)" stroke="var(--s1)" stroke-width="2"/>';
    svg+=txt(X(n-1)-11,Y(maxV)+4,13,'var(--under-t)','end',maxV,true);
    svg+=txt(padL,H-6,10.5,'var(--ink-3)',null,fmtShort(sch[0].start))+txt(W-padR,H-6,10.5,'var(--ink-3)','end','Today');
    return svg+'</svg>';
  }

  /* ================= tap-to-expand charts =================
     Every small chart is wrapped in zoomable(); tapping it opens a
     full-screen, fully labeled version drawn from the same data. */
  function zoomable(key,svg){
    if(!svg)return '';
    return '<div class="zoomable" role="button" tabindex="0" data-big="'+key+'" aria-label="Expand this chart">'+svg+
      '<span class="zoom-ico" aria-hidden="true">'+icon('open','ic-xs')+'</span></div>';
  }
  function txt(x,y,size,fill,anchor,s,bold){
    return '<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" font-size="'+size+'" fill="'+fill+'"'+
      (anchor?' text-anchor="'+anchor+'"':'')+' font-weight="'+(bold?700:600)+'">'+s+'</text>';
  }

  /* stat figures: afterglow tiles — label, number, one foot line.
     item: {v,l, s? sub-line, c? colour token, mid? smaller value} */
  function figsHTML(items){
    items=items.filter(Boolean);
    if(!items.length)return '';
    var n=items.length;
    var short=items.every(function(f){return String(f.v).replace(/<[^>]*>/g,'').length<=5;});
    var cls=n===3&&short?' three':n%2?' odd':'';
    return '<div class="figs'+cls+'">'+items.map(function(f){
      return '<div class="fig">'+
        '<span class="fl">'+f.l+'</span>'+
        '<span class="fv'+(f.mid?' mid':'')+'"'+(f.c?' style="color:'+tcol(f.c)+'"':'')+'>'+f.v+'</span>'+
        (f.s?'<span class="fs">'+f.s+'</span>':'')+'</div>';
    }).join('')+'</div>';
  }
  /* one before/after metric drawn as two bars: the day before in ghost, this
     one wearing the verdict, with a tick on it at the mark to beat.
     o: {k, pv,cv magnitudes, pt,ct value texts, good, chip?, max?} */
  function pairHTML(o){
    var max=Math.max(o.pv||0,o.cv||0,o.max||0)||1;
    var pw=Math.round((o.pv||0)/max*100), cw=Math.round((o.cv||0)/max*100);
    return '<div class="pair"><div class="pair-hd"><span class="pk">'+o.k+'</span>'+(o.chip||'')+'</div>'+
      '<div class="pair-bars">'+
      '<span class="pbar"><i style="width:'+pw+'%"></i></span><span class="pval">'+o.pt+'</span>'+
      '<span class="pbar cur'+(o.good===true?' good':o.good===false?' bad':'')+'"><i style="width:'+cw+'%"></i>'+
        (pw>0?'<b class="pmark" style="left:'+pw+'%"></b>':'')+'</span><span class="pval cur">'+o.ct+'</span>'+
      '</div></div>';
  }
  /* an interactive chart: invisible column zones (.rohit with data-ro) feed
     the floating readout chip as the finger slides; data-k zones also open
     their day */
  function roChart(svg,hint){
    return '<div class="rochart"><p class="ro-strip" aria-live="polite">'+(hint||'Slide across the chart to read it.')+'</p>'+svg+'</div>';
  }

  function bigHoursHTML(){
    var hits=timedHits();
    if(!hits.length)return '<p class="chart-note">No timed hits logged yet.</p>';
    var hist=hourHist(hits),max=1,tot=hits.length;
    hist.forEach(function(v){if(v>max)max=v;});
    var best=0,bi=-1;
    for(var i=0;i<23;i++){var s2=hist[i]+hist[i+1];if(s2>best){best=s2;bi=i;}}
    var W=360,H=262,padL=6,padR=6,padT=46,padB=24,bw=(W-padL-padR)/24,gid=cvId('bh');
    function Y(v){return padT+(1-v/max)*(H-padT-padB);}
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Hits by hour of day, detailed">'+
      '<defs>'+vGrad(gid,'var(--acc-2)','var(--acc)')+'</defs>';
    if(bi>=0){
      svg+='<rect x="'+(padL+bi*bw).toFixed(1)+'" y="'+(padT-6)+'" width="'+(bw*2).toFixed(1)+'" height="'+(H-padT-padB+6)+'" fill="var(--acc-bg)" rx="8"/>';
      var cx=Math.max(78,Math.min(W-78,padL+(bi+1)*bw));
      svg+=txt(cx,15,11.5,'var(--acc-t)','middle','Peak '+fmtHourLbl(bi)+'–'+fmtHourLbl(bi+2)+' · '+Math.round(best/tot*100)+'% of hits',true);
    }
    svg+='<line x1="'+padL+'" y1="'+(H-padB+.5)+'" x2="'+(W-padR)+'" y2="'+(H-padB+.5)+'" stroke="var(--line-2)" stroke-width="1"/>';
    var mi=hist.indexOf(max);
    hist.forEach(function(v,j){
      var x=padL+j*bw,pk=bi>=0&&(j===bi||j===bi+1);
      if(v>0){
        var y=Y(v);
        svg+='<path class="grow" style="--dl:'+(j*16)+'ms" d="'+rbar(x+2,y,bw-4,H-padB-y,3.5)+'" fill="'+(pk?'url(#'+gid+')':'var(--ghost)')+'"/>';
        if(pk||j===mi)svg+=txt(x+bw/2,y-5,10.5,pk?'var(--acc-t)':'var(--ink-2)','middle',v,true);
      }else{
        svg+='<rect x="'+(x+2).toFixed(1)+'" y="'+(H-padB-2)+'" width="'+(bw-4).toFixed(1)+'" height="2" rx="1" fill="var(--s3)"/>';
      }
      if(j%3===0)svg+=txt(j===0?x+1:x+bw/2,H-7,10.5,'var(--ink-3)',j===0?null:'middle',fmtHourLbl(j));
    });
    // invisible hour zones ride on top — slide a finger to read any bar
    hist.forEach(function(v,j){
      var x=padL+j*bw;
      svg+='<rect class="rohit" x="'+x.toFixed(1)+'" y="0" width="'+bw.toFixed(1)+'" height="'+H+'" fill="transparent" data-ro="<strong>'+v+' hit'+(v===1?'':'s')+'</strong> '+fmtHourLbl(j)+'–'+fmtHourLbl((j+1)%24)+(v>0?' · '+Math.round(v/tot*100)+'% of all hits':'')+'"/>';
    });
    svg+='</svg>';
    var pk=peakWindow(hist,tot),ss=sessionStatsAll();
    var bn=0;for(var k=0;k<8;k++)bn+=hist[k];
    var figs=[];
    if(pk)figs.push({v:pk.from+'–'+pk.to,l:'heaviest window',s:pk.share+'% of all hits',mid:true,c:'var(--accent)'});
    figs.push({v:Math.round(bn/tot*100)+'<small>%</small>',l:'before noon'});
    if(ss.firstAvg){figs.push({v:ss.firstAvg,l:'avg first hit',mid:true});figs.push({v:ss.lastAvg,l:'avg last hit',mid:true});}
    if(ss.sessions){
      figs.push({v:ss.perSession,l:'hits / session',s:'across '+ss.sessions+' sessions'});
      if(ss.avgGap!==null)figs.push({v:'~'+ss.avgGap+'h',l:'apart',s:'nights included'});
    }
    return czWrap('hours',roChart(svg,'Slide across the bars to read any hour.')+
      cvLegend([['sq','var(--acc)','Heaviest two hours'],['sq','var(--ghost)','Other hours']])+
      '<p class="chart-note">Every timed hit by hour, 4am → 4am.</p>'+
      figsHTML(figs));
  }

  function bigPunchHTML(){
    var sch=schedule(),days=[],d=new Date(sch[0].start);
    while(d<=today){
      var k=dkeyOf(d);
      days.push({d:new Date(d),k:k,s:dayStatus(d),sess:sessionsFor(k)});
      d=addDays(d,1);
    }
    if(!days.length)return '<p class="chart-note">Nothing logged yet.</p>';
    var colW=Math.max(34,Math.min(60,Math.floor(300/days.length))),padL=38,padR=10,padT=42,padB=26,plotH=380;
    var W=padL+padR+colW*days.length,H=padT+plotH+padB;
    function Y(lh){return padT+(lh/24)*plotH;}
    function lh(t){return ((t.getHours()-DAY_CUTOFF_H+24)%24)+t.getMinutes()/60;}
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Every day in detail — sessions and hits by time">';
    var ax=[];
    for(var g=0;g<=24;g+=2){
      var gy=Y(g),mj=g%4===0;
      if(mj)svg+='<line x1="'+padL+'" y1="'+gy.toFixed(1)+'" x2="'+(W-padR)+'" y2="'+gy.toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>';
      ax.push([gy,fmtHourLbl(g%24),mj?'var(--ink-2)':'var(--ink-3)',mj]);
    }
    var anySlip=false,dots='',seenCls={};
    days.forEach(function(day,i){
      var x0=padL+colW*i,cx=x0+colW/2,isT=day.k===todayKey;
      if(isT)svg+='<rect x="'+(x0+2)+'" y="'+(padT-38)+'" width="'+(colW-4)+'" height="'+(plotH+38+22)+'" rx="10" fill="var(--acc-bg)"/>';
      var slip=day.s.cls==='slip';if(slip&&day.sess.length)anySlip=true;
      seenCls[day.s.cls]=1;
      var col=slip?'var(--over)':'var(--r-ember)';
      day.sess.forEach(function(run){
        var y1=Y(lh(run[0])),y2=Y(lh(run[run.length-1]));
        svg+='<rect class="grow" style="--dl:'+Math.min(i*18,900)+'ms" x="'+(cx-5.5).toFixed(1)+'" y="'+(y1-5.5).toFixed(1)+'" width="11" height="'+((y2-y1)+11).toFixed(1)+'" rx="5.5" fill="'+col+'" fill-opacity=".18"/>';
        run.forEach(function(h){
          dots+='<circle cx="'+cx.toFixed(1)+'" cy="'+Y(lh(h)).toFixed(1)+'" r="3.4" fill="'+col+'"/>';
        });
      });
      svg+=txt(cx,17,12.5,STAT_TXT[day.s.cls]||'var(--ink-3)','middle',day.s.c===null?'–':day.s.c,true)+
        txt(cx,31,10,'var(--ink-3)','middle',day.s.cap>0?'of '+day.s.cap:'zero')+
        txt(cx,H-8,10.5,isT?'var(--acc-t)':'var(--ink-3)','middle',isT?'Today':(day.d.getMonth()+1)+'/'+day.d.getDate(),isT);
    });
    svg+='<g class="pop">'+dots+'</g>';
    // day zones on top: slide to read, tap to open that day
    days.forEach(function(day,i){
      var ro='<strong>'+WEEKDAYS[day.d.getDay()].slice(0,3)+' '+(day.d.getMonth()+1)+'/'+day.d.getDate()+'</strong> · '+
        (day.s.c===null?'no log':day.s.c+(day.s.cap>0?' of '+day.s.cap:'')+' · '+day.s.stat);
      if(day.sess.length){
        var f=day.sess[0][0],lr=day.sess[day.sess.length-1],l=lr[lr.length-1];
        ro+=' · '+day.sess.length+' sitting'+(day.sess.length>1?'s':'')+' · '+fmtTime(f)+(l>f?'–'+fmtTime(l):'');
      }
      svg+='<rect class="rohit" x="'+(padL+colW*i)+'" y="0" width="'+colW+'" height="'+H+'" fill="transparent" data-k="'+day.k+'" data-ro="'+ro+'"/>';
    });
    svg+='</svg>';
    return czWrap('punch',wideChart(svg,pinAxis(H,ax),'Slide across the days to read them — tap one to open it.')+
      cvLegend([['dot','var(--r-ember)','Hit'],['pill','var(--r-ember)','Sitting'],anySlip?['dot','var(--over)','Slip after zero']:null])+
      cvLegend([
        (seenCls.under||seenCls.clean)?['sq','var(--under)',seenCls.under&&seenCls.clean?'Under · clean':seenCls.under?'Under':'Clean']:null,
        seenCls.at?['sq','var(--atcap)','At cap']:null,
        (seenCls.over||seenCls.slip)?['sq','var(--over)',seenCls.over&&seenCls.slip?'Over · slip':seenCls.over?'Over':'Slip']:null])+
      '<p class="chart-note">Each column is a day, 4am → 4am; the number on top is that day’s count, coloured by how it landed. Swipe sideways for older days.</p>');
  }

  function bigPaceHTML(){
    if(isZeroEra)return '<p class="chart-note">No pace to race at zero — the counter does the work now.</p>';
    var tPts=cumPoints(todayKey);
    var yDate=addDays(today,-1);
    var yPts=yDate>=schedule()[0].start?cumPoints(dkeyOf(yDate)):[];
    if(!tPts.length&&!yPts.length)return '<p class="chart-note">No timed hits yesterday or today yet.</p>';
    var W=360,H=290,padL=24,padR=12,padT=22,padB=26;
    var tTot=tPts.length?tPts[tPts.length-1].y:0,yTot=yPts.length?yPts[yPts.length-1].y:0;
    var maxY=Math.max(cap||1,tTot,yTot,1)*1.15;
    var nowX=(Date.now()-new Date(today.getFullYear(),today.getMonth(),today.getDate(),DAY_CUTOFF_H).getTime())/3600000;
    if(nowX<0)nowX=0;if(nowX>24)nowX=24;
    function X(h){return padL+(h/24)*(W-padL-padR);}
    function Y(v){return padT+(1-v/maxY)*(H-padT-padB);}
    function stepPath(pts,endH){
      var pd='M'+X(pts[0].x).toFixed(1)+' '+Y(0).toFixed(1),cur=0;
      pts.forEach(function(p){
        pd+=' L'+X(p.x).toFixed(1)+' '+Y(cur).toFixed(1)+' L'+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1);
        cur=p.y;
      });
      if(endH>pts[pts.length-1].x)pd+=' L'+X(endH).toFixed(1)+' '+Y(cur).toFixed(1);
      return pd;
    }
    var rg=cvId('bpr'),ag=cvId('bpa');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Cumulative hits today versus yesterday, detailed">'+
      '<defs>'+rampGrad(rg,X(0),X(24))+vGrad(ag,'var(--acc)','var(--acc)',.26,0)+'</defs>';
    // two or three faint guides with their counts, and the hour every three
    var step=Math.max(1,Math.ceil(maxY/4));
    for(var v=step;v<=maxY;v+=step){
      svg+='<line x1="'+padL+'" y1="'+Y(v).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(v).toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>'+
        txt(padL-7,Y(v)+3.5,10.5,'var(--ink-3)','end',v);
    }
    svg+='<line x1="'+padL+'" y1="'+Y(0).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1"/>'+
      txt(padL-7,Y(0)+3.5,10.5,'var(--ink-3)','end',0);
    for(var g=0;g<=24;g+=3){
      svg+='<line x1="'+X(g).toFixed(1)+'" y1="'+Y(0).toFixed(1)+'" x2="'+X(g).toFixed(1)+'" y2="'+(Y(0)+4).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1"/>'+
        txt(X(g),H-7,10.5,'var(--ink-3)',g===24?'end':'middle',fmtHourLbl(g%24));
    }
    if(cap>0){
      svg+='<line x1="'+X(0).toFixed(1)+'" y1="'+Y(cap).toFixed(1)+'" x2="'+X(24).toFixed(1)+'" y2="'+Y(cap).toFixed(1)+'" stroke="url(#'+rg+')" stroke-width="2.25" stroke-dasharray="4 5" stroke-linecap="round"/>'+
        tag(X(24),Y(cap)-4,'Cap '+cap,'var(--ink)','end');
    }
    if(yPts.length){
      svg+='<path class="draw" pathLength="1" d="'+stepPath(yPts,24)+'" fill="none" stroke="var(--ghost)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      var yly=Y(yTot)-8;
      if(cap>0&&Math.abs(Y(yTot)-Y(cap))<22)yly=Y(yTot)+(yTot>=cap?-26:18);
      if(yly<12)yly=Y(yTot)+18;
      svg+=txt(X(24),yly,10.5,'var(--ink-2)','end','Yesterday '+yTot,true);
      var yd='';
      yPts.forEach(function(p){yd+='<circle cx="'+X(p.x).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="2.2" fill="var(--ghost)"/>';});
      svg+='<g class="pop">'+yd+'</g>';
    }
    var tTimes=hitTimes(todayKey);
    if(tPts.length){
      var pd2=stepPath(tPts,nowX);
      svg+='<path d="'+pd2+' L'+X(nowX).toFixed(1)+' '+Y(0).toFixed(1)+' Z" fill="url(#'+ag+')" stroke="none"/>'+
        '<path class="draw" pathLength="1" d="'+pd2+'" fill="none" stroke="var(--acc)" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>';
      var td='';
      tPts.forEach(function(p){td+='<circle cx="'+X(p.x).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="2.8" fill="var(--acc)"/>';});
      svg+='<g class="pop">'+td+'</g>';
      // stamp each hit with its clock time, skipping any that would pile up
      var lastLX=-99;
      tPts.forEach(function(p,i){
        var hx=X(p.x);
        if(!tTimes[i]||hx-lastLX<36)return;
        // the now tag owns the space around the pen's tip
        if(Math.abs(hx-X(nowX))<80&&Math.abs(Y(p.y)-Y(tTot))<24)return;
        if(i===tPts.length-1&&X(nowX)-hx<64)return; // the now label owns that corner
        lastLX=hx;
        svg+=txt(hx-5,Y(p.y)-6,10,'var(--acc-t)','end',fmtClk(tTimes[i]),true);
      });
    }
    var nx=X(nowX),ny=Y(tTot);
    svg+='<line x1="'+nx.toFixed(1)+'" y1="'+padT+'" x2="'+nx.toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--acc)" stroke-width="1.25" stroke-dasharray="2 4" stroke-linecap="round" stroke-opacity=".7"/>'+
      '<circle cx="'+nx.toFixed(1)+'" cy="'+ny.toFixed(1)+'" r="5" fill="var(--acc)" stroke="var(--s1)" stroke-width="2.25"/>'+
      tag(nowX>19?nx-8:nowX<3?nx+8:nx,ny-12,'Now '+tTot+' · '+fmtClk(new Date()),'var(--acc-t)',nowX>19?'end':nowX<3?null:'middle');
    // hour zones: slide to compare the two days at any point of the day
    for(var zh=0;zh<24;zh++){
      var tc=0,yc=0;
      tPts.forEach(function(p){if(p.x<=zh+1)tc=p.y;});
      yPts.forEach(function(p){if(p.x<=zh+1)yc=p.y;});
      // the in-progress hour is honest about being unfinished
      var zcur=zh<nowX&&zh+1>nowX;
      svg+='<rect class="rohit" x="'+X(zh).toFixed(1)+'" y="0" width="'+(X(zh+1)-X(zh)).toFixed(1)+'" height="'+H+'" fill="transparent" data-ro="by '+fmtHourLbl((zh+1)%24)+' · today <strong>'+(zh>=nowX?'—':tc)+'</strong>'+(zcur?' so far':'')+' · yesterday '+(yPts.length?yc:'—')+'"/>';
    }
    svg+='</svg>';
    var pv=paceVsYesterday(),note='';
    if(pv){
      var pGood=pv.t<pv.y?true:pv.t>pv.y?false:null;
      note=pairHTML({k:'By this hour',pv:pv.y,cv:pv.t,max:cap||0,
        pt:pv.y+' yesterday',ct:pv.t+' today',good:pGood,
        chip:dv(pGood===null?'even':(pGood?'▾':'▴')+Math.abs(pv.t-pv.y),pGood)})+
        (pGood===false?'<p class="chart-note">Running ahead — the 20-minute timer is right there.</p>':'');
    }
    return czWrap('pace',roChart(svg,'Slide across the day to compare the two lines.')+
      cvLegend([['line','var(--acc)','Today'],['line','var(--ghost)','Yesterday'],['ramp','','Cap']])+
      '<p class="chart-note">Each step is a hit, stamped with its time. Stay under the cap line; hug the floor for longer to widen your gaps.</p>'+note);
  }

  function bigAvoidedHTML(){
    var sch=schedule(),pts=[],cum=0,d=new Date(sch[0].start);
    while(d<=today){
      var c=countOf(dkeyOf(d));
      if(dkeyOf(d)===todayKey){}
      else if(c!==null)cum+=Math.max(0,BASELINE-c);
      else if(isZeroRungAt(phaseIndexFor(d)))cum+=BASELINE;
      pts.push({d:new Date(d),v:cum});
      d=addDays(d,1);
    }
    var maxV=pts.length?pts[pts.length-1].v:0;
    if(!pts.length||maxV<=0)return '<p class="chart-note">Nothing here yet — it only ever rises.</p>';
    var W=360,H=236,padL=8,padR=14,padT=20,padB=24,n=pts.length;
    function X(i){return padL+(n===1?1:(i/(n-1)))*(W-padL-padR);}
    function Y(v){return padT+(1-v/maxV)*(H-padT-padB);}
    var ag=cvId('ba');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Cumulative hits not smoked, detailed">'+
      '<defs>'+vGrad(ag,'var(--under)','var(--under)',.28,.02)+'</defs>';
    // milestone guides: the two round numbers already passed
    var ms1=milestoneUnder(maxV),ms0=ms1?milestoneUnder(ms1/.88*.5):0;
    [ms0,ms1].forEach(function(m){
      if(!m)return;
      svg+='<line x1="'+padL+'" y1="'+Y(m).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(m).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1" stroke-dasharray="2 4"/>'+
        txt(padL,Y(m)-5,10.5,'var(--ink-3)',null,m.toLocaleString());
    });
    svg+='<line x1="'+padL+'" y1="'+(H-padB)+'" x2="'+(W-padR)+'" y2="'+(H-padB)+'" stroke="var(--line-2)" stroke-width="1"/>';
    var line='M'+X(0).toFixed(1)+' '+Y(pts[0].v).toFixed(1);
    for(var i=1;i<n;i++)line+=' L'+X(i).toFixed(1)+' '+Y(pts[i].v).toFixed(1);
    svg+='<path d="'+line+' L'+X(n-1).toFixed(1)+' '+(H-padB)+' L'+X(0).toFixed(1)+' '+(H-padB)+' Z" fill="url(#'+ag+')"/>'+
      '<path class="draw" pathLength="1" d="'+line+'" fill="none" stroke="var(--under)" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>'+
      '<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(maxV).toFixed(1)+'" r="5" fill="var(--under)" stroke="var(--s1)" stroke-width="2.25"/>';
    var every=Math.max(1,Math.ceil(n/5));
    pts.forEach(function(p,j){
      var lastL=j===n-1,show=lastL||(j%every===0&&n-1-j>=every*.6);
      if(show)svg+=txt(X(j),H-7,10.5,lastL?'var(--ink-2)':'var(--ink-3)',j===0?'start':lastL?'end':'middle',lastL?'Today':(p.d.getMonth()+1)+'/'+p.d.getDate(),lastL);
    });
    // day zones: slide to read the running total at any point
    var slotA=(W-padL-padR)/Math.max(1,n-1);
    pts.forEach(function(p,j){
      var x=Math.max(0,X(j)-slotA/2);
      svg+='<rect class="rohit" x="'+x.toFixed(1)+'" y="0" width="'+slotA.toFixed(1)+'" height="'+H+'" fill="transparent" data-ro="by '+(p.d.getMonth()+1)+'/'+p.d.getDate()+' · <strong>'+p.v+'</strong> not smoked'+(data.costPerHit?' · ≈ $'+Math.round(p.v*data.costPerHit).toLocaleString():'')+'"/>';
    });
    svg+='</svg>';
    var money=(data.costPerHit&&maxV>0)?Math.round(maxV*data.costPerHit):null;
    return czWrap('avoided','<div class="cv-head"><span class="cv-big" style="color:var(--under-t)">'+maxV.toLocaleString()+'</span>'+
        '<span class="cv-big-l">hits not smoked</span>'+(money!==null?'<span class="chip sm under">≈ $'+money.toLocaleString()+' kept</span>':'')+'</div>'+
      roChart(svg,'Slide along the line — it only ever rises.')+
      '<p class="chart-note">Every hit under the ~'+BASELINE+'/day baseline, stacking up since day one.'+
      (money!==null?' At '+(data.spendPerWeek?'about $'+data.spendPerWeek+' a week':'your rate')+' that’s <strong>≈ $'+money.toLocaleString()+'</strong> not spent.':'')+'</p>');
  }

  function bigTrendHTML(){
    var sch=schedule(),days=[],d=new Date(sch[0].start);
    while(d<=today){
      days.push({d:new Date(d),k:dkeyOf(d),di:phaseIndexFor(d),s:dayStatus(d)});
      d=addDays(d,1);
    }
    if(!days.length)return '<p class="chart-note">Nothing logged yet.</p>';
    var maxV=1;
    days.forEach(function(x){maxV=Math.max(maxV,x.s.c||0,x.s.cap||0);});
    maxV*=1.08;
    var colW=Math.max(34,Math.min(60,Math.floor(300/days.length))),padL=38,padR=10,padT=30,padB=26,plotH=220;
    var W=padL+padR+colW*days.length,H=padT+plotH+padB;
    function Y(v){return padT+(1-v/maxV)*plotH;}
    var rg=cvId('btr');
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Every day against its cap, detailed">'+
      '<defs>'+rampGrad(rg,padL,W-padR)+'</defs>';
    var step=Math.max(1,Math.ceil(maxV/3)),ax=[];
    for(var gv=step;gv<=maxV;gv+=step){
      svg+='<line x1="'+padL+'" y1="'+Y(gv).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(gv).toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>';
      ax.push([Y(gv),gv]);
    }
    ax.push([Y(0),0]);
    svg+='<line x1="'+padL+'" y1="'+Y(0).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1"/>';
    // the cap as a stepped ramp line over each day's cap capsule
    var cp='',labels='',marks='',seen={};
    days.forEach(function(day,i){
      var x0=padL+colW*i,cx=x0+colW/2,bw2=colW-12,bx=x0+6,cy=Y(day.s.cap>0?day.s.cap:0),isT=day.k===todayKey;
      if(isT)svg+='<rect x="'+(x0+2)+'" y="'+(padT-26)+'" width="'+(colW-4)+'" height="'+(plotH+26+22)+'" rx="10" fill="var(--acc-bg)"/>';
      cp+=(i?' L':'M')+x0.toFixed(1)+' '+cy.toFixed(1)+' L'+(x0+colW).toFixed(1)+' '+cy.toFixed(1);
      if(i===0||day.di!==days[i-1].di){
        if(i>0)svg+='<line x1="'+x0.toFixed(1)+'" y1="'+(padT-4)+'" x2="'+x0.toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1" stroke-dasharray="2 4"/>';
        if(!seen[day.di]){seen[day.di]=1;labels+=txt(x0+4,padT-12,10.5,'var(--ink-2)',null,day.s.cap>0?'cap '+day.s.cap:'zero',true);}
      }
      if(day.s.cap>0)svg+='<rect x="'+bx.toFixed(1)+'" y="'+cy.toFixed(1)+'" width="'+bw2+'" height="'+(Y(0)-cy).toFixed(1)+'" rx="6" fill="var(--s3)" fill-opacity=".7"/>';
      var c=day.s.c,col=STAT_COL[day.s.cls]||'var(--ghost)',tc=STAT_TXT[day.s.cls]||'var(--ink-3)';
      if(c!==null&&c>0){
        var by=Y(c);
        marks+='<path class="grow" style="--dl:'+Math.min(i*20,900)+'ms" d="'+rbar(bx+3,by,bw2-6,Math.max(2,Y(0)-by),5)+'" fill="'+col+'"/>'+
          txt(cx,(day.s.cap>0&&Math.abs(by-cy)<16?Math.min(by,cy)-6:by-5),11,tc,'middle',c,true);
      }else if(day.s.cls==='clean'){
        marks+='<circle cx="'+cx.toFixed(1)+'" cy="'+(Y(0)-10).toFixed(1)+'" r="8" fill="var(--under-bg)"/>'+
          '<path d="M'+(cx-3.6).toFixed(1)+' '+(Y(0)-10).toFixed(1)+' l2.6 2.6 l4.8 -5" fill="none" stroke="var(--under-t)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
      }else if(c===null){
        marks+='<circle cx="'+cx.toFixed(1)+'" cy="'+(Y(0)-6).toFixed(1)+'" r="3" fill="none" stroke="var(--ghost)" stroke-width="1.5"/>';
      }else{
        marks+=txt(cx,Y(0)-6,11,tc,'middle','0',true);
      }
      labels+=txt(cx,H-8,10.5,isT?'var(--acc-t)':'var(--ink-3)','middle',isT?'Today':(day.d.getMonth()+1)+'/'+day.d.getDate(),isT);
    });
    svg+='<path class="draw" pathLength="1" d="'+cp+'" fill="none" stroke="url(#'+rg+')" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+marks+labels;
    // day zones on top: slide to read, tap to open that day
    days.forEach(function(day,i){
      var m2=dayMetrics(day.k);
      var ro='<strong>'+WEEKDAYS[day.d.getDay()].slice(0,3)+' '+(day.d.getMonth()+1)+'/'+day.d.getDate()+'</strong> · '+
        (day.s.c===null?'no log':day.s.c+(day.s.cap>0?' of '+day.s.cap:'')+' · '+day.s.stat)+
        (m2.gapAvgMs!==null?' · avg gap '+fmtDur(m2.gapAvgMs):'');
      svg+='<rect class="rohit" x="'+(padL+colW*i)+'" y="0" width="'+colW+'" height="'+H+'" fill="transparent" data-k="'+day.k+'" data-ro="'+ro+'"/>';
    });
    svg+='</svg>';
    var hasClean=days.some(function(x){return x.s.cls==='clean';}),hasSlip=days.some(function(x){return x.s.cls==='slip';});
    return czWrap('trend',wideChart(svg,pinAxis(H,ax),'Slide across the days to read them — tap one to open it.')+
      cvLegend([['dot','var(--under)','Under'],['dot','var(--atcap)','At cap'],['dot','var(--over)',hasSlip?'Over · slip':'Over'],
        ['ramp','','Cap'],hasClean?['ring','var(--under-t)','Clean day']:null,['ring','var(--ghost)','No log']])+
      '<p class="chart-note">Each day’s cap is the grey capsule under the ramp line; the bar is what you logged. Dashed lines mark step-downs.</p>');
  }

  function bigNightsHTML(){
    var ser=ckSeries();
    if(!ser.length)return '<p class="chart-note">No check-ins logged yet — the nightly card feeds this.</p>';
    var s=ser.slice(-28),n=s.length;
    var W=360,H=96,padL=18,padR=10,padT=10,padB=20;
    var bt0=dateOf(s[0].k).getTime(), bspan=n>1?dateOf(s[n-1].k).getTime()-bt0:0;
    // by date, not index — a weekly reading must not draw the same width
    // as a nightly one (see checkinChartSVG)
    function X(i){
      if(n<2||!bspan)return padL+0.5*(W-padL-padR);
      return padL+((dateOf(s[i].k).getTime()-bt0)/bspan)*(W-padL-padR);
    }
    function Y(v){return padT+(1-(v-1)/4)*(H-padT-padB);}
    // one readout for all three: each night's zone reads sleep · mood · cravings
    var zones='';
    s.forEach(function(x,i){
      var a=i?(X(i)+X(i-1))/2:0,b=i<n-1?(X(i)+X(i+1))/2:W;
      zones+='<rect class="rohit" x="'+a.toFixed(1)+'" y="0" width="'+Math.max(1,b-a).toFixed(1)+'" height="'+H+'" fill="transparent" data-ro="<strong>'+fmtShort(dateOf(x.k))+'</strong> · sleep '+x.sleep+' · mood '+x.mood+' · cravings '+x.crave+'"/>';
    });
    var rows='';
    CK_SER.forEach(function(df){
      var last=s[n-1][df[0]],prev=n>1?s[n-2][df[0]]:null;
      var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+df[1]+' by night">';
      [1,3,5].forEach(function(g){
        svg+='<line x1="'+padL+'" y1="'+Y(g).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(g).toFixed(1)+'" stroke="var(--line)" stroke-width="1"'+(g===3?' stroke-dasharray="2 4"':'')+'/>'+
          txt(padL-7,Y(g)+3.5,10.5,'var(--ink-3)','end',g);
      });
      var ptsStr=s.map(function(x,i){return X(i).toFixed(1)+','+Y(x[df[0]]).toFixed(1);}).join(' ');
      if(n>1)svg+='<polyline class="draw" pathLength="1" points="'+ptsStr+'" fill="none" stroke="'+df[2]+'" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>';
      var dd='';
      s.forEach(function(x,i){
        dd+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x[df[0]]).toFixed(1)+'" r="'+(i===n-1?4:2.4)+'" fill="'+df[2]+'"'+(i===n-1?' stroke="var(--s1)" stroke-width="1.8"':'')+'/>';
      });
      svg+='<g class="pop">'+dd+'</g>'+txt(padL,H-5,10.5,'var(--ink-3)',null,fmtShort(dateOf(s[0].k)))+
        txt(W-padR,H-5,10.5,'var(--ink-3)','end',fmtShort(dateOf(s[n-1].k)))+zones+'</svg>';
      rows+='<div class="cv-ckrow"><div class="cv-ckh"><span class="cv-ckn"><i style="background:'+df[2]+'"></i>'+
        (df[0]==='crave'?'Cravings <em>5 is loud</em>':df[1])+'</span>'+
        '<span class="cv-ckv">'+last+'<small>/5</small>'+(prev!==null&&prev!==last?'<em>was '+prev+'</em>':'')+'</span></div>'+svg+'</div>';
    });
    return czWrap('nights','<div class="cv-ck">'+roChart(rows,'Slide across any line to read that night.')+'</div>'+
      figsHTML(ckInsightFigs(ser))+
      '<p class="chart-note">Odd nights and vivid dreams weeks in are REM rebound — recovery, not relapse risk. <a class="dlink" href="guide.html#withdrawal">Sources →</a></p>');
  }

  function bigGapsHTML(){
    var g=gapAnalytics();
    if(!g)return '<p class="chart-note">No session gaps logged yet — they appear once a day has two sessions, or a first hit the day after a logged one.</p>';
    var gCut=dkeyOf(addDays(today,-44)), recs=g.recs.filter(function(r){return r.k>=gCut;});
    var gTrim=recs.length<g.recs.length;
    if(!recs.length){recs=g.recs.slice(-60);}
    var n=recs.length;
    var maxH=1;
    recs.forEach(function(r){maxH=Math.max(maxH,r.h,r.req);});
    maxH*=1.12;
    var W=360,H=256,padL=26,padR=10,padT=16,padB=26;
    function X(i){return padL+(n===1?0.5:(i/(n-1)))*(W-padL-padR);}
    function Y(h){return padT+(1-h/maxH)*(H-padT-padB);}
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Every session gap against its day’s rule">';
    var step=maxH>16?8:maxH>8?4:2;
    for(var gv=step;gv<=maxH;gv+=step){
      svg+='<line x1="'+padL+'" y1="'+Y(gv).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(gv).toFixed(1)+'" stroke="var(--line)" stroke-width="1"/>'+
        txt(padL-6,Y(gv)+3.5,10.5,'var(--ink-3)','end',gv+'h');
    }
    svg+='<line x1="'+padL+'" y1="'+Y(0).toFixed(1)+'" x2="'+(W-padR)+'" y2="'+Y(0).toFixed(1)+'" stroke="var(--line-2)" stroke-width="1"/>';
    // the rule, as a step line (the gap each day asked for)
    var rp='';
    recs.forEach(function(r,i){
      rp+=(i?' L':'M')+X(i).toFixed(1)+' '+Y(r.req).toFixed(1);
    });
    svg+='<path class="draw" pathLength="1" d="'+rp+'" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="3 3" stroke-linejoin="round"/>';
    // each day's longest gap leads: an accent halo
    var dayMax={};
    recs.forEach(function(r,i){if(dayMax[r.k]===undefined||r.h>recs[dayMax[r.k]].h)dayMax[r.k]=i;});
    var lastK=null,dts='',dots='',every=Math.max(1,Math.ceil(Object.keys(dayMax).length/6)),dn=0;
    recs.forEach(function(r,i){
      var gc=r.ok===null?'var(--ghost)':r.ok?'var(--under)':'var(--over)',cx=X(i).toFixed(1),cy=Y(r.h).toFixed(1);
      if(dayMax[r.k]===i)dots+='<circle cx="'+cx+'" cy="'+cy+'" r="7" fill="none" stroke="var(--acc)" stroke-width="1.6"/>';
      // overnight gaps draw hollow — same judgment, different kind of night
      dots+=r.on
        ?'<circle cx="'+cx+'" cy="'+cy+'" r="3.4" fill="var(--s1)" stroke="'+gc+'" stroke-width="1.9"/>'
        :'<circle cx="'+cx+'" cy="'+cy+'" r="3.6" fill="'+gc+'"/>';
      if(r.k!==lastK){
        lastK=r.k;
        if(dn%every===0){
          var dd=dateOf(r.k);
          dts+=txt(X(i),H-7,10.5,'var(--ink-3)',i===0?'start':'middle',(dd.getMonth()+1)+'/'+dd.getDate());
        }
        dn++;
      }
    });
    svg+='<g class="pop">'+dots+'</g>'+dts;
    // gap zones: slide to read each dot against its day's rule
    var slotG=(W-padL-padR)/Math.max(1,n-1);
    recs.forEach(function(r,i){
      var dd=dateOf(r.k);
      var ro='<strong>'+fmtDur(r.h*3600000)+'</strong>'+(r.on?' overnight':'')+' · '+(dd.getMonth()+1)+'/'+dd.getDate()+
        (r.req>0?(r.ok?' · met the '+fmtGapH(r.req)+' rule':' · short of the '+fmtGapH(r.req)+' rule'):'');
      svg+='<rect class="rohit" x="'+Math.max(0,X(i)-slotG/2).toFixed(1)+'" y="0" width="'+slotG.toFixed(1)+'" height="'+H+'" fill="transparent" data-k="'+r.k+'" data-ro="'+ro+'"/>';
    });
    svg+='</svg>';
    var col=g.adherence>=70?'var(--sage)':g.adherence>=50?'var(--amber)':'var(--clay)';
    return czWrap('gaps',roChart(svg,'Slide to read each gap — tap to open its day.'+(gTrim?' The last 45 days.':''))+
      cvLegend([['dot','var(--under)','Met the rule'],['dot','var(--over)','Came up short'],['ring','var(--ink-2)','Overnight'],
        ['ring','var(--acc)','Day’s longest'],['dash','var(--ink-2)','That day’s required gap'],
        recs.some(function(r){return r.ok===null;})?['dot','var(--ghost)','No rule that day']:null])+
      figsHTML([
        g.adherence!==null?{v:g.adherence+'<small>%</small>',l:'met the rule',
          s:'of '+g.scored+' gap'+(g.scored===1?'':'s')+' with a rule',c:col}:null,
        {v:fmtDur(g.avg*3600000),l:'avg gap',mid:true},
        g.early!==null?{v:fmtDur(g.recent*3600000),l:'lately',mid:true,s:'early avg '+fmtDur(g.early*3600000)+(g.widening?' — widening as designed':''),c:g.widening?'var(--sage)':null}:null
      ]));
  }

  var BIG_CHARTS={
    hours:{t:'When you smoke',r:bigHoursHTML},
    punch:{t:'Every day, in detail',r:bigPunchHTML},
    pace:{t:'Today’s pace',r:bigPaceHTML},
    avoided:{t:'What you didn’t smoke',r:bigAvoidedHTML},
    trend:{t:'Every day vs its cap',r:bigTrendHTML},
    nights:{t:'The nights',r:bigNightsHTML},
    gaps:{t:'Time between sessions',r:bigGapsHTML}
  };
  var czReturnFocus=null,czKey=null;
  var CZ_ORDER=['hours','punch','pace','avoided','trend','nights','gaps'];
  function openChartZoom(key,dir){
    var def=BIG_CHARTS[key];
    if(!def)return;
    var ov=$('czOverlay');
    if(czCloseT){clearTimeout(czCloseT);czCloseT=null;}
    var wasOpen=!ov.hidden&&ov.classList.contains('show');
    // a live re-render of the same chart keeps the user's pan position
    var keepSc=null;
    if(wasOpen&&czKey===key){
      var oldSc=$('czBody').querySelector('.cz-scroll');
      if(oldSc)keepSc=oldSc.scrollLeft;
    }
    czKey=key;
    $('czTitle').textContent=def.t;
    var html;
    try{html=def.r();}catch(e){html='<p class="chart-note">Couldn’t draw this one.</p>';try{console.error(e);}catch(e2){}}
    var body=$('czBody');
    body.innerHTML=html;
    // wide charts open on the newest days; native pan-x reaches the rest
    var sc=body.querySelector('.cz-scroll');
    if(sc)sc.scrollLeft=keepSc!==null?keepSc:sc.scrollWidth;
    $('czDots').innerHTML=CZ_ORDER.map(function(k){
      return '<button class="cz-dot'+(k===key?' on':'')+'" data-czgo="'+k+'" aria-label="'+BIG_CHARTS[k].t+'"'+(k===key?' aria-current="true"':'')+'></button>';
    }).join('');
    if(dir){
      // page-turn: the new chart slides in from the direction of travel
      body.style.animation='none';void body.offsetWidth;
      body.style.animation='czslide-'+dir+' .4s var(--spring)';
      ov.scrollTop=0;
    }
    if(wasOpen)return;
    ov.hidden=false;ov.scrollTop=0;
    czReturnFocus=document.activeElement;
    buzz(5);
    // rAF for the smooth case, timeout as the guarantee (rAF pauses when hidden)
    requestAnimationFrame(function(){ov.classList.add('show');});
    setTimeout(function(){
      ov.classList.add('show');
      try{$('czBack').focus({preventScroll:true});}catch(e){}
    },80);
  }
  var czCloseT=null, dpCloseT=null;
  function closeChartZoom(){
    var ov=$('czOverlay');
    ov.classList.remove('show');
    if(czCloseT)clearTimeout(czCloseT);
    czCloseT=setTimeout(function(){czCloseT=null;ov.hidden=true;},280);
    if(czReturnFocus&&czReturnFocus.focus){
      try{czReturnFocus.focus({preventScroll:true});}catch(e){}
    }
    czReturnFocus=null;
  }

  /* ================= the day pager =================
     One page per day — swipe (or ‹ ›, or arrow keys) to walk the record.
     Every day tap in the app lands here. */
  var dpKey=null, dpReturnFocus=null, dpEditOpen=false;
  function dpKeys(){
    var sch=schedule(), end=isZeroEra?today:zeroDate();
    var ks=[],d=new Date(sch[0].start);
    while(d<=end){ks.push(dkeyOf(d));d=addDays(d,1);}
    return ks;
  }
  /* ---- day page building blocks (owner O) ---- */
  // a status chip that always says its word — color is never the only signal
  function dpStatusChip(m,sm){
    var map={under:['under','Under cap'],at:['atcap','At cap'],over:['over','Over cap'],
      clean:['clean','Clean'],slip:['slip','Slip'],nolog:['ghost','No log']};
    var c=map[m.cls]||['ghost',m.stat];
    var lbl=c[1];
    if(m.partial&&(m.cls==='under'||m.cls==='at'||m.cls==='over'))lbl+=' · so far';
    return '<span class="chip'+(sm?' sm':'')+' '+c[0]+'">'+(c[0]==='ghost'?'':'<span class="dot"></span>')+lbl+'</span>';
  }
  // "13h 20m" → numerals with small units, for the big figures
  function durHTML(ms){
    return fmtDur(ms).replace(/(\d+)([hm])/g,'$1<span class="unit">$2</span>');
  }
  var MINUS_IC='<svg class="ic ic-sm" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>';
  /* one metric as two bars — the day before in ghost, this day wearing its
     verdict — with the named delta on the right of the label */
  function mvRow(o){
    /* two clean days side by side: bars of nothing would say less than the words */
    if(o.flat)return '<div class="mv-row flat"><div class="mv-hd"><span class="mv-k">'+o.k+'</span>'+(o.chip||'')+'</div>'+
      '<div class="mv-flat"><span class="chip sm clean">'+icon('check','ic-xs')+o.pl+' · clean</span>'+
      '<span class="chip sm clean">'+icon('check','ic-xs')+o.cl+' · clean</span></div></div>';
    var max=Math.max(o.pv||0,o.cv||0,o.max||0)||1;
    var pw=Math.round((o.pv||0)/max*100), cw=Math.round((o.cv||0)/max*100);
    var v=o.good===true?' good':o.good===false?' bad':'';
    return '<div class="mv-row"><div class="mv-hd"><span class="mv-k">'+o.k+'</span>'+(o.chip||'')+'</div>'+
      '<div class="mv-bars">'+
      '<span class="mv-bar"><i style="width:'+pw+'%"></i></span><span class="mv-v">'+o.pt+'</span>'+
      '<span class="mv-bar cur'+v+'"><i style="width:'+cw+'%"></i></span><span class="mv-v cur">'+o.ct+'</span>'+
      '</div></div>';
  }
  function mvCard(hd,sub,body){
    return '<section class="card dp-card dmove"><div class="dp-card-h"><span class="dp-card-t">'+hd+'</span>'+
      (sub?'<span class="dp-card-s">'+sub+'</span>':'')+'</div>'+body+'</section>';
  }
  function mvBase(m){
    return m.eff!==null&&m.baseCutPct!==null
      ?'<div class="dm-base"><span>Against the old '+BASELINE+' a day</span><b>'+m.baseCutPct+'% cut</b></div>':'';
  }
  /* the move: this day against the previous logged day, every needle named */
  function dpMoveGridHTML(m){
    if(!m.vs){
      var isFirst=m.key===dkeyOf(schedule()[0].start);
      return mvCard(isFirst?'Day one':'The move','',
        '<p class="dc-sum">'+(isFirst
          ?'Nothing before it to compare — the baseline was ~'+BASELINE+' a day.'
          :(m.eff===null?'Nothing logged this day.':'No logged day before this one to compare against.'))+'</p>'+
        mvBase(m));
    }
    var v=m.vs, pm=dayMetrics(v.key), pd=dateOf(v.key);
    /* the line the longest-stretch row already refuses to cross, drawn for
       the whole card. A zero-era day has no cap and no session rule, so
       grading it against a capped day scores it on rules it no longer
       lives under — and because a slip's 2 hits "beat" yesterday's 3, the
       card could close a slip with "Every needle moved the right way." */
    // a slip day is not graded on taper needles against another slip
    if(m.isZ&&(m.eff||0)>0){
      return mvCard('The move','','<p class="dc-sum">A slip — '+m.eff+' logged. Data, not doom: banked days stay banked, and a slip day is not scored against another day.</p>'+mvBase(m));
    }
    if(m.isZ!==pm.isZ){
      return mvCard('The move','',
        '<p class="dc-sum">'+(m.isZ
          ?'Past the taper now. The last logged day before this one still had a cap and a session rule — different rules, so there is nothing honest to measure this against.'
          :'The last logged day before this one was at zero, which had no cap to compare against.')+'</p>'+
        mvBase(m));
    }
    var rows=[], goodN=0, badN=0, badNames=[];
    var flatZ=m.isZ&&!m.eff&&!pm.eff;
    function note(g,name){if(g===true)goodN++;else if(g===false){badN++;if(name)badNames.push(name);}}
    var hGood=v.count<0?true:v.count>0?false:null; note(hGood,'count');
    var hTxt=v.count===0?'even':((v.count<0?icon('down'):icon('up'))+(v.prevEff>=5&&v.countPct!==null?Math.abs(v.countPct)+'%':Math.abs(v.count)));
    rows.push(mvRow({k:'Hits',pv:pm.eff,cv:m.eff,max:Math.max(pm.cap||0,m.cap||0),
      pt:pm.eff+(pm.cap>0?' of '+pm.cap:''),ct:m.eff+(m.cap>0?' of '+m.cap:'')+(m.partial?' so far':''),
      good:hGood,chip:dv(hTxt,hGood),flat:flatZ,
      pl:WEEKDAYS[pd.getDay()].slice(0,3)+' '+fmtShort(pd),cl:m.isToday?'Today':WEEKDAYS[m.date.getDay()].slice(0,3)+' '+fmtShort(m.date)}));
    if(m.capPct!==null&&pm.capPct!==null){
      var cGood=m.capPct<pm.capPct?true:m.capPct>pm.capPct?false:null; note(cGood,'cap margin');
      rows.push(mvRow({k:'Share of the cap',pv:pm.capPct,cv:m.capPct,max:100,
        pt:pm.capPct+'%',ct:m.capPct+'%',good:cGood,
        chip:dv(cGood===true?'more room':cGood===false?'less room':'even',cGood)}));
    }
    // the longest stretch leads the gap rows — it's the needle that matters most
    var lv=liveGapNow(m), lvWins=!!lv&&lv.wins;
    var lCur=lvWins?lv.ms:m.gapMaxMs;
    if(pm.gapMaxMs!==null&&lCur!==null&&m.isZ===pm.isZ){
      var lDiff=lCur-pm.gapMaxMs;
      var lGood=lDiff>=300000?true:lDiff<=-300000?false:null;
      // a day still running hasn't fallen short of anything yet — it's chasing
      if(lGood===false&&m.partial)lGood=null;
      note(lGood,'longest stretch');
      rows.push(mvRow({k:'Longest stretch',pv:pm.gapMaxMs,cv:lCur,
        pt:fmtDur(pm.gapMaxMs),ct:fmtDur(lCur)+(m.partial?(lvWins?' running':' so far'):''),good:lGood,
        chip:dv(m.partial&&lDiff<0?fmtDur(-lDiff)+' to go'
          :lGood===null?'about even'
          :fmtDur(Math.abs(lDiff))+(lDiff>0?' further':' shorter'),lGood)}));
    }
    if(v.gapAvgMs!==null&&m.gaps.length>1){
      var gGood=v.gapAvgPct===null?null:v.gapAvgPct>5?true:v.gapAvgPct<-5?false:null; note(gGood,'spacing');
      rows.push(mvRow({k:'Average gap',pv:pm.gapAvgMs,cv:m.gapAvgMs,
        pt:fmtDur(pm.gapAvgMs),ct:fmtDur(m.gapAvgMs),good:gGood,
        chip:dv(gGood===null?'about even':(v.gapAvgPct>=0?'+':'−')+Math.abs(v.gapAvgPct)+'%',gGood)}));
    }
    // when the longest stretch IS the overnight one on both days, the row
    // above already said this — don't print the same two numbers twice
    var onIsLongest=m.gapMax&&m.gapMax.on&&pm.gapMax&&pm.gapMax.on;
    if(v.overnightMs!==null&&!onIsLongest){
      var oGood=v.overnightMs>=900000?true:v.overnightMs<=-900000?false:null; note(oGood,'overnight');
      rows.push(mvRow({k:'Overnight',pv:pm.overnightMs,cv:m.overnightMs,
        pt:fmtDur(pm.overnightMs),ct:fmtDur(m.overnightMs),good:oGood,
        chip:dv(oGood===null?'about even':fmtDur(Math.abs(v.overnightMs))+(v.overnightMs>0?' longer':' shorter'),oGood)}));
    }
    if(v.firstMin!==null){
      var fGood=v.firstMin>=15?true:v.firstMin<=-15?false:null; note(fGood,'start time');
      rows.push(mvRow({k:'First hit <small>· later is better</small>',pv:pm.firstMin,cv:m.firstMin,max:24*60,
        pt:fmtTime(pm.first),ct:fmtTime(m.first),good:fGood,
        chip:dv(fGood===null?'about even':fmtDur(Math.abs(v.firstMin)*60000)+(v.firstMin>0?' later':' earlier'),fGood)}));
    }
    if(v.sessN!==null){
      // a half day always has "fewer sittings" — no verdict until the day closes
      if(m.partial){
        rows.push(mvRow({k:'Sittings',pv:pm.sessN,cv:m.sessN,
          pt:String(pm.sessN),ct:m.sessN+' so far',good:null,chip:dv('open',null)}));
      }else{
        var sGood=v.sessN<0?true:v.sessN>0?false:null; note(sGood,'sittings');
        rows.push(mvRow({k:'Sittings',pv:pm.sessN,cv:m.sessN,
          pt:String(pm.sessN),ct:String(m.sessN),good:sGood,
          chip:dv(sGood===null?'even':(v.sessN<0?(-v.sessN)+' fewer':'+'+v.sessN),sGood)}));
      }
    }
    // span is meaningless mid-day — only closed days wear it
    if(v.spanMs!==null&&!m.partial){
      var spGood=v.spanMs<=-1200000?true:v.spanMs>=1200000?false:null; note(spGood,'span');
      rows.push(mvRow({k:'First to last',pv:pm.spanMs,cv:m.spanMs,max:24*3600000,
        pt:fmtDur(pm.spanMs),ct:fmtDur(m.spanMs),good:spGood,
        chip:dv(spGood===null?'about even':fmtDur(Math.abs(v.spanMs))+(v.spanMs<0?' shorter':' longer'),spGood)}));
    }
    var close;
    if(m.cls==='over')close=dayHeldTheStep(m.key)
      ?'Over the cap — the schedule already holds the phase a day for it, then the descent resumes.'
      :'Over the cap, and this day is set to keep the original dates — the schedule did not move for it.';
    else if(badN===0&&goodN>0)close='Every needle moved the right way.';
    else if(hGood===true&&badN>0)close='Fewer hits — count the win, watch the '+badNames.join(' and ')+'.';
    else if(hGood===false)close='Up on the day before — data, not doom.'+(m.heldRule?' The gaps still held.':'');
    else if(flatZ)close='Clean, and clean the day before — the run carries on.';
    else close='About even with the day before — holding is allowed.';
    var hd=m.partial?'vs yesterday — so far, by the clock'
      :'vs '+WEEKDAYS[pd.getDay()].slice(0,3)+' '+fmtShort(pd)+(v.key!==dkeyOf(addDays(m.date,-1))?' — the last logged day':'');
    var pace='';
    if(m.partial){
      var pvy=paceVsYesterday();
      if(pvy){
        var pGood=pvy.t<pvy.y?true:pvy.t>pvy.y?false:null;
        pace=mvRow({k:'By this hour',pv:pvy.y,cv:pvy.t,max:Math.max(pm.cap||0,m.cap||0),
          pt:pvy.y+' by now',ct:pvy.t+' today',good:pGood,
          chip:dv(pGood===null?'even':(pGood?icon('down'):icon('up'))+Math.abs(pvy.t-pvy.y),pGood)});
      }
    }
    var key='<p class="mv-key"><span><i class="mk-a"></i>'+WEEKDAYS[pd.getDay()].slice(0,3)+' '+fmtShort(pd)+'</span>'+
      '<span><i class="mk-b"></i>'+(m.isToday?'Today':WEEKDAYS[m.date.getDay()].slice(0,3)+' '+fmtShort(m.date))+'</span></p>';
    return mvCard('The move',hd,
      '<p class="mv-verdict">'+close+'</p>'+(flatZ&&rows.length===1?'':key)+rows.join('')+
      (m.adj>0?'<p class="dc-sum mv-adj">'+m.adj+' untimed — invisible to the time rows above.</p>':'')+
      pace+mvBase(m));
  }
  /* the hero: the day, its count against the cap as pips, its status in words */
  function dpHeroHTML(m){
    var d=m.date, t=taperProgress();
    var facts=[], era;
    if(m.isZ){
      var zs0=(m.di>=0&&schedule()[m.di].start)||zeroDate();
      var off=Math.round((d-zs0)/MS_DAY)+1, inZ=Math.round((d-today)/MS_DAY);
      facts.push(m.future?('In '+inZ+' day'+(inZ>1?'s':'')):('Day '+off+' at zero'));
      era='<span class="chip sm clean">'+icon('spark')+'Zero era</span>';
    }else{
      if(m.future){var inD=Math.round((d-today)/MS_DAY);facts.push('In '+inD+' day'+(inD>1?'s':''));}
      else facts.push('Day '+(Math.round((d-schedule()[0].start)/MS_DAY)+1)+' of '+t.totalD);
      if(!m.future)facts.push('Cap '+m.capText);
      if(m.single)facts.push('Evening only');
      else if(m.reqGapH>0)facts.push(fmtGapH(m.reqGapH)+' gaps');
      era='<span class="chip sm acc">'+icon('plan')+'Taper</span>';
    }
    if(!m.future&&m.pen>0)facts.push(kindsTxt(m.eff||0,m.pen));
    var when='<span class="dp-when"><b>'+WEEKDAYS[d.getDay()]+'</b> · '+fmtShort(d)+(m.isToday?' · today':'')+'</span>';
    var big, side='', pips='';
    if(m.future){
      big=m.isZ?'<span class="dp-n">0</span><span class="dp-of">the whole day</span>'
        :'<span class="dp-n">'+m.capText+'</span><span class="dp-of">cap</span>';
      side='<span class="chip sm ghost">Ahead</span>';
    }else if(m.isZ){
      big=m.eff>0?'<span class="dp-n">'+m.eff+'</span><span class="dp-of">hit'+(m.eff>1?'s':'')+'</span>'
        :'<span class="dp-cleanmark">'+icon('check')+'</span><span class="dp-word">'+(m.isToday?'Clean so far':'Clean day')+'</span>';
      // the check and the word already say it — no second "Clean" chip
      side=m.eff>0?dpStatusChip(m):'';
    }else{
      // eff null is "never logged", not zero — a 64px "0 / cap" would read as
      // the best day possible on a day with no record at all
      big='<span class="dp-n">'+(m.eff===null?'—':m.eff)+'</span><span class="dp-of">of '+m.cap+'</span>';
      side=dpStatusChip(m);
      if(m.cap>0&&m.cap+Math.max(0,(m.eff||0)-m.cap)<=32){
        var n=m.eff||0, cells=Math.max(m.cap,n), tone=m.cls==='over'?'over':m.cls==='at'?'at':'under';
        for(var i=0;i<cells;i++)pips+='<i class="'+(i>=m.cap?'x':i<n?'on '+tone:'')+'"></i>';
        pips='<div class="dp-pips" aria-hidden="true" style="--n:'+Math.min(cells,16)+'">'+pips+'</div>';
      }
    }
    var lv=liveGapNow(m), lvWins=!!lv&&lv.wins, lg=lvWins?lv.ms:m.gapMaxMs;
    if(!m.future&&lg!==null&&lg!==undefined)
      side+='<span class="dp-lg"><span class="k">Longest'+(lvWins?' · running':'')+'</span><span class="v">'+durHTML(lg)+'</span></span>';
    return '<section class="card dp-card dp-hero dp-head">'+
      '<div class="dp-top">'+when+era+'</div>'+
      '<div class="dp-count"><div class="dp-big">'+big+'</div><div class="dp-side">'+side+'</div></div>'+
      pips+
      '<div class="dp-facts">'+facts.map(function(f){return '<span class="chip sm ghost">'+f+'</span>';}).join('')+'</div>'+
      '</section>';
  }
  // folds on the day page remember a hand-set state across the live re-renders
  var dpFoldOpen={};
  // only a hand on the summary counts — inserting <details open> also fires
  // 'toggle', which would pin every default as if it had been chosen
  $('dpBody').addEventListener('click',function(ev){
    var sm=ev.target.closest('summary'), f=sm&&sm.parentNode;
    if(f&&f.dataset&&f.dataset.dpf)dpFoldOpen[f.dataset.dpf]=!f.open;
  });
  function dpFold(name,ic,title,live,body,openDefault){
    var open=dpFoldOpen.hasOwnProperty(name)?dpFoldOpen[name]:openDefault;
    return '<details class="fold dp-fold" data-dpf="'+name+'"'+(open?' open':'')+'>'+
      '<summary><span class="fold-ic" aria-hidden="true">'+icon(ic)+'</span><span class="fold-t">'+title+'</span>'+
      '<span class="fold-live">'+live+'</span></summary><div class="fold-body">'+body+'</div></details>';
  }
  function dpPageHTML(key){
    var m=dayMetrics(key), d=m.date;
    var di=m.di<0?0:m.di;
    var html=dpHeroHTML(m);
    if(!m.future)html+=dpMoveGridHTML(m);
    // the day's clock, in the open — stamps and gaps without opening the editor
    if(!m.future&&m.sessions.length)
      html+='<section class="card dp-card dp-plan dp-clock"><div class="dp-card-h"><span class="dp-card-t">The clock</span>'+
        '<span class="dp-card-s">'+m.sessN+' sitting'+(m.sessN>1?'s':'')+' · '+fmtTime(m.first)+(m.sessN>1||m.sessions[0].length>1?' → '+fmtTime(m.last):'')+'</span></div>'+
        daySummaryHTML(key,true)+'</section>';
    if(!m.future)html+='<section class="card dp-card dp-days"><div class="dp-card-h"><span class="dp-card-t">Around this day</span>'+
      '<span class="dp-card-s">The day before, this day, the day after</span></div>'+dayTimelinesHTML(key)+'</section>';
    var P=BASE_PHASES[di];
    if(m.isZ&&!m.future){
      // counted from the start of the zero stretch this day belongs to
      var zst=(m.di>=0&&schedule()[m.di].start)||zeroDate();
      var off2=Math.max(1,Math.round((d-zst)/MS_DAY)+1);
      var tn=dkeyOf(d)===todayKey?zeroTimelineNote(Math.max(1,daysFree()),zeroCalDay()):zeroTimelineNote(off2,0,true);
      html+=dpFold('zline','wave','The timeline','Day '+off2+' since zero',
        '<p class="dp-note">'+tn+'</p>'+(d>=today?feelHTML(d,m.di,true):''),m.isToday);
    }else if(m.future||m.isToday){
      var pl=dayPlanOf(d,di);
      var live=P.cap<=0?'Zero · the day count only':P.single?P.capText+' · evening only'
        :'Cap '+P.capText+' · max '+P.sessionMax+' · '+fmtGapH(m.reqGapH||spacingHOn(d,di))+' gaps';
      html+=dpFold('plan','plan',m.isToday?'Today’s plan':'The plan',live,
        '<div class="dp-goal">'+dayGoal(d,di)+'</div>'+
        '<p class="dp-note">'+dayStructure(d,di)+'</p>'+
        (pl?winsHTML(pl)+(pl.note?'<p class="win-note">'+pl.note+'</p>':'')+doListHTML(pl):'')+
        feelHTML(d,m.di,true),m.future);
    }else{
      var pl2=dayPlanOf(d,di);
      html+='<p class="dp-was">'+icon('plan','ic-sm')+'<span>The plan was: '+dayStructure(d,di)+(pl2&&pl2.w?' · windows '+pl2.w.join(' · '):'')+'.</span></p>';
    }
    if(!m.future){
      if(dpEditOpen)html+=sessionEditorHTML(key);
      else html+='<div class="dp-adjust"><button class="btn ghost dp-edit" data-act="edit" aria-expanded="false">'+
        icon('earlier')+'<span>Adjust this day</span></button></div>';
    }
    return html;
  }
  var dpFreshT=null;
  function dpRender(key,keepScroll){
    var ov=$('dpOverlay');
    var st=keepScroll?ov.scrollTop:0;
    var ks=dpKeys(), i=ks.indexOf(key);
    var d=dateOf(key);
    $('dpTitle').textContent=WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d);
    $('dpPos').textContent=(i+1)+' / '+ks.length;
    $('dpPrev').disabled=i<=0;
    $('dpNext').disabled=i>=ks.length-1;
    var body=$('dpBody');
    var tin0=dpEditOpen&&keepScroll?body.querySelector('input[type=time]'):null, tkeep=tin0?tin0.value:null;
    body.innerHTML=dpPageHTML(key);
    if(tkeep){var tin1=body.querySelector('input[type=time]');if(tin1&&!fixMsg)tin1.value=tkeep;}
    // the bars grow only when a page is first shown or turned — never on the
    // live re-renders (renderAll, the 30s tick, the editor)
    if(!keepScroll&&motionOK){
      body.classList.add('dp-fresh');
      clearTimeout(dpFreshT);
      dpFreshT=setTimeout(function(){body.classList.remove('dp-fresh');},900);
    }else if(!keepScroll)body.classList.remove('dp-fresh');
    ov.scrollTop=st;
    safe(feelLive);
  }
  function openDayPage(key,dir){
    if(dpKeys().indexOf(key)<0)return;
    var ov=$('dpOverlay');
    if(dpCloseT){clearTimeout(dpCloseT);dpCloseT=null;}
    var wasOpen=!ov.hidden&&ov.classList.contains('show');
    if(dpKey!==key){dpEditOpen=false;fixMsg='';}
    if(!wasOpen)dpFoldOpen={};
    dpKey=key;
    dpRender(key,false);
    if(dir){
      var body=$('dpBody');
      body.style.animation='none';void body.offsetWidth;
      body.style.animation='czslide-'+dir+' .36s var(--e-enter)';
      ov.scrollTop=0;
    }
    if(wasOpen)return;
    ov.hidden=false;ov.scrollTop=0;
    dpReturnFocus=document.activeElement;
    buzz(5);
    requestAnimationFrame(function(){ov.classList.add('show');});
    setTimeout(function(){
      ov.classList.add('show');
      try{$('dpBack').focus({preventScroll:true});}catch(e){}
    },80);
  }
  function closeDayPage(){
    var ov=$('dpOverlay');
    if(ov.hidden)return;
    ov.classList.remove('show');
    if(dpCloseT)clearTimeout(dpCloseT);
    dpCloseT=setTimeout(function(){dpCloseT=null;ov.hidden=true;},280);
    if(dpReturnFocus&&dpReturnFocus.focus){
      try{dpReturnFocus.focus({preventScroll:true});}catch(e){}
    }
    dpReturnFocus=null;dpKey=null;
  }
  /* dir 'left' = the next (newer) day, 'right' = the previous — matches the swipe */
  function dpPage(dir){
    var ks=dpKeys(), i=ks.indexOf(dpKey), ni=dir==='left'?i+1:i-1;
    if(i<0||ni<0||ni>=ks.length)return;
    buzz(4);
    openDayPage(ks[ni],dir);
  }
  /* the editor's actions — same data-act contract, same save path as ever */
  function dayEditAction(ev){
    var btn=ev.target.closest('button[data-act]');
    if(!btn||!dpKey)return;
    var act=btn.dataset.act, key=dpKey;
    if(act==='edit'){dpEditOpen=!dpEditOpen;fixMsg='';dpRender(key,true);return;}
    if(act==='done'){dpEditOpen=false;fixMsg='';dpRender(key,true);return;}
    if(act==='addat'){
      var inp=$('dpBody').querySelector('input[type=time]');
      var v=inp?inp.value:'';
      if(!v){fixMsg='Pick a time first.';dpRender(key,true);return;}
      var hm=v.split(':');
      var bd=dateOf(key);
      var shift=(+hm[0]<DAY_CUTOFF_H)?1:0;
      var ts=new Date(bd.getFullYear(),bd.getMonth(),bd.getDate()+shift,+hm[0],+hm[1]);
      if(ts>new Date()){fixMsg='That time hasn’t happened yet.';dpRender(key,true);return;}
      if(data.urgeStart&&ts.getTime()>=data.urgeStart&&ts.getTime()<data.urgeStart+URGE_MS)data.urgeStart=null;
      addHit(key,ts,btn.dataset.pen==='1');
      lastFixTime=v;fixMsg='';
      save();renderAll();
      return;
    }
    if(act==='gdec'){
      var e=data.days[key], gm=btn.dataset.hm, wantPen=btn.dataset.pen==='1', left={};
      if(e&&e.hits){
        // which hits carry a pen tag, read the way penSessions reads them
        (e.pen||[]).forEach(function(t){left[t]=(left[t]||0)+1;});
        for(var i=0;i<e.hits.length;i++){
          var hd=new Date(e.hits[i]), isP=left[e.hits[i]]>0;
          if(isP)left[e.hits[i]]--;
          if(isP===wantPen&&pad(hd.getHours())+':'+pad(hd.getMinutes())===gm){
            if(isP)e.pen.splice(e.pen.indexOf(e.hits[i]),1);
            e.hits.splice(i,1);countChanged(key);
            if(!e.hits.length&&!(e.adj>0)&&key!==todayKey&&dayMetrics(key).cap>0)delete data.days[key];
            save();break;}
        }
      }
      renderAll();
      return;
    }
    if(act==='adjdec'){
      var e2=data.days[key];
      if(e2&&(e2.adj||0)>0){e2.adj--;countChanged(key);
        if(!e2.hits.length&&!(e2.adj>0)&&key!==todayKey&&dayMetrics(key).cap>0)delete data.days[key];
        save();}
      renderAll();
    }
  }

  /* ================= the engine =================
     One place, one truth. Every day-level number any surface shows comes
     from dayMetrics(key); every whole-taper number from taperProgress().
     Both rc()-cached, so they clear on every save and every render pass. */
  function dayMetrics(key){return rc('dm:'+key,function(){
    var d=dateOf(key), di=phaseIndexFor(d);
    var isZ=isZeroRungAt(di);
    var m={
      key:key, date:d, di:di, isZ:isZ,
      isToday:key===todayKey, future:d>today,
      cap:di>=0?BASE_PHASES[di].cap:BASE_PHASES[0].cap,
      capText:di>=0?BASE_PHASES[di].capText:BASE_PHASES[0].capText,
      single:!!(di>=0&&BASE_PHASES[di].single),
      reqGapH:0, count:countOf(key), adj:0, eff:null,
      // of the count, how many were the pen; penBy mirrors sessions hit for hit
      pen:penOf(key), penBy:penSessions(key),
      sessions:sessionsFor(key), sessN:0, first:null, last:null, spanMs:null,
      firstMin:null, lastMin:null,
      gaps:[], gapSpans:[], gapAvgMs:null, gapMinMs:null, gapsMet:null, heldRule:null,
      gapMaxMs:null, gapMaxIdx:-1, gapMax:null,
      overnightMs:null, prevLast:null,
      capPct:null, baseCutPct:null, cls:'nolog', stat:'no log', partial:false, vs:null
    };
    var e=data.days[key]; m.adj=e?(e.adj||0):0;
    if(di>=0&&!isZ&&!m.single)m.reqGapH=spacingHOn(d,di);
    // eff: null-vs-0 is load-bearing — but a past zero-era day with no entry
    // IS a known clean 0. Future days stay null.
    m.eff=m.count!==null?m.count:(isZ&&d<=today?0:null);
    if(isZ){ if(m.count>0){m.cls='slip';m.stat='slip';} else {m.cls='clean';m.stat='clean';} }
    else if(m.count===null&&!m.isToday){ /* stays nolog */ }
    else { var n=m.count||0;
      m.cls=n>m.cap?'over':n===m.cap?'at':'under';
      m.stat=n>m.cap?'over':n===m.cap?'at cap':'under'; }
    m.partial=m.isToday&&!isZ;
    var s=m.sessions; m.sessN=s.length;
    if(s.length){
      m.first=s[0][0]; var ls=s[s.length-1]; m.last=ls[ls.length-1];
      m.spanMs=m.last-m.first;
      // logical (4am-anchored) minutes — a 1am first hit is LATE, not early
      var lmin=function(t){return ((t.getHours()-DAY_CUTOFF_H+24)%24)*60+t.getMinutes();};
      m.firstMin=lmin(m.first); m.lastMin=lmin(m.last);
      // the overnight stretch is a real between-session gap: last hit of the
      // previous logical day → this day's first hit, judged by THIS day's
      // rule. Chronologically it's the day's first gap, so it goes in front.
      var ps=sessionsFor(dkeyOf(addDays(d,-1)));
      if(ps.length){
        var pls=ps[ps.length-1], pLast=pls[pls.length-1];
        var oMs=m.first-pLast;
        // hits within SESSION_GAP that merely straddle 4am are one sitting,
        // not an overnight gap — judging them against the day rule would
        // fail a gap that never existed
        if(oMs>SESSION_GAP){
          m.prevLast=pLast;
          m.overnightMs=oMs;
          // a span knows its own clock bounds, so any surface can point at
          // the exact stretch — and si is the session the gap opens into
          m.gapSpans.push({ms:oMs, from:pLast, to:m.first, on:true, si:0});
        }
      }
      for(var i=1;i<s.length;i++){
        var gFrom=s[i-1][s[i-1].length-1], gTo=s[i][0];
        m.gapSpans.push({ms:gTo-gFrom, from:gFrom, to:gTo, on:false, si:i});
      }
      m.gaps=m.gapSpans.map(function(g){return g.ms;});
      if(m.gaps.length){
        var gs=0,gm=Infinity,gx=-1;
        m.gaps.forEach(function(g,gi){gs+=g;if(g<gm)gm=g;if(gx<0||g>m.gaps[gx])gx=gi;});
        m.gapAvgMs=gs/m.gaps.length; m.gapMinMs=gm;
        // the longest stretch of the day — the number the taper is actually about
        m.gapMaxIdx=gx; m.gapMax=m.gapSpans[gx]; m.gapMaxMs=m.gaps[gx];
        if(m.reqGapH>0){
          var req=m.reqGapH*3600000, met=0;
          m.gaps.forEach(function(g){if(g>=req)met++;});
          m.gapsMet=met; m.heldRule=gm>=req;
        }
      }
    }
    if(m.eff!==null&&m.cap>0)m.capPct=Math.round(m.eff/m.cap*100);
    if(m.eff!==null)m.baseCutPct=Math.round((1-m.eff/BASELINE)*100);
    // vs: the previous LOGGED day, skipping no-log days
    var start=schedule()[0].start, p=addDays(d,-1), pm=null;
    while(p>=start){ var cand=dayMetrics(dkeyOf(p));
      if(cand.eff!==null){pm=cand;break;} p=addDays(p,-1); }
    if(pm&&m.eff!==null){
      var dc=m.eff-pm.eff;
      m.vs={key:pm.key, prevEff:pm.eff, count:dc,
        countPct:pm.eff>0?Math.round(dc/pm.eff*100):null,
        firstMin:(m.firstMin!==null&&pm.firstMin!==null)?m.firstMin-pm.firstMin:null,
        gapAvgMs:(m.gapAvgMs!==null&&pm.gapAvgMs!==null)?m.gapAvgMs-pm.gapAvgMs:null,
        gapAvgPct:(m.gapAvgMs!==null&&pm.gapAvgMs)?Math.round((m.gapAvgMs-pm.gapAvgMs)/pm.gapAvgMs*100):null,
        gapMaxMs:(m.gapMaxMs!==null&&pm.gapMaxMs!==null)?m.gapMaxMs-pm.gapMaxMs:null,
        gapMaxPct:(m.gapMaxMs!==null&&pm.gapMaxMs)?Math.round((m.gapMaxMs-pm.gapMaxMs)/pm.gapMaxMs*100):null,
        overnightMs:(m.overnightMs!==null&&pm.overnightMs!==null)?m.overnightMs-pm.overnightMs:null,
        sessN:(m.sessN&&pm.sessN)?m.sessN-pm.sessN:null,
        spanMs:(m.spanMs!==null&&pm.spanMs!==null)?m.spanMs-pm.spanMs:null,
        capStep:m.cap-pm.cap, gapStep:m.reqGapH-pm.reqGapH};
    }
    return m;
  });}
  function taperProgress(){return rc('tp',function(){
    var sch=schedule(), start=sch[0].start, z=zeroDate();
    var days=[], d=new Date(start);
    while(d<=today){days.push(dayMetrics(dkeyOf(d)));d=addDays(d,1);}
    var t={days:days, tot:0, logged:0, under:0};
    /* eff, not count — a past zero-era day with no entry IS a known clean 0,
       the same rule `avoided` and `streak` already use. Reading raw count
       here dropped every clean day at zero out of the average while still
       counting the slips, so a lapse of 2 hits landed BELOW the taper
       average and pushed "% below baseline" UP: 59% -> 62% for slipping. */
    days.forEach(function(m){ if(m.eff!==null){t.logged++;t.tot+=m.eff;if(m.eff<=m.cap)t.under++;} });
    t.avgPerDay=t.logged?Math.round(t.tot/t.logged*10)/10:0;
    // avoided matches the cumulative chart's math: a logged day banks its
    // shortfall vs baseline, and a clean zero-era day banks the whole
    // baseline — clean time keeps paying, and a slip pays less, never more
    t.avoided=0;
    days.forEach(function(m){
      if(m.isToday)return;   // credited once the day has closed, so the figure never falls
      if(m.count!==null)t.avoided+=Math.max(0,BASELINE-m.count);
      else if(m.isZ)t.avoided+=BASELINE;
    });
    t.cutPct=t.logged?Math.max(0,Math.round((1-(t.tot/t.logged)/BASELINE)*100)):0;
    t.money=(data.costPerHit&&t.avoided>0)?Math.round(t.avoided*data.costPerHit):null;
    t.streak=0;
    for(var i=days.length-1;i>=0;i--){ var m=days[i];
      var ok=m.isZ?(m.eff===0):(m.isToday?(m.count||0)<=m.cap:(m.count!==null&&m.count<=m.cap));
      if(!ok)break; t.streak++; }
    t.totalD=Math.max(1,Math.round((z-start)/MS_DAY));
    t.dayN=today>=start?Math.min(t.totalD,Math.round((today-start)/MS_DAY)+1):0;
    t.pctToZero=Math.round(t.dayN/t.totalD*100);
    t.daysToZero=Math.max(0,Math.round((z-today)/MS_DAY));
    t.dropBase=Math.round((1-cap/BASELINE)*100);
    t.dropStart=Math.round((1-cap/BASE_PHASES[0].cap)*100);
    // insight raws: completed, non-zero, logged days only — today would flatter them
    var done=days.filter(function(m){return m.count!==null&&!m.isZ&&!m.isToday;});
    t.doneN=done.length;
    t.bestDay=null; t.biggestCut=null; t.first3=null; t.last3=null;
    done.forEach(function(m){ var mg=m.cap-m.count;
      if(m.count<=m.cap&&(!t.bestDay||mg>t.bestDay.margin))t.bestDay={m:m,margin:mg}; });
    for(var j=1;j<done.length;j++){ var dvv=done[j-1].count-done[j].count;
      if(!t.biggestCut||dvv>t.biggestCut.v)t.biggestCut={v:dvv,m:done[j]}; }
    if(done.length>=4){ var k3=Math.min(3,Math.floor(done.length/2));
      var avg=function(a){var s=0;a.forEach(function(x){s+=x.count;});return Math.round(s/a.length*10)/10;};
      t.first3={n:k3,avg:avg(done.slice(0,k3))}; t.last3={n:k3,avg:avg(done.slice(-k3))}; }
    var zd=days.filter(function(m){return m.isZ;});
    t.zeroDays=zd.length; t.zeroClean=zd.filter(function(m){return m.eff===0;}).length;
    return t;
  });}
  /* verdict-coloured delta chip. good=true → under, false → over, null →
     neutral. A leading ▾/▴ from any caller becomes the sprite triangle, so
     the direction is drawn, never a unicode glyph. */
  function dv(txt,good){
    var s=String(txt),ic='';
    if(s.charAt(0)==='▾'){ic=icon('down');s=s.slice(1);}
    else if(s.charAt(0)==='▴'){ic=icon('up');s=s.slice(1);}
    return '<span class="dv '+(good===null?'flat':good?'good':'bad')+'">'+ic+s+'</span>';
  }
  /* the hits pill for a closed day row: % when the base is big enough to
     mean something, absolute when it isn't, a status word when there's
     nothing to compare against. */
  function hitsPill(m){
    if(!m.vs)return '<span class="hstat '+m.cls+'">'+m.stat.charAt(0).toUpperCase()+m.stat.slice(1)+'</span>';
    var v=m.vs;
    if(v.count===0)return dv('even',null);
    var good=v.count<0, arrow=good?'▾':'▴';
    var txt=(v.prevEff>=5&&v.countPct!==null)?arrow+Math.abs(v.countPct)+'%':arrow+Math.abs(v.count);
    return dv(txt,good);
  }
  /* status for a calendar day — a thin view over the engine */
  function dayStatus(d){var m=dayMetrics(dkeyOf(d));return {cls:m.cls,stat:m.stat,c:m.eff,cap:m.isZ?0:m.cap};}
  /* the record as a real calendar: weekday columns, a label where each
     month starts, status tints with a legend underneath (never colour alone) */
  var CC_LBL={under:'Under',at:'At cap',over:'Over',clean:'Clean',slip:'Slip',nolog:'No log'};
  function chipCalHTML(){
    var start=schedule()[0].start,cells='',cnt={},mo=-1;
    var d=new Date(start);
    ['S','M','T','W','T','F','S'].forEach(function(w){cells+='<span class="cc-wd" aria-hidden="true">'+w+'</span>';});
    while(d<=today){
      var k=dkeyOf(d),s=dayStatus(d);
      if(d.getMonth()!==mo){
        mo=d.getMonth();
        cells+='<span class="cc-m">'+MONTHS[mo]+'</span>';
        for(var b=0;b<d.getDay();b++)cells+='<span class="cc-b" aria-hidden="true"></span>';
      }
      cnt[s.cls]=(cnt[s.cls]||0)+1;
      cells+='<span class="chip chip-'+s.cls+(k===todayKey?' chip-today':'')+'" data-key="'+k+'" role="button" tabindex="0" title="'+fmtShort(d)+' · '+s.stat+'" aria-label="'+fmtShort(d)+' · '+s.stat+' — open this day">'+d.getDate()+'</span>';
      d=addDays(d,1);
    }
    var lg=['under','at','over','clean','slip','nolog'].filter(function(c){return cnt[c];}).map(function(c){
      return '<span class="lg"><i class="lg-cc chip-'+c+'"></i>'+CC_LBL[c]+' <b>'+cnt[c]+'</b></span>';
    }).join('');
    return '<div class="chipcal"><div class="cc-grid">'+cells+'</div><div class="cv-legend">'+lg+'</div></div>';
  }
  /* what stands out — stat chips over the engine's insight raws */
  function recordInsights(){
    var t=taperProgress(),figs=[];
    if(t.doneN>=2){
      if(t.bestDay&&t.bestDay.margin>0)figs.push({v:t.bestDay.margin+'<small> under</small>',l:'best day',
        s:fmtShort(t.bestDay.m.date)+' · '+t.bestDay.m.count+' of '+t.bestDay.m.cap,c:'var(--sage)'});
      if(t.biggestCut&&t.biggestCut.v>0)figs.push({v:'−'+t.biggestCut.v,l:'biggest day cut',
        s:'into '+fmtShort(t.biggestCut.m.date),c:'var(--sage)'});
      if(t.first3)figs.push({v:t.first3.avg+' → '+t.last3.avg,l:'avg, first '+t.first3.n+' → last '+t.last3.n,
        s:t.last3.avg<t.first3.avg?'the line bends down':'holding steady',mid:true});
    }
    if(t.zeroDays)figs.push({v:t.zeroClean+'<small> / '+t.zeroDays+'</small>',l:'zero days clean',c:'var(--sage)'});
    return figs;
  }
  /* the running schedule: remaining taper steps + the research's
     withdrawal milestones, all pinned to the actual (hold-adjusted) zero date */
  function roadAheadHTML(){
    var sch=schedule(),z=zeroDate(),rows=[];
    function fmtRange(a,b){
      if(!b||dkeyOf(a)===dkeyOf(b))return fmtShort(a);
      return fmtShort(a)+'–'+(a.getMonth()===b.getMonth()?b.getDate():fmtShort(b));
    }
    function add(a,b,txt){rows.push({a:a,b:b,txt:txt});}
    for(var i=0;i<sch.length-1;i++){
      // a rung a rebuild skipped has no dates at all ({skipped:true,start:null})
      // — every other consumer of the walk passes over it, and so must the road
      if(sch[i].skipped||!sch[i].start)continue;
      if(sch[i].end&&sch[i].end<today)continue;
      add(sch[i].start,sch[i].end,'<strong>Cap '+BASE_PHASES[i].capText+'</strong> · '+BASE_PHASES[i].rule);
    }
    /* zeroCalDay() is 1-based — the zero date itself is day 1 — so a band
       for "day n" starts at addDays(z,n-1). Every withdrawal row here used
       addDays(z,n) and sat a day late, while the marker row below already
       used the right convention, so the timeline disagreed with the note
       printed directly above it. The bands are also disjoint now: they
       overlapped at z+2 and again from z+29, which lit two rows "· now"
       on the same day. They mirror zeroTimelineNote's own if-chain. */
    function dayN(n){return addDays(z,n-1);}
    add(dayN(1),null,'<strong>Zero day.</strong> The stash went out the night before. You step off from 2–3 hits, not ~30 — the drop your receptors feel is a fraction of cold turkey’s.');
    add(dayN(2),dayN(2),'If symptoms come, they typically start here (24–48 h). The figures behind that are from abrupt heavy stops — tapering is the tool the review names for cutting their probability and severity.');
    add(dayN(3),dayN(6),'<strong>The peak window</strong> (days 2–6) — the blunted version, pre-shaved by the step-down. Waves, not walls; each passes in minutes.');
    add(dayN(7),dayN(13),'Past the peak. The grade flattens — mood and appetite recover first.');
    add(dayN(14),dayN(21),'Weeks 2–3 · the climb back to baseline. The adjustment window closes around day 21.');
    add(dayN(22),dayN(29),'Beyond · vivid dreams can outlast everything else (REM rebound) — a progress signal, not a warning.');
    add(dayN(30),dayN(90),'<strong>Marker days · 30, 60, 90.</strong> Each one a planned reward, funded by the hits that never happened — decide what each earns before it arrives.');
    return '<div class="road">'+rows.map(function(r){
      var endD=r.b||r.a;
      var cur=today>=r.a&&today<=endD;
      return '<div class="road-item'+(cur?' cur':'')+'"><span class="road-date">'+fmtRange(r.a,r.b)+(cur?' · now':'')+'</span><span class="road-txt">'+r.txt+'</span></div>';
    }).join('')+'</div>';
  }

  /* ---- widget faces + detail extras ---- */
  /* ---- landscape cockpit: six live tiles, no scrolling ---- */
  var dashTick=null;
  var dashMQ=matchMedia('(orientation: landscape) and (max-height: 560px)');
  /* the week: each day's cap as a track, the count as a status-coloured
     bar with its number on it, today's date in the accent. Statuses used
     are named in the legend (dhLegend) — color never ships alone. */
  var DASH_ST={under:['under','Under'],at:['atcap','At cap'],over:['over','Over'],clean:['under','Clean'],slip:['over','Slip']};
  function dashTrendSVG(){
    var days=[],start=schedule()[0].start;
    var d=addDays(today,-6);
    if(d<start)d=new Date(start);
    while(d<=today){days.push({k:dkeyOf(d),d:new Date(d),s:dayStatus(d)});d=addDays(d,1);}
    if(!days.length)return '';
    var maxV=1;
    days.forEach(function(x){maxV=Math.max(maxV,x.s.c||0,x.s.cap||0);});
    var n=days.length,W=320,H=92,top=14,base=H-17,bw=W/n;
    function Y(v){return top+(base-top)*(1-v/maxV);}
    var used={};
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The last '+n+' days against their caps">';
    days.forEach(function(day,i){
      var w=Math.min(34,bw-12),x=i*bw+(bw-w)/2,cx=x+w/2,isT=day.k===todayKey;
      var c=day.s.c,cap=day.s.cap,st=DASH_ST[day.s.cls];
      if(st&&(c>0||day.s.cls==='clean'))used[day.s.cls]=st;
      if(cap>0){
        svg+='<rect x="'+x.toFixed(1)+'" y="'+Y(cap).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(base-Y(cap)).toFixed(1)+'" rx="7" fill="var(--s3)"/>';
        svg+='<text x="'+cx.toFixed(1)+'" y="'+(Y(Math.max(cap,c||0))-4).toFixed(1)+'" font-size="9.5" font-weight="600" fill="var(--ink-3)" text-anchor="middle">'+cap+'</text>';
      }
      if(c!==null&&c>0){
        var col=st?'var(--'+st[0]+')':'var(--ink-3)',h=Math.max(12,base-Y(c));
        svg+='<rect x="'+(x+3).toFixed(1)+'" y="'+(base-h).toFixed(1)+'" width="'+(w-6).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="5" fill="'+col+'"/>';
        if(cap>0&&c>cap)svg+='<line x1="'+(x+3).toFixed(1)+'" x2="'+(x+w-3).toFixed(1)+'" y1="'+Y(cap).toFixed(1)+'" y2="'+Y(cap).toFixed(1)+'" stroke="var(--s1)" stroke-width="2"/>';
        svg+='<text x="'+cx.toFixed(1)+'" y="'+(base-4).toFixed(1)+'" font-size="10" font-weight="700" fill="var(--ink-inv)" text-anchor="middle">'+c+'</text>';
      }else if(day.s.cls==='clean'){
        svg+='<circle cx="'+cx.toFixed(1)+'" cy="'+(base-10).toFixed(1)+'" r="9" fill="var(--under-bg)" stroke="var(--under)" stroke-width="1.5"/>'+
          '<path d="M'+(cx-4).toFixed(1)+' '+(base-10).toFixed(1)+'l2.8 2.8 5-5.4" fill="none" stroke="var(--under)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      svg+='<text x="'+cx.toFixed(1)+'" y="'+(H-3)+'" font-size="10" font-weight="'+(isT?'700':'600')+'" fill="'+(isT?'var(--acc-t)':'var(--ink-3)')+'" text-anchor="middle">'+(isT?'Today':WEEKDAYS[day.d.getDay()].slice(0,2)+' '+day.d.getDate())+'</text>';
    });
    var lg=$('dhLegend');
    if(lg)lg.innerHTML=Object.keys(used).map(function(k){
      return '<span class="'+used[k][0]+'"><i></i>'+used[k][1]+'</span>';
    }).join('');
    return svg+'</svg>';
  }
  /* the hero tile's clock: yesterday over today on one 4a→4a line, every
     logged hit a tick (yesterday ghost, today accent, past-cap ticks over),
     a clean day a filled run. Stands in until a compact dial exists. */
  var DASH_TW=320;
  function dashTapeX(t,k){
    var s=dateOf(k).getTime()+DAY_CUTOFF_H*3600000;
    return Math.max(0,Math.min(DASH_TW,(t-s)/MS_DAY*DASH_TW));
  }
  function dashTapeSVG(){
    var W=DASH_TW,H=78,rows=[{k:ydayKey(),y:22,lbl:'Yesterday',t:false},{k:todayKey,y:50,lbl:'Today',t:true}];
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Hits by clock time, yesterday above today">';
    [0,4,8,12,16,20,24].forEach(function(h){
      var x=h/24*W;
      svg+='<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+(h%24===0?14:16)+'" y2="58" stroke="var(--line)" stroke-width="1"/>';
      if(h>0&&h<24){var hh=(h+DAY_CUTOFF_H)%24;
        svg+='<text x="'+x.toFixed(1)+'" y="'+(H-3)+'" font-size="10" font-weight="600" fill="var(--ink-3)" text-anchor="middle">'+(hh===0?'12a':hh===12?'12p':(hh%12)+(hh<12?'a':'p'))+'</text>';}
    });
    rows.forEach(function(r){
      var e=data.days[r.k],hits=(e&&e.hits?e.hits.slice():[]).map(function(t){return +new Date(t);}).sort(function(a,b){return a-b;});
      var cnt=countOf(r.k),cap=0;
      var dm=dayMetrics(r.k),zd=dm.isZ;cap=(zd||dm.di<0)?0:dm.cap;
      svg+='<text x="0" y="'+(r.y-8)+'" font-size="10.5" font-weight="650" fill="'+(r.t?'var(--ink-2)':'var(--ink-3)')+'">'+r.lbl+'</text>';
      svg+='<rect x="0" y="'+(r.y-3)+'" width="'+W+'" height="6" rx="3" fill="var(--s3)"/>';
      var end=r.t?dashTapeX(Date.now(),r.k):W;
      if(zd&&!cnt&&(e||r.t)){
        svg+='<rect x="0" y="'+(r.y-3)+'" width="'+end.toFixed(1)+'" height="6" rx="3" fill="var(--under)" fill-opacity="'+(r.t?'.85':'.4')+'"/>';
      }else if(r.t&&!zd){
        svg+='<rect x="0" y="'+(r.y-3)+'" width="'+end.toFixed(1)+'" height="6" rx="3" fill="var(--acc)" fill-opacity=".16"/>';
      }
      hits.forEach(function(t,i){
        var x=dashTapeX(t,r.k),col=!r.t?'var(--ghost)':(cap&&i>=cap)||zd?'var(--over)':'var(--acc)';
        svg+='<rect x="'+(x-1.5).toFixed(1)+'" y="'+(r.y-8)+'" width="3" height="16" rx="1.5" fill="'+col+'"/>';
      });
    });
    var nx=dashTapeX(Date.now(),todayKey);
    svg+='<g id="dhNow" transform="translate('+nx.toFixed(1)+' 0)"><line x1="0" x2="0" y1="40" y2="60" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round"/><circle cx="0" cy="50" r="3.5" fill="var(--ink)" stroke="var(--s1)" stroke-width="2"/></g>';
    return svg+'</svg>';
  }
  function renderDash(){
    if(dashTick){clearInterval(dashTick);dashTick=null;}
    if(!$('dash')||!dashMQ.matches)return;
    var c=countOf(todayKey)||0;
    function ds(v,l){return '<span class="ds"><span class="dsv">'+v+'</span><span class="dsl">'+l+'</span></span>';}
    // a clock time in the stat row: AM/PM small, so the figure is the hour
    function dsTime(d){var t=fmtTime(d).split(' ');return t[0]+'<small>'+t[1]+'</small>';}
    function chip(cls,t){return '<span class="chip sm '+cls+'"><span class="dot"></span>'+t+'</span>';}
    // an optional compact dial: only if the app defines dashDialSVG() (it must
    // use its own gradient/def ids — the cockpit sits before #vToday in the DOM)
    var dd=$('dhDial'),dsvg='';
    try{if(typeof dashDialSVG==='function')dsvg=dashDialSVG()||'';}catch(e){dsvg='';}
    if(dd){dd.hidden=!dsvg;dd.innerHTML=dsvg;}
    $('dtHero').classList.toggle('has-dial',!!dsvg);
    var tp=$('dhTape');if(tp){tp.hidden=!!dsvg;tp.innerHTML=dsvg?'':dashTapeSVG();}
    if(isZeroEra){
      var n=Math.max(0,daysFree()),zsH=zeroStats();
      $('dhEyebrow').textContent='Days this run';
      $('dhChip').innerHTML=c>0?chip('slip','Slip today'):chip('clean','Clean today');
      $('dhBig').innerHTML=n+'<small> day'+(n===1?'':'s')+'</small>';
      // the last two weeks since zero, a cell a day: clean filled, slip in
      // the over hue with its own label in the caption (never color alone)
      var zc='',zsl=0,zd0=zeroDay(),zdd=addDays(today,-13);
      if(zdd<zd0)zdd=new Date(zd0);
      for(;zdd<=today;zdd=addDays(zdd,1)){
        var zst=dayStatus(zdd),isT=dkeyOf(zdd)===todayKey,sl=zst.cls==='slip'||zst.c>0;
        if(sl)zsl++;
        zc+='<i class="'+(sl?'over':(isT&&!c)?'under now':'under')+'"></i>';
      }
      $('dhBar').innerHTML='<span class="dt-pcap">Last '+Math.min(14,zeroCalDay())+' days · '+(zsl?zsl+' slip'+(zsl>1?'s':''):'all clean')+'</span>'+zc;
      $('dhStats').innerHTML=ds(zsH?zsH.clean:0,'clean total')+ds(zsH?zsH.best:0,'best run')+ds(data.urges.length,'urges beat');
      $('dhNote').textContent=c>0?'Slip logged — the clean total stays banked.':zeroTimelineNote(n,zeroCalDay());
    }else{
      var sch=schedule();
      // the step's dates ride in their own span: a small phone on its side has room only for "Today" beside the chip
      $('dhEyebrow').innerHTML=idx>=0?'Today<span class="dh-span">· '+esc(sch[idx].lbl)+'</span>':'Starts '+esc(fmtShort(sch[0].start));
      $('dhChip').innerHTML=c>cap?chip('over','Over cap'):c===cap?chip('atcap','At cap'):chip('under','Under cap');
      $('dhBig').innerHTML=c+'<small> of '+cap+'</small>';
      // pips: one per allowed hit, filled in the day's status; overs after
      var pp='',fillCls=c>=cap?'atcap':'under';
      for(var pi=0;pi<Math.max(cap,c);pi++){
        pp+='<i class="'+(pi>=cap?'over':pi<c?fillCls:'')+'"></i>';
      }
      $('dhBar').innerHTML=pp;
      $('dhBar').classList.toggle('many',Math.max(cap,c)>14);
      var siH=sessionInfo();
      var sessTxt=!siH?(phase.single?'evening':String(phase.sessionMax))
        :phase.single?'evening'
        :((Date.now()-siH.last.getTime())<=SESSION_GAP&&siH.inSession<phase.sessionMax)?String(phase.sessionMax-siH.inSession)
        :(siH.nextOpen&&Date.now()<siH.nextOpen.getTime())?'—'
        :String(phase.sessionMax);
      $('dhStats').innerHTML=ds(Math.max(0,cap-c),'left today')+
        ds(sessTxt,phase.single?'session':'left in session')+
        ds(siH?dsTime(siH.last):'–','last hit');
      $('dhNote').textContent=c>cap?(dayHeldTheStep(todayKey)?'Over the cap — the schedule just adjusted: this step runs a day longer, zero moved a day back.':'Over the cap — recorded; the dates stayed where they were.'):c===cap?'At the cap. Done for today.':(cap-c)+' left · under is always fine.';
    }
    var sc=scoreToday();
    var lab=sc.label.split(' — ');
    $('dhRing').innerHTML='<span class="dt-scn">'+sc.total+'<small>/100</small></span>'+
      '<span class="dt-scl">'+lab[0]+'</span>'+
      '<span class="dt-parts">'+sc.parts.map(function(p){
        var nm=p.name.replace(/^Session /,'').split(' ')[0];
        return '<span><b>'+p.score+'</b>'+nm.charAt(0).toUpperCase()+nm.slice(1)+'</span>';
      }).join('')+'</span>';
    function tick(){
      var si=(!isZeroEra&&idx>=0&&!phase.single&&spacingHNow()>0&&c<cap)?sessionInfo():null;
      var nw=$('dhNow');if(nw)nw.setAttribute('transform','translate('+dashTapeX(Date.now(),todayKey).toFixed(1)+' 0)');
      var wb=$('dhWinBar'),wt=$('dtWindow');
      if(si&&si.nextOpen){
        var diff=si.nextOpen-Date.now();
        if(diff>0){
          var tmTot=Math.ceil(diff/60000),h=Math.floor(tmTot/60),m=tmTot%60;
          $('dhWinLbl').textContent='Next window';
          $('dhWin').innerHTML=(h?h+'<small>h</small> ':'')+m+'<small>m</small>';
          $('dhWinSub').textContent='opens ~'+fmtTime(si.nextOpen)+' · gap '+fmtGapH(spacingHNow());
          if(wb&&si.last){
            var span=si.nextOpen-si.last.getTime();
            wb.style.width=(span>0?Math.max(2,Math.min(100,(Date.now()-si.last.getTime())/span*100)):0).toFixed(1)+'%';
          }
          if(wt)wt.classList.remove('open','none');
        }else{
          $('dhWinLbl').textContent='Window';
          $('dhWin').textContent='open';
          $('dhWinSub').textContent='stretched '+Math.floor(-diff/60000)+'m past — every minute banks';
          if(wb)wb.style.width='100%';
          if(wt){wt.classList.add('open');wt.classList.remove('none');}
        }
      }else{
        var lh=isZeroEra?lastHitEver():null;
        if(lh){
          var cm=Math.max(0,Math.floor((Date.now()-lh)/60000)),cd=Math.floor(cm/1440),ch=Math.floor(cm%1440/60);
          $('dhWinLbl').textContent='Clean stretch';
          $('dhWin').innerHTML=cd?cd+'<small>d</small> '+ch+'<small>h</small>':ch+'<small>h</small> '+(cm%60)+'<small>m</small>';
          $('dhWinSub').textContent='since '+WEEKDAYS[lh.getDay()].slice(0,3)+' '+fmtShort(lh)+', '+fmtTime(lh);
        }else{
          var capped=!isZeroEra&&idx>=0&&c>=cap;
          $('dhWinLbl').textContent=isZeroEra?'Windows':'Window';
          $('dhWin').textContent=isZeroEra?'None':capped?'closed':'open';
          $('dhWinSub').textContent=isZeroEra?'No more windows to wait on.':capped?'Done for today.':(phase.single?'Evening only tonight.':'Nothing on the clock.');
        }
        if(wt){wt.classList.add('none');wt.classList.remove('open');}
      }
      var ur=$('dhUrgeRing'),ut=$('dtUrge');
      if(data.urgeStart){
        var el=Date.now()-data.urgeStart,left=URGE_MS-el;
        if(ut)ut.classList.add('running');
        if(left>0){
          $('dhUrge').textContent=Math.floor(left/60000)+':'+pad(Math.floor((left%60000)/1000));
          $('dhUrgeSub').textContent='Wave passing — tap to cancel';
          if(ur)ur.style.strokeDashoffset=(100-Math.min(100,el/URGE_MS*100)).toFixed(2);
        }else{
          $('dhUrge').textContent='20:00';
          $('dhUrgeSub').textContent='Outlasted — banked for good';
          if(ur)ur.style.strokeDashoffset='0';
        }
      }else{
        if(ut)ut.classList.remove('running');
        $('dhUrge').textContent=data.urges.length;
        $('dhUrgeSub').textContent='Tap to start the 20-minute timer';
        if(ur)ur.style.strokeDashoffset='100';
      }
    }
    tick();
    dashTick=setInterval(tick,1000);
    $('dhTrend').innerHTML=dashTrendSVG();
    var ps=taperProgress();
    $('dhTrendSub').textContent=ps.avoided+' not smoked · '+ps.cutPct+'% below baseline'+(ps.streak>1?' · '+ps.streak+'-day streak':'');
    if(isZeroEra){
      var zs=zeroStats();
      $('dhZeroLbl').textContent='The record';
      $('dhZero').innerHTML=(zs?zs.clean:0)+'<small> clean</small>';
      var zcd=Math.max(1,zeroCalDay()),zcl=zs?zs.clean:0;
      $('dhZeroSub').textContent=zcl+' of '+zcd+' day'+(zcd===1?'':'s')+' clean'+(zs&&zs.best>1?' · best run '+zs.best:'');
      if($('dhZeroBar'))$('dhZeroBar').style.width=(100-Math.max(2,Math.min(100,zcl/zcd*100))).toFixed(1)+'%';
    }else{
      var z=zeroDate(),left2=Math.round((z-today)/MS_DAY);
      $('dhZeroLbl').textContent='Zero day';
      $('dhZero').innerHTML=left2>0?left2+'<small> day'+(left2===1?'':'s')+'</small>':'Today';
      $('dhZeroSub').textContent=WEEKDAYS[z.getDay()].slice(0,3)+' '+fmtShort(z)+' · '+ps.pctToZero+'% there';
      if($('dhZeroBar'))$('dhZeroBar').style.width=(100-Math.max(2,Math.min(100,ps.pctToZero))).toFixed(1)+'%';
    }
  }
  function fmtDur(ms){
    var m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);
    return h?h+'h '+pad(m%60)+'m':m+'m';
  }
  /* The clean clock, split so the ring can show all of it. The leading pair of
     units is the number you read at a glance; the tail is what ticks.
     Days lead as soon as there is one, and that is the point rather than a
     formatting preference: "41h 09m" beside a counter reading DAY 2 is what
     made the app look like it was rounding 1¾ days up to two. "1d 17h" cannot
     be misread that way — it says exactly how far past one day you are. */
  function splitClean(ms){
    if(!(ms>0))ms=0;
    var s=Math.floor(ms/1000), m=Math.floor(s/60), h=Math.floor(m/60), d=Math.floor(h/24);
    if(h<1)  return {big:m+'m '+pad(s%60)+'s', small:'',                     plain:m+'m'};
    if(d<1)  return {big:h+'h '+pad(m%60)+'m', small:pad(s%60)+'s',          plain:h+'h '+pad(m%60)+'m'};
    return     {big:d+'d '+(h%24)+'h',        small:pad(m%60)+'m '+pad(s%60)+'s',
                plain:d+'d '+(h%24)+'h '+pad(m%60)+'m'};
  }
  function fmtClean(ms){return splitClean(ms).plain;}
  /* What the clock is buying, counted continuously from the same instant so it
     moves with it instead of stepping once a midnight. Against the ~30/day
     baseline the rest of the app measures everything against. */
  function cleanGains(ms){
    var notTaken=Math.floor(Math.max(0,ms)/86400000*BASELINE);
    return {notTaken:notTaken,
            money:(data.costPerHit&&notTaken>0)?Math.round(notTaken*data.costPerHit):null,
            urges:(data.urges||[]).length};
  }
  /* "DAYS OFF · 2" beside a ring reading 41h was the app rounding 1¾ days up
     and calling it two. The day number itself is right and has to stay — the
     markers, the ladder and the twelve-week arc are all counted in calendar
     days and mean calendar days — so what changes is that it stops standing
     alone: the ordinal says which day you are in, and the exact elapsed sits
     next to it saying how much of it is actually behind you. */
  function zeroExact(){var aw=acuteWindow();return aw?splitClean(aw.ms).plain:null;}
  function zeroCapLabel(){
    var zs=zeroStats();
    if((countOf(todayKey)||0)>0)return 'run restarts tomorrow · '+(zs?zs.clean:0)+' banked';
    var x=zeroExact();
    if(!x)return 'and climbing';
    return x+' clean'+(zs&&zs.slips?' · '+zs.clean+' banked in total':'');
  }
  /* Both figures are counted from the last hit — this run — so they say so:
     the ladder card below reports money saved since the start, and two bare
     "saved" numbers on one screen would read as a contradiction. Urges keep
     their own chip right under the dial, so the tile isn't repeated here. */
  function gainsHTML(g){
    var t='<div class="gh-gain"><b>'+g.notTaken.toLocaleString()+'</b><span>not taken this run</span></div>';
    if(g.money!==null)t+='<div class="gh-gain"><b>$'+g.money.toLocaleString()+'</b><span>saved this run</span></div>';
    return t;
  }
  /* The stretch running right now, once it has outgrown every closed gap of
     the day — one place decides it, so no two surfaces can disagree about
     what today's longest is. .wins is false while a closed gap still leads. */
  function liveGapNow(m){
    if(!m.isToday||isZeroEra||!m.sessions.length)return null;
    var ls=m.sessions[m.sessions.length-1], from=ls[ls.length-1];
    var ms=Date.now()-from;
    if(ms<=60000)return null;
    return {ms:ms, from:from, wins:(m.gapMaxMs===null||ms>m.gapMaxMs)};
  }
  /* how far the day's longest stretch got pushed past the last logged day's
     longest — the one comparison the taper is actually about */
  function longestVsHTML(m,lean,live){
    // live: the stretch still running, when it has already outgrown every
    // closed gap of the day — then IT is the day's longest so far
    var curMs=live?live.ms:m.gapMaxMs;
    if(curMs===null||curMs===undefined)return '';
    // lean: a figure row already named the number, so lead with the verdict
    var lede=lean?'':'<b>'+fmtDur(curMs)+'</b> longest ';
    var span=live
      ?'<span class="lg-when">running since '+fmtTime(live.from)+'</span>'
      :(m.gapMax?'<span class="lg-when">'+fmtSpan(m.gapMax.from,m.gapMax.to)+'</span>':'');
    var v=m.vs, pm=v?dayMetrics(v.key):null;
    if(!pm||pm.gapMaxMs===null){
      var pd0=pm?dateOf(pm.key):null;
      return '<p class="lg-line">'+(lean?'The longest ran ':lede)+span+' — '+
        (pd0?WEEKDAYS[pd0.getDay()].slice(0,3)+'’s log has no gap to push against.'
            :'nothing logged before it to push against yet.')+'</p>';
    }
    // a zero-era day and a capped taper day are not the same kind of day —
    // one has a gap rule and the other has no rule at all. State the stretch
    // across that line; never grade it.
    if(m.isZ!==pm.isZ)
      return '<p class="lg-line">'+(lean?'The longest ran ':lede)+span+'.</p>';
    var pd=dateOf(v.key);
    // name the reference by date too when the walk-back skipped unlogged days
    var pdName=WEEKDAYS[pd.getDay()].slice(0,3)+
      (v.key===dkeyOf(addDays(m.date,-1))?'':' '+fmtShort(pd))+'’s ';
    var dMs=curMs-pm.gapMaxMs, open=m.partial||!!live;
    var good=dMs>=300000?true:dMs<=-300000?false:null;
    // a day still running hasn't fallen short of anything yet — it's chasing
    if(good===false&&open)good=null;
    var clause=dMs>=300000?'pushed <b>'+fmtDur(dMs)+' further</b> than'
      :dMs>-300000?'level with'
      :open?'<b>'+fmtDur(-dMs)+'</b> to go to match'
      :'<b>'+fmtDur(-dMs)+'</b> short of';
    var pct=Math.round(dMs/pm.gapMaxMs*100);
    return '<p class="lg-line">'+lede+span+' — '+clause+' '+pdName+fmtDur(pm.gapMaxMs)+
      (open?'':' '+dv((pct>=0?'+':'−')+Math.abs(pct)+'%',good))+'</p>';
  }
  function daySummaryHTML(key,noLine){
    var m=dayMetrics(key), sessions=m.sessions;
    if(!sessions.length)return '<p class="clk-empty">Nothing logged yet today.</p>';
    var reqH=m.reqGapH,reqMs=reqH*3600000;
    var isTod=key===todayKey;
    var h=noLine?'':daylineSVG(key);
    // the stretch running right now can already be the day's longest — settle
    // that once, so the badge, the figure and the comparison agree
    var live=liveGapNow(m), liveWins=!!live&&live.wins;
    function tHTML(t){var p=fmtTime(t).split(' ');return p[0]+'<small>'+p[1]+'</small>';}
    // gap rows come straight from the engine, so the "longest" badge lands on
    // the same stretch every other surface names
    function gapRow(g,gi){
      var isMax=gi===m.gapMaxIdx&&m.gaps.length>1&&!liveWins;
      var tail=g.on?('Overnight · from '+fmtTime(g.from)+(isTod?' last night':''))
        :(reqMs>0?'':'Between sittings');
      var short=reqMs>0&&g.ms<reqMs;
      var verdict=reqMs>0
        ?(g.ms>=reqMs?'<span class="chip sm under">'+icon('check','ic-xs')+'Held '+fmtGapH(reqH)+'</span>'
          :'<span class="chip sm over">'+(reqMs-g.ms<60000?'Just':fmtDur(reqMs-g.ms))+' short of '+fmtGapH(reqH)+'</span>')
        :'';
      return '<div class="clk-gap sgap '+(short?'short':'ok')+(isMax?' max':'')+'">'+
        '<span class="clk-rail" aria-hidden="true"></span>'+
        '<span class="clk-gd"><span class="clk-dur">'+fmtDur(g.ms)+'</span>'+
        (isMax?'<span class="chip sm acc gmax">Longest</span>':'')+verdict+
        (tail?'<span class="clk-tail">'+tail+'</span>':'')+'</span></div>';
    }
    h+='<div class="clk">';
    sessions.forEach(function(sess,si){
      // every gap that opens into this sitting — the overnight one leads the day
      m.gapSpans.forEach(function(g,gi){if(g.si===si)h+=gapRow(g,gi);});
      // one row per sitting: its first clock time, the count, and every hit's
      // raw minute in mono so no stamp hides behind a tap
      var mins=ydRaw(sess,m.penBy[si]);
      h+='<div class="clk-sit"><span class="clk-node" aria-hidden="true"></span>'+
        '<span class="clk-sd"><span class="clk-t">'+tHTML(sess[0])+
        '</span>'+
        '<span class="clk-min">'+mins+'</span></span>'+
        '<span class="clk-c">'+sess.length+'<small> hit'+(sess.length>1?'s':'')+'</small></span></div>';
    });
    // live gap since the last hit (today only)
    if(live){
      var wOpen=reqMs>0?live.ms>=reqMs:true;
      h+='<div class="clk-gap sgap live'+(liveWins?' max':'')+'"><span class="clk-rail" aria-hidden="true"></span>'+
        '<span class="clk-gd"><span class="clk-dur">'+fmtDur(live.ms)+'</span>'+
        '<span class="chip sm acc">'+(liveWins?'Longest · running':'Running')+'</span>'+
        '<span class="clk-tail">Since '+fmtTime(live.from)+
        (reqMs>0?(wOpen?' — window open, every extra minute is banked':' — window opens at '+fmtTime(new Date(live.from.getTime()+reqMs))):'')+
        '</span></span></div>';
    }
    h+='</div>';
    // gap summary — the longest leads, the average backs it up
    if(m.gaps.length||liveWins){
      h+=figsHTML([
        {v:fmtDur(liveWins?live.ms:m.gapMaxMs),l:'longest '+(isTod?'today':'that day'),
         mid:true,c:'var(--acc-t)',s:liveWins?'still running':null},
        m.gaps.length>1?{v:fmtDur(m.gapAvgMs),l:'avg gap',mid:true}:null,
        reqMs>0?{v:fmtGapH(reqH),l:'the rule',mid:true}:null
      ])+longestVsHTML(m,true,liveWins?live:null);
    }
    return h;
  }
  /* charts in a detail page draw in the first time that page is on screen
     this session; later repaints (a hit, a tick) land still. The class is
     taken off again once the entrance has played. */
  function xAnim(el,key){
    if(!el)return;
    var on=!!el.closest('.expanded')&&cvFirst('x-'+key);
    if(on){
      el.classList.add('cv-anim');
      clearTimeout(el._cvT);
      el._cvT=setTimeout(function(){el.classList.remove('cv-anim');},1800);
    }
  }
  function scoreChip(v,label){
    var c=v>=70?'under':v>=55?'atcap':'over';
    return '<span class="chip sm '+c+'"><span class="dot"></span>'+label+'</span>';
  }
  function renderXtras(){
    var tx=$('todayXtra');
    if(tx){
      var html='';
      if(isZeroEra){
        /* the ring measures the 2–3 week receptor adjustment, which is
           physiology and runs on the calendar — keying it to the clean run
           emptied it back to 1/21 after a slip on day 100, as if the whole
           adjustment had been undone. The run's story is the clean-total
           and best-run stats directly below. */
        var n=Math.max(0,zeroCalDay());
        var zs=scoreToday();
        html+=xh('The adjustment',Math.min(n,21)+' of 21 days')+
          '<div class="cv-score">'+ringSVG(n/21,n,n===1?'DAY SINCE ZERO':'DAYS SINCE ZERO','var(--sage)')+
          '<div class="cv-score-t"><p>'+
          (n>=21?'The 2–3 week adjustment window the research maps is behind you. From here it’s maintenance.'
                :'Filling the 2–3 week receptor-adjustment window the research maps. Every day counts, and it only fills.')+'</p></div></div>';
        var zst=zeroStats();
        if(zst&&zst.slips){
          html+=figsHTML([
            {v:zst.clean,l:'clean days total',c:'var(--sage)'},
            {v:zst.best,l:'best run'},
            {v:zst.slips,l:'slip day'+(zst.slips>1?'s':''),c:'var(--clay)'}
          ])+
            '<p class="chart-note">A slip dents the record — it doesn’t delete it. The clean total and best run are banked for good.</p>';
        }
        html+=contribHTML(zs.parts)+
          urgeBlockHTML()+
          checkinBlockHTML();
      }else{
        var sc=scoreToday();
        var lbl=sc.label.split(' — ')[0];
        html+=xh('Today’s taper score')+
          '<div class="cv-score">'+ringSVG(sc.total/100,sc.total,lbl.toUpperCase(),scoreColor(sc.total))+
          '<div class="cv-score-t">'+scoreChip(sc.total,lbl)+
          '<p>Scored from your own log: room under the cap, gaps held, session size, and pace against yesterday.</p></div></div>'+
          contribHTML(sc.parts);
        var pace=paceVsYesterday();
        html+=xh('Today’s pace','by '+fmtClk(new Date()))+zoomable('pace',paceChartSVG())+
          cvLegend([['line','var(--acc)','Today'],['line','var(--ghost)','Yesterday'],cap>0?['ramp','','Cap']:null]);
        if(pace){
          var pcGood=pace.t<pace.y?true:pace.t>pace.y?false:null;
          html+=pairHTML({k:'By this hour',pv:pace.y,cv:pace.t,max:cap||0,
            pt:pace.y+' yesterday',ct:pace.t+' today',good:pcGood,
            chip:dv(pcGood===null?'even':(pcGood?'▾':'▴')+Math.abs(pace.t-pace.y),pcGood)});
          if(pcGood===false)html+='<p class="chart-note">Running ahead — the delay timer is right there.</p>';
        }
        html+=urgeBlockHTML();
        if(ckActive())html+=checkinBlockHTML();
        html+=xh('Today’s sessions')+daySummaryHTML(todayKey);
      }
      tx.innerHTML=html;
      xAnim(tx,'today');
    }
    var gx=$('trendXtra');
    if(gx){
      var tp=taperProgress();
      var html2=xh('The progress')+figsHTML([
        {v:tp.cutPct+'<small>%</small>',l:'below baseline',c:'var(--sage)'},
        {v:tp.avoided,l:'hits not smoked',c:'var(--sage)'},
        {v:tp.streak,l:'day streak held'}
      ]);
      html2+=(tp.money!==null)
        ?'<p class="chart-note">≈ <strong style="color:var(--under-t)">$'+tp.money.toLocaleString()+'</strong> not spent vs the ~'+BASELINE+'/day baseline'+(data.spendPerWeek?', at about $'+data.spendPerWeek+' a week':'')+' · <button class="linklike" id="costSet">edit weekly spend</button></p>'
        :'<p class="chart-note"><button class="linklike" id="costSet">Track money saved — what did a normal week cost? →</button></p>';
      var av=avoidedChartSVG();
      if(av){
        html2+=xh('What you didn’t smoke','vs ~'+BASELINE+' a day')+zoomable('avoided',av)+
          '<p class="chart-note">vs the ~'+BASELINE+'/day baseline — and it only rises.</p>';
      }
      html2+=xh('The numbers so far')+figsHTML([
        {v:tp.tot,l:'total logged'},
        {v:tp.avgPerDay,l:'avg / day'},
        {v:tp.under+'<small>/'+tp.logged+'</small>',l:'days under cap'}
      ])+cvLink('trend','Every day vs its cap, charted','journey');
      var hits=timedHits();
      if(hits.length>=4){
        var hist=hourHist(hits);
        html2+=xh('When you smoke','4a → 4a')+zoomable('hours',hourChartSVG(hist));
        var pk=peakWindow(hist,hits.length);
        var beforeNoon=0;
        for(var i=0;i<8;i++)beforeNoon+=hist[i];
        html2+=figsHTML([
          pk?{v:pk.from+'–'+pk.to,l:'heaviest window',s:pk.share+'% of all hits',mid:true,c:'var(--accent)'}:null,
          {v:Math.round(beforeNoon/hits.length*100)+'<small>%</small>',l:'before noon',mid:true}
        ]);
      }else{
        html2+='<p class="chart-note cv-empty">Patterns — your heaviest hours, session habits, pace — appear here once a few timed hits are logged.</p>';
      }
      gx.innerHTML=html2;
      xAnim(gx,'trend');
    }
    var rx=$('recordXtra');
    if(rx){
      var ins=recordInsights();
      var pc=punchcardSVG();
      rx.innerHTML=xh('At a glance')+chipCalHTML()+
        '<p class="chart-note">Tap any day to open it.</p>'+
        (pc?xh('Every day, side by side',_pcWin)+zoomable('punch',pc)+
            cvLegend([['dot','var(--r-ember)','Hit'],['pill','var(--r-ember)','Sitting'],/var\(--over\)/.test(pc)?['dot','var(--over)','Slip after zero']:null])+
            '<p class="chart-note">Columns are days, top to bottom is 4am → 4am. Fewer dots, drifting later — that’s the shift.</p>':'')+
        sessionRhythmHTML()+
        (ins.length?xh('What stands out')+figsHTML(ins):'');
      xAnim(rx,'record');
    }
    var sx=$('stepXtra');
    if(sx){
      var tpr=taperProgress();
      var roadBlock='<p class="chart-note">Spacing lives with the record now — every gap, judged against its day’s rule, is in <strong>Day by day</strong>.</p>'+
        xh('The running schedule')+roadAheadHTML()+
        '<p class="chart-note">Dates ride on your actual progress — a held step shifts everything below it, zero day included. The milestones past zero are the research’s map, <a class="dlink" href="guide.html#withdrawal">cited here →</a></p>';
      var track=function(pct){
        return '<div class="taper-track" style="--pct:'+pct+'%" role="img" aria-label="'+pct+'% of the way to zero"><div style="width:'+pct+'%"></div><i></i></div>'+
          '<div class="tt-ends"><span>Cap '+BASE_PHASES[0].cap+'</span><span>Zero</span></div>';
      };
      if(isZeroEra){
        var nz=Math.max(0,daysFree());
        sx.innerHTML=xh('The road','complete')+track(100)+
          '<p class="chart-note">Taper complete — the cap walked '+BASE_PHASES[0].cap+' → 0 in '+tpr.totalD+' days. Day '+nz+' at zero, and the counter only climbs.</p>'+roadBlock;
      }else if(today>=schedule()[0].start){
        sx.innerHTML=xh('The road',tpr.pctToZero+'% of the way')+track(tpr.pctToZero)+
          '<p class="chart-note">Day <strong>'+tpr.dayN+' of '+tpr.totalD+'</strong> · '+tpr.pctToZero+'% of the way to zero. Today’s cap of '+cap+' is <strong>'+tpr.dropBase+'% below baseline</strong>'+(tpr.dropStart>0?' and '+tpr.dropStart+'% below where the taper started':'')+'.</p>'+roadBlock;
      }else{
        sx.innerHTML=roadBlock;
      }
      xAnim(sx,'step');
    }
  }

  /* ---- detail overlay (section pages) ----
     The tapped card morphs into the detail page (View Transitions);
     a placeholder holds its spot so the page never jumps behind it. */
  var supportsVT=typeof document.startViewTransition==='function';
  if(!supportsVT||!motionOK)document.documentElement.classList.add('no-vt');
  var detailFrom=null, detailPh=null, detailBusy=false, activeVT=null;
  /* Safari can freeze a view transition — and never settle `finished` — if the
     app is backgrounded mid-animation. That left the overlay stuck half-drawn
     with detailBusy wedged true (Back/drag dead). Run every card transition
     through here: a watchdog force-finishes it, and the visibilitychange
     handler below skips it before the page hides. */
  function runCardVT(el,doMove){
    var settled=false, watch=null;
    function settle(){
      if(settled)return;settled=true;
      if(watch){clearTimeout(watch);watch=null;}
      activeVT=null;
      el.style.viewTransitionName='';
      detailBusy=false;
    }
    el.style.viewTransitionName='card';
    var t;
    try{t=document.startViewTransition(doMove);}
    catch(e){doMove();settle();return;}
    activeVT=t;
    t.finished.finally(settle);
    watch=setTimeout(function(){
      if(typeof t.skipTransition==='function')t.skipTransition();
      settle();
    },900);
  }
  function openDetail(el,title){
    if(!el||detailBusy||$('detailBody').firstElementChild)return;
    detailBusy=true;
    detailFrom=el.parentNode;
    detailPh=document.createElement('div');
    detailPh.setAttribute('aria-hidden','true');
    detailPh.style.height=el.offsetHeight+'px';
    detailPh.style.marginBottom=getComputedStyle(el).marginBottom;
    var ov=$('detailOverlay');
    var sh=ov.querySelector('.sheet');
    function doMove(){
      ov.style.transform='';ov.style.transition='';ov.style.opacity='';
      if(sh){sh.style.transform='';sh.style.transition='';}
      detailFrom.insertBefore(detailPh,el);
      $('detailBody').appendChild(el);
      el.classList.add('expanded');
      $('detailTitle').textContent=title;
      ov.hidden=false;ov.scrollTop=0;
      document.body.style.overflow='hidden';
      // a throwing section must not escape doMove — that skipped 'show' and
      // the busy release, leaving an overlay nobody could close
      safe(renderXtras);
      safe(renderHistory); // the full record only gets built once it's on screen
      // stagger the page's content in on first open only — re-renders
      // while it sits open (logging a hit, ticking timers) stay still
      ov.classList.add('fresh');
      setTimeout(function(){ov.classList.remove('fresh');},950);
    }
    if(supportsVT&&motionOK){
      runCardVT(el,doMove);
    }else{
      doMove();
      requestAnimationFrame(function(){ov.classList.add('show');});
      setTimeout(function(){detailBusy=false;},450);
    }
  }
  function closeDetail(){
    var el=$('detailBody').firstElementChild;
    if(!el||detailBusy)return false;
    detailBusy=true;
    var ov=$('detailOverlay'), sh=ov.querySelector('.sheet');
    function doMove(){
      ov.hidden=true;ov.classList.remove('show');
      ov.style.transform='';ov.style.transition='';ov.style.opacity='';
      if(sh){sh.style.transform='';sh.style.transition='';}
      el.classList.remove('expanded');
      detailFrom.insertBefore(el,detailPh);
      if(detailPh){detailPh.remove();detailPh=null;}
      document.body.style.overflow='';
      safe(renderHistory); // back to the three visible rows
      safe(jdReposition);
    }
    if(supportsVT&&motionOK){
      runCardVT(el,doMove);
    }else{
      ov.classList.remove('show');
      setTimeout(function(){doMove();detailBusy=false;},420);
    }
    return true;
  }

  // one broken section must never blank the whole app — isolate each render
  /* ---- the story: zero-era capstone, built from the whole record ---- */
  function storyStats(){
    var sch=schedule(),start=sch[0].start,z=zeroDate();
    var t=taperProgress(),us=urgeStats(),ga=gapAnalytics(),zs=zeroStats();
    var held=0,early=0,eased=0;
    sch.forEach(function(s){held+=s.held||0;early+=s.early||0;eased+=s.eased||0;});
    return {start:start,z:z,totalD:t.totalD,
      t:t,ps:t,us:us,ga:ga,zs:zs,held:held,early:early,eased:eased,
      money:t.money};
  }
  /* the five stops of the descent, from the real schedule: day one, the
     first step down, the cap at about half, the first evening-only rung, and
     zero. Rungs a rebuild skipped have no dates and are passed over; a stop
     is reached once its date has come. */
  function jnMilestones(){
    var sch=schedule(), P=BASE_PHASES, s0=sch[0].start, c0=P[0].cap;
    var zd=isZeroEra?zeroDay():zeroDate();
    var fs=-1, hg=-1, ev=-1;
    for(var i=1;i<P.length-1;i++){
      if(!sch[i]||!sch[i].start)continue;
      if(fs<0&&P[i].cap<c0)fs=i;
      if(hg<0&&P[i].cap<=c0*0.55)hg=i;
      if(ev<0&&P[i].single)ev=i;
    }
    var out=[{t:'Day one',v:'1',d:s0,tone:'ember'}];
    if(fs>0)out.push({t:'First step',v:P[fs].capText,d:sch[fs].start,tone:'honey',sub:P[0].capText+' → '+P[fs].capText});
    if(hg>0)out.push({t:'Half gone',v:P[hg].capText,d:sch[hg].start,tone:'citrine'});
    if(ev>0)out.push({t:'Evenings',v:P[ev].capText,d:sch[ev].start,tone:'jade'});
    out.push({t:'Zero',v:'0',d:zd,tone:'zero'});
    out.forEach(function(m){m.on=m.d<=today;});
    return out;
  }
  function jnMedalSVG(m){
    var fs=String(m.v).length>2?13:m.v.length>1?17:19;
    if(!m.on)return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28.5" class="md-lock"/>'+
      '<path d="M9 47h11l5-5h9l5-5h9l5-4h4M12 53h10l5-5h9l5-4h9l5-4h2" class="md-lock-c"/>'+
      '<text x="32" y="'+(32+fs*0.36).toFixed(1)+'" text-anchor="middle" class="md-lock-t" style="font-size:'+(fs-3)+'px">'+esc(m.v)+'</text></svg>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true">'+
      '<circle cx="32" cy="34" r="29" class="md-shadow md-'+m.tone+'"/>'+
      '<circle cx="32" cy="32" r="29" class="md-disc md-'+m.tone+'"/>'+
      '<circle cx="32" cy="32" r="29" fill="url(#jnMedHi)"/>'+
      '<circle cx="32" cy="32" r="24.5" class="md-ring"/>'+
      '<path d="M8 41h12l5-6h9l5-6h9l5-5h7M8 48h14l5-6h9l5-6h9l5-5h5M10 55h14l5-6h9l5-6h9l5-5h3" class="md-contour"/>'+
      '<path d="M13 22a22 22 0 0 1 13.5-11.5" class="md-shine"/>'+
      '<text x="32" y="'+(32+fs*0.36).toFixed(1)+'" text-anchor="middle" class="md-t" style="font-size:'+fs+'px">'+esc(m.v)+'</text></svg>';
  }
  function jnMedalsHTML(ms){
    var defs='<svg width="0" height="0" class="md-defs" aria-hidden="true"><defs><radialGradient id="jnMedHi" cx="34%" cy="26%" r="78%">'+
      '<stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient></defs></svg>';
    return defs+'<div class="md-row">'+ms.map(function(m){
      var when=m.d?(dkeyOf(m.d)===todayKey?'today':fmtShort(m.d)):'—';
      return '<div class="md'+(m.on?'':' locked')+'" aria-label="'+esc(m.t+', '+(m.on?'reached ':'planned ')+when)+'">'+jnMedalSVG(m)+
        '<b>'+m.t+'</b><span>'+(m.sub&&m.on?m.sub:when)+'</span></div>';
    }).join('')+'</div>';
  }
  function renderStory(){
    var card=$('storyCard');if(!card)return;
    var start=schedule()[0].start;
    if(today<start){card.hidden=true;return;}
    card.hidden=false;
    var ms=jnMedalsHTML(jnMilestones()), got=jnMilestones().filter(function(m){return m.on;}).length;
    var share=$('btnShareStory');
    if(!isZeroEra){
      // the taper era: the stops so far, and the ones still ahead
      share.hidden=true;$('storyMsg').textContent='';
      $('storyBody').innerHTML='<div class="jn-h"><div class="jn-ht"><p class="label">The story so far</p><h3 class="st-t">Milestones</h3></div>'+
        '<span class="chip sm ghost">'+got+' of '+jnMilestones().length+'</span></div>'+ms;
      return;
    }
    share.hidden=false;
    var s=storyStats();
    function tile(v,l,f,c){return '<div class="tile"><p class="label">'+l+'</p><p class="n-lg"'+(c?' style="color:'+c+'"':'')+'>'+v+'</p>'+(f?'<p class="foot">'+f+'</p>':'')+'</div>';}
    var bits=[];
    if(s.held)bits.push(s.held+' held day'+(s.held>1?'s':''));
    if(s.eased)bits.push(s.eased+' step'+(s.eased>1?'s':'')+' eased');
    if(s.early)bits.push(s.early+' step'+(s.early>1?'s':'')+' finished early');
    $('storyBody').innerHTML=
      '<div class="st-h"><p class="label">The story</p><h3 class="st-t">From ~'+BASELINE+' a day to zero</h3>'+
      '<p class="st-sub">'+jnWk(s.start)+' '+fmtShort(s.start)+' → zero <b>'+jnWk(zeroDay())+' '+fmtShort(zeroDay())+'</b> · '+s.totalD+' days of stepping down'+
      (bits.length?' · '+bits.join(', '):'')+'</p></div>'+ms+
      '<div class="tiles three st-tiles">'+
        tile(s.ps.avoided.toLocaleString(),'Not smoked','vs ~'+BASELINE+' a day','var(--under-t)')+
        tile(s.t.tot.toLocaleString(),'Logged','honestly')+
        tile(s.us?s.us.total:0,'Urges','outlasted')+
        tile(s.zs?s.zs.clean:0,'At zero','clean days','var(--under-t)')+
        tile(s.zs?s.zs.best:0,'Best run','days in a row')+
        tile(s.t.under+'<span class="unit">/'+s.t.logged+'</span>','Under cap','days logged')+
      '</div>'+
      (s.ga?'<p class="st-note">'+(s.ga.adherence!==null?'<b>'+s.ga.adherence+'%</b> of the session gaps that had a rule met it, averaging ':'Session gaps averaged ')+
        '<b>'+fmtDur(s.ga.avg*3600000)+'</b> apart'+(s.ga.widening?' — widening the whole way, exactly as designed':'')+'.</p>':'')+
      (s.money!==null?'<p class="st-note">≈ <b class="jn-t-under">$'+s.money.toLocaleString()+'</b> not spent.</p>':'');
  }
  function storyText(){
    var s=storyStats(),L=[];
    L.push('The taper, in numbers —');
    L.push('Started '+fmtShort(s.start)+' at ~'+BASELINE+' hits a day. Reached zero '+fmtShort(s.z)+' ('+s.totalD+' days).');
    L.push(s.ps.avoided+' hits not smoked vs baseline · '+s.t.tot+' logged honestly · '+(s.us?s.us.total:0)+' urges outlasted with the 20-minute rule.');
    if(s.zs)L.push(s.zs.clean+' day'+(s.zs.clean===1?'':'s')+' at zero'+(s.zs.best>1?' (best run '+s.zs.best+')':'')+' — and the counter only climbs.');
    if(s.money!==null)L.push('About $'+s.money.toLocaleString()+' not spent.');
    return L.join('\n');
  }

  /* live one-line summary on the step-down fold header */
  function renderFoldSums(){
    var el=$('planSegLive');if(!el)return;
    var t=taperProgress(), start=schedule()[0].start;
    if(today<start)el.textContent='Starts '+fmtShort(start)+' · zero '+fmtShort(zeroDate());
    else if(isZeroEra)el.textContent='Day '+Math.max(0,daysFree())+' at zero · the descent, kept';
    else el.textContent='Cap '+phase.capText+
      (phase.single?' · evening only':spacingHNow()>0?' · '+fmtGapH(spacingHNow())+' gaps':'')+
      ' · zero '+fmtShort(zeroDate())+' · day '+t.dayN+' of '+t.totalD;
  }

  /* ---- after zero: the ladder ---- */
  /* The ascending bars are the real ladder values: cmValueOn(n) for each
     banked day of the run (the weekly bonus shown as its own hatched bar,
     not a spike), today outlined because it is pending, tomorrow a ghost.
     Every number is cmLadder()'s — nothing here re-walks the record. */
  function cmBase(n){return n<=0?0:cmValueOn(n)-(n%CM_EVERY===0?CM_BONUS:0);}
  function renderLadder(){
    var card=$('cmCard');if(!card)return;
    var L=cmLadder();
    if(!L||!isZeroEra){card.hidden=true;return;}
    card.hidden=false;
    var fs=$('cmFoldSum');if(fs)fs.textContent=money(L.earned)+' banked';
    var chip=$('cmChip');
    chip.hidden=!L.displayRun;
    // a slip today ends the run: the chip says so in ink, not in the accent
    chip.className='chip sm '+(L.todayClean?'acc':'ghost');
    chip.textContent=L.todayClean?L.displayRun+' day'+(L.displayRun===1?'':'s')+' running'
      :L.displayRun+'-day run · ended today';
    // today is in progress, so its value is pending, not earned — it banks
    // tomorrow if the day holds. Naming it "earned today" is what let a
    // morning claim precede an evening slip.
    $('cmVal').textContent=money(L.todayClean?L.pending:cmValueOn(1));
    $('cmLbl').textContent=L.todayClean?'pending today':'tomorrow, day one';
    $('cmSub').innerHTML=L.todayClean
      ?'Banks tomorrow if it holds · then <b>'+money(L.next)+'</b>'
      :'A clean day tomorrow starts the ladder again. Nothing banked is lost.';
    /* the bars: up to 12 banked days of this run, then today, tomorrow and
       the next bonus. Heights share one scale so the climb is honest. */
    var run=L.run, show=Math.min(run,12), first=run-show+1, bars=[], i;
    for(i=first;i<=run;i++)bars.push({v:cmBase(i),c:'bk',t:'Day '+i+' · '+money(cmValueOn(i))+' banked'});
    var tN=L.todayClean?run+1:0;
    if(L.todayClean)bars.push({v:cmBase(tN),c:'td',t:'Today · '+money(L.pending)+' pending'});
    else bars.push({v:0,c:'sl',t:'Today · slip — the run restarts tomorrow'});
    var nN=L.todayClean?run+2:1;
    bars.push({v:cmBase(nN),c:'nx',t:'Tomorrow · '+money(L.next)});
    // a short run leaves room: the days after tomorrow, ghosted, so the
    // climb ahead reads at the same scale as the climb behind
    for(var fN=nN+1;bars.length<14;fN++)bars.push({v:cmBase(fN),c:'fu',t:'Day '+fN+' · '+money(cmValueOn(fN))});
    var bonusIn=L.todayClean?L.toBonus:CM_EVERY;
    bars.push({v:0,c:'bo',t:'+'+money(CM_BONUS)+' bonus'+(bonusIn?' in '+bonusIn+' day'+(bonusIn===1?'':'s'):'')});
    var mx=0;bars.forEach(function(b){if(b.v>mx)mx=b.v;});
    mx=mx||1;
    $('cmBars').innerHTML=bars.map(function(b){
      var h=b.c==='bo'?100:b.c==='sl'?10:Math.max(12,Math.round(b.v/mx*100));
      return '<i class="'+b.c+'" style="height:'+h+'%" title="'+esc(b.t)+'">'+
        (b.c==='bo'?'<em>+'+money(CM_BONUS)+'</em>':b.c==='sl'?'<em>slip</em>':'')+'</i>';
    }).join('');
    $('cmAx').innerHTML='<span>'+(show?show+(run>show?' of '+run:'')+' banked day'+(run===1?'':'s'):'No banked days this run')+'</span>'+
      '<span>'+(L.todayClean?'today':'slip today')+' · tomorrow '+money(L.next)+'</span>';
    var figs=[];
    figs.push('<div><span class="n-md">'+money(L.owed)+'</span><span>banked'+(L.claimed?', unclaimed':'')+'</span></div>');
    if(L.funded)figs.push('<div><span class="n-md">~'+money(L.funded)+'</span><span>saved so far</span></div>');
    if(L.unaccounted>0)figs.push('<div><span class="n-md">'+L.unaccounted+'</span><span>day'+(L.unaccounted===1?'':'s')+' unpaid</span></div>');
    else figs.push('<div><span class="n-md">'+(bonusIn||CM_EVERY)+'<span class="unit">d</span></span><span>to the '+money(CM_BONUS)+' bonus</span></div>');
    $('cmFigs').innerHTML=figs.join('');
    var bits=[];
    if(L.todayClean&&L.toBonus&&L.unaccounted>0)bits.push(money(CM_BONUS)+' bonus in '+L.toBonus+' day'+(L.toBonus===1?'':'s'));
    if(L.unaccounted>0)bits.push(L.unaccounted+' day'+(L.unaccounted===1?'':'s')+' not accounted for — the app wasn’t opened, so they don’t pay');
    $('cmNote').textContent=bits.join(' · ')||'Each consecutive clean day pays more than the last. A slip resets the level, never the record.';
  }
  function money(v){
    v=Math.round(v*100)/100;
    return '$'+(v%1?v.toFixed(2):String(v));
  }

  /* ---- after zero: the whole program, on the Plan tab ---- */
  function renderAfter(){
    /* the After-zero pane and its segment appear together: a segment that
       leads to an empty pane is a worse lie than no segment at all */
    var seg=planSegBtn('after');if(!seg)return;
    if(!isZeroEra){
      seg.hidden=true;
      if(planPane==='after')setPlanPane('today');
      return;
    }
    seg.hidden=false;
    var n=zeroCalDay(), zp=zeroPhaseFor(n), cw=Math.ceil(n/7), np=(data.plans||[]).length;
    // header: which of the twelve weeks this is, and what it is for
    var head='';
    if(zp){
      head='<div class="zp-top"><div><div class="label">Week <b>'+cw+'</b> of 12 · day '+n+'</div>'+
        '<p class="zp-t">'+zp.t+'</p></div><span class="chip sm acc">'+(84-n>0?(84-n)+' days to go':'last day')+'</span></div>'+
        '<p class="zp-f">'+zp.f+'</p><div class="zp-bar" role="img" aria-label="Week '+cw+' of 12">';
      for(var w=1;w<=12;w++)head+='<span class="zp-seg'+(w<cw?' on':w===cw?' now':'')+'"></span>';
      head+='</div><div class="zp-ph">'+ZERO_PHASES.map(function(p){
        var on=n>=p.d1&&n<=p.d2;
        return '<span class="'+(on?'on':'')+'" style="flex:'+Math.round((p.d2-p.d1+1)/7)+'">'+p.t.replace(/^The /,'')+'</span>';
      }).join('')+'</div>'+
        '<p class="zp-n">Twelve weeks — the span the relapse data actually covers.</p>';
    }else{
      head='<div class="zp-top"><div><div class="label">Day '+n+' since zero</div><p class="zp-t">Graduated</p></div>'+
        '<span class="chip sm clean">'+icon('medal')+'12 weeks done</span></div>'+
        '<p class="zp-f">Past the twelve weeks the risk data maps. The plans and the ladder keep running — they just stop being a program.</p>';
    }
    $('zpHead').innerHTML=head;
    renderPlanList();
    renderCmBox();
  }

  function renderPlanList(){
    var box=$('planList'),html='';
    // a half-typed plan survives the app being backgrounded and brought back
    var ed0=$('plEdit');
    if(ed0&&!ed0.hidden&&(($('plCue')||{}).value||($('plThen')||{}).value))return;
    (data.plans||[]).forEach(function(p,i){
      html+='<div class="pl-row"><span class="pl-k"><span class="pl-if">If</span> '+esc(p.cue)+
        ', <span class="pl-then">then</span> '+esc(p.then)+'</span>'+
        '<button class="pl-act warn" data-pl="del" data-i="'+i+'" aria-label="Remove this plan">'+icon('close','ic-sm')+'</button></div>';
    });
    var sug=planSuggestions();
    sug.forEach(function(b){
      html+='<div class="pl-row pl-sug"><span class="pl-k"><b>'+bandLabel(b)+'</b> · <span class="pl-share">'+b.share+'%</span> of everything you logged landed in this window. <span class="pl-if">If</span> it\'s '+bandLabel(b)+
        ', <span class="pl-then">then</span> …</span>'+
        '<button class="pl-act" data-pl="add" data-b="'+b.h1+'-'+b.h2+'" data-l="'+esc(bandLabel(b))+'">Write it</button></div>';
    });
    if(!html)html='<p class="sc-sum">No plans yet, and not enough logged hits to suggest cue windows from your own record. Add one by hand below.</p>';
    html+='<div class="pl-edit" id="plEdit" hidden>'+
      '<input id="plCue" aria-label="If — the cue: a time, a place, a feeling" placeholder="If … (a time, a place, a feeling)">'+
      '<input id="plThen" aria-label="Then — one concrete thing to do instead" placeholder="then … (one concrete thing)">'+
      '<button class="btn sm acc pl-save" data-pl="save">Save</button></div>'+
      '<div class="sc-hand"><button class="btn sm ghost" data-pl="new">'+icon('plus')+'Add a plan by hand</button></div>'+
      '<p class="sc-note">The effect comes from the cue being specific. "If I feel like it" is not a cue; "if it\'s 4pm and I\'ve just closed the laptop" is.</p>';
    box.innerHTML=html;
  }

  function renderCmBox(){
    var box=$('cmBox'),L=cmLadder();
    if(!L){
      box.innerHTML='<p class="sc-sum">The ladder starts on zero day.</p>';
      return;
    }
    var rows='';
    function r(k,v,cls){return '<div class="lb-row'+(cls?' '+cls:'')+'"><span class="lb-k">'+k+'</span><span class="lb-v">'+v+'</span></div>';}
    var tiles='<div class="lb-tiles"><div class="lb-tile"><span class="label">Current run</span><span class="n-lg">'+L.displayRun+'<span class="unit"> day'+(L.displayRun===1?'':'s')+'</span></span>'+
        '<span class="lb-f">'+(L.todayClean?money(L.pending)+' pending today':'—')+'</span></div>'+
      '<div class="lb-tile"><span class="label">Banked, unclaimed</span><span class="n-lg">'+money(L.owed)+'</span>'+
        '<span class="lb-f">tomorrow pays '+money(L.next)+'</span></div></div>';
    rows+=r('Earned since zero <span class="lb-s">settled days</span>',money(L.earned));
    rows+=r('Claimed',money(L.claimed));
    rows+=r('<b>Banked, unclaimed</b>',money(L.owed));
    /* An unopened day does not just go unpaid — it BREAKS the run, which is
       why this card can read "1 day running" beside a header saying 95 days
       off. The rule is defensible (the voucher trials counted a missed screen
       as a positive), but a number that contradicts the one above it without
       explanation is a number people stop trusting, so it is stated here. */
    if(L.unaccounted)rows+=r('Days not accounted for <span class="lb-s">app not opened — unpaid, and each one restarts the run</span>',String(L.unaccounted),'warn');
    if(L.resets)rows+=r('Resets so far',String(L.resets));
    box.innerHTML=tiles+'<div class="lb-rows">'+rows+'</div>'+
      '<div class="sc-hand">'+(L.owed>0?'<button class="btn sm acc pri" data-cm="claim">'+icon('coin')+'Claim '+money(L.owed)+'</button>':'')+
      '<button class="btn sm ghost" data-cm="who">'+(data.cm.who?'Verifier: '+esc(data.cm.who):'Name a verifier')+'</button></div>'+
      (L.unaccounted?'<p class="sc-note"><b>Why the run here can trail the days-off counter.</b> This ladder pays only days it witnessed — a day the app never opened is not evidence of anything, so it goes unpaid <em>and</em> restarts the level, the same way a missed urine screen counted as a positive in the trials this is modelled on. The days-off counter above is a different measure and keeps every one of them. Opening the app is what witnesses a day; a nightly check-in does it too.</p>':'')+
      '<p class="sc-note">Escalating reinforcement with a reset on lapse is the schedule the contingency-management trials used, and it is the best-evidenced treatment for cannabis use disorder. One difference matters and is worth saying plainly: those trials verified abstinence with urine screens. A ladder you pay yourself on your own word is the weak form. Naming someone who holds the money and asks makes it closer to the thing that was actually tested.</p>';
  }

  /* ================= pills (owner PL) =================
     A dose log beside the taper, and all of it is pressing. Every pill is a
     button under the day's box; a press logs a dose at this minute and it
     lands on the box's timeline. Logging never asks for a time: a dose
     logged late is pressed now, then opened on the timeline and put right
     there — its time set on the clock or walked back with −5m / −15m / −1h,
     its mg picked from the strengths.
     The main pills are built in (PILL_MAIN, seeded by normData) and
     supplements are pressed off a list (PILL_SUPPS) — names only. The app
     still never proposes a dose or a spacing.
     Each pill carries the mg it is at right now, set on the mg sheet: a
     ruler to drag, − and + for one step. A press logs at that mg and the
     dose keeps it, so going down reads straight off the log.
     Nothing here reaches the schedule engine and the engine reaches nothing
     here — logging a dose saves and repaints this view alone.
     Pills keep the calendar's day, midnight to midnight — not the 4am day
     the taper files by. What is being watched here is the load per day, and
     a day's load is the date's: a dose at 1am belongs to the day that has
     just begun. */
  var PILL_GAPS=[1,2,3,4,5,6,8,10,12,24];
  /* what has to survive a repaint: the open panel, the form being filled in,
     whether the supplement list is open, which zoom the card is at (view:
     'day' or 'week'), and which day it is reading — the week (wk back from
     this one) and the day in it (null is the newest). vd is how many days
     Valium, day by day reaches back (0 is the first seven).
     panel is {kind:'early',id} or {kind:'dose',id,t}. The mg sheet keeps its
     own state in pillSh. */
  var pillUI={panel:null,edit:null,adding:false,draft:{},msg:'',pick:false,view:'day',wk:0,day:null,vd:0};
  var pillNewT=null,pillNewId=null;   // the dose just logged, so its check and its chip pop in once
  function pillsOn(){return data.pills.list.filter(function(p){return !p.off;});}
  function pillOf(id){
    var l=data.pills.list;
    for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];
    return null;
  }
  /* the pills' own day: the date on the calendar. `today` and `todayKey`
     are the taper's (they turn over at 4am) and are not read in here. */
  function pillDay(ms){return dkeyOf(new Date(ms));}
  function pillToday(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate());}
  function pillTodayKey(){return dkeyOf(new Date());}
  function pillYdayKey(){return dkeyOf(addDays(pillToday(),-1));}
  // one pill's doses as ms, oldest first (the log is kept sorted)
  function pillTimes(id){
    var o=[];
    data.pills.log.forEach(function(x){if(x.id===id)o.push(Date.parse(x.t));});
    return o;
  }
  /* ---- a press near the hour lands on the hour ----
     A dose pressed within five minutes either side of the hour — 12:55 to
     1:05 by the clock — is logged at the hour itself, 1:00 PM; anywhere
     else it keeps the moment it was pressed. It never crosses midnight:
     from 11:55 PM it stays where it was pressed, so a dose is never moved
     onto the next day's load. Before the hour that puts the dose a few
     minutes ahead of now, so the views take "now" as up to five minutes on
     (pillSeen) — nothing else can stamp a dose ahead, since an entry's time
     set by hand still has to have passed. Only a press snaps (and, once,
     the doses already on the log from the day it came in — normData).
     PILL_SNAP is set up with PILL_SEED, since normData runs before here. */
  function pillSnap(ts){
    var d=new Date(ts),m=d.getMinutes(),h=d.getHours();
    if(m<=PILL_SNAP)return new Date(d.getFullYear(),d.getMonth(),d.getDate(),h).getTime();
    if(m>=60-PILL_SNAP&&h<23)return new Date(d.getFullYear(),d.getMonth(),d.getDate(),h+1).getTime();
    return ts;
  }
  // the latest a logged dose can be stamped: a press before the hour lands on it
  function pillSeen(){return Date.now()+PILL_SNAP*60000;}
  function pillLast(id){
    var ts=pillTimes(id),now=pillSeen(),l=null;
    for(var i=0;i<ts.length;i++)if(ts[i]<=now)l=ts[i];
    return l;
  }
  function fmtMg(v){return String(+(+v).toFixed(3));}
  // how many of a pill one dose with no mg was: "×2", "×½"; nothing for a plain one
  function pillCountTxt(x){return x.mg||!x.n?'':'×'+(x.n===0.5?'½':fmtMg(x.n));}
  // what the pill is at: its mg, or a dose typed in before there was an mg
  function pillDoseTxt(p){return p.mg?fmtMg(p.mg)+' mg':(p.dose||'');}
  // the built-in pill this one is — by id, or by a name typed in by hand
  function pillKind(p){
    var n=p.name.toLowerCase(),hit=null;
    PILL_MAIN.forEach(function(m){
      if(!hit&&(m.id===p.id||m.keys.some(function(k){return n.indexOf(k)>=0;})))hit=m;
    });
    return hit;
  }
  // the strengths it is made in; empty for a pill the app doesn't know
  function pillMgs(p){var m=pillKind(p);return m?m.mgs:[];}
  /* the ruler's tick size for a pill: the one picked on the sheet, else the
     built-in pill's, else 1 mg (25 for a supplement) */
  function pillStepDef(p){
    var m=pillKind(p);
    return m?m.st:(p.k==='s'?25:1);
  }
  function pillStepOf(p){return p.st||pillStepDef(p);}
  function pillMeta(p){
    var b=[],d=pillDoseTxt(p);
    if(d)b.push(esc(d));
    if(p.gapH)b.push(fmtGapH(p.gapH)+' apart');
    return b.join(' · ');
  }
  // a tile's one line: "3h 04m ago", "2d 5h ago", "Just now"
  function pillAgo(last){
    if(last===null)return 'No doses yet';
    var ms=Date.now()-last,m=Math.max(0,Math.floor(ms/60000));
    if(m<1)return 'Just now';
    var h=Math.floor(m/60),d=Math.floor(h/24);
    return (d?d+'d '+(h%24)+'h':fmtDur(ms))+' ago';
  }
  function pillWhenFull(ms){
    var d=new Date(ms),k=pillDay(ms);
    return (k===pillTodayKey()?'Today':k===pillYdayKey()?'Yesterday':WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d))+', '+fmtTime(d);
  }
  // how far into the spacing the person set; null when none is set
  function pillGapState(p,last){
    if(!p||!p.gapH||last===null)return null;
    var need=p.gapH*3600000,since=Date.now()-last;
    return {pct:Math.max(0,Math.min(100,since/need*100)),clear:since>=need,at:last+need};
  }
  function pillGapHTML(p,gs){
    return '<span class="px-gap'+(gs.clear?' clear':'')+'" data-pv="gap">'+
      (gs.clear?fmtGapH(p.gapH)+' have passed':'Clear at '+fmtTime(new Date(gs.at)))+
      '<span class="px-bar" aria-hidden="true"><i style="width:'+gs.pct.toFixed(1)+'%"></i></span></span>';
  }
  // the mg a pill is at, as the button that opens the sheet
  function pillMgHTML(p,act){
    var d=pillDoseTxt(p),id=esc(p.id);
    if(!d)return '<button class="px-mg unset" data-pact="'+act+'" data-id="'+id+'" aria-label="Set the mg for '+esc(p.name)+'">'+icon('plus')+'Set mg</button>';
    return '<button class="px-mg" data-pact="'+act+'" data-id="'+id+'" aria-label="'+esc(p.name)+' is at '+esc(d)+'. Press to change it.">'+
      (p.mg?fmtMg(p.mg)+'<small>mg</small>':esc(d))+icon('chev')+'</button>';
  }
  // the supplements not on the row yet
  function pillPickList(){
    var on={};
    pillsOn().forEach(function(p){on[p.name.toLowerCase()]=1;});
    return PILL_SUPPS.filter(function(nm){return !on[nm.toLowerCase()];});
  }
  function pillAskHTML(p){
    var pn=pillUI.panel;
    if(!pn||pn.kind!=='early'||pn.id!==p.id||p.off)return '';
    var last=pillLast(p.id);
    if(last===null)return '';
    /* a check, not a gate: neither answer is the lit one, because the app
       has no business leaning either way on a dose */
    var el=Date.now()-last;
    return '<div class="px-in" role="group" aria-label="Log a dose inside your spacing?">'+
      '<p><b>'+esc(p.name)+'</b> — it’s been <b>'+(el<60000?'under a minute':fmtDur(el))+'</b> since the last one, and you set <b>'+fmtGapH(p.gapH)+'</b> between doses. Log another now?</p>'+
      '<div class="btn-row"><button class="btn" data-pact="takeyes" data-id="'+esc(p.id)+'">Log it anyway</button>'+
      '<button class="btn ghost" data-pact="close">Not now</button></div></div>';
  }
  /* ---- the card: a box for the day, and under it the pills to press ----
     The box is the day's intake as one timeline — every pill together, in
     the order it was taken: the clock time, a node on the rail, what it was
     and its mg, and where the same pill was taken earlier that day, how
     long after. Nothing in it waits behind a press: the whole day is there
     to read. Pressing an entry opens it in place, to set its time and its
     mg or take it off.
     The pills themselves are not in the box. They sit under it as buttons —
     a press logs that pill at this minute and it lands on the timeline.
     Week is the other zoom of the same card: a row a pill against seven
     days, each cell the day's mg, and a press on a day opens it. */
  var PILL_WK=7;
  function pillWeekKeys(){
    var end=addDays(pillToday(),-PILL_WK*pillUI.wk),o=[];
    for(var i=PILL_WK-1;i>=0;i--)o.push(dkeyOf(addDays(end,-i)));
    return o;
  }
  // the week's doses filed by day, then by pill; `older` says there is a week before it
  function pillWeekMap(keys){
    var first=keys[0],last=keys[keys.length-1],by=Object.create(null),older=false,now=pillSeen();
    data.pills.log.forEach(function(x){
      var t=Date.parse(x.t);if(t>now)return;
      var k=pillDay(t);
      if(k<first){older=true;return;}
      if(k>last)return;
      var d=by[k];
      if(!d){d=by[k]=Object.create(null);d.n=0;}
      (d[x.id]||(d[x.id]=[])).push({t:t,mg:x.mg,n:x.n});d.n++;
    });
    return {by:by,older:older};
  }
  function pillDayName(k){
    var d=dateOf(k);
    return k===pillTodayKey()?'Today':k===pillYdayKey()?'Yesterday':WEEKDAYS[d.getDay()]+', '+fmtShort(d);
  }
  function pillDosesTxt(n){return n+' dose'+(n===1?'':'s');}

  /* ---- the watched pill: Valium ----
     What all of this is for is the benzo load per day, so the one benzo on
     the board gets a card of its own over the day's box. On the left, what
     it has come to today in mg, with yesterday's under it — the date's
     load, midnight to midnight. On the right, a clock that has been running
     since its last dose, to the second, restarting when the next one is
     logged. On the timeline its gaps always show, the overnight one too. */
  var PILL_TIMER='rx-valium';
  /* the goal between its doses: six hours, his own (Nov 21) — "a rough goal
     or time to reach before the next dose". It is a mark to aim at and
     never a gate: nothing asks or blocks on it. A spacing he sets on the
     pill himself (gapH, under Your pills) takes its place. */
  var PILL_GOAL_H=6;
  function pillGoalH(p){return p.gapH||PILL_GOAL_H;}
  // "7:00 PM", with the day where it is not today's
  function pillAtTxt(ms){
    var k=pillDay(ms),d=new Date(ms);
    return (k===pillTodayKey()?'':k===pillYdayKey()?'yesterday ':k===dkeyOf(addDays(pillToday(),1))?'tomorrow ':WEEKDAYS[d.getDay()].slice(0,3)+' ')+fmtTime(d);
  }
  function pillGoalHTML(last,G){
    var need=G*3600000,since=Date.now()-last,ok=since>=need;
    return {ok:ok,h:(ok?fmtGapH(G)+' reached at '+pillAtTxt(last+need):'Goal <b>'+fmtGapH(G)+'</b> between doses — at <b>'+pillAtTxt(last+need)+'</b>')+
      '<span class="px-bar" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,since/need*100)).toFixed(1)+'%"></i></span>'};
  }
  function pillTimerPill(){
    var hit=null;
    pillsOn().forEach(function(p){var k=pillKind(p);if(!hit&&k&&k.id===PILL_TIMER)hit=p;});
    return hit;
  }
  // the dose of a pill before a given moment, as ms, or null
  function pillPrevAt(id,t){
    var l=data.pills.log,o=null;
    for(var i=0;i<l.length;i++){
      if(l[i].id!==id)continue;
      var u=Date.parse(l[i].t);
      if(u>=t)break;
      o=u;
    }
    return o;
  }
  /* "2h 05m 34s", the seconds held back; once there is a day it leads and
     the seconds go — a clock that long is not read to the second */
  function pillTimerTxt(ms){
    /* a press just before the hour is logged on the hour (pillSnap), so for
       up to PILL_SNAP minutes the last dose is still ahead: count down to it
       rather than sit at 0s, then count up from it */
    if(ms<0){
      var r=Math.ceil(-ms/1000),rm=Math.floor(r/60);
      return '<i><small>in</small> '+(rm?rm+'<small>m</small> '+pad(r%60):r%60)+'<small>s</small></i>';
    }
    var s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    if(d)return d+'<small>d</small> '+h+'<small>h</small> '+pad(m)+'<small>m</small>';
    return (h?h+'<small>h</small> ':'')+(h||m?(h?pad(m):m)+'<small>m</small> ':'')+'<i>'+(h||m?pad(s%60):s%60)+'<small>s</small></i>';
  }
  // what a pill came to on one date: its mg where every dose has one, and how many doses
  function pillLoad(id,k){
    var L={n:0,mg:0,all:true},now=pillSeen();
    data.pills.log.forEach(function(x){
      if(x.id!==id)return;
      var t=Date.parse(x.t);
      if(t>now||pillDay(t)!==k)return;
      L.n++;
      if(x.mg)L.mg+=x.mg;else L.all=false;
    });
    return L;
  }
  function pillTimerHTML(){
    var p=pillTimerPill(),last=p?pillLast(p.id):null;
    if(last===null)return '';
    var pl=data.pills.plan,T=pillLoad(p.id,pillTodayKey()),Y=pillLoad(p.id,pillYdayKey()),G=pillGoalH(p),g=pillGoalHTML(last,G);
    function fig(L){return L.all?fmtMg(L.mg)+'<small>mg</small>':L.n+'<small>'+(L.n===1?'dose':'doses')+'</small>';}
    return '<div class="px-tmc"><span class="px-tml">'+pillDot(p)+esc(p.name)+' today</span>'+
        '<span class="px-tmv">'+(T.n?fig(T):'0<small>'+(p.mg?'mg':'doses')+'</small>')+'</span>'+
        '<span class="px-tms">'+(Y.n?'yesterday '+(Y.all?fmtMg(Y.mg)+' mg':pillDosesTxt(Y.n)):'none yesterday')+'</span>'+
        (pl&&pl.cuts[0].d<=pillTodayKey()&&planPill()===p?'<span class="px-tms">plan '+fmtMg(planAt(pillTodayKey()))+' mg</span>':'')+'</div>'+
      '<div class="px-tmc"><span class="px-tml">Since the last one</span>'+
        '<span class="px-tmv" id="pillTmV" role="timer" data-t="'+last+'">'+pillTimerTxt(Date.now()-last)+'</span>'+
        '<span class="px-tms">'+esc(pillWhenFull(last))+'</span></div>'+
      '<div class="px-tg'+(g.ok?' clear':'')+'" id="pillTmG" data-h="'+G+'">'+g.h+'</div>';
  }
  // the timer's own tick, to the second — only while it is on screen
  setInterval(function(){
    if(document.body.dataset.view!=='pills'||document.hidden)return;
    var el=$('pillTmV');
    if(!el)return;
    el.innerHTML=pillTimerTxt(Date.now()-(+el.dataset.t));
    var ge=$('pillTmG');
    if(ge){
      var g=pillGoalHTML(+el.dataset.t,+ge.dataset.h);
      if(g.h!==ge.dataset.s){ge.dataset.s=g.h;ge.innerHTML=g.h;ge.classList.toggle('clear',g.ok);}
    }
  },1000);

  /* ---- Valium, day by day ----
     The watched pill's load a day, newest first, in a card of its own under
     the pills to press: the day, a bar in the pill's colour, the day's mg,
     and how far it moved from the day before. Today is still going, so it
     reads "so far" and is not set against anything: its bar against
     yesterday's says where it stands, and a number set against yesterday's
     whole (or yesterday by this hour) argued with the card over the box.
     A change is an arrow and an amount and never wears a verdict colour:
     the app has no business saying a dose went the right way.
     A day with nothing logged reads "none" and is not compared, either way —
     an empty day is likelier unlogged than taken at zero. A day's figure is
     its mg where every dose has one, and its count of doses where one
     doesn't; the two are never set against each other.
     Seven days, back to the first dose; Earlier days adds seven at a time. */
  var PILL_VD=7,pillDaysDrawn='';
  function pillDaysHTML(){
    var p=pillTimerPill();if(!p)return '';
    var ts=pillTimes(p.id),now=pillSeen(),first=null;
    if(!ts.length||ts[0]>now)return '';
    first=pillDay(ts[0]);
    var t0=pillToday(),todayKey=pillTodayKey(),want=Math.max(PILL_VD,pillUI.vd||0),days=[],more=false;
    // one day past the last row shown, so the oldest row has a day to be set against
    for(var j=0;j<=want;j++){
      var k=dkeyOf(addDays(t0,-j));
      if(k<first)break;
      if(j===want){more=true;days.push({k:k,L:pillLoad(p.id,k)});break;}
      days.push({k:k,L:pillLoad(p.id,k)});
    }
    var shown=more?days.slice(0,-1):days,by=Object.create(null),max=0;
    // each day's doses, and the biggest single one shown — a dot is sized against it
    data.pills.log.forEach(function(x){
      if(x.id!==p.id)return;
      var t=Date.parse(x.t);if(t>now)return;
      var k=pillDay(t);(by[k]||(by[k]=[])).push({t:t,mg:x.mg||0});
    });
    shown.forEach(function(d){(by[d.k]||[]).forEach(function(x){if(x.mg>max)max=x.mg;});});
    function at(t,k){return Math.max(0,Math.min(100,(t-dateOf(k).getTime())/864000)).toFixed(1);}
    var last=pillLast(p.id),G=pillGoalH(p),due=last===null?null:last+G*3600000,ring=false;
    function delta(a,b){
      // rounded as fmtMg shows it: 0.1+0.2 against 0.3 is not "▴0"
      if(a.all&&b.all)return {d:+(a.mg-b.mg).toFixed(3),mg:true};
      if(!a.all&&!b.all)return {d:a.n-b.n,mg:false};
      return null;
    }
    var rows=shown.map(function(d,i){
      var L=d.L,isT=d.k===todayKey,prev=days[i+1],c=null,dt=dateOf(d.k);
      if(!isT&&L.n&&prev&&prev.L.n)c=delta(L,prev.L);
      var name=isT?'Today':WEEKDAYS[dt.getDay()].slice(0,3)+' '+dt.getDate();
      var fig=L.n?(L.all?fmtMg(L.mg)+'<small>mg</small>':L.n+'<small>'+(L.n===1?'dose':'doses')+'</small>'):(isT?'none yet':'none');
      var ds=by[d.k]||[];
      var marks=ds.map(function(x){
        return '<i class="px-vk" style="left:'+at(x.t,d.k)+'%'+(max&&x.mg?';--z:'+(6+5*x.mg/max).toFixed(1)+'px':'')+'"></i>';
      }).join('');
      if(isT){
        marks+='<i class="px-vq" style="left:'+at(Date.now(),d.k)+'%"></i>';
        // where the goal lands, while it is still ahead and still today
        if(due!==null&&due>Date.now()&&pillDay(due)===d.k){ring=true;marks+='<i class="px-vk g" style="left:'+at(due,d.k)+'%"></i>';}
      }
      var times=ds.length?', at '+ds.map(function(x){return fmtTime(new Date(x.t));}).join(', '):'';
      var cx='',cs='';
      if(c){
        var amt=c.mg?fmtMg(Math.abs(c.d)):Math.abs(c.d);
        cx=c.d?dv((c.d<0?'▾':'▴')+amt,null):dv('same',null);
        cs=c.d?', '+amt+(c.mg?' mg':c.d===1||c.d===-1?' dose':' doses')+(c.d<0?' less':' more')+' than the day before':', the same as the day before';
      }
      else if(isT&&L.n)cx='<span class="px-vs">so far</span>';
      return '<div class="px-vr'+(isT?' now':'')+'" role="listitem" aria-label="'+esc(pillDayName(d.k))+': '+
          (L.n?(L.all?fmtMg(L.mg)+' mg':pillDosesTxt(L.n)):'none logged')+(isT&&L.n?' so far':'')+times+cs+'">'+
        '<span class="px-vn">'+name+'</span>'+
        '<span class="px-vb" aria-hidden="true">'+marks+'</span>'+
        '<span class="px-vm'+(L.n?'':' z')+'" aria-hidden="true">'+fig+'</span>'+
        '<span class="px-vx" aria-hidden="true">'+cx+'</span></div>';
    }).join('');
    var btns=(more?'<button class="btn sm ghost" data-pact="vdmore">Earlier days</button>':'')+
      (want>PILL_VD?'<button class="btn sm ghost" data-pact="vdless">Last '+PILL_VD+' days</button>':'');
    return '<p class="px-vdh">'+pillDot(p)+esc(p.name)+', day by day</p>'+
      '<div class="px-vl" role="list" style="--c:var(--pc-'+pillHue(p)+')">'+
        '<div class="px-vr ax" aria-hidden="true"><span></span><span class="px-va">'+
          ['12a','6a','12p','6p','12a'].map(function(l,i){return '<i style="left:'+i*25+'%">'+l+'</i>';}).join('')+'</span><span></span><span></span></div>'+
        rows+'</div>'+
      '<p class="px-wlg"><i class="d" style="background:var(--pc-'+pillHue(p)+')"></i>A dot a dose'+
        (ring?' &nbsp; <i class="g"></i>'+fmtGapH(G)+' after the last':'')+'</p>'+
      (btns?'<div class="btn-row px-vbt">'+btns+'</div>':'');
  }
  // drawn on a repaint, and on the tick only when it reads differently (yesterday by now moves)
  function pillDaysDraw(force){
    var el=$('pillDays');if(!el)return;
    var h=pillDaysHTML();
    if(!force&&h===pillDaysDrawn)return;
    pillDaysDrawn=h;el.hidden=!h;el.innerHTML=h;
  }

  /* ---- a colour a pill ----
     Each main pill has a marker colour of its own, and each supplement a
     ring — hollow, so a supplement never reads as a medicine. The four main
     colours are his: Valium light blue, Clonidine orange, Hydroxyzine light
     lime green, Prilosec purple; the three ring colours are a set of their
     own (the slots are --pc-1…7 in the stylesheet, light and dark).
     There are only so many hues that hold apart: a main pill
     past the built-in four, or a supplement past the third, takes the
     neutral --pc-0 rather than a colour made up for it. The name is always
     beside the marker, so colour is never the only thing saying which. */
  var PILL_HUE={'rx-valium':1,'rx-clonidine':2,'rx-hydroxyzine':3,'rx-prilosec':4};
  function pillHue(p){
    if(p.k==='s'){
      // by its place among every supplement there has been, on the board or off, so it keeps its colour
      var l=data.pills.list,n=0;
      for(var i=0;i<l.length;i++){
        if(l[i].k!=='s')continue;
        n++;
        if(l[i]===p)return n<=3?4+n:0;
      }
      return 0;
    }
    var k=pillKind(p);
    return (k&&PILL_HUE[k.id])||0;
  }
  function pillDot(p){
    return '<i class="px-d'+(p.k==='s'?' o':'')+'" style="--c:var(--pc-'+pillHue(p)+')"></i>';
  }

  /* ---- Day: the box ---- */
  /* the day as one timeline, in the order it was taken: the clock time on
     the left and, beside it, a pill a row — its marker, its name, its mg
     lined up down the right edge, and the chevron that says the row opens.
     Pills taken together — within five minutes of the first — sit under
     the one time with no rule between them; a rule runs between one taking
     and the next. A taking reads in a fixed order, not the order the pills
     were pressed: Valium, Clonidine, Hydroxyzine, Prilosec (PILL_MAIN's
     order), then anything else as it was taken — so Valium always leads.
     A Valium row carries how long it came after the Valium before it (the
     day's first measured from the last one of the days before): the
     spacing is the thing being watched, so it sits on the dose it belongs
     to. Under the timeline, once there is more than one dose, the day's
     total: every pill taken that day, a row each, its doses and the mg
     they came to — in the same columns as the rows above. */
  var PILL_TOGETHER=5*60000;
  function pillRank(p){
    var k=pillKind(p);
    for(var i=0;k&&i<PILL_MAIN.length;i++)if(PILL_MAIN[i]===k)return i;
    return PILL_MAIN.length;
  }
  function pillDayBoxHTML(day,live){
    var list=[],id;
    for(id in day)if(id!=='n')day[id].forEach(function(x){list.push({id:id,t:x.t,mg:x.mg,n:x.n});});
    if(!list.length)return '<p class="px-none">'+(live?'Nothing logged yet today. Press a pill below and it lands here.':'Nothing logged this day. Press a pill below to add one.')+'</p>';
    list.sort(function(a,b){return a.t-b.t;});
    var pn=pillUI.panel,tp=pillTimerPill(),groups=[],was=null,goal=tp?pillGoalH(tp)*3600000:0;
    list.forEach(function(x){
      var p=pillOf(x.id);if(!p)return;
      x.p=p;
      if(tp&&tp.id===x.id){
        var before=was===null?pillPrevAt(x.id,x.t):was;
        // two taken together were one taking: no gap between them
        x.gap=before!==null&&x.t-before>PILL_TOGETHER?x.t-before:0;
        was=x.t;
      }
      var g=groups[groups.length-1];
      if(g&&x.t-g.t<=PILL_TOGETHER)g.items.push(x);else groups.push({t:x.t,items:[x]});
    });
    var rows=groups.map(function(g){
      g.items.sort(function(a,b){return pillRank(a.p)-pillRank(b.p)||a.t-b.t;});
      var lead='',chips='',open='';
      g.items.forEach(function(x){
        var sel=!!pn&&pn.kind==='dose'&&pn.id===x.id&&pn.t===x.t,fresh=x.t===pillNewT&&x.id===pillNewId,v=!!tp&&tp.id===x.id,ct=pillCountTxt(x);
        var h='<button class="px-it '+(v?'v':'c')+(sel?' sel':'')+(fresh?' new':'')+'" style="--c:var(--pc-'+pillHue(x.p)+')" data-pact="dose" data-id="'+esc(x.id)+'" data-t="'+x.t+
            '" aria-expanded="'+(sel?'true':'false')+'" aria-label="'+esc(x.p.name)+(x.mg?' '+fmtMg(x.mg)+' mg':ct?' '+ct:'')+', '+esc(pillWhenFull(x.t))+
            (x.gap?', '+fmtDur(x.gap)+' after the '+esc(x.p.name)+' before'+(x.gap>=goal?' (goal reached)':''):'')+'. Press to change its time or mg.">'+
          pillDot(x.p)+'<b>'+esc(x.p.name)+'</b>'+
          (x.gap?'<span class="px-gp'+(x.gap>=goal?' ok':'')+'">'+icon('timer')+fmtDur(x.gap)+'</span>':'')+
          (v||x.mg||ct?'<span class="px-em">'+(x.mg?fmtMg(x.mg)+'<small>mg</small>':ct)+'</span>':'')+(v?icon('chev'):'')+'</button>';
        if(v)lead+=h;else chips+=h;
        if(sel)open=pillDoseHTML(x.id,x.t);
      });
      return '<div class="px-g"><span class="px-et">'+fmtClk(new Date(g.t))+'</span><div class="px-gl">'+
        lead+(chips?'<div class="px-cs">'+chips+'</div>':'')+'</div>'+open+'</div>';
    }).join('');
    if(list.length<2)return '<div class="px-tl">'+rows+'</div>';
    /* the total: the pills in the order a taking reads, the supplements
       after them, each pill's doses and its mg where every dose has one */
    var ps=[];
    data.pills.list.forEach(function(p,i){if(day[p.id])ps.push({p:p,i:i,r:p.k==='s'?PILL_MAIN.length+1:pillRank(p)});});
    ps.sort(function(a,b){return a.r-b.r||a.i-b.i;});
    var tot=ps.map(function(o){
      var ds=day[o.p.id],sum=0,all=true;
      ds.forEach(function(x){if(x.mg)sum+=x.mg;else all=false;});
      return '<div class="px-tr" role="listitem" aria-label="'+esc(o.p.name)+': '+pillDosesTxt(ds.length)+(all?', '+fmtMg(sum)+' mg':'')+'">'+
        pillDot(o.p)+'<b aria-hidden="true">'+esc(o.p.name)+'</b>'+(ds.length>1?'<span class="px-tn" aria-hidden="true">×'+ds.length+'</span>':'')+
        '<span class="px-em" aria-hidden="true">'+(all?fmtMg(sum)+'<small>mg</small>':'')+'</span></div>';
    }).join('');
    return '<div class="px-tl">'+rows+'</div>'+
      '<div class="px-g px-tot"><span class="px-et">Total</span><div class="px-gl" role="list" aria-label="'+esc(pillDayName(pillSel||pillTodayKey()))+' in all">'+tot+'</div></div>';
  }
  /* ---- Day: the pills to press, under the box ----
     A main pill is a tile: its marker and name, a +, the mg it is at (the
     one thing on it that opens something) and how long since the last one.
     A supplement is a chip. On today a press logs it now. On an earlier day
     the same tiles add to that day: the dose lands at this time of day on
     that date and opens, so its time can be set — and the tiles say nothing
     about now. */
  function pillTilesHTML(sel,live){
    var main='',sup='',supAsk='',tp=pillTimerPill();
    pillsOn().forEach(function(p){
      var id=esc(p.id),last=pillLast(p.id),ask=live?pillAskHTML(p):'',fresh=p.id===pillNewId;
      var lbl=live?'Log '+esc(p.name)+(p.mg?', '+fmtMg(p.mg)+' mg':'')+', now':'Add '+esc(p.name)+(p.mg?', '+fmtMg(p.mg)+' mg':'')+' to '+esc(pillDayName(sel));
      if(p.k==='s'){
        sup+='<button class="px-sc'+(fresh?' new':'')+'" data-pact="take" data-id="'+id+'" aria-label="'+lbl+'">'+pillDot(p)+esc(p.name)+icon('plus')+'</button>';
        supAsk+=ask;
        return;
      }
      var gs=live&&tp!==p?pillGapState(p,last):null;
      main+='<div class="px-tile'+(fresh?' new':'')+'" data-id="'+id+'">'+
        '<button class="px-tap" data-pact="take" data-id="'+id+'" aria-label="'+lbl+'"></button>'+
        '<span class="px-th">'+pillDot(p)+'<b>'+esc(p.name)+'</b><span class="px-plus" aria-hidden="true">'+icon('plus')+'</span></span>'+
        /* how long since the last one — only on today, and not on the pill
           with the timer, which says it to the second over the box */
        '<span class="px-ts">'+pillMgHTML(p,'mg')+(!live||(tp===p&&last!==null)?'':
          '<span class="px-ago" data-pv="last" data-t="'+(last===null?'':last)+'">'+pillAgo(last)+'</span>')+'</span>'+
        (gs?pillGapHTML(p,gs):'')+'</div>'+ask;
    });
    var h='<span class="px-pkl">'+(live?'Log a dose':'Add to '+esc(pillDayName(sel)))+'</span>'+
      (main?'<div class="px-tiles">'+main+'</div>':'<p class="px-none">No pills on the board. Bring one back under <b>Your pills</b>, below.</p>');
    var left=pillPickList(),open=pillUI.pick&&left.length;
    if(sup||left.length){
      h+='<span class="px-pkl sup">Supplements</span><div class="px-scs">'+sup+
        (left.length?'<button class="px-sc more" data-pact="picktoggle" aria-expanded="'+(open?'true':'false')+'">'+
          icon(open?'close':'plus')+(open?'Done':sup?'More':'Add one')+'</button>':'')+'</div>'+supAsk+
        (open?'<div class="px-pick"><p>Press one to log it. It stays on your list after that.</p><div class="px-scs">'+
          left.map(function(nm){return '<button class="px-sc add" data-pact="pick" data-nm="'+esc(nm)+'">'+icon('plus')+esc(nm)+'</button>';}).join('')+
          '</div></div>':'');
    }
    return h;
  }
  /* ---- Week: the same rows against seven days ----
     A row adds up in mg when every dose of that pill in the week has one,
     and counts doses when they don't — never a mix of the two on one row. */
  function pillWeekHTML(keys,by){
    var main=[],sup=[];
    data.pills.list.forEach(function(p){
      var any=keys.some(function(k){return !!(by[k]&&by[k][p.id]);});
      if(p.off&&!any)return;
      (p.k==='s'?sup:main).push(p);
    });
    if(!main.length&&!sup.length)return '<p class="px-none">No pills on the board. Bring one back under <b>Your pills</b>, below.</p>';
    var rows=1+main.length+(sup.length?1+sup.length:0),r=1,anyMg=false,anyDot=false,todayKey=pillTodayKey();
    // the days: a button the height of the table each, then what heads it
    var h=keys.map(function(k,j){
      var n=by[k]?by[k].n:0;
      return '<button class="px-wcol'+(k===todayKey?' now':'')+'" style="grid-area:1/'+(j+2)+'/span '+rows+'/auto" data-pact="day" data-k="'+k+
        '" aria-label="'+esc(pillDayName(k))+', '+(n?pillDosesTxt(n):'nothing logged')+'. Press to open the day."></button>';
    }).join('')+keys.map(function(k,j){
      var d=dateOf(k);
      return '<span class="px-wh'+(k===todayKey?' now':'')+'" style="grid-area:1/'+(j+2)+'" aria-hidden="true"><span>'+WEEKDAYS[d.getDay()].charAt(0)+'</span><b>'+d.getDate()+'</b></span>';
    }).join('');
    function row(p){
      r++;
      var inMg=true,vals=keys.map(function(k){
        var a=(by[k]&&by[k][p.id])||[],v=0;
        a.forEach(function(x){if(x.mg)v+=x.mg;else inMg=false;});
        return {mg:v,n:a.length};
      });
      h+='<span class="px-wn'+(p.k==='s'?' s':'')+'" style="grid-area:'+r+'/1">'+pillDot(p)+'<b>'+esc(p.name)+'</b></span>';
      vals.forEach(function(v,j){
        var tx=!v.n?'·':inMg?fmtMg(v.mg):v.n===1?pillDot(p):v.n+'×';
        if(v.n){if(inMg)anyMg=true;else anyDot=true;}
        h+='<span class="px-wc'+(v.n?'':' z')+(tx.length>4&&v.n&&inMg?' sm':'')+'" style="grid-area:'+r+'/'+(j+2)+'" aria-label="'+esc(p.name)+', '+esc(pillDayName(keys[j]))+': '+
          (v.n?(inMg?fmtMg(v.mg)+' mg, ':'')+pillDosesTxt(v.n):'none')+'">'+tx+'</span>';
      });
    }
    main.forEach(row);
    if(sup.length){
      r++;
      h+='<span class="px-wn lbl" style="grid-area:'+r+'/1/auto/-1">Supplements</span>';
      sup.forEach(row);
    }
    var lg=[];
    if(anyMg)lg.push('Each number is that day’s mg');
    if(anyDot)lg.push('<i></i>one dose');
    lg.push((lg.length?'p':'P')+'ress a day to open it');
    return '<div class="px-wt">'+h+'</div><p class="px-wlg">'+lg.join(' · ')+'</p>';
  }
  /* whether the card is showing today as a day — the one case with pills
     to press under it */
  var pillLive=false,pillSel='';   // pillSel: the date the Day view is on ('' in Week)
  function pillBoardHTML(){
    var keys=pillWeekKeys(),wm=pillWeekMap(keys),by=wm.by,last=keys[keys.length-1];
    var week=pillUI.view==='week',pager=wm.older||pillUI.wk>0;
    var a=dateOf(keys[0]),b=dateOf(last);
    function sg(v,txt){
      var on=week===(v==='week');
      return '<button class="px-sg'+(on?' on':'')+'" data-pact="view" data-v="'+v+'" aria-pressed="'+(on?'true':'false')+'">'+txt+'</button>';
    }
    // the top line: which zoom, and which seven days
    var h='<div class="px-top"><div class="px-seg px-vw" role="group" aria-label="Show">'+sg('day','Day')+sg('week','Week')+'</div>'+
      '<div class="px-pg">'+
      (pager?'<button class="px-wkn back" data-pact="wk" data-d="1"'+(wm.older?'':' disabled')+' aria-label="The week before">'+icon('chev')+'</button>':'')+
      '<span>'+fmtShort(a)+' – '+(a.getMonth()===b.getMonth()?b.getDate():fmtShort(b))+'</span>'+
      (pager?'<button class="px-wkn" data-pact="wk" data-d="-1"'+(pillUI.wk>0?'':' disabled')+' aria-label="The week after">'+icon('chev')+'</button>':'')+
      '</div></div>';
    pillLive=false;pillSel='';
    if(week)return h+pillWeekHTML(keys,by);
    var todayKey=pillTodayKey(),sel=keys.indexOf(pillUI.day)>=0?pillUI.day:last,live=sel===todayKey;
    pillLive=live;pillSel=sel;
    h+='<div class="px-wk" role="group" aria-label="Day">'+
      keys.map(function(k){
        var d=dateOf(k),n=by[k]?by[k].n:0;
        return '<button class="px-wd'+(k===sel?' on':'')+(n?' has':'')+(k===todayKey?' now':'')+'" data-pact="day" data-k="'+k+
          '" aria-pressed="'+(k===sel?'true':'false')+'" aria-label="'+esc(pillDayName(k))+', '+(n?pillDosesTxt(n):'nothing logged')+'">'+
          '<span>'+WEEKDAYS[d.getDay()].charAt(0)+'</span><b>'+d.getDate()+'</b><i></i></button>';
      }).join('')+'</div>';
    var day=by[sel]||{n:0};
    // today's count is already in the header line; an earlier day says its own, and the way back
    if(!live)h+='<div class="px-dh"><h3>'+esc(pillDayName(sel))+'</h3>'+(day.n?'<small>'+pillDosesTxt(day.n)+'</small>':'')+
      '<button class="btn sm ghost" data-pact="today">Today</button></div>';
    return h+pillDayBoxHTML(day,live);
  }
  /* an entry, opened: set its time — on the clock itself, or a step at a
     time, never past now — put right the mg it was logged at, or take it
     off. The strengths the pill is made in are there to press; anything
     else is behind Other, on the mg sheet. */
  function pillDoseHTML(id,t){
    var p=pillOf(id),k=pillIndex(id,t);if(!p||k<0)return '';
    var now=Date.now(),mg=data.pills.log[k].mg||0,d=new Date(t);
    function nb(dl,txt,lbl){
      return '<button class="btn" data-pact="nudge" data-d="'+dl+'"'+(t+dl<=now?'':' disabled')+' aria-label="'+lbl+'">'+txt+'</button>';
    }
    var mgs=pillMgs(p).slice();
    if(mg&&mgs.indexOf(mg)<0)mgs.push(mg);
    mgs.sort(function(a,b){return a-b;});
    return '<div class="px-in px-mv" role="group" aria-label="Change this dose of '+esc(p.name)+'">'+
      '<p class="px-eh">'+pillDot(p)+'<b>'+esc(p.name)+'</b></p>'+
      '<div class="px-ef"><span>Time</span>'+
        '<input class="px-time" type="time" data-pin="dt" value="'+pad(d.getHours())+':'+pad(d.getMinutes())+'" aria-label="The time this dose was taken">'+
        '<div class="btn-row">'+nb(-3600000,'−1h','One hour earlier')+nb(-900000,'−15m','15 minutes earlier')+
          nb(-300000,'−5m','5 minutes earlier')+nb(300000,'+5m','5 minutes later')+'</div></div>'+
      '<div class="px-ef"><span>Amount</span><div class="px-mgs">'+
        mgs.map(function(o){
          var on=o===mg;
          return '<button class="px-mo'+(on?' on':'')+'" data-pact="dosemgset" data-mg="'+o+'" aria-pressed="'+(on?'true':'false')+'">'+fmtMg(o)+'<small>mg</small></button>';
        }).join('')+
        '<button class="px-mo other" data-pact="dosemg">'+(mgs.length?'Other':'Set mg')+'</button></div></div>'+
      '<div class="btn-row"><button class="btn ghost" data-pact="dosedrop">Remove</button>'+
      '<button class="btn go" data-pact="close">Done</button></div></div>';
  }
  function pillFormHTML(p){
    var dr=pillUI.draft||{};
    var name=dr.name!==undefined?dr.name:(p?p.name:'');
    var gap=dr.gap!==undefined?dr.gap:(p&&p.gapH?String(p.gapH):'');
    var k=dr.k!==undefined?dr.k:(p&&p.k?p.k:'');
    var opts='<option value="">No minimum</option>'+PILL_GAPS.map(function(g){
      return '<option value="'+g+'"'+(String(g)===gap?' selected':'')+'>'+g+' hour'+(g===1?'':'s')+'</option>';
    }).join('');
    // a spacing typed into a backup by hand still shows, rather than silently becoming "none"
    if(gap&&PILL_GAPS.indexOf(+gap)<0)opts+='<option value="'+esc(gap)+'" selected>'+esc(gap)+' hours</option>';
    function sg(v,txt){return '<button type="button" class="px-sg'+(k===v?' on':'')+'" data-pact="kind" data-k="'+v+'" aria-pressed="'+(k===v?'true':'false')+'">'+txt+'</button>';}
    return '<div class="px-form" data-pform="'+(p?esc(p.id):'new')+'">'+
      '<label class="px-f"><span>Name</span><input data-pin="name" type="text" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="What it’s called" value="'+esc(name)+'"></label>'+
      '<div class="px-f"><span>On the board as</span><div class="px-seg" role="group" aria-label="On the board as">'+sg('','Main pill')+sg('s','Supplement')+'</div></div>'+
      (p?'<div class="px-f"><span>Dose <small>· what each press logs</small></span><div>'+pillMgHTML(p,'mg')+'</div></div>':'')+
      '<label class="px-f"><span>Time between doses <small>· optional</small></span><select data-pin="gap">'+opts+'</select>'+
        '<span class="hint">Take it from the label or your prescriber. The app shows it back to you, and asks before logging a dose that comes sooner.</span></label>'+
      '<p class="msg" role="status">'+esc(pillUI.msg||'')+'</p>'+
      '<div class="btn-row"><button class="btn go" data-pact="save">'+(p?'Save':'Add to the board')+'</button>'+
      '<button class="btn ghost" data-pact="cancelform">Cancel</button></div>'+
      (p?'<button class="btn sm ghost px-rm" data-pact="retire" data-id="'+esc(p.id)+'">Take off the board</button>':'')+
      '</div>';
  }
  function pillManageHTML(){
    var h='';
    pillsOn().forEach(function(p){
      if(pillUI.edit===p.id){h+='<div class="px-medit">'+pillFormHTML(p)+'</div>';return;}
      var m=pillMeta(p);
      h+='<div class="px-mrow"><span class="px-mtx"><b>'+esc(p.name)+'</b><small>'+(p.k==='s'?'Supplement':'Main pill')+(m?' · '+m:'')+'</small></span>'+
        '<button class="btn sm ghost" data-pact="edit" data-id="'+esc(p.id)+'">Edit</button></div>';
    });
    var off=data.pills.list.filter(function(p){return p.off;});
    if(off.length)h+='<div class="px-off"><span class="px-lbl">Off the board — press one to bring it back</span><div class="px-scs">'+
      off.map(function(p){return '<button class="px-sc add" data-pact="restore" data-id="'+esc(p.id)+'">'+icon('undo')+esc(p.name)+'</button>';}).join('')+
      '</div></div>';
    h+=pillUI.adding?'<div class="px-medit">'+pillFormHTML(null)+'</div>'
      :'<button class="btn ghost px-add" data-pact="add">'+icon('plus')+'Add one by name</button>';
    return h;
  }
  function renderPillsSub(){
    var el=$('pillsSub');if(!el)return;
    var n=0,now=pillSeen();
    var today=pillToday(),todayKey=dkeyOf(today);
    data.pills.log.forEach(function(x){var t=Date.parse(x.t);if(t<=now&&pillDay(t)===todayKey)n++;});
    var wd=WEEKDAYS[today.getDay()].slice(0,3)+' '+fmtShort(today);
    el.innerHTML=wd+' · '+(n?'<strong>'+n+'</strong> dose'+(n===1?'':'s')+' today':'nothing logged yet today');
    var P=data.pills.plan,left=P?Math.round((dateOf(P.cuts[P.cuts.length-1].d)-today)/MS_DAY):0;
    if(left>0)el.innerHTML+=' · zero <strong>'+fmtShort(dateOf(P.cuts[P.cuts.length-1].d))+'</strong>';
  }
  /* The full build. A repaint that arrives from elsewhere (renderAll after a
     hit, the storage event) must never rebuild a field out from under someone
     using it — the name being typed, or an entry's time with its picker
     open — then only the live numbers move. Handlers pass force. */
  function renderPills(force){
    var host=$('pillBoard');if(!host)return;
    var ae=document.activeElement;
    if(!force&&ae&&ae.closest&&ae.closest('#vPills')&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)){pillsTick(true);return;}
    renderPillsSub();
    pillDrawnKey=pillTodayKey();
    host.innerHTML=pillBoardHTML();
    $('pillPick').innerHTML=pillSel?pillTilesHTML(pillSel,pillLive):'';
    var tm=$('pillTimer'),th=pillTimerHTML();
    tm.hidden=!th;tm.innerHTML=th;
    pillDaysDraw(true);
    renderPlan(force);
    var on=pillsOn(),ns=on.filter(function(p){return p.k==='s';}).length,nm=on.length-ns;
    $('pillManageLive').textContent=nm+' pill'+(nm===1?'':'s')+(ns?' · '+ns+' supplement'+(ns===1?'':'s'):'');
    $('pillManageBody').innerHTML=pillManageHTML();
    pillNewT=null;pillNewId=null;
  }
  RENDER_HOOKS.push(renderPills);
  /* the 30s tick: only what time moves — how long since the last one on each
     tile, and where a spacing is set, where it stands. No field is ever
     rebuilt. The one thing that draws the card again is midnight: the
     pills' day has turned over, and the taper's 4am repaint is hours off
     (`stay` is the repaint asking, which must not be sent round again). */
  var pillDrawnKey='';
  function pillsTick(stay){
    if(stay!==true&&pillDrawnKey&&pillDrawnKey!==pillTodayKey()){renderPills();return;}
    Array.prototype.forEach.call(document.querySelectorAll('#pillPick [data-pv="last"]'),function(el){
      el.textContent=pillAgo(el.dataset.t?+el.dataset.t:null);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#pillPick [data-pv="gap"]'),function(g){
      var tile=g.closest('.px-tile'),p=tile&&pillOf(tile.dataset.id);if(!p)return;
      var gs=pillGapState(p,pillLast(p.id));
      if(gs)g.outerHTML=pillGapHTML(p,gs);
    });
    pillDaysDraw();
    renderPillsSub();
  }
  TICK_HOOKS.push(pillsTick);

  /* ---- the toast: "logged · Undo" ---- */
  var toastT=null,toastFn=null;
  function toast(html,actTxt,fn,kind){
    var el=$('toast');if(!el)return;
    clearTimeout(toastT);
    $('toastTx').innerHTML=html;
    var a=$('toastAct');
    a.hidden=!actTxt;a.textContent=actTxt||'';a.className='toast-act'+(kind?' '+kind:'');
    toastFn=fn||null;
    el.hidden=false;void el.offsetWidth;el.classList.add('show');
    toastT=setTimeout(hideToast,kind==='warn'?8000:6000);
  }
  function hideToast(){
    var el=$('toast');if(!el)return;
    clearTimeout(toastT);toastFn=null;
    el.classList.remove('show');
    setTimeout(function(){if(!el.classList.contains('show'))el.hidden=true;},320);
  }
  $('toastAct').addEventListener('click',function(){var f=toastFn;hideToast();if(f)f();});
  $('toastX').addEventListener('click',hideToast);

  /* ---- pill actions ---- */
  function pillSortLog(){data.pills.log.sort(function(a,b){return a.t<b.t?-1:a.t>b.t?1:0;});}
  /* `past` is a dose being added to an earlier day: the card stays on that
     day, and the dose opens so its time can be set */
  function pillLog(id,ts,past){
    var p=pillOf(id);if(!p)return;
    /* on the hour when it was pressed near one. A dose is known by its pill
       and its stamp, so a second press that lands on the same stamp (two
       Valium logged at 12:58 and 1:02 both land on 1:00) goes a second on */
    ts=pillSnap(ts);
    while(pillIndex(id,ts)>=0)ts+=1000;
    var iso=new Date(ts).toISOString(),e={id:id,t:iso};
    // the dose keeps the mg the pill was at when it was pressed
    if(p.mg)e.mg=p.mg;
    data.pills.log.push(e);pillSortLog();
    pillNewT=Date.parse(iso);pillNewId=id;
    if(past)pillUI.panel={kind:'dose',id:id,t:pillNewT};
    // a dose pressed now lands on today — bring today back into view
    else{pillUI.panel=null;pillUI.view='day';pillUI.wk=0;pillUI.day=null;}
    save();renderPills(true);
    buzz(8);
    toast(esc(p.name)+(p.mg?' '+fmtMg(p.mg)+' mg':'')+' logged<small>'+pillWhenFull(Date.parse(iso))+'</small>','Undo',function(){pillDrop(id,Date.parse(iso));});
  }
  /* a press on a pill. Inside a spacing the person set themselves it asks
     once first; everywhere else the press is the log. */
  var pillTakeAt={id:null,t:0};
  function pillTake(id){
    var p=pillOf(id);if(!p)return;
    /* on an earlier day the press adds to that day, at this time of day on
       that date (always a time that has passed) — and never asks about a
       spacing, which is a question about now */
    if(pillSel&&pillSel!==pillTodayKey()){
      var d=dateOf(pillSel),n=new Date();
      pillLog(id,new Date(d.getFullYear(),d.getMonth(),d.getDate(),n.getHours(),n.getMinutes()).getTime(),true);
      return;
    }
    var gs=pillGapState(p,pillLast(id));
    if(gs&&!gs.clear){pillUI.panel={id:id,kind:'early'};renderPills(true);return;}
    pillLog(id,Date.now());
  }
  function pillIndex(id,t){
    var l=data.pills.log;
    for(var i=l.length-1;i>=0;i--)if(l[i].id===id&&Date.parse(l[i].t)===t)return i;
    return -1;
  }
  /* a dose is known by its pill and its stamp, so a dose moved onto the
     exact stamp of another of the same pill (a time set to 1:00 beside one
     pressed onto the hour) would leave two that every edit, remove and undo
     mistakes for each other: it goes a second on, as pillLog does */
  function pillFreeAt(id,t,self){
    var l=data.pills.log,clash=true;
    while(clash){
      clash=false;
      for(var i=0;i<l.length;i++)if(i!==self&&l[i].id===id&&Date.parse(l[i].t)===t){clash=true;t+=1000;break;}
    }
    return t;
  }
  // takes a dose out and hands it back, so an Undo returns it whole
  function pillDrop(id,t){
    var i=pillIndex(id,t),e=i>=0?data.pills.log.splice(i,1)[0]:null;
    var pn=pillUI.panel;
    if(pn&&pn.kind==='dose'&&pn.id===id&&pn.t===t)pillUI.panel=null;
    save();renderPills(true);
    return e;
  }
  function pillRemove(id,t){
    var p=pillOf(id);if(!p||pillIndex(id,t)<0)return;
    var e=pillDrop(id,t);
    toast('Dose removed<small>'+esc(p.name)+(e.mg?' '+fmtMg(e.mg)+' mg':'')+' · '+esc(pillWhenFull(t))+'</small>','Undo',function(){
      data.pills.log.push(e);pillSortLog();
      save();renderPills(true);
    });
  }
  // puts right the mg one logged dose was taken at (0 clears it); an mg says it all, so a count goes
  function pillDoseMg(id,t,v){
    var p=pillOf(id),k=pillIndex(id,t),e=k>=0?data.pills.log[k]:null;
    if(!p||!e||!isFinite(v)||v<0||(e.mg||0)===v)return;
    var was=e.mg,cnt=e.n;
    if(v){e.mg=v;delete e.n;}else delete e.mg;
    save();renderPills(true);
    toast(esc(p.name)+' at '+fmtTime(new Date(t))+'<small>'+(v?'Logged as '+fmtMg(v)+' mg':'No mg on this dose')+'</small>','Undo',function(){
      if(was)e.mg=was;else delete e.mg;
      if(cnt)e.n=cnt;
      save();renderPills(true);
    });
  }
  /* an entry's time, set on the clock. The time lands on the dose's own
     date and never ahead of now. The box is not redrawn while the field is
     in use (its picker would close under the thumb); it is when it lets go. */
  function pillDoseTime(inp){
    var pn=pillUI.panel;if(!pn||pn.kind!=='dose')return;
    var i=pillIndex(pn.id,pn.t),m=/^(\d{1,2}):(\d{2})/.exec(inp.value||'');
    if(i<0||!m)return;
    var day=dateOf(pillDay(pn.t)),h=+m[1];
    var nt=new Date(day.getFullYear(),day.getMonth(),day.getDate(),h,+m[2]).getTime();
    var cur=new Date(pn.t);
    if(h===cur.getHours()&&+m[2]===cur.getMinutes())return;
    /* the clock face has no date on it. Around midnight the time set is
       taken across it when that is the near reading: 11:50 PM on a 12:20 AM
       dose is the evening before, 12:10 AM on an 11:50 PM dose just after
       midnight (where that has come). Only within NEAR of the dose — a time
       further off stays on the dose's own date, as it always has. */
    var NEAR=6*3600000;
    var pv=new Date(day.getFullYear(),day.getMonth(),day.getDate()-1,h,+m[2]).getTime();
    var nx=new Date(day.getFullYear(),day.getMonth(),day.getDate()+1,h,+m[2]).getTime();
    if(pn.t-pv<=NEAR)nt=pv;
    else if(nx-pn.t<=NEAR&&nx<=Date.now())nt=nx;
    if(nt>Date.now()){
      inp.value=pad(cur.getHours())+':'+pad(cur.getMinutes());
      toast('That time hasn’t come yet<small>A dose can only be moved to a time that has passed.</small>');
      return;
    }
    nt=pillFreeAt(pn.id,nt,i);
    var moved=pillDay(nt)!==pillDay(pn.t);
    data.pills.log[i].t=new Date(nt).toISOString();pillSortLog();
    pn.t=nt;
    hideToast();   // its Undo was holding the old timestamp
    save();
    /* across midnight the dose belongs to another day: the box follows it
       there, as a nudge does — once the field lets go, so the picker is not
       closed under the thumb */
    if(moved){var nd=pillDay(nt);pillUI.day=nd===pillTodayKey()?null:nd;pillUI.wk=0;}
    renderPills();
  }
  function pillNudge(d){
    var pn=pillUI.panel;if(!pn||pn.kind!=='dose'||!isFinite(d))return;
    var i=pillIndex(pn.id,pn.t),nt=pn.t+d;
    if(i<0){pillUI.panel=null;renderPills(true);return;}
    if(nt>Date.now())return;
    nt=pillFreeAt(pn.id,nt,i);
    data.pills.log[i].t=new Date(nt).toISOString();pillSortLog();
    if(pillDay(nt)!==pillDay(pn.t)){var nd=pillDay(nt);pillUI.day=nd===pillTodayKey()?null:nd;pillUI.wk=0;}
    pn.t=nt;
    hideToast();   // its Undo was holding the old timestamp
    save();renderPills(true);
  }
  // a supplement pressed off the list: it joins the row, and the press is its first dose
  function pillPick(nm){
    if(PILL_SUPPS.indexOf(nm)<0)return;
    var lc=nm.toLowerCase(),p=null;
    data.pills.list.forEach(function(q){if(!p&&q.name.toLowerCase()===lc)p=q;});
    if(p){delete p.off;p.k='s';}
    else{
      var id='su-'+lc.replace(/[^a-z0-9]+/g,'-');
      if(pillOf(id))id+='-'+Date.now().toString(36);
      p={id:id,name:nm,k:'s'};data.pills.list.push(p);
    }
    pillTake(p.id);
    /* inside a spacing the press only asked — the pill has still joined the row */
    if(pillUI.panel)save();
  }
  function pillFocus(sel){
    setTimeout(function(){var el=document.querySelector(sel);if(el)try{el.focus();}catch(e){}},30);
  }
  function pillSave(form){
    if(!form)return;
    var pid=form.dataset.pform,p=pid==='new'?null:pillOf(pid);
    var name=(form.querySelector('[data-pin="name"]').value||'').trim().slice(0,40);
    var gap=form.querySelector('[data-pin="gap"]').value;
    var sg=form.querySelector('.px-sg.on'),k=sg&&sg.dataset.k==='s'?'s':'';
    function fail(m){
      pillUI.msg=m;pillUI.draft={name:name,gap:gap,k:k};
      renderPills(true);pillFocus('[data-pform] [data-pin="name"]');
    }
    if(!name)return fail('Give it a name first.');
    var lc=name.toLowerCase();
    if(pillsOn().some(function(q){return q!==p&&q.name.toLowerCase()===lc;}))return fail(name+' is already on the board.');
    var back=false;
    if(!p){
      // a name that was on the list before comes back with its history attached
      data.pills.list.forEach(function(q){if(!p&&q.off&&q.name.toLowerCase()===lc){p=q;back=true;}});
      if(p)delete p.off;
      else{p={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),name:name};data.pills.list.push(p);}
    }
    p.name=name;
    if(k)p.k=k;else delete p.k;
    // a pill coming back keeps what it had, unless the form says otherwise
    var g=Number(gap);
    if(gap&&isFinite(g)&&g>0)p.gapH=g;else if(!back)delete p.gapH;
    pillUI.edit=null;pillUI.adding=false;pillUI.draft={};pillUI.msg='';
    save();renderPills(true);
    toast(esc(name)+(pid!=='new'?' saved':back?' is back, with its history':' is on the board'));
  }
  function pillRetire(id){
    var p=pillOf(id);if(!p)return;
    p.off=true;pillUI.edit=null;pillUI.draft={};pillUI.msg='';
    if(pillUI.panel&&pillUI.panel.kind==='early'&&pillUI.panel.id===id)pillUI.panel=null;
    save();renderPills(true);
    toast(esc(p.name)+' is off the board<small>Its logged doses stay in your history.</small>','Undo',function(){delete p.off;save();renderPills(true);});
  }
  function pillRestore(id){
    var p=pillOf(id);if(!p)return;
    delete p.off;
    save();renderPills(true);
    toast(esc(p.name)+' is back, with its history');
  }
  function pillPress(ev){
    var b=ev.target.closest('[data-pact]');if(!b||b.disabled)return;
    var a=b.dataset.pact,id=b.dataset.id||'';
    /* Safari leaves focus in a field when a button is tapped; let it go so
       the repaint below isn't mistaken for one arriving mid-typing */
    var form=b.closest('[data-pform]');
    if(a!=='save'&&a!=='kind'){var ae=document.activeElement;if(ae&&ae.blur&&ae!==document.body&&ae.closest&&ae.closest('#vPills'))ae.blur();}
    if(a==='take'){
      var tkNow=Date.now();
      if(pillTakeAt.id===id&&tkNow-pillTakeAt.t<700)return;
      pillTakeAt={id:id,t:tkNow};
      pillTake(id);
    }
    else if(a==='takeyes'){pillLog(id,Date.now());}
    else if(a==='pick'){pillPick(b.dataset.nm||'');}
    else if(a==='picktoggle'){pillUI.pick=!pillUI.pick;renderPills(true);}
    else if(a==='dose'){
      var t=+b.dataset.t,pn=pillUI.panel;
      pillUI.panel=pn&&pn.kind==='dose'&&pn.id===id&&pn.t===t?null:{kind:'dose',id:id,t:t};
      renderPills(true);
    }
    else if(a==='nudge'){pillNudge(+b.dataset.d);}
    else if(a==='mg'){pillSheetOpen('pill',id);}
    else if(a==='dosemgset'){var ds=pillUI.panel;if(ds&&ds.kind==='dose')pillDoseMg(ds.id,ds.t,+b.dataset.mg);}
    // Other: the strengths are already on the entry, so the sheet opens on its ruler
    else if(a==='dosemg'){var dm=pillUI.panel;if(dm&&dm.kind==='dose'){pillSheetOpen('dose',dm.id,dm.t);pillSheetView('ruler');}}
    else if(a==='dosedrop'){var dp=pillUI.panel;if(dp&&dp.kind==='dose')pillRemove(dp.id,dp.t);}
    else if(a==='close'){pillUI.panel=null;renderPills(true);}
    else if(a==='vdmore'){pillUI.vd=Math.max(PILL_VD,pillUI.vd||0)+PILL_VD;renderPills(true);}
    else if(a==='vdless'){pillUI.vd=0;renderPills(true);}
    else if(a==='view'){
      pillUI.view=b.dataset.v==='week'?'week':'day';
      if(pillUI.panel&&pillUI.panel.kind==='dose')pillUI.panel=null;
      renderPills(true);
    }
    else if(a==='day'||a==='wk'||a==='today'){
      if(a==='wk'){pillUI.wk=Math.max(0,pillUI.wk+(+b.dataset.d||0));pillUI.day=null;}
      else if(a==='today'){pillUI.wk=0;pillUI.day=null;}
      // a day pressed in the week opens as that day
      else{pillUI.day=(b.dataset.k&&b.dataset.k!==pillTodayKey())?b.dataset.k:null;pillUI.view='day';}
      if(pillUI.panel&&pillUI.panel.kind==='dose')pillUI.panel=null;
      renderPills(true);
    }
    else if(a==='add'){
      pillUI.adding=true;pillUI.edit=null;pillUI.draft={};pillUI.msg='';
      renderPills(true);pillFocus('#pillManageBody [data-pin="name"]');
    }
    else if(a==='edit'){pillUI.edit=id;pillUI.adding=false;pillUI.draft={};pillUI.msg='';renderPills(true);}
    else if(a==='cancelform'){pillUI.edit=null;pillUI.adding=false;pillUI.draft={};pillUI.msg='';renderPills(true);}
    else if(a==='kind'){
      /* flipped in place, so a name half typed keeps its field and its cursor */
      pillUI.draft=pillUI.draft||{};pillUI.draft.k=b.dataset.k==='s'?'s':'';
      Array.prototype.forEach.call(b.parentNode.querySelectorAll('.px-sg'),function(x){
        x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');
      });
    }
    else if(a==='save'){var ae2=document.activeElement;if(ae2&&ae2.blur)ae2.blur();pillSave(form);}
    else if(a==='retire'){pillRetire(id);}
    else if(a==='restore'){pillRestore(id);}
  }
  $('vPills').addEventListener('click',pillPress);
  $('vPprog').addEventListener('click',pillPress);   // Earlier days, on the day-by-day card
  function pillInput(ev){
    var f=ev.target.dataset&&ev.target.dataset.pin;if(!f)return;
    if(f==='dt'){pillDoseTime(ev.target);return;}
    // a message about what was wrong stops being true the moment it's being fixed
    var box=ev.target.closest('[data-pform]'),m=box&&box.querySelector('.msg');
    if(m)m.textContent='';
    pillUI.draft=pillUI.draft||{};pillUI.draft[f]=ev.target.value;pillUI.msg='';
  }
  $('vPills').addEventListener('input',pillInput);
  $('vPills').addEventListener('change',pillInput);
  // an entry's time field let go of: the timeline is put back in order
  $('vPills').addEventListener('focusout',function(ev){
    if(ev.target.dataset&&ev.target.dataset.pin==='dt')setTimeout(function(){renderPills();},0);
  });
  // Enter in the name field saves
  $('vPills').addEventListener('keydown',function(ev){
    if(ev.key!=='Enter')return;
    var t=ev.target;if(!t.dataset||t.dataset.pin!=='name')return;
    ev.preventDefault();
    var sv=t.closest('[data-pform]').querySelector('[data-pact="save"]');
    if(sv)sv.click();
  });

  /* ================= the Valium plan (owner PLN) =================
     The step-down for the watched pill: a list of cuts, each a date and the
     total for the whole day from then on, ending at 0. It is the pills' own
     plan and has nothing to do with the smoking taper: that one's schedule
     never reads this, and this never reads a hit.
       data.pills.plan : {pace,holds,from,cuts:[{d,mg}]} — dates are calendar
                         days, midnight to midnight, like every pill's
       data.pills.feel : date → good | ok | rough, how a day went on the
                         pills side (the smoking side has check-ins of its own)
     Two paces, and a gap after each cut (planGap): Quicker is 7 days after
     the first, 5 while the dose is over 10 mg, 14 at 10 and under; Steadier
     is 14 and then 28. Staying put moves every cut still ahead. Nothing here
     blocks a dose or says to take one. What it does say, every time, is when
     a cut goes past PLAN_MAX in two weeks: the ceiling in the 2025 Joint
     Clinical Practice Guideline on Benzodiazepine Tapering.
     The numbers are the person's: none are built in, and none belong in this
     repo (it is public). */
  var PLAN_MAX=25;
  var FEELS={good:['Good','sun'],ok:['Okay','cloud'],rough:['Rough','rain']};
  var planUI={mo:null,open:null,draft:{},msg:''};
  function addKey(k,n){return dkeyOf(addDays(dateOf(k),n));}
  function daysBetween(a,b){return Math.round((dateOf(b)-dateOf(a))/MS_DAY);}
  function mgR(v){return +(+v).toFixed(3);}
  function planOf(){return data.pills.plan||null;}
  function nDays(n){return n+' day'+(n===1?'':'s');}
  function planDate(k){var d=dateOf(k);return WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d);}
  // the watched pill, on the board or off it, so a plan never loses its record
  function planPill(){
    var hit=pillTimerPill();
    if(!hit)data.pills.list.forEach(function(p){var k=pillKind(p);if(!hit&&k&&k.id===PILL_TIMER)hit=p;});
    return hit;
  }
  // date → what the watched pill came to that day, from the log
  function planLog(){return rc('planLog',function(){
    var by=Object.create(null),p=planPill(),now=pillSeen();
    if(p)data.pills.log.forEach(function(x){
      if(x.id!==p.id)return;
      var t=Date.parse(x.t);if(t>now)return;
      var k=pillDay(t),L=by[k]||(by[k]={n:0,mg:0,all:true});
      L.n++;if(x.mg)L.mg=mgR(L.mg+x.mg);else L.all=false;
    });
    return {by:by,keys:Object.keys(by).sort()};
  });}
  /* the dose on a date before the plan: the last finished day logged on or
     before it. Today is still going, so it never stands for a day's dose. */
  function planBase(k){
    var L=planLog(),t=pillTodayKey(),v=null;
    for(var i=0;i<L.keys.length&&L.keys[i]<=k&&L.keys[i]<t;i++)if(L.by[L.keys[i]].all)v=L.by[L.keys[i]].mg;
    return v;
  }
  function planLevel(cuts,from,k){
    var v=null;
    cuts.forEach(function(c){if(c.d<=k)v=c.mg;});
    if(v===null){v=planBase(k);if(v===null)v=from;}
    return v;
  }
  function planAt(k){var P=planOf();return planLevel(P.cuts,P.from,k);}
  /* how far a cut is down from two weeks before it, in %. Read against the
     day before too, and the higher of the two: a day two weeks back that was
     only half logged must not make a steep cut look like a small one. */
  function planDrop(cuts,from,i){
    var c=cuts[i],was=Math.max(planLevel(cuts,from,addKey(c.d,-14)),planLevel(cuts,from,addKey(c.d,-1)));
    return was>0?Math.max(0,Math.round((was-c.mg)/was*100)):0;
  }
  function planGap(pace,i,held){return pace==='steady'?(held>10?14:28):i===1?7:held>10?5:14;}
  // the cuts after `from` laid out again at a pace; one already made keeps its date
  function planLayout(pace,cuts,from){
    var o=cuts.map(function(c){return {d:c.d,mg:c.mg};});
    for(var i=1;i<o.length;i++){
      if(o[i].d<=from)continue;
      var a=addKey(o[i-1].d,planGap(pace,i,o[i-1].mg)),b=addKey(from,1);
      o[i].d=a>b?a:b;
    }
    return o;
  }
  function planMake(d,first,step,pace){
    var cuts=[],m=first;
    for(;m>0&&cuts.length<80;m=mgR(m-step))cuts.push({d:cuts.length?'9999-01-01':d,mg:m});
    cuts.push({d:cuts.length?'9999-01-01':d,mg:0});
    return planLayout(pace,cuts,addKey(d,-1));
  }
  function planEnd(P){return P.cuts[P.cuts.length-1].d;}
  function planNext(P){
    var t=pillTodayKey();
    for(var i=0;i<P.cuts.length;i++)if(P.cuts[i].d>=t)return i;
    return -1;
  }
  // the cuts still ahead; a first dose that isn't lower is where the plan starts (planRise), not one of them
  function planAhead(cuts,from){
    var t=pillTodayKey(),i0=planRise({cuts:cuts,from:from})?1:0;
    return cuts.filter(function(c,i){return i>=i0&&c.d>=t;});
  }
  // how many of those go past the ceiling (coming off the last step always does)
  function planOver(cuts,from){
    return planAhead(cuts,from).filter(function(c){return planDrop(cuts,from,cuts.indexOf(c))>PLAN_MAX;});
  }
  // days in a row up to k at the dose planned for k, since the cut that set it
  function planHeld(P,k){
    var s=null;P.cuts.forEach(function(c){if(c.d<=k)s=c.d;});
    return s?daysBetween(s,k)+1:0;
  }
  var FEEL_SAID={good:'A good day in the bank. Nice work.',ok:'Okay counts. One more day done.'};
  function feelSaid(k){
    var f=data.pills.feel[k],P=planOf();if(!f)return '';
    if(f!=='rough')return FEEL_SAID[f];
    return 'Rough days are part of this, and you still showed up. '+
      (P&&planEnd(P)>k?'You can stay at this dose as long as you need. ':'')+
      '<b>Shaking or a racing heart: call your doctor today. Seizure, confusion, or seeing things: call 911.</b>';
  }
  function feelsHTML(k){
    return '<div class="ppl-feel" role="group" aria-label="How '+esc(pillDayName(k))+' went">'+Object.keys(FEELS).map(function(f){
      var on=data.pills.feel[k]===f;
      return '<button id="pf-'+f+'-'+k+'" class="ppl-f '+f+(on?' on':'')+'" data-pl="feel" data-f="'+f+'" data-k="'+k+'" aria-pressed="'+(on?'true':'false')+'">'+icon(FEELS[f][1])+FEELS[f][0]+'</button>';
    }).join('')+'</div>';
  }
  // a cut's dose, with − and + by half a milligram, and what it asks
  function planEditHTML(P,i,where){
    var c=P.cuts[i],prev=i?P.cuts[i-1].mg:planLevel([],P.from,addKey(c.d,-1)),lo=i<P.cuts.length-1?P.cuts[i+1].mg:0;
    var pc=planDrop(P.cuts,P.from,i),dn=mgR(prev-c.mg);
    function b(dl,off,lbl){return '<button class="px-stp" id="pe-'+where+(dl<0?'m':'p')+'" data-pl="mg" data-i="'+i+'" data-d="'+dl+'"'+(off?' disabled':'')+' aria-label="'+lbl+'">'+(dl<0?'−':'+')+'</button>';}
    return '<div class="ppl-ed">'+(c.mg?b(-0.5,c.mg-0.5<=lo,'Half a milligram lower'):'')+
        '<b class="ppl-mg">'+fmtMg(c.mg)+'<small>mg a day</small></b>'+
        (c.mg?b(0.5,i?c.mg+0.5>=prev:c.mg+0.5>prev,'Half a milligram higher'):'')+'</div>'+
      '<p class="ppl-s">'+(dn>0?fmtMg(dn)+' mg less than '+(i?'the dose before it':'your last full day logged')+'.':'No lower than your last full day logged.')+
        (c.mg?' Tap − or + to fit your pills.':'')+'</p>'+
      (pc>PLAN_MAX?'<p class="ppl-hot">'+(c.mg?'That is '+pc+'% down in two weeks, past the guideline’s '+PLAN_MAX+'%.':'This is the last step off.')+' Get your doctor’s okay first.</p>':'');
  }
  /* a first dose no lower than the one before it is where the plan starts,
     not a cut, and is never called one */
  function planRise(P){var c=P.cuts[0];return c.mg>=planLevel([],P.from,addKey(c.d,-1));}
  function planTip(P,t,i){
    var mg=planAt(t),dn=planHeld(P,t),c=P.cuts[i];
    if(i<0)return 'You made it all the way down.';
    if(i===0&&planRise(P))return c.d===t?'Your plan starts today.':daysBetween(t,c.d)===1?'Your plan starts tomorrow.':'Your plan starts '+planDate(c.d)+'. Nothing changes before then.';
    if(c.d===t)return 'Cut day. Go easy on yourself today.';
    if(dn&&dn<5)return 'Day '+dn+' at '+fmtMg(mg)+' mg. Valium leaves slowly, so a cut can take a few days to show up. Feeling a bit off around now is common.';
    if(daysBetween(t,c.d)===1)return 'Cut tomorrow, if you feel steady. Staying put is a win too.';
    if(dn)return nDays(dn)+' steady at '+fmtMg(mg)+' mg. Holding steady is the hard part, and you’re doing it.';
    return 'The first cut is '+planDate(c.d)+'. Nothing changes before then.';
  }
  function planSetupHTML(){
    var dr=planUI.draft,t=pillTodayKey(),b=planBase(t);
    function f(k,lbl,typ,extra){return '<label class="px-f"><span>'+lbl+'</span><input id="ps-'+k+'" data-ps-in="'+k+'" type="'+typ+'" value="'+esc(dr[k]===undefined?'':dr[k])+'" '+extra+'></label>';}
    return '<section class="card ppl-c"><h2 class="ppl-h">Set up your Valium plan</h2>'+
      '<p class="ppl-s">The first cut, the size of each one after it, and a pace. The app lays out the dates down to zero, and every one of them can be moved.'+
        (b!==null?' Your last full day logged came to <b>'+fmtMg(b)+' mg</b>.':'')+'</p>'+
      '<div class="px-form">'+f('d','First cut on','date','min="'+t+'"')+
        '<div class="ppl-two">'+f('mg','Total that day, mg','number','inputmode="decimal" min="0.5" step="0.5" placeholder="mg"')+
        f('st','Then down by, mg','number','inputmode="decimal" min="0.5" step="0.5" placeholder="mg"')+'</div>'+
      '<p class="msg" role="status" id="planMsg">'+esc(planUI.msg)+'</p>'+
      '<div class="ppl-pace">'+planPaceBtn('quick','start','')+planPaceBtn('steady','start','')+'</div></div>'+
      '<p class="ppl-s ppl-doc">'+PLAN_DOC+'</p></section>';
  }
  var PLAN_DOC='A draft to go over with your doctor, not a prescription. Never stop all at once. Call 911 for a seizure, confusion, or seeing or hearing things that aren’t there.';
  function planDraft(){
    var dr=planUI.draft,mg=mgR(parseFloat(dr.mg)),st=mgR(parseFloat(dr.st));
    if(!/^\d{4}-\d\d-\d\d$/.test(dr.d||'')||dr.d<pillTodayKey()||dr.d>addKey(pillTodayKey(),366))return {err:'Pick a day for the first cut, today or later.'};
    if(!(mg>0&&mg<=1000))return {err:'Put in the total for the day, in mg.'};
    if(!(st>0&&st<=mg))return {err:'Put in how much each cut takes off, in mg.'};
    if(mg/st>60)return {err:'That is more than 60 cuts. Try a bigger step.'};
    return {d:dr.d,mg:mg,st:st};
  }
  function planPaceSub(pace){
    var P=planOf(),cuts,from;
    if(P){cuts=pace===P.pace?P.cuts:planLayout(pace,P.cuts,pillTodayKey());from=P.from;}
    else{
      var D=planDraft();if(D.err)return pace==='steady'?'2 to 4 weeks between cuts':'5 days to 2 weeks between cuts';
      cuts=planMake(D.d,D.mg,D.st,pace);from=planFrom(D);
    }
    var ov=planOver(cuts,from).length,n=planAhead(cuts,from).length;
    return 'Zero on '+fmtShort(dateOf(cuts[cuts.length-1].d))+(n?'<br>'+ov+' of '+n+' cuts past '+PLAN_MAX+'%':'');
  }
  function planFrom(D){var b=planBase(pillTodayKey());return b!==null?b:mgR(D.mg+D.st);}
  function planPaceBtn(pace,act,on){
    return '<button id="pp-'+pace+'" class="ppl-p'+(on?' on':'')+'" data-pl="'+act+'" data-pace="'+pace+'"'+(act==='pace'?' aria-pressed="'+(on?'true':'false')+'"':'')+'><b>'+(pace==='steady'?'Steadier':'Quicker')+'</b><span>'+planPaceSub(pace)+'</span></button>';
  }
  function planTopHTML(P){
    var t=pillTodayKey(),i=planNext(P),c=P.cuts[i],end=planEnd(P),left=daysBetween(t,end),mg=planAt(t);
    var L=planLog().by[t],h='<section class="card ppl-c"><div class="ps-top">'+
      '<div class="ps-f"><span class="ps-k">'+(P.cuts[0].d<=t?'Plan for today':'Your dose now')+'</span><span class="ps-n">'+fmtMg(mg)+'<small> mg</small></span><span class="ps-s">'+
        (L?(L.all?fmtMg(L.mg)+' mg':pillDosesTxt(L.n))+' logged so far':'nothing logged yet today')+'</span></div>'+
      '<div class="ps-f"><span class="ps-k">Zero</span><span class="ps-n">'+(left>0?left+'<small> day'+(left===1?'':'s')+'</small>':'Landed')+'</span><span class="ps-s">'+planDate(end)+'</span></div></div>'+
      '<p class="ps-rule">'+planTip(P,t,i)+'</p></section>';
    if(!c)return h+'<section class="card ppl-c"><h2 class="ppl-h">No cuts left</h2><p class="ppl-s">Keep your doctor in the loop for the next few weeks. Valium can take a while to fully clear.</p></section>';
    var nd=daysBetween(t,c.d),cur=planLevel(P.cuts,P.from,addKey(c.d,-1)),rough=0;
    for(var j=0;j<3;j++)if(data.pills.feel[addKey(t,-j)]==='rough')rough++;
    return h+'<section class="card ppl-c"><div class="ppl-hd"><h2 class="ppl-h">'+(i===0&&planRise(P)?'Plan starts':nd?'Next cut':'Today’s cut')+'</h2><span>'+planDate(c.d)+(nd?' · in '+nDays(nd):'')+'</span></div>'+
      planEditHTML(P,i,'n')+
      '<p class="ppl-k">'+(rough>1?'Two rough days lately. Stay at '+fmtMg(cur)+' mg?':'Not ready? Stay at '+fmtMg(cur)+' mg for')+'</p>'+
      '<div class="btn-row"><button class="btn acc" id="ph-3" data-pl="hold" data-n="3">3 more days</button><button class="btn acc" id="ph-7" data-pl="hold" data-n="7">1 more week</button></div></section>';
  }
  function moOf(k){return k.slice(0,7);}
  function moAdd(m,n){var d=dateOf(m+'-01');return moOf(dkeyOf(new Date(d.getFullYear(),d.getMonth()+n,1)));}
  function planCalHTML(P){
    var t=pillTodayKey(),L=planLog(),end=planEnd(P),st=P.cuts[0].d;
    var lo=moOf(L.keys.length&&L.keys[0]<st?L.keys[0]:st<t?st:t),hi=moOf(end>t?end:t),m=planUI.mo||moOf(t);
    if(m<lo)m=lo;if(m>hi)m=hi;
    var d0=dateOf(m+'-01'),len=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(),lead=d0.getDay(),top=1,cells='',x;
    P.cuts.forEach(function(c){if(c.mg>top)top=c.mg;});
    var cutOn=Object.create(null);P.cuts.forEach(function(c,j){if(j||!planRise(P))cutOn[c.d]=1;});
    for(x=0;x<lead;x++)cells+='<span></span>';
    for(x=1;x<=len;x++){
      var k=m+'-'+pad(x),past=k<t,G=L.by[k],lv=null,fig='',say='';
      if(past){
        if(G){lv=G.all?G.mg:null;fig=G.all?fmtMg(G.mg):G.n+'×';say=(G.all?fmtMg(G.mg)+' mg':pillDosesTxt(G.n))+' logged';}
        else{fig='·';say='nothing logged';}
      }else if(k<=end){lv=planAt(k);fig=lv?fmtMg(lv):'Zero';say='plan '+fmtMg(lv)+' mg';}
      var fl=data.pills.feel[k];
      cells+='<button class="ppl-d'+(k===t?' now':'')+(past?' past':'')+(planUI.open===k?' on':'')+(lv===0&&!past?' z':'')+'" id="pd-'+k+'" data-pl="open" data-k="'+k+'"'+
        (lv?' style="--t:'+Math.round(8+34*Math.min(1,lv/top))+'%"':'')+' aria-expanded="'+(planUI.open===k?'true':'false')+'" aria-label="'+esc(planDate(k))+(say?', '+say:'')+(cutOn[k]?', cut day':'')+(fl?', '+FEELS[fl][0]:'')+'">'+
        '<i>'+x+'</i><b>'+fig+'</b><em>'+(fl?'<span class="'+fl+'">'+icon(FEELS[fl][1])+'</span>':cutOn[k]?icon('down'):'')+'</em></button>';
    }
    return '<section class="card ppl-c"><div class="ppl-hd"><h2 class="ppl-h">'+d0.toLocaleDateString('en-US',{month:'long'})+' '+d0.getFullYear()+'</h2><div class="px-pg">'+
        '<button class="px-wkn back" id="pm-b" data-pl="mo" data-m="'+moAdd(m,-1)+'"'+(m>lo?'':' disabled')+' aria-label="The month before">'+icon('chev')+'</button>'+
        '<button class="btn sm ghost" id="pm-t" data-pl="mo" data-m="">Today</button>'+
        '<button class="px-wkn" id="pm-n" data-pl="mo" data-m="'+moAdd(m,1)+'"'+(m<hi?'':' disabled')+' aria-label="The month after">'+icon('chev')+'</button></div></div>'+
      '<div class="ppl-cal"><span class="h">S</span><span class="h">M</span><span class="h">T</span><span class="h">W</span><span class="h">T</span><span class="h">F</span><span class="h">S</span>'+cells+'</div>'+
      '<p class="px-wlg">mg for the whole day: what you logged up to yesterday, the plan from today. '+icon('down')+' is a cut. Tap a day to open it.</p>'+
      (planUI.open&&moOf(planUI.open)===m?planDayHTML(P,planUI.open):'')+'</section>';
  }
  function planDayHTML(P,k){
    var t=pillTodayKey(),G=planLog().by[k],i=-1,lv=planAt(k),dn=planHeld(P,k),nx=null,h;
    P.cuts.forEach(function(c,j){if(c.d===k)i=j;if(!nx&&c.d>k)nx=c;});
    h='<div class="px-in ppl-day" role="group" aria-label="'+esc(planDate(k))+'"><div class="ppl-hd"><h3>'+planDate(k)+'</h3><button class="btn sm ghost" id="pd-x" data-pl="close">Close</button></div>';
    if(k<=t)h+='<p>Logged: <b>'+(G?(G.all?fmtMg(G.mg)+' mg':pillDosesTxt(G.n)):'nothing')+'</b>'+(k===t?' so far':'')+(dn?' · plan '+fmtMg(lv)+' mg':'')+'</p>';
    if(i>=0&&k>=t)h+='<p><b>'+(i===0&&planRise(P)?'Your plan starts.':'Cut day.')+'</b> New total for the whole day:</p>'+planEditHTML(P,i,'d');
    else if(k>=t)h+='<p>'+(lv?'<b>'+fmtMg(lv)+' mg</b> for the whole day'+(dn?', day '+dn+' at this dose':'')+'.'+(nx?(nx===P.cuts[0]&&planRise(P)?' Your plan starts ':' Next cut ')+planDate(nx.d)+'.':''):'Nothing to take. You did it.')+'</p>';
    h+=k<=t?feelsHTML(k)+(data.pills.feel[k]?'<p class="ppl-said">'+feelSaid(k)+'</p>':''):'<p>You can check in once this day comes.</p>';
    return h+'</div>';
  }
  function planCutsHTML(P){
    var ov=planOver(P.cuts,P.from),t=pillTodayKey(),n=planAhead(P.cuts,P.from).length;
    return '<section class="card ppl-c"><h2 class="ppl-h">Pace and cut sizes</h2>'+
      '<div class="ppl-pace">'+planPaceBtn('quick','pace',P.pace==='quick')+planPaceBtn('steady','pace',P.pace==='steady')+'</div>'+
      (ov.length?'<p class="ppl-hot">'+(n===1?'The last cut goes':ov.length+' of the '+n+' cuts ahead go'+(ov.length===1?'es':''))+' past the guideline’s two-week limit. Get your doctor’s okay before '+fmtShort(dateOf(ov[0].d))+'.</p>':'')+
      '<p class="ppl-s">Each bar is how far down a cut is from two weeks earlier. The dashed line is '+PLAN_MAX+'%, the most the 2025 US guideline suggests.</p>'+
      '<div class="ppl-rows">'+P.cuts.map(function(c,i){
        var p=planDrop(P.cuts,P.from,i);
        return '<div class="ppl-r'+(p>PLAN_MAX&&c.mg?' over':'')+(c.d<t?' done':'')+'"><span>'+fmtShort(dateOf(c.d))+'</span><b>'+fmtMg(c.mg)+' mg</b><div>'+
          (c.mg?'<i style="width:'+Math.min(80,p)+'%"></i><em style="left:'+Math.min(80,Math.max(p,PLAN_MAX))+'%">'+p+'%</em>':'<em style="left:'+PLAN_MAX+'%">Off</em>')+'</div></div>';
      }).join('')+'</div><p class="ppl-s ppl-doc">'+PLAN_DOC+'</p>'+
      '<button class="btn sm ghost" id="pl-rm" data-pl="remove">Remove this plan</button></section>';
  }
  /* ---- the pills' own progress: where the dose was and is, and the patches.
     Day by day (pillDaysHTML) sits under it in a card of its own. */
  function planProgHTML(){
    var P=planOf(),t=pillTodayKey(),L=planLog(),yk=addKey(t,-1),now=planBase(yk),h='';
    if(!L.keys.length&&!P)return '<section class="card ppl-c"><h2 class="ppl-h">Nothing to show yet</h2><p class="ppl-s">Log a Valium dose under Today, or set up a plan, and your progress on it lands here.</p></section>';
    if(now!==null){
      /* the week's average, over the days that were logged in it: one day
         against one day says more about those two days than about the month */
      var avg=function(back){
        var s=0,n=0;
        for(var i=1;i<=7;i++){var G=L.by[addKey(t,-back-i)];if(G&&G.all){s+=G.mg;n++;}}
        return n?{v:Math.round(s/n*10)/10,n:n}:null;
      },a=avg(0),b=avg(28);
      h+='<section class="card ppl-c"><div class="ps-top"><div class="ps-f"><span class="ps-k">Last 7 days</span><span class="ps-n">'+(a?fmtMg(a.v)+'<small> mg</small>':'–')+'</span><span class="ps-s">'+(a?'a day, over '+a.n+' logged':'nothing logged')+'</span></div>'+
        '<div class="ps-f"><span class="ps-k">4 weeks earlier</span><span class="ps-n">'+(b?fmtMg(b.v)+'<small> mg</small>':'–')+'</span><span class="ps-s">'+(b?'a day, over '+b.n+' logged':'nothing logged')+'</span></div></div></section>';
    }
    var nf=Object.keys(data.pills.feel).length;
    if(P){
      var by=function(v){for(var i=0;i<P.cuts.length;i++)if(P.cuts[i].mg<v)return P.cuts[i].d;return null;};
      var wk=null;P.cuts.forEach(function(c,i){if(!wk&&c.mg&&(!P.cuts[i+1]||daysBetween(c.d,P.cuts[i+1].d)>=7))wk=addKey(c.d,7);});
      var pt=function(g,a,d,b){var got=d===true||(!!d&&d!==false&&d<=t);return '<div class="ppl-b'+(got?' got':'')+'"><i>'+g+'</i><b>'+a+'</b><span>'+(got?'Earned':typeof d==='string'?fmtShort(dateOf(d)):b)+'</span></div>';};
      h+='<section class="card ppl-c"><h2 class="ppl-h">Patches</h2><div class="ppl-bs">'+
        pt('Hi','First note',nf>0,'Any day')+pt('II','Stayed put',P.holds>0,'When you need it')+pt('7','A week at one dose',wk,'')+
        // a dose patch only where the plan starts over it: nothing is earned by starting low
        [[20,'19','In the teens'],[10,'9','Single digits'],[5.001,'5','5 mg or less']].filter(function(x){return P.from>=x[0];}).map(function(x){return pt(x[1],x[2],by(x[0]),'');}).join('')+
        pt('0','Zero',by(0.001),'')+'</div></section>';
    }
    return h;
  }
  function renderPlan(force){
    var host=$('planHost');if(!host)return;
    var ae=document.activeElement;
    // a field being filled in is never rebuilt under the thumb
    if(!force&&ae&&ae.tagName==='INPUT'&&ae.closest('#vPcal'))return;
    var keep=ae&&ae.id&&ae.closest&&ae.closest('#vPcal')?ae.id:null,P=planOf(),t=pillTodayKey();
    host.innerHTML=P?planTopHTML(P)+
      '<section class="card ppl-c"><h2 class="ppl-h">How’s today going?</h2>'+feelsHTML(t).replace(/id="pf-/g,'id="pt-')+(data.pills.feel[t]?'<p class="ppl-said">'+feelSaid(t)+'</p>':'')+'</section>'+
      planCalHTML(P)+planCutsHTML(P):planSetupHTML();
    $('planProg').innerHTML=planProgHTML();
    if(keep){var el=$(keep);if(el&&el!==document.activeElement)try{el.focus({preventScroll:true});}catch(e){}}
  }
  // every change to the plan: saved, drawn, said, and one press to take back
  function planSet(next,msg,sub){
    var was=data.pills.plan;
    if(next)data.pills.plan=next;else delete data.pills.plan;
    save();renderPills(true);
    toast(msg+(sub?'<small>'+sub+'</small>':''),'Undo',function(){
      if(was)data.pills.plan=was;else delete data.pills.plan;
      save();renderPills(true);
    });
  }
  function planWith(P,o){
    var n={pace:P.pace,holds:P.holds,from:P.from,cuts:P.cuts.map(function(c){return {d:c.d,mg:c.mg};})};
    for(var k in o)n[k]=o[k];
    return n;
  }
  $('vPcal').addEventListener('click',function(ev){
    var b=ev.target.closest('[data-pl]');if(!b||b.disabled)return;
    var a=b.dataset.pl,P=planOf(),t=pillTodayKey(),cuts,k;
    if(a==='start'){
      if(P)return;
      var D=planDraft();
      if(D.err){planUI.msg=D.err;$('planMsg').textContent=D.err;return;}
      /* more than the last full day logged: that day may be half logged, so
         this asks once and never refuses. Changing a field asks again. */
      var bs=planBase(t),sure=[D.d,D.mg,D.st,bs].join('|');
      if(bs!==null&&D.mg>bs&&planUI.sure!==sure){
        planUI.sure=sure;planUI.msg=fmtMg(D.mg)+' mg is more than the '+fmtMg(bs)+' mg on your last full day logged. If that’s right, tap again.';
        $('planMsg').textContent=planUI.msg;return;
      }
      var ae=document.activeElement;if(ae&&ae.blur)ae.blur();
      cuts=planMake(D.d,D.mg,D.st,b.dataset.pace);
      planUI={mo:null,open:null,draft:{},msg:''};
      planSet({pace:b.dataset.pace,holds:0,from:planFrom(D),cuts:cuts},'Your plan is set','Zero on '+planDate(cuts[cuts.length-1].d));
      window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    if(!P)return;
    if(a==='open'){planUI.open=planUI.open===b.dataset.k?null:b.dataset.k;renderPlan(true);}
    else if(a==='close'){planUI.open=null;renderPlan(true);}
    else if(a==='mo'){planUI.mo=b.dataset.m||null;planUI.open=null;renderPlan(true);}
    else if(a==='feel'){
      k=b.dataset.k;if(k>t||!FEELS[b.dataset.f])return;
      if(data.pills.feel[k]===b.dataset.f)delete data.pills.feel[k];else data.pills.feel[k]=b.dataset.f;
      save();renderPills(true);buzz(5);
    }
    else if(a==='hold'){
      var n=+b.dataset.n;
      cuts=P.cuts.map(function(c){return {d:c.d>=t?addKey(c.d,n):c.d,mg:c.mg};});
      k=planNext(P);if(k<0)return;
      planSet(planWith(P,{holds:P.holds+1,cuts:cuts}),'Staying put. '+(k===0&&planRise(P)?'Your plan starts ':'Next cut ')+planDate(cuts[k].d),'Zero moves to '+planDate(cuts[cuts.length-1].d));
    }
    else if(a==='mg'){
      var i=+b.dataset.i,nx=planWith(P,{});if(!nx.cuts[i])return;
      nx.cuts[i].mg=mgR(nx.cuts[i].mg+(+b.dataset.d));
      if(!planOk(nx))return;
      planSet(nx,planDate(nx.cuts[i].d)+' is now '+fmtMg(nx.cuts[i].mg)+' mg');
    }
    else if(a==='pace'){
      if(b.dataset.pace===P.pace)return;
      cuts=planLayout(b.dataset.pace,P.cuts,t);
      planSet(planWith(P,{pace:b.dataset.pace,cuts:cuts}),(b.dataset.pace==='steady'?'Steadier':'Quicker')+' pace','Zero is now '+planDate(cuts[cuts.length-1].d));
    }
    else if(a==='remove'){planUI.open=null;planSet(null,'Plan removed','Your logged doses and check-ins stay.');}
  });
  $('vPcal').addEventListener('input',function(ev){
    var k=ev.target.dataset&&ev.target.dataset.psIn;if(!k)return;
    planUI.draft[k]=ev.target.value;planUI.msg='';planUI.sure='';$('planMsg').textContent='';
    ['quick','steady'].forEach(function(p){var s=$('pp-'+p).querySelector('span');if(s)s.innerHTML=planPaceSub(p);});
  });

  /* ---- the mg sheet ----
     Two faces. For a pill the app knows, the strengths it is made in, as
     buttons: press one and it is set, the sheet is gone. Behind "Other
     amount" — and straight away for a pill with no strengths on file — one
     big number over a ruler to drag, with − and + for a single step; that is
     where a half tablet lives. The ruler is a native scroller with a snap
     point per tick, so it carries momentum and settles on a value by itself.
     Opened for a pill the sheet sets what every press logs from now on;
     opened from a logged dose it puts that one dose right.
     pillSh: {mode:'pill'|'dose',view:'list'|'ruler',id,t,was,step,i,n} — i is
     the tick under the needle, n the last tick on the ruler. */
  var PILL_TICK=12;
  var pillSh=null,pillShFocus=null,pillShOvf='';
  function pillShVal(){return +(pillSh.i*pillSh.step).toFixed(3);}
  function pillRulerHTML(){
    var st=pillSh.step,m=st/Math.pow(10,Math.floor(Math.log(st)/Math.LN10+1e-9));
    // ticks of 2.5 group in fours (2.5 → 10); the rest in tens, halved or fifthed
    var quarter=Math.abs(m-2.5)<0.01,major=quarter?4:10,mid=quarter||Math.abs(m-5)<0.01?2:5;
    var h='';
    for(var k=0;k<=pillSh.n;k++){
      h+=k%major===0?'<i class="mj" data-l="'+fmtMg(k*st)+'"></i>':k%mid===0?'<i class="md"></i>':'<i></i>';
    }
    return h;
  }
  function pillSheetPaint(){
    var s=pillSh,p=pillOf(s.id),mgs=pillMgs(p);
    var h='<div class="detail-grab" aria-hidden="true"></div>'+
      '<div class="px-shh"><div><h3 id="pillShT">'+esc(p.name)+'</h3>'+
        '<small>'+(s.mode==='dose'?'The dose at '+fmtTime(new Date(s.t)):'What each press logs')+'</small></div>'+
        '<button class="px-shx" data-psh="close" aria-label="Close">'+icon('close')+'</button></div>';
    if(s.view==='list'){
      // an amount that isn't a strength (a half, set on the ruler) still shows as where it's at
      var opts=mgs.slice();
      if(s.was&&opts.indexOf(s.was)<0)opts.push(s.was);
      opts.sort(function(a,b){return a-b;});
      h+='<div class="px-opts'+(opts.length>4||opts.length===3?'':' two')+'" role="group" aria-label="Strength">'+opts.map(function(o){
          var on=o===s.was;
          return '<button class="px-opt'+(on?' on':'')+'" data-psh="pick" data-mg="'+o+'" aria-pressed="'+(on?'true':'false')+'">'+
            '<b>'+fmtMg(o)+'</b><span>mg</span>'+(on?icon('check'):'')+'</button>';
        }).join('')+'</div>'+
        '<div class="px-shf two"><button class="btn ghost" data-psh="ruler">Other amount</button>'+
        (s.was?'<button class="btn ghost" data-psh="pick" data-mg="0">No mg</button>':'')+'</div>';
      $('pillShP').innerHTML=h;
      return;
    }
    var def=pillStepDef(p),at=PILL_STEPS.indexOf(def);
    var sts=[PILL_STEPS[at-1],def,PILL_STEPS[at+1]].filter(function(x){return x!==undefined;});
    if(sts.indexOf(s.step)<0)sts.push(s.step);
    sts.sort(function(a,b){return a-b;});
    h+='<div class="px-shv"><button class="px-stp" data-psh="dec" aria-label="'+fmtMg(s.step)+' mg less">−</button>'+
        '<div class="px-num" role="status" aria-live="polite"><b id="pillShN"></b><span>mg</span></div>'+
        '<button class="px-stp" data-psh="inc" aria-label="'+fmtMg(s.step)+' mg more">+</button></div>'+
      '<p class="px-shd" id="pillShD"></p>'+
      '<div class="px-rw"><div class="px-rul" id="pillRul" tabindex="-1" aria-hidden="true"><div class="px-rl">'+pillRulerHTML()+'</div></div>'+
        '<i class="px-ndl" aria-hidden="true"></i></div>'+
      '<div class="px-sts"><span>Steps of</span><div class="px-seg" role="group" aria-label="Step size">'+
        sts.map(function(o){
          return '<button class="px-sg'+(o===s.step?' on':'')+'" data-psh="step" data-st="'+o+'" aria-pressed="'+(o===s.step?'true':'false')+'">'+fmtMg(o)+' mg</button>';
        }).join('')+'</div></div>'+
      '<div class="px-shf'+(mgs.length?' two':'')+'">'+(mgs.length?'<button class="btn ghost" data-psh="list">Strengths</button>':'')+
        '<button class="btn go" data-psh="save" id="pillShGo"></button></div>';
    $('pillShP').innerHTML=h;
    $('pillRul').addEventListener('scroll',pillRulerRead,{passive:true});
    pillSheetLive();
  }
  // what moves with the ruler: the number, how far it is from where it was, the button
  function pillSheetLive(){
    var s=pillSh;if(!s||s.view!=='ruler')return;
    var v=pillShVal(),d=+(v-s.was).toFixed(3);
    $('pillShN').textContent=fmtMg(v);
    $('pillShD').innerHTML=!s.was||!d?'&nbsp;':icon(d<0?'down':'up')+fmtMg(Math.abs(d))+' mg '+(d<0?'down':'up')+' from <b>'+fmtMg(s.was)+' mg</b>';
    $('pillShGo').textContent=!d?'Done':v?'Set '+fmtMg(v)+' mg':'Clear the mg';
    var sh=$('pillShP'),dec=sh.querySelector('[data-psh="dec"]'),inc=sh.querySelector('[data-psh="inc"]');
    dec.disabled=s.i<=0;inc.disabled=s.i>=s.n;
  }
  function pillRulerRead(){
    var r=$('pillRul');if(!r||!pillSh)return;
    var i=Math.max(0,Math.min(pillSh.n,Math.round(r.scrollLeft/PILL_TICK)));
    if(i===pillSh.i)return;
    pillSh.i=i;pillSheetLive();
  }
  function pillRulerGo(i){
    var r=$('pillRul');if(!r||!pillSh)return;
    pillSh.i=Math.max(0,Math.min(pillSh.n,i));
    r.scrollLeft=pillSh.i*PILL_TICK;
    pillSheetLive();
  }
  function pillSheetStep(st){
    if(!pillSh||PILL_STEPS.indexOf(st)<0||st===pillSh.step)return;
    // the value holds as near as the new ticks allow
    var v=pillShVal();
    pillSh.step=st;pillSh.i=Math.round(v/st);pillSh.n=Math.max(480,pillSh.i+120);
    pillSheetPaint();pillRulerGo(pillSh.i);
  }
  function pillSheetOpen(mode,id,t){
    var p=pillOf(id);if(!p)return;
    var was=p.mg||0;
    if(mode==='dose'){
      var k=pillIndex(id,t);if(k<0)return;
      was=data.pills.log[k].mg||0;
    }
    var st=pillStepOf(p),i=Math.round(was/st);
    // an mg the ticks can't land on opens on finer ones rather than moving it
    if(was&&Math.abs(i*st-was)>1e-6){
      for(var j=0;j<PILL_STEPS.length;j++){
        var q=was/PILL_STEPS[j];
        if(Math.abs(q-Math.round(q))<1e-6){st=PILL_STEPS[j];i=Math.round(q);}
      }
    }
    pillSh={mode:mode,view:pillMgs(p).length?'list':'ruler',id:id,t:t,was:was,step:st,i:i,n:Math.max(480,i+120)};
    var ov=$('pillSheet');
    pillSheetPaint();
    if(ov.hidden||!ov.classList.contains('show')){
      pillShFocus=document.activeElement;
      pillShOvf=document.body.style.overflow;document.body.style.overflow='hidden';
      ov.hidden=false;
      buzz(5);
      // rAF for the smooth case, timeout as the guarantee (rAF pauses when hidden)
      requestAnimationFrame(function(){ov.classList.add('show');});
      setTimeout(function(){ov.classList.add('show');},80);
      // a dialog takes the focus it claims
      setTimeout(function(){var fb=$('pillShP').querySelector('button');if(fb&&pillSh)try{fb.focus({preventScroll:true});}catch(e){}},140);
    }
    hideToast();
    if(pillSh.view==='ruler')pillRulerGo(i);
  }
  function pillSheetClose(){
    var ov=$('pillSheet');if(ov.hidden)return;
    ov.classList.remove('show');
    document.body.style.overflow=pillShOvf;
    setTimeout(function(){if(!ov.classList.contains('show')){ov.hidden=true;$('pillShP').innerHTML='';}},280);
    pillSh=null;
    if(pillShFocus&&pillShFocus.focus&&document.contains(pillShFocus)){try{pillShFocus.focus({preventScroll:true});}catch(e){}}
    pillShFocus=null;
  }
  // face to face, the value under the needle going along
  function pillSheetView(v){
    if(!pillSh||pillSh.view===v)return;
    pillSh.view=v;
    pillSheetPaint();
    if(v==='ruler')pillRulerGo(pillSh.i);
  }
  function pillSheetSave(v){
    var s=pillSh,p=s&&pillOf(s.id);
    if(!p||!isFinite(v)||v<0){pillSheetClose();return;}
    if(s.mode==='dose')pillDoseMg(s.id,s.t,v);
    else{
      var old={mg:p.mg,dose:p.dose,st:p.st},same=(p.mg||0)===v;
      if(v){p.mg=v;delete p.dose;}else delete p.mg;
      // the ruler's ticks are only remembered when the ruler is what set it
      if(s.view==='ruler'){if(s.step!==pillStepDef(p))p.st=s.step;else delete p.st;}
      save();renderPills(true);
      if(!same)toast(esc(p.name)+(v?' is at '+fmtMg(v)+' mg':' has no mg set')+
        '<small>'+(v?'Every press logs '+fmtMg(v)+' mg until you change it.':'Presses log the pill without one.')+'</small>','Undo',function(){
        ['mg','dose','st'].forEach(function(f){if(old[f]===undefined)delete p[f];else p[f]=old[f];});
        save();renderPills(true);
      });
    }
    pillSheetClose();
  }
  $('pillSheet').addEventListener('click',function(ev){
    if(ev.target===this){pillSheetClose();return;}
    var b=ev.target.closest('[data-psh]');if(!b||b.disabled||!pillSh)return;
    var a=b.dataset.psh;
    // a press acts on where the ruler is, even if its last scroll event hasn't landed yet
    pillRulerRead();
    if(a==='close')pillSheetClose();
    else if(a==='dec')pillRulerGo(pillSh.i-1);
    else if(a==='inc')pillRulerGo(pillSh.i+1);
    else if(a==='step')pillSheetStep(+b.dataset.st);
    else if(a==='ruler'||a==='list')pillSheetView(a);
    else if(a==='pick')pillSheetSave(+b.dataset.mg);
    else if(a==='save')pillSheetSave(pillShVal());
  });
  // Escape closes it, the arrows move one tick — ahead of the other overlays' keys
  document.addEventListener('keydown',function(ev){
    if(!pillSh)return;
    if(ev.key==='Escape'){ev.stopImmediatePropagation();pillSheetClose();}
    else if(pillSh.view!=='ruler')return;
    else if(ev.key==='ArrowLeft'||ev.key==='ArrowDown'){ev.preventDefault();pillRulerGo(pillSh.i-1);}
    else if(ev.key==='ArrowRight'||ev.key==='ArrowUp'){ev.preventDefault();pillRulerGo(pillSh.i+1);}
  },true);

  function safe(fn){try{fn();}catch(e){try{console.error(e);}catch(e2){}}}
  /* a phone with no days on it has no record: a fresh install, or storage
     wiped with no snapshot to fall back on. The schedule still walks from
     TAPER_START, so without this Today would celebrate a clean streak that
     nothing on the phone backs up. Any logged day — even one at zero —
     is a record, and the app shows it as always. */
  function noRecord(){return !Object.keys(data.days).length;}
  function renderAll(){
    rcClear();
    computeToday();
    document.body.classList.toggle('no-record',noRecord());
    markSeenToday();   // witness today for the ladder before anything reads it
    safe(applyEra);
    [renderCountdown,renderStairs,renderPhases,renderTodayPlan,renderSchedCtl,renderSchedStrip,
     renderToday,renderYday,renderTrend,renderDayHead,renderJourney,renderHistory,renderHoldBanner,renderDayHeld,
     renderRitual,renderCheckin,renderLadder,renderAfter,
     renderBackupNudge,renderStory,renderUrge,renderGap,renderGlass,renderDash,renderFoldSums,
     renderUndoRestore,renderPlanSeg,renderFooterLine].forEach(safe);
    RENDER_HOOKS.forEach(safe);
    if(!$('detailOverlay').hidden)safe(renderXtras);
    // a day edited through a chart's tap-to-open must repaint the chart under it
    if(!$('czOverlay').hidden&&czKey)safe(function(){openChartZoom(czKey);});
    if(!$('dpOverlay').hidden&&dpKey)safe(function(){dpRender(dpKey,true);});
    safe(feelLive);
  }

  /* ================= events ================= */
  function logHit(pen){
    computeToday();   // the 4am boundary may have passed since the last paint
    /* the wave won. A timer still running must not go on to bank itself as
       "outlasted" — the one counter whose whole worth is that it is true.
       A timer past its 20 minutes is left alone, so a completed-but-not-yet
       -banked one still counts. */
    if(data.urgeStart&&Date.now()-data.urgeStart<URGE_MS)data.urgeStart=null;
    addHit(todayKey,new Date(),pen);
    save();renderAll();
    plusOne(pen);popBig();
  }

  /* hold-to-log: press and hold — the capsule washes with light and the
     knob's ring closes; complete the hold and it logs. Deliberate on purpose.
     The ring is a circle with pathLength=100, so no geometry is measured
     (the old rounded-rect perimeter math, and its negative-width error when
     pressed while hidden, are gone). */
  /* one hold, two capsules: the hit and, under it, the pen. Each owns its
     ring, its label and its own state. */
  function holdControl(btn,label,rect,idleTxt,pen){
    var HOLD=680, raf=null, doneT=null, t0=0, prog=0, holding=false, busy=false, hintT=null;
    btn.classList.add('idle');
    function fitRing(){
      rect.style.strokeDasharray='100';
    }
    function setProg(p){
      prog=p;
      rect.style.opacity=p>0.01?'1':'0';
      rect.style.strokeDashoffset=String(100*(1-p));
      btn.style.setProperty('--hold',p.toFixed(3));
    }
    function step(t){
      raf=null;
      var p=Math.min(1,(t-t0)/HOLD);
      setProg(p);
      if(p<1&&holding)raf=requestAnimationFrame(step);
    }
    function start(headStart){
      if(busy||holding)return;
      holding=true;
      if(hintT){clearTimeout(hintT);hintT=null;label.textContent=idleTxt;}
      btn.classList.remove('idle');btn.classList.add('holding');
      fitRing();
      buzz(5);
      t0=performance.now()-(headStart||0);
      // the timer owns completion; rAF only paints the ring
      doneT=setTimeout(complete,Math.max(0,HOLD-(headStart||0)));
      raf=requestAnimationFrame(step);
    }
    function cancel(){
      if(!holding)return;
      holding=false;
      if(doneT){clearTimeout(doneT);doneT=null;}
      if(raf){cancelAnimationFrame(raf);raf=null;}
      btn.classList.remove('holding');
      // a quick tap gets a gentle nudge toward the gesture
      if(prog<0.35){
        label.textContent='Press & hold';
        hintT=setTimeout(function(){label.textContent=idleTxt;hintT=null;},1100);
      }
      var from=prog,d0=performance.now();
      (function drain(t){
        if(holding||busy)return;
        var q=Math.min(1,(t-d0)/160);
        setProg(from*(1-q));
        if(q<1)requestAnimationFrame(drain);
        else btn.classList.add('idle');
      })(d0);
    }
    function complete(){
      holding=false;busy=true;
      doneT=null;
      if(raf){cancelAnimationFrame(raf);raf=null;}
      btn.classList.remove('holding');btn.classList.add('logged');
      setProg(1);
      logHit(pen);
      buzz(10);
      label.textContent=isZeroEra?'Logged':'Logged · '+(countOf(todayKey)||0)+' of '+cap;
      setTimeout(function(){
        btn.classList.remove('logged');
        label.textContent=idleTxt;
        setProg(0);
        btn.classList.add('idle');
        busy=false;
      },900);
    }
    btn.addEventListener('pointerdown',function(e){
      e.preventDefault();
      try{btn.setPointerCapture(e.pointerId);}catch(err){}
      start(0);
    });
    btn.addEventListener('pointerup',cancel);
    btn.addEventListener('pointercancel',cancel);
    btn.addEventListener('contextmenu',function(e){e.preventDefault();});
    // VoiceOver's double-tap arrives as a click with no pointer behind it
    btn.addEventListener('click',function(e){if(e.detail===0&&!busy&&!holding)start(HOLD*0.5);});
    btn.addEventListener('keydown',function(e){
      if((e.key==='Enter'||e.key===' ')&&!busy&&!holding&&!e.repeat){
        e.preventDefault();
        start(HOLD*0.5); // keyboard: same ritual, half the wait
      }
    });
  }
  holdControl($('holdLog'),$('holdLabel'),$('holdRingRect'),'Hold to log a hit',false);
  holdControl($('holdPen'),$('holdPenLabel'),$('holdPenRing'),'Hold to log a pen hit',true);
  $('btnMinus').addEventListener('click',function(){
    computeToday();
    var n=countOf(todayKey)||0;
    if(n>0){setCount(todayKey,n-1);renderAll();}
  });
  $('btnSlipUndo').addEventListener('click',function(){
    computeToday();
    var n=countOf(todayKey)||0;
    if(n>0){setCount(todayKey,n-1);renderAll();}
  });
  function logSlip(pen){
    computeToday();
    /* This used to DECREMENT whenever today already had a hit, so the Today
       card could record exactly one slip per day and a second tap deleted
       the first — flipping the day back to clean. A slip evening is rarely
       one hit, and "log it honestly" has to mean all of them. It always
       adds now; undo is the −1 beside it. */
    var n=countOf(todayKey)||0;
    if(n>0||confirm('Log a slip for today? It gets recorded honestly — data, not doom.')){
      if(data.urgeStart&&Date.now()-data.urgeStart<URGE_MS)data.urgeStart=null;
      addHit(todayKey,new Date(),pen);
      save();renderAll();
    }
  }
  $('btnSlip').addEventListener('click',function(){logSlip(false);});
  $('btnSlipPen').addEventListener('click',function(){logSlip(true);});
  $('btnHold').addEventListener('click',function(){
    // the hold itself is automatic (derived in schedule()) — this just
    // acknowledges the banner without disturbing the auto-adjustment
    data.holdPrompts[$('holdBanner').dataset.ykey]='ack';
    save();renderAll();
  });
  $('btnKeep').addEventListener('click',function(){
    data.holdPrompts[$('holdBanner').dataset.ykey]='kept';
    save();renderAll();
  });
  /* the schedule control — every button here edits the record the engine
     already derives from, so one save() re-adjusts the entire app. Bound to
     the schedule card and to the Today plan card: the landing offer renders
     on both, because the boundary it answers is lived on Today. */
  // a hold belongs to the rungs it was set on; when a move is undone they go with it
  function dropHolds(re){for(var k in data.holds)if(re.test(k))delete data.holds[k];}
  function handleSchedAct(ev){
    var b=ev.target.closest('[data-sc]');if(!b)return;
    computeToday();
    var act=b.dataset.sc, k=b.dataset.k, i=+b.dataset.i;
    if(act==='apply')delete data.holdPrompts[k];        // let the day hold its step after all
    else if(act==='decline')data.holdPrompts[k]='kept'; // and back again — nothing here is one-way
    // lock from TOMORROW, not today: the button says "lock the date HERE", and
    // today may itself be a charged extension day — an inclusive lockKey
    // (dk>=todayKey) reclassified today, refunding its extension and yanking
    // zero a day earlier while dropping the user two rungs mid-afternoon. The
    // date the user is looking at includes today's already-applied moves;
    // freeze everything after it.
    else if(act==='lock'){data.replan.lockFrom=dkeyOf(addDays(today,1));delete data.replan.lockTo;}
    else if(act==='unlock'){delete data.replan.lockFrom;delete data.replan.lockTo;}
    /* Re-file the ladder before saving: holds are stored by cap, and the
       whole app re-derives from the log on the next paint, so the switch
       needs no migration of its own — only the ladder swapped in first. */
    else if(act==='fine'){data.replan.fineBelow=cap;data.replan.fineAt=todayKey;delete data.replan.slowBelow;delete data.replan.slowAt;relader();}
    else if(act==='slow'){data.replan.slowBelow=cap;data.replan.slowAt=todayKey;delete data.replan.fineBelow;delete data.replan.fineAt;relader();}
    else if(act==='coarse'){delete data.replan.fineBelow;delete data.replan.fineAt;delete data.replan.slowBelow;delete data.replan.slowAt;relader();}
    /* the rebuild: anchor today, re-enter at the offered cap. The lock comes
       off with it — it froze the OLD descent's dates, and carrying it forward
       would freeze the new ones from birth (the card can re-lock). */
    else if(act==='reb'){data.replan.rebase={at:todayKey,cap:+b.dataset.cap};delete data.replan.lockFrom;relader();}
    else if(act==='unreb'){delete data.replan.rebase;dropHolds(/^r\d+$/);relader();}
    /* the landing: anchor today, re-enter at the offered cap. The frozen zero
       comes off with it — the boundary is un-crossed, and markSeenToday will
       stamp the real one when it is actually reached. The lock comes off for
       the same reason it does at a rebase. */
    else if(act==='land'){
      data.replan.landing={at:todayKey,cap:+b.dataset.cap};
      delete data.zeroAt;
      delete data.replan.lockFrom;
      relader();
    }
    /* undo restores the zero era; the anchor restamps itself on the next
       zero-era paint, to the same date the schedule still derives */
    else if(act==='unland'){delete data.replan.landing;dropHolds(/^l\d+$/);relader();}
    /* the finish: zero lands on the day after the last logged hit, and the
       capped rungs from there close unwalked. Two pieces of housekeeping the
       back-date makes necessary.
       The frozen zero comes off so markSeenToday can restamp the boundary to
       the earlier date — the same reason the landing clears it.
       And the days between the new zero and today get witnessed. markSeenToday
       only runs in the zero era, so days back-dated INTO it were never marked
       — cmObserved would read every one of them as unaccounted and break the
       run, on days the person has just testified to by name and date. The
       tap is the witness, which is the same standing a nightly check-in has.
       Only completed days: today gets its own mark from markSeenToday, on the
       ordinary terms, once the evening has actually happened. */
    else if(act==='finish'){
      var fk=b.dataset.k;
      var fd=dateOf(fk);
      while(dkeyOf(fd)<todayKey){data.cm.seen[dkeyOf(fd)]=1;fd=addDays(fd,1);}
      data.replan.finish={at:fk,on:todayKey};
      delete data.zeroAt;
      delete data.replan.lockFrom;   // it froze dates this move has just moved
      relader();
    }
    /* undo puts the remaining rungs back. The witness marks stay: they record
       that the app knew about those days, which stayed true, and cmObserved
       only ever reads days at or after the zero anchor. */
    else if(act==='unfinish'){delete data.replan.finish;delete data.zeroAt;relader();}
    /* the restart: close the first quit's zero era today and re-enter the
       ladder. The frozen zero comes off so markSeenToday can stamp the NEW
       boundary when the second descent reaches it — left in place it would
       still be pointing at the first quit, and every counter after the new
       zero would measure from a date months behind it. The lock comes off for
       the same reason it does at a rebuild: it froze dates this move replaces. */
    else if(act==='restart'){
      data.replan.restart={at:todayKey,on:todayKey,cap:+b.dataset.cap};
      delete data.zeroAt;
      delete data.replan.lockFrom;
      relader();
    }
    else if(act==='unrestart'){delete data.replan.restart;delete data.zeroAt;dropHolds(/^s\d+$/);relader();}
    else if(act==='rzcap'){rzCap=+b.dataset.cap||null;renderAll();return;}
    else if(act==='rzpace'){rzSel=b.dataset.p||'rec';renderAll();return;}
    /* back on a ladder after a later zero: a dated rebuild marked z, so the
       zero it closes becomes an interlude. The frozen zero comes off (the new
       descent stamps its own); a lock is bounded at today rather than deleted,
       so the week walked under it keeps its dates. */
    else if(act==='rez'){
      var rzO=data.replan.restart;
      if(rzO){
        if(!rzO.rebuilds)rzO.rebuilds=rzO.rebuild?[rzO.rebuild]:[];
        delete rzO.rebuild;
        var rc0=+b.dataset.cap, rp=b.dataset.p||'rec', ent;
        if(rp==='rec')ent=modelEntry(rc0);
        else ent={cap:rc0,hold:+rp};
        ent.at=todayKey;ent.z=1;
        rzO.rebuilds.push(ent);
        delete data.zeroAt;
        if(data.replan.lockFrom&&data.replan.lockFrom<todayKey)data.replan.lockTo=todayKey;
        else delete data.replan.lockFrom;
        // a week locks its date; an older lock simply runs on through it
        if(+rp===1){if(!data.replan.lockFrom)data.replan.lockFrom=todayKey;delete data.replan.lockTo;}
        rzSel='rec';rzCap=null;
        relader();
      }
    }
    /* the eighth move: anchor today inside the running restart, re-enter at
       the offered cap, and hold every rung below it for the chosen number of
       days. Nested under the restart it rebuilds, so a later restart carries
       its own rebuild away with it rather than inheriting this one. The lock
       comes off for the same reason it does at every other rebuild — it froze
       dates this move has just replaced, and the card can re-lock. */
    /* selecting a pace changes nothing on the record — it moves a highlight and
       rewrites the commit button's date. Repaint and leave without saving: a
       pick that wrote to storage would mark the backup stale for a decision
       that has not been made yet. */
    else if(act==='r2pick'){
      r2Sel=isNaN(+b.dataset.hold)?0:+b.dataset.hold;
      renderAll();
      return;
    }
    // ceiling and door state are the same kind of transient as the pace: they
    // move a highlight and rewrite the button, and write nothing to the record
    else if(act==='r2cap'){r2SelCap=+b.dataset.cap||null;renderAll();return;}
    else if(act==='r2open'){r2Open=true;r2SelCap=null;renderAll();return;}
    else if(act==='r2close'){r2Open=false;r2SelCap=null;renderAll();return;}
    else if(act==='wkopen'){wkOpen=true;renderAll();return;}
    else if(act==='wkclose'){wkOpen=false;renderAll();return;}
    else if(act==='r2'){
      if(data.replan.restart){
        var rsO=data.replan.restart;
        if(!rsO.rebuilds)rsO.rebuilds=rsO.rebuild?[rsO.rebuild]:[];
        delete rsO.rebuild;                       // the list is the record now
        var hd=isNaN(+b.dataset.hold)?2:+b.dataset.hold;
        var ne=hd===0?modelEntry(+b.dataset.cap):{cap:+b.dataset.cap,hold:hd};
        ne.at=todayKey;
        rsO.rebuilds.push(ne);
        delete data.replan.lockFrom;
        /* the week locks its date from its own first day. Today is safe to
           include, unlike the lock button's: nothing has been charged against
           a tail that starts this morning, so there is no extension to refund */
        if(hd===1)data.replan.lockFrom=todayKey;
        r2Open=false;r2SelCap=null;wkOpen=false;
        relader();
      }
    }
    /* undo pops the newest re-entry only. The ones before it have logged days
       filed against them and unwinding those would re-file days under ceilings
       they were never held to — the same reason every other undo here is
       same-day. */
    else if(act==='unr2'){
      var rsU=data.replan.restart;
      if(rsU){
        if(!rsU.rebuilds)rsU.rebuilds=rsU.rebuild?[rsU.rebuild]:[];
        delete rsU.rebuild;
        var popped=rsU.rebuilds.pop();
        // the week's own lock goes with it; a lock set by hand since stays
        if(popped&&popped.hold===1&&data.replan.lockFrom===popped.at)delete data.replan.lockFrom;
        // a re-entry after zero bounded the old lock at its own date: unbound it
        if(popped&&popped.z&&data.replan.lockTo===popped.at)delete data.replan.lockTo;
        // and the holds set on the generation that is going (it can be rebuilt again)
        var gp='2'+(rsU.rebuilds.length>0?rsU.rebuilds.length+'_':'');
        for(var hk2 in data.holds)if(hk2.indexOf(gp)===0&&/^\d+$/.test(hk2.slice(gp.length)))delete data.holds[hk2];
        if(!rsU.rebuilds.length)delete rsU.rebuilds;
      }
      relader();
    }
    /* a standing preference, not a dated move: no anchor, no undo row, and it
       re-derives every surface that reads a gap on the next paint */
    else if(act==='gapmax'){
      var gh=+b.dataset.h||0;
      if(gh)data.gapMaxH=gh;else delete data.gapMaxH;
    }
    else if(act==='hold')setHoldsAt(i,holdsAt(i)+1);
    else if(act==='unhold'){
      var m=holdsAt(i);
      setHoldsAt(i,m>0?m-1:m<0?m+1:0);
    }
    save();renderAll();
  }
  $('schedCtl').addEventListener('click',handleSchedAct);
  $('todayPlan').addEventListener('click',handleSchedAct);
  $('landCard').addEventListener('click',handleSchedAct);
  $('finishCard').addEventListener('click',handleSchedAct);
  $('restartCard').addEventListener('click',handleSchedAct);
  $('rebuildCard').addEventListener('click',handleSchedAct);
  $('btnEarlier').addEventListener('click',function(){
    var r=$('earlierRow');
    r.hidden=!r.hidden;
    if(!r.hidden){
      var n=new Date();
      $('earlierTime').value=pad(n.getHours())+':'+pad(n.getMinutes());
    }
    $('earlierMsg').textContent='';$('earlierMsg').hidden=true;
  });
  function addEarlier(pen){
    computeToday();
    var v=$('earlierTime').value;
    if(!v){$('earlierMsg').textContent='Pick a time first.';$('earlierMsg').hidden=false;return;}
    var hm=v.split(':');
    // times before the 4am cutoff belong to tonight (next calendar day)
    var dayShift=(+hm[0]<DAY_CUTOFF_H)?1:0;
    var ts=new Date(today.getFullYear(),today.getMonth(),today.getDate()+dayShift,+hm[0],+hm[1]);
    if(ts>new Date()){$('earlierMsg').textContent='That time hasn’t happened yet today.';$('earlierMsg').hidden=false;return;}
    if(data.urgeStart&&Date.now()-data.urgeStart<URGE_MS)data.urgeStart=null;
    addHit(todayKey,ts,pen);
    save();renderAll();
    $('earlierMsg').textContent='Added a '+(pen?'pen hit':'hit')+' at '+fmtTime(ts)+'. Tap again for another at the same time.';$('earlierMsg').hidden=false;
  }
  $('btnAddEarlier').addEventListener('click',function(){addEarlier(false);});
  $('btnAddEarlierPen').addEventListener('click',function(){addEarlier(true);});
  $('urgeChip').addEventListener('click',function(){
    if(!data.urgeStart){data.urgeStart=Date.now();}
    else if(Date.now()-data.urgeStart>=URGE_MS){data.urgeStart=null;}
    else if(confirm('Cancel the 20-minute timer?')){data.urgeStart=null;}
    else{return;}
    save();renderUrge();
  });
  $('heldOk').addEventListener('click',function(){
    var k=$('heldBanner').dataset.ykey;
    if(k)data.dayCheers[k]=1;
    save();renderDayHeld();
  });
  $('heldDrop').addEventListener('click',function(){
    var k=$('heldBanner').dataset.ykey;
    if(k)data.dayCheers[k]=1;
    setHoldsAt(idx,holdsAt(idx)-1);
    save();renderAll();
  });
  $('ckRows').addEventListener('click',function(ev){
    var d=ev.target.closest('.ck-dot');
    if(!d)return;
    computeToday();
    var k=d.parentNode.dataset.k,v=+d.dataset.v;
    var e=data.checkins[todayKey]=data.checkins[todayKey]||{};
    var was=ckComplete(e);
    e[k]=v;
    save();renderCheckin();
    if(!was&&ckComplete(e)){
      buzz([10,50,14]);
      setTimeout(function(){sparks($('checkinCard'),$('checkinCard'));},250);
    }
    if(!$('detailOverlay').hidden)renderXtras();
  });
  /* ---- after zero: plans, ladder ---- */
  $('planList').addEventListener('click',function(ev){
    var b=ev.target.closest('[data-pl]');if(!b)return;
    var act=b.dataset.pl,ed=$('plEdit');
    if(act==='del'){
      if(!confirm('Remove this plan?'))return;
      data.plans.splice(+b.dataset.i,1);save();renderAll();return;
    }
    if(act==='add'||act==='new'){
      ed.hidden=false;
      $('plCue').value=act==='add'?('it\'s '+b.dataset.l):'';
      ed.dataset.band=act==='add'?b.dataset.b:'';
      $('plThen').focus();
      return;
    }
    if(act==='save'){
      var cue=$('plCue').value.trim(),then=$('plThen').value.trim();
      if(!cue||!then)return;
      data.plans.push({cue:cue,then:then,band:ed.dataset.band||'',made:new Date().toISOString()});
      save();renderAll();
    }
  });
  $('cmBox').addEventListener('click',function(ev){
    var b=ev.target.closest('[data-cm]');if(!b)return;
    computeToday();
    if(b.dataset.cm==='claim'){
      var L=cmLadder();
      if(!L||L.owed<=0)return;
      if(!confirm('Mark '+money(L.owed)+' as claimed? This records that the reward was actually taken — it only counts if it was.'))return;
      data.cm.claimed[todayKey]=(Number(data.cm.claimed[todayKey])||0)+L.owed;
      save();renderAll();
      return;
    }
    if(b.dataset.cm==='who'){
      var who=prompt('Who holds the money and asks whether the day was clean?\n\nThe trials this is modelled on verified abstinence independently. A name here is the closest version of that available to an app.',data.cm.who||'');
      if(who===null)return;
      who=who.trim();
      if(who)data.cm.who=who; else delete data.cm.who;
      save();renderAll();
    }
  });

  $('btnShareStory').addEventListener('click',function(){
    var txt=storyText();
    if(navigator.share){navigator.share({text:txt}).catch(function(){});}
    else if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){$('storyMsg').textContent='Copied — paste it anywhere.';},
        function(){$('storyMsg').textContent=txt;});
    }else{$('storyMsg').textContent=txt;}
  });
  /* money saved: opt-in, needs one rough number */
  document.addEventListener('click',function(ev){
    if(!ev.target.closest('#costSet'))return;
    /* Ask in the unit people actually know. Nobody can price a single hit —
       the honest answer to that question is a shrug and a guess — but everyone
       knows roughly what a week costs them. Divide here instead, against
       BASELINE, which is the same number every money surface multiplies back
       by: a fully clean day is then worth exactly one seventh of the weekly
       figure, so the arithmetic closes instead of drifting. */
    var cur=data.spendPerWeek||(data.costPerHit?Math.round(data.costPerHit*BASELINE*7):'');
    var v=prompt('About how much did a normal week cost you, in dollars? Rough is fine — e.g. 120. Leave blank to stop tracking.',cur);
    if(v===null)return;
    var n=parseFloat(String(v).replace(/[^0-9.]/g,''));
    if(String(v).trim()===''){delete data.costPerHit;delete data.spendPerWeek;}
    else if(n>0){data.spendPerWeek=n;data.costPerHit=n/7/BASELINE;}
    else return;
    save();renderAll();
    if(!$('detailOverlay').hidden)renderXtras();
  });
  /* the why: one sentence, prompt-edited like the cost-per-hit flow */
  document.addEventListener('click',function(ev){
    if(!ev.target.closest('#whySet'))return;
    var v=prompt('Why are you doing this? One honest sentence — it shows up when a wave hits.',data.why||'');
    if(v===null)return;
    v=v.trim();
    if(v)data.why=v;else delete data.why;
    save();renderWhy();
  });
  /* zero-eve: a planned extra evening-only day, via the manual-hold engine */
  document.addEventListener('click',function(ev){
    if(!ev.target.closest('#extendEve'))return;
    if(holdsAt(BASE_PHASES.length-2)>=1)return; // one planned day only
    var z=zeroDate(),nz=addDays(z,1);
    if(!confirm('Hold the evening-only step one more day? Zero day moves to '+WEEKDAYS[nz.getDay()]+', '+fmtShort(nz)+'.'))return;
    var li=BASE_PHASES.length-2;
    setHoldsAt(li,holdsAt(li)+1);
    save();renderAll();
  });
  $('ritRows').addEventListener('click',function(ev){
    var row=ev.target.closest('.rit-row');
    if(!row)return;
    var r=data.ritual;
    r.done=r.done||{};
    r.done[row.dataset.k]=!r.done[row.dataset.k];
    var all=RITUAL_ITEMS.every(function(it){return r.done[it.k];});
    if(all){
      var wasDone=!!r.completedAt;
      r.completedAt=r.completedAt||new Date().toISOString();
      r.completedFor=todayKey; // which eve it was done for — zero can move
      if(!wasDone){
        buzz([15,60,15,60,25]);
        setTimeout(function(){sparks($('ritualCard'),$('ritualCard'));},300);
      }
    }else if(r.completedAt){
      // a line reopened un-completes the ritual, which brings the planned
      // extra day back within reach — the valve should outlive a mis-tap
      delete r.completedAt;
    }
    save();renderRitual();
  });
  $('gapBell').addEventListener('click',function(){
    if(!('Notification' in window))return;
    if(data.notifyWindows){data.notifyWindows=false;save();renderGap();return;}
    if(Notification.permission==='granted'){data.notifyWindows=true;save();renderGap();return;}
    if(Notification.permission==='denied'){
      var line=$('ghNote');
      if(line){if(gapTick){clearInterval(gapTick);gapTick=null;}line.textContent='Notifications are blocked in your browser settings.';setTimeout(renderGap,3000);}
      return;
    }
    Notification.requestPermission().then(function(p){
      data.notifyWindows=(p==='granted');save();renderGap();
    }).catch(function(){});
  });

  /* history rows: every day tap opens that day's page; the editor lives there now */
  $('historyRows').addEventListener('click',function(ev){
    if(ev.target.closest('.hall')){openDetail($('dayCard'),'Day by day');return;}
    var holder=ev.target.closest('.hrow');
    if(!holder)return;
    openDayPage(holder.dataset.key);
  });
  $('historyRows').addEventListener('keydown',function(ev){
    if(ev.key!=='Enter'&&ev.key!==' ')return;
    var holder=ev.target.closest('.hrow');
    if(!holder)return;
    ev.preventDefault();
    openDayPage(holder.dataset.key);
  });

  /* backup */
  // the nudge's "Copy one now" → the More view, backup section open and in view
  document.addEventListener('click',function(ev){
    if(!ev.target.closest('#backupGo'))return;
    var t=$('moreBtn');
    if(t)t.click();
    var det=$('backupDetails');
    if(det){
      det.open=true;
      setTimeout(function(){det.scrollIntoView({behavior:motionOK?'smooth':'auto',block:'center'});},80);
    }
  });
  /* backup messages: one line under the paste box, styled by outcome
     (ok = done, err = nothing happened, info = what to do next) */
  function setDataMsg(t,kind){
    var m=$('dataMsg');if(!m)return;
    m.textContent=t;
    m.className=t?'msg-'+(kind||'info'):'';
  }
  /* More > Backup: the row's live line says when a copy last left the phone */
  function renderBackupSum(){
    var el=$('backupSum');if(!el)return;
    var last=data.lastBackupAt;
    if(!last){el.textContent='No copy has left this phone yet';return;}
    var days=Math.floor((Date.now()-last)/MS_DAY);
    el.textContent='Last copy '+(days<1?'today':days===1?'yesterday':days+' days ago')+' · snapshot daily';
  }
  RENDER_HOOKS.push(renderBackupSum);
  /* More > Your why: the row reads as a quote once one is written */
  function renderWhyRow(){
    var r=$('whyRow');if(r)r.classList.toggle('filled',!!data.why);
  }
  RENDER_HOOKS.push(renderWhyRow);
  document.addEventListener("click",function(ev){if(ev.target.closest("#whySet"))renderWhyRow();});
  $('btnExport').addEventListener('click',function(){
    var json=JSON.stringify(data);
    $('dataBox').value=json;
    function fallback(){$('dataBox').select();setDataMsg('Select-all and copy the text above.','info');}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(json).then(function(){
        data.lastBackupAt=Date.now();save();renderBackupNudge();renderBackupSum();
        setDataMsg('Copied. Paste it somewhere safe (Notes works).','ok');
      },fallback);
    }else{fallback();}
  });
  /* share the backup through the system share sheet — one tap to Notes/Files */
  if(!navigator.share){$('btnShare').style.display='none';}
  $('btnShare').addEventListener('click',function(){
    if(!navigator.share)return;
    var json=JSON.stringify(data);
    var done=function(){
      data.lastBackupAt=Date.now();save();renderBackupNudge();renderBackupSum();
      setDataMsg('Shared — Notes or Files both make a safe home.','ok');
    };
    try{
      var f=new File([json],'taper-backup-'+todayKey+'.json',{type:'application/json'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){
        navigator.share({files:[f]}).then(done).catch(function(){});
        return;
      }
    }catch(e){}
    navigator.share({title:'Taper backup',text:json}).then(done).catch(function(e){
      if(!e||e.name!=='AbortError')setDataMsg('Sharing didn’t work here — use Copy instead.','err');
    });
  });
  function stashCurrent(json){
    try{localStorage.removeItem('ttz2-preimport');}catch(e){}
    try{localStorage.setItem('ttz2-preimport',json||JSON.stringify(data));return true;}catch(e){return false;}
  }
  var STASH_NO=' (This phone was too full to stash the data it replaced — there is no undo for this one.)';
  /* ---- a pasted pill history ----
     A dose record kept somewhere else — a note, a spreadsheet — comes in
     through the same box as a backup, but it is its own kind of paste and
     it only ever ADDS to the dose log:
       {"ttzPills":1,"year":2026,"pills":{…},"doses":{…}}
       pills : key → {name, id?, keys?, k?, off?}. A pill already on the
               list (by id, by name, or by one of `keys` standing as a word
               in its name) takes the doses, on the board or off it; one
               that isn't there is made — on the board unless `off`
       doses : "MM-DD" → ["HHMM v7.5 c p*2", …], on the phone's own clock.
               A key can carry its own year instead, "YYYY-MM-DD", so one
               paste can run across New Year; `year` is then needed only for
               the keys that don't (and not at all when none are short).
               A token is a pill's key and then its mg. A bare key is one
               pill and `*n` is n of them, a part of one too ("c*0.5", up
               to 3 decimals, over 0 and at most 20): logged at n × the mg
               that pill is set to on this phone. Where it has none the
               dose has no mg and keeps the count as `n`, shown as "×2" or
               "×½" — an mg is never made up for a dose
     All or nothing: one line that can't be read turns the whole paste away.
     A dose within 15 minutes of one already logged for the same pill is
     taken to be that dose and left out, so pasting twice adds nothing; two
     of one pill in the paste itself are two doses, however close. And
     a time that hasn't come yet is left out too. It is deliberately not
     shaped like a backup (no `days`), so a copy of the app from before this
     can't take it for one and offer to replace everything with it. */
  var PILL_HIST_SAME=15*60000;
  function pillHistRead(d){
    if(!d||typeof d!=='object'||d.ttzPills!==1)return null;
    var y=d.year,defs=Object.create(null),doses=[],k;
    function yOk(v){return typeof v==='number'&&v%1===0&&v>=2000&&v<=2100;}
    if(y!==undefined&&!yOk(y))return null;
    if(!d.pills||typeof d.pills!=='object'||d.pills instanceof Array)return null;
    if(!d.doses||typeof d.doses!=='object'||d.doses instanceof Array)return null;
    for(k in d.pills){
      var q=d.pills[k];
      if(!/^[a-z]{1,6}$/.test(k)||!q||typeof q!=='object'||typeof q.name!=='string'||!q.name.trim())return null;
      var def={name:q.name.trim().slice(0,40),keys:[]};
      if(typeof q.id==='string'&&/^[a-z0-9-]{1,40}$/.test(q.id))def.id=q.id;
      if(q.keys instanceof Array)for(var a=0;a<q.keys.length;a++){
        if(typeof q.keys[a]==='string'&&q.keys[a].trim())def.keys.push(q.keys[a].trim().toLowerCase());
      }
      if(q.k==='s')def.k='s';
      if(q.off===true)def.off=true;
      defs[k]=def;
    }
    for(k in d.doses){
      var md=/^(?:(\d{4})-)?(\d\d)-(\d\d)$/.exec(k),rows=d.doses[k];
      if(!md||!(rows instanceof Array))return null;
      var ky=md[1]?+md[1]:y;
      if(!yOk(ky))return null;   // a short key with no year to go with it
      for(var i=0;i<rows.length;i++){
        var m=typeof rows[i]==='string'?/^(\d\d)(\d\d)((?: [a-z]+(?:\d+(?:\.\d+)?)?(?:\*\d+(?:\.\d{1,3})?)?)+)$/.exec(rows[i]):null;
        if(!m)return null;
        var at=new Date(ky,+md[2]-1,+md[3],+m[1],+m[2]);
        // Nov 31 or 24:60 would roll over into some other day — not a time anyone wrote down
        if(at.getMonth()!==+md[2]-1||at.getDate()!==+md[3]||at.getHours()!==+m[1]||at.getMinutes()!==+m[2])return null;
        var toks=m[3].slice(1).split(' ');
        for(var j=0;j<toks.length;j++){
          var tk=/^([a-z]+)(\d+(?:\.\d+)?)?(?:\*(\d+(?:\.\d{1,3})?))?$/.exec(toks[j]);
          var mg=tk[2]?+tk[2]:0,n=tk[3]?+tk[3]:1;
          if(!defs[tk[1]]||(tk[2]&&!(mg>0&&mg<=100000))||!(n>0&&n<=20))return null;
          doses.push({t:at.getTime(),key:tk[1],mg:mg,n:n});
        }
      }
    }
    doses.sort(function(p,q){return p.t-q.t;});
    return {defs:defs,doses:doses};
  }
  // the pill on this phone a history's pill is: its id first, then one on the board over one off it
  function pillHistFind(def){
    var hit=null,best=0,dn=def.name.toLowerCase();
    data.pills.list.forEach(function(p){
      var n=p.name.toLowerCase(),byId=!!def.id&&p.id===def.id;
      var is=byId||n===dn||def.keys.some(function(key){
        var at=n.indexOf(key);
        return at>=0&&!/[a-z0-9]/.test(n.charAt(at-1))&&!/[a-z0-9]/.test(n.charAt(at+key.length));
      });
      if(!is)return;
      var sc=(byId?4:0)+(p.off?0:2)+1;
      if(sc>best){best=sc;hit=p;}
    });
    return hit;
  }
  /* what a history would add, worked out before anything is touched, so the
     question can say the number and a "no" leaves the log exactly as it was */
  function pillHistPlan(H){
    var now=Date.now(),res=Object.create(null),P={add:[],make:[],dup:0,ahead:0,from:0,to:0};
    H.doses.forEach(function(x){
      if(x.t>now){P.ahead++;return;}
      var r=res[x.key];
      if(!r){
        var p=pillHistFind(H.defs[x.key]);
        r=res[x.key]={def:H.defs[x.key],pill:p,id:p?p.id:'',had:p?pillTimes(p.id):[],n:0};
      }
      // only against what was here before: two in the paste, however close, are two
      if(r.had.some(function(u){return Math.abs(u-x.t)<=PILL_HIST_SAME;})){P.dup++;return;}
      if(!r.pill&&!r.n)P.make.push(r);
      r.n++;
      var mg=x.mg?x.mg*x.n:r.pill&&r.pill.mg?r.pill.mg*x.n:0;
      P.add.push({r:r,t:x.t,mg:+mg.toFixed(3),n:x.n});
      if(!P.from||x.t<P.from)P.from=x.t;
      if(x.t>P.to)P.to=x.t;
    });
    return P;
  }
  function pillHistApply(P){
    P.make.forEach(function(r){
      var id=r.def.id||'p'+Date.now().toString(36);
      while(pillOf(id))id+=Math.floor(Math.random()*36).toString(36);
      var p={id:id,name:r.def.name};
      if(r.def.k)p.k='s';
      if(r.def.off)p.off=true;
      data.pills.list.push(p);
      r.id=id;
    });
    var used=Object.create(null);
    data.pills.log.forEach(function(x){used[x.id+'@'+Date.parse(x.t)]=1;});
    P.add.forEach(function(x){
      // the same pill twice at one minute: the second goes a second on, as a press does
      var at=x.t,id=x.r.id;
      while(used[id+'@'+at])at+=1000;
      used[id+'@'+at]=1;
      var e={id:id,t:new Date(at).toISOString()};
      if(x.mg)e.mg=x.mg;else if(x.n!==1)e.n=x.n;
      data.pills.log.push(e);
    });
    pillSortLog();
  }
  function pillHistImport(d){
    var H=pillHistRead(d);
    if(!H||!H.doses.length){setDataMsg('That pill history can’t be read, so nothing was added.','err');return;}
    var P=pillHistPlan(H),n=P.add.length;
    function ds(c){return c+' dose'+(c===1?'':'s');}
    if(!n){
      setDataMsg(P.dup?'Nothing to add — '+(P.dup===1?'the one dose':'all '+P.dup+' doses')+' in that history '+(P.dup===1?'is':'are')+' already in your log.'
        :'Nothing to add — none of those times has come yet.','info');
      return;
    }
    var a=new Date(P.from),b=new Date(P.to);
    var span=dkeyOf(a)===dkeyOf(b)?fmtShort(a):fmtShort(a)+' – '+(a.getMonth()===b.getMonth()?b.getDate():fmtShort(b));
    var left=(P.dup?' '+ds(P.dup)+' already in your log '+(P.dup===1?'is':'are')+' left out.':'');
    if(!confirm('Add '+ds(n)+' ('+span+') to your pill log?\n\nNothing already logged is changed.'+left))return;
    // stashed first, so "Undo the last restore" takes the whole paste back out
    var stOk=stashCurrent();
    pillHistApply(P);
    save();renderAll();
    var on=[],off=[];
    P.make.forEach(function(r){(r.def.off?off:on).push(r.def.name);});
    setDataMsg(ds(n)+' added to Pills, '+span+'.'+
      (P.dup?' '+ds(P.dup)+' already in your log '+(P.dup===1?'was':'were')+' left alone.':'')+
      (P.ahead?' '+ds(P.ahead)+' timed later than now '+(P.ahead===1?'was':'were')+' left out.':'')+
      (on.length?' New on the board: '+on.join(', ')+'.':'')+
      (off.length?' In the record but off the board: '+off.join(', ')+'.':'')+
      (stOk?' (“Undo the last restore” takes them back out.)':STASH_NO),'ok');
  }
  /* The question before a backup replaces everything says what it would
     replace, and with what: the days and hits and doses in the paste beside
     the ones on the phone, and how much of the paste is damaged. A wrong
     paste — an old copy from Notes, half a backup, something that only
     looks like one — shows itself here, before it lands. Counted on a
     throwaway copy, so the real import repairs exactly as before. */
  function importAsk(raw,d){
    function tally(x){
      var ks=Object.keys(x.days).sort(),h=0;
      ks.forEach(function(k){var e=x.days[k];h+=((e&&e.hits)?e.hits.length:0)+((e&&e.adj)||0);});
      var lg=x.pills&&x.pills.log instanceof Array?x.pills.log.length:0;
      return {n:ks.length,h:h,p:lg,a:ks[0],b:ks[ks.length-1]};
    }
    function line(t){
      return t.n+' day'+(t.n===1?'':'s')+(t.n?' ('+fmtShort(dateOf(t.a))+(t.a!==t.b?' – '+fmtShort(dateOf(t.b)):'')+')':'')+
        ', '+t.h+' hit'+(t.h===1?'':'s')+', '+t.p+' pill dose'+(t.p===1?'':'s');
    }
    var all=Object.keys(d.days).length,probe=JSON.parse(raw),rp=repairDays(probe);
    var B=tally(probe),P=tally(data),bad=rp.dropped+rp.fixed,warn='';
    if(!B.h&&!B.p&&(P.h||P.p))warn='⚠ This backup holds no hits and no doses. Replacing would leave this phone with none of its own.\n\n';
    else if(bad&&bad*2>=all)warn='⚠ '+bad+' of the '+all+' days in this backup are damaged — it may not be a real backup.\n\n';
    return warn+'Replace everything on this phone with the pasted backup?\n\n'+
      'The backup: '+line(B)+'.\n'+
      'This phone now: '+line(P)+'.'+
      (bad&&!warn?'\n\n'+bad+' damaged day'+(bad===1?'':'s')+' in it would be dropped or repaired.':'')+
      '\n\nWhat is here now is stashed first — “Undo the last restore” puts it back.';
  }
  $('btnImport').addEventListener('click',function(){
    var raw=$('dataBox').value.trim();
    if(!raw){setDataMsg('Paste a backup into the box first.','err');return;}
    var hist=null;
    try{hist=JSON.parse(raw);}catch(e){}
    if(hist&&typeof hist==='object'&&hist.ttzPills!==undefined){pillHistImport(hist);return;}
    try{
      var d=JSON.parse(raw);
      if(!validShape(d))throw new Error('bad');
      if(!confirm(importAsk(raw,d)))return;
      // stash what's being replaced, so a wrong import is recoverable
      var stOk=stashCurrent();
      var rep=repairDays(d);
      data=normData(d);
      data.lastBackupAt=Date.now(); // the pasted copy IS a live backup
      save();dpEditOpen=false;renderAll();
      setDataMsg('Backup restored.'+(stOk?' (The data it replaced was stashed, just in case.)':STASH_NO)+
        (rep.dropped?' '+rep.dropped+' unreadable day'+(rep.dropped>1?'s were':' was')+' dropped.':'')+
        (rep.fixed?' '+rep.fixed+' day'+(rep.fixed>1?'s':'')+' had damaged entries repaired.':''),'ok');
    }catch(e){relader();rcClear();renderAll();setDataMsg('That doesn’t look like a valid backup.','err');}
  });
  /* Both destructive restores stash what they replace under 'ttz2-preimport'
     and say so. Nothing ever read that key back, so "stashed, just in case"
     was a promise the app could not keep — on a phone there is no console to
     dig it out with. This is the way back. */
  function renderUndoRestore(){
    var row=$('undoRow');if(!row)return;
    var has=false;
    try{has=!!localStorage.getItem('ttz2-preimport');}catch(e){}
    row.hidden=!has;
  }
  $('btnUndoRestore').addEventListener('click',function(){
    var raw=null;
    try{raw=localStorage.getItem('ttz2-preimport');}catch(e){}
    if(!raw){setDataMsg('Nothing stashed to undo.','info');renderUndoRestore();return;}
    var pd=null;
    try{pd=JSON.parse(raw);}catch(e){}
    if(!validShape(pd)){setDataMsg('The stashed copy is unreadable.','err');return;}
    if(!confirm('Put back the data that the last restore replaced? What is on the device now will be stashed in its place.'))return;
    var cur=JSON.stringify(data);
    repairDays(pd);
    data=normData(pd);save();
    var stOk2=stashCurrent(cur); // so the undo is itself undoable
    dpEditOpen=false;renderAll();renderUndoRestore();
    setDataMsg('Put back.'+(stOk2?' (What it replaced is now the stashed copy — tap again to swap back.)':STASH_NO),'ok');
  });
  $('btnSnap').addEventListener('click',function(){
    var snap=null;
    try{snap=JSON.parse(localStorage.getItem('ttz2-snap')||'null');}catch(e){}
    if(!snap||!snap.raw){setDataMsg('No automatic snapshot on this device yet — one is taken at the first open of each day.','info');return;}
    var sd=null;
    try{sd=JSON.parse(snap.raw);}catch(e){}
    if(!validShape(sd)){setDataMsg('The snapshot on this device is unreadable.','err');return;}
    if(!confirm('Replace current data with the automatic snapshot from '+snap.t+'? Anything logged since that snapshot is lost.'))return;
    var stOk3=stashCurrent();
    repairDays(sd);
    data=normData(sd);save();dpEditOpen=false;renderAll();
    setDataMsg('Snapshot from '+snap.t+' restored.'+(stOk3?' (The data it replaced was stashed.)':STASH_NO),'ok');
  });

  /* ================= the Plan tab's panes =================
     Four jobs, four panes, one control that names them. The pane is remembered
     between visits, except when a decision is live — see setView. */
  var PANE_KEY='ttz-plan-pane';
  var PANES=['today','ladder','adjust','after'];
  var planPane='today';
  var planDecision=false;   // set by renderSchedCtl: is a move actually on offer
  function planSegBtn(n){return document.querySelector('.pseg-b[data-pane="'+n+'"]');}
  function setPlanPane(n,soft){
    if(PANES.indexOf(n)<0)n='today';
    var want=n, b=planSegBtn(n);
    if(!b||b.hidden)n='today';           // never land on a segment that isn't there
    /* soft (boot): the After zero segment is un-hidden by the first render,
       so the saved choice is kept as the intent and not overwritten here */
    planPane=soft?want:n;
    document.querySelectorAll('.ppane').forEach(function(p){
      p.hidden=p.dataset.pane!==n;
    });
    document.querySelectorAll('.pseg-b').forEach(function(t){
      t.setAttribute('aria-selected',t.dataset.pane===n?'true':'false');
    });
    if(!soft)try{localStorage.setItem(PANE_KEY,n);}catch(e){}
    // the chosen segment scrolls itself into view when the control overflows
    var cur=planSegBtn(n);
    if(cur&&cur.scrollIntoView)try{cur.scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}
    /* Both horizontal strips live on the ladder pane, and a hidden pane has no
       width — every offset measures zero and they park at the far left, which
       for a two-descent ladder means opening on a taper that finished weeks
       ago. Re-centre the moment the pane is actually laid out. */
    if(n==='ladder'&&typeof centreStrips==='function')requestAnimationFrame(centreStrips);
  }
  (function(){
    var saved=null;
    try{saved=localStorage.getItem(PANE_KEY);}catch(e){}
    planPane=PANES.indexOf(saved)>=0?saved:'today';
    setPlanPane(planPane,true);
  })();
  document.getElementById('planSeg').addEventListener('click',function(ev){
    var b=ev.target.closest('.pseg-b');
    if(!b)return;
    setPlanPane(b.dataset.pane);
    buzz(3);
  });
  /* The dot, and the empty state. Between them they answer the two questions a
     person has about this pane without opening it: is there anything here, and
     if not, why not. */
  /* The motto asserts the two things the ladder guarantees. A gap ceiling
     makes the second half untrue — the gaps widen up to a line the person
     drew — and a footer insisting otherwise is the app arguing with a setting
     it offers. The first half never stops being true. */
  /* The Plan tab's front page: what today allows, when zero is, and the steps
     still to come — nothing else. Past steps are Journey's; every control is
     one tap away behind "Change the plan". */
  function psDay(d){return WEEKDAYS[d.getDay()].slice(0,3)+' '+fmtShort(d);}
  function renderPlanSimple(){
    var box=$('planSimple');if(!box)return;
    if(idx<0){box.innerHTML='';return;}
    var sch=schedule(), html='';
    if(isZeroEra){
      var n=Math.max(0,daysFree()), zs=zeroStats(), rs=restartSuggest();
      html='<div class="card ps-card"><div class="ps-top">'+
        '<div class="ps-f"><span class="ps-k">Clean run</span><span class="ps-n">'+n+'<small> day'+(n===1?'':'s')+'</small></span></div>'+
        '<div class="ps-f"><span class="ps-k">Zero since</span><span class="ps-n">'+fmtShort(zeroDay())+'</span></div></div>'+
        '<p class="ps-rule">The step-down is finished'+(zs&&zs.slips?' · '+zs.clean+' clean days banked, best run '+zs.best:'')+'.</p></div>'+
        '<div class="ps-acts">'+
        (rs?'<button class="btn ps-btn'+(rs.pattern?' acc':' ghost')+'" data-ps="adjust">Using again? Get back on a plan</button>':'')+
        '<button class="btn ps-btn ghost" data-ps="after">After-zero plans and rewards</button></div>';
      box.innerHTML=html;return;
    }
    var z=zeroDate(), dz=daysToZero(), pl=dayPlanOf(today,idx);
    var rule=phase.single?'Evening only · one sitting':phase.sessionMax+' a sitting · '+fmtGapH(spacingHNow())+' apart';
    var rows='';
    for(var i=idx;i<BASE_PHASES.length;i++){
      var r=sch[i], p=BASE_PHASES[i];
      if(!r||r.skipped||!r.start)continue;
      if(p.cap===0){
        rows+='<div class="ps-row zero"><span class="ps-cap">0</span><span class="ps-when">'+psDay(r.start)+'</span><span class="ps-days">zero</span></div>';
        break;
      }
      var a=i===idx?today:r.start, e=r.end||a, nd=Math.round((e-a)/MS_DAY)+1;
      var when=(i===idx?'Today':fmtShort(a))+(nd>1?' – '+(a.getMonth()===e.getMonth()&&i!==idx?e.getDate():fmtShort(e)):'');
      rows+='<div class="ps-row'+(i===idx?' now':'')+'"><span class="ps-cap">'+p.capText+'</span><span class="ps-when">'+when+'</span>'+
        '<span class="ps-days">'+nd+' day'+(nd===1?'':'s')+'</span></div>';
    }
    html='<div class="card ps-card"><div class="ps-top">'+
        '<div class="ps-f"><span class="ps-k">Today\'s limit</span><span class="ps-n">'+phase.capText+'</span></div>'+
        '<div class="ps-f"><span class="ps-k">Zero</span><span class="ps-n">'+fmtShort(z)+'</span><span class="ps-s">'+(dz===1?'tomorrow':'in '+dz+' days')+'</span></div></div>'+
        '<p class="ps-rule">'+rule+(pl&&pl.w&&pl.w.length?'<br><span>'+pl.w.join(' · ')+'</span>':'')+'</p></div>'+
      '<div class="card ps-card"><p class="ps-h">The steps from here</p><div class="ps-rows">'+rows+'</div></div>'+
      '<div class="ps-acts"><button class="btn ps-btn'+(planDecision?' acc':' ghost')+'" data-ps="adjust">'+(planDecision?'A change is suggested — review it':'Change the plan')+'</button></div>';
    box.innerHTML=html;
  }
  RENDER_HOOKS.push(renderPlanSimple);
  (function(){
    var box=document.getElementById('planSimple'), more=document.getElementById('planMore');
    if(!box||!more)return;
    box.addEventListener('click',function(ev){
      var b=ev.target.closest('[data-ps]');if(!b)return;
      more.open=true;
      setPlanPane(b.dataset.ps);
      setTimeout(function(){try{more.scrollIntoView({block:'start',behavior:'smooth'});centreStrips();}catch(e){}},60);
    });
    more.addEventListener('toggle',function(){if(more.open)setTimeout(function(){try{centreStrips();}catch(e){}},0);});
  })();
  function renderFooterLine(){
    var el=$('footerLine');if(!el)return;
    var m=gapMax();
    el.textContent=m?'The cap only goes down. The gaps widen to '+fmtGapH(m)+' and hold.'
                     :'The cap only goes down. The gaps only widen.';
  }
  function renderPlanSeg(){
    var dot=$('planSegDot');
    if(dot)dot.hidden=!planDecision;
    var empty=$('planAdjustEmpty'), ctl=$('schedCtl');
    if(empty){
      var bare=!ctl||ctl.hidden;
      empty.hidden=!bare;
      if(bare)empty.textContent='Nothing to change yet — the descent hasn\'t started. The schedule, its record, and every way to adjust it live here once it has.';
    }
  }

  /* ---- glass bar ---- */
  function renderGlass(){
    var gt=$('gbToday'),gz=$('gbZero');
    if(!gt)return;
    if(isZeroEra){
      gt.innerHTML='<span class="gbnum">'+Math.max(0,daysFree())+'</span>&nbsp; days off';
      gz.textContent='clean & climbing';
    }else{
      gt.innerHTML='Today &nbsp;<span class="gbnum">'+(countOf(todayKey)||0)+'</span>&nbsp;/ '+cap;
      gz.textContent='Zero · '+fmtShort(zeroDate());
    }
    renderGlassWin();
  }
  /* the schedule rides along while you scroll: next-window state in the bar */
  function renderGlassWin(){
    var el=$('gbWin');
    if(!el)return;
    if(isZeroEra||idx<0){el.textContent='';return;}
    if((countOf(todayKey)||0)>=cap){el.textContent='done today';return;}
    var gapH=phase.single?0:spacingHNow();
    var last=lastHitEver();
    if(!gapH||!last){el.textContent=phase.single?'evening only':'';return;}
    var openTs=last.getTime()+gapH*3600000;
    el.textContent=openTs>Date.now()?'next ~'+fmtTime(new Date(openTs)):'window open';
  }
  // shows once the day's count has scrolled away: on Today that is the
  // today card (if it is on screen at all), elsewhere the header
  window.addEventListener('scroll',function(){
    var tc=$('todayCard'), ref=(document.body.dataset.view==='today'&&tc&&tc.getClientRects().length)?tc:$('hero');
    var gbOn=ref.getBoundingClientRect().bottom<0;
    $('glassBar').classList.toggle('show',gbOn);
    $('glassBar').tabIndex=gbOn?0:-1;   // not a tab stop while it is invisible
  },{passive:true});
  $('glassBar').addEventListener('click',function(){
    window.scrollTo({top:0,behavior:motionOK?'smooth':'auto'});
  });

  /* ---- bottom tabs: one focused view at a time ---- */
  (function(){
    var VIEW_KEY='ttz-view', ORDER=Object.keys(VIEW_EL);
    var TITLES={today:'Today',plan:'Plan',journey:'Progress',learn:'Research',
      pills:'Today',pcal:'Plan',pprog:'Progress',plearn:'Research',more:'Backup'};
    /* two sides, each with its own four tabs (owner SD). A view belongs to
       one side; Backup (the header button) is about the whole record and
       keeps whichever side it was opened from. The side and the tab last
       open on each come back with the app. */
    var SIDE_KEY='ttz-side',SIDE_OF={today:'smoke',plan:'smoke',journey:'smoke',learn:'smoke',
      pills:'pills',pcal:'pills',pprog:'pills',plearn:'pills'};
    var side='smoke',lastOn={smoke:'today',pills:'pills'};
    try{if(localStorage.getItem(SIDE_KEY)==='pills')side='pills';}catch(e){}
    // slide the accent pill behind the active tab's glyph (transform only)
    function moveInd(animate){
      var bar=$('tabbar'),ind=bar&&bar.querySelector('.tab-ind'),on=bar&&bar.querySelector('.tab.on');
      // More is a header button, so on More no tab is current and the pill hides
      if(bar)bar.classList.toggle('no-ind',!on);
      if(!ind||!on||!on.offsetWidth)return;
      var still=!animate||!motionOK;
      if(still)bar.classList.add('no-anim');
      ind.style.setProperty('--ind-x',(on.offsetLeft+(on.offsetWidth-ind.offsetWidth)/2)+'px');
      if(still){void ind.offsetWidth;bar.classList.remove('no-anim');}
    }
    window.addEventListener('resize',function(){moveInd(false);});
    var tabVT=null;
    function setView(v,first){
      var prev=document.body.dataset.view;
      function apply(){
        document.body.dataset.view=v;
        document.body.dataset.side=side;
        document.querySelectorAll('#sideSeg button').forEach(function(t){
          t.classList.toggle('on',t.dataset.s===side);
          t.setAttribute('aria-pressed',t.dataset.s===side?'true':'false');
        });
        document.querySelectorAll('.tab').forEach(function(t){
          t.classList.toggle('on',t.dataset.view===v);
          t.setAttribute('aria-current',t.dataset.view===v?'page':'false');
        });
        var mb=$('moreBtn');
        if(mb){mb.classList.toggle('on',v==='more');mb.setAttribute('aria-current',v==='more'?'page':'false');}
        if($('viewTitle'))$('viewTitle').textContent=TITLES[v]||'';
        moveInd(!first);
        // the elapsed figures only move on the 30s tick — arrive to fresh ones
        // (not at boot: renderAll paints the view right after, with today set)
        if(side==='pills'&&!first)safe(pillsTick);
        // a tab tap is intent to look — unfold the section it leads to
        // a tab tap is intent to look: on Plan, land on the pane that has a
        // decision waiting rather than wherever you were last
        if(v==='plan')setPlanPane(planDecision?'adjust':planPane);
        if(!first)window.scrollTo({top:0,behavior:'instant'});
      }
      if(SIDE_OF[v]){side=SIDE_OF[v];lastOn[side]=v;}
      try{localStorage.setItem(VIEW_KEY,v);localStorage.setItem(SIDE_KEY,side);}catch(e){}
      // a toast is about the view it was raised on
      if(!first&&prev!==v)hideToast();
      /* tab View Transition: never on first render, never while a sheet or
         the card→detail transition owns the screen (a new VT would abort
         the card's) */
      var canVT=!first&&prev&&prev!==v&&typeof document.startViewTransition==='function'&&motionOK&&
        !detailBusy&&!activeVT&&$('detailOverlay').hidden&&$('czOverlay').hidden&&$('dpOverlay').hidden;
      if(canVT){
        var root=document.documentElement;
        root.setAttribute('data-dir',ORDER.indexOf(v)<ORDER.indexOf(prev)?'back':'fwd');
        root.classList.add('tabvt');
        var t=null, done=false;
        var fin=function(){if(done)return;done=true;if(tabVT===t)tabVT=null;root.classList.remove('tabvt');};
        try{t=document.startViewTransition(apply);}
        catch(e){fin();apply();t=null;}
        if(t){
          tabVT=t;
          t.finished.then(fin,fin);
          t.ready.catch(function(){});   // a second tap mid-switch skips this one: not an error
          // same Safari freeze guard as runCardVT: never leave it wedged
          setTimeout(function(){if(!done){if(typeof t.skipTransition==='function')t.skipTransition();fin();}},700);
        }
      }else apply();
      if(!first){
        staggerView(v);
        buzz(4);
      }
      // now that the view has a width, put the strips on today
      if(v==='plan')setTimeout(function(){try{centreStrips();}catch(e){}},0);
    }
    document.querySelectorAll('.tab').forEach(function(t){
      t.addEventListener('click',function(){setView(t.dataset.view);});
    });
    document.querySelectorAll('#sideSeg button').forEach(function(t){
      t.addEventListener('click',function(){
        if(t.dataset.s!==side||document.body.dataset.view==='more')setView(lastOn[t.dataset.s]);
      });
    });
    $('moreBtn').addEventListener('click',function(){setView('more');});
    // "Restore a backup" on an empty phone: straight to the box to paste into
    document.addEventListener('click',function(ev){
      var b=ev.target.closest&&ev.target.closest('[data-nr="restore"]');if(!b)return;
      setView('more');
      var bd=$('backupDetails');if(bd)bd.open=true;
      var box=$('dataBox');
      if(box)setTimeout(function(){box.scrollIntoView({block:'center'});box.focus();},60);
    });
    // center "+": jump to today and spotlight the hold-to-log button —
    // logging itself keeps its hold friction on purpose
    $('tabLog').addEventListener('click',function(){
      setView('today');
      // the page top on a tall phone; on a short one (SE, mini) the hold
      // control sits below the fold there, so bring the control itself clear
      // of the floating tab bar instead. Measured a beat later: the tab-switch
      // view transition swaps the views asynchronously.
      setTimeout(function(){
        var hb=$('holdLog'),tb=$('tabbar'),top=0;
        if(hb&&hb.offsetParent){
          var room=window.innerHeight-(tb?tb.getBoundingClientRect().height+28:110);
          var y=hb.getBoundingClientRect().bottom+window.scrollY;
          if(y>room)top=Math.max(0,Math.round(y-room+12));
        }
        window.scrollTo({top:top,behavior:motionOK?'smooth':'auto'});
      },40);
      var b=$('holdLog');
      if(b&&!$('heroCard').hidden){
        b.classList.remove('nudge');void b.offsetWidth;
        b.classList.add('nudge');
        setTimeout(function(){b.classList.remove('nudge');},1800);
      }
    });
    var saved=null;
    try{saved=localStorage.getItem(VIEW_KEY);}catch(e){}
    setView(saved&&Object.prototype.hasOwnProperty.call(VIEW_EL,saved)?saved:'today',true);
  })();

  /* ---- pull down to dismiss the detail page ---- */
  (function(){
    var ov=$('detailOverlay'), sh=ov.querySelector('.sheet')||ov;
    var startY=0,startX=0,dy=0,armed=false,dragging=false;
    ov.addEventListener('touchstart',function(e){
      if(detailBusy||ov.scrollTop>2){armed=false;return;}
      startY=e.touches[0].clientY;startX=e.touches[0].clientX;
      armed=true;dragging=false;dy=0;
    },{passive:true});
    ov.addEventListener('touchmove',function(e){
      if(!armed)return;
      dy=e.touches[0].clientY-startY;
      if(dy<=0&&!dragging){armed=false;return;}
      if(!dragging){
        var dx=Math.abs(e.touches[0].clientX-startX);
        if(dx>dy){armed=false;return;}   // a sideways swipe belongs to the strip under it
        if(dy<9)return;
      }
      if(ov.scrollTop>0&&!dragging){armed=false;return;}
      dragging=true;
      e.preventDefault();
      var t=Math.max(0,Math.min(dy*0.55,280));
      sh.style.transition='none';
      sh.style.transform='translateY('+t+'px)';
    },{passive:false});
    function end(){
      if(!armed)return;
      armed=false;
      if(!dragging)return;
      dragging=false;
      var t=Math.max(0,Math.min(dy*0.55,280));
      var closed=false;
      if(t>90){
        if(!supportsVT||!motionOK){
          sh.style.transition='transform .3s var(--e-exit)';
          sh.style.transform='translateY(105%)';
          ov.style.transition='opacity .25s ease';
          ov.style.opacity='0';
        }
        closed=closeDetail();
      }
      /* closeDetail can refuse (mid-transition) — always snap back rather
         than leave the overlay stranded partway down the screen */
      if(!closed){
        sh.style.transition='transform .35s var(--snap)';
        sh.style.transform='translateY(0)';
        ov.style.opacity='';
        setTimeout(function(){
          if(!dragging){sh.style.transition='';sh.style.transform='';}
        },360);
      }
    }
    ov.addEventListener('touchend',end);
    ov.addEventListener('touchcancel',end);
  })();

  /* ---- overlay gestures, shared: pull down to dismiss, swipe sideways
     to page. Touches inside a .cz-scroll pan the content instead. Used
     by the chart zoom (pages charts) and the day pager (pages days). ---- */
  function attachOverlayGestures(ov,body,onPage,onDismiss){
    // the sheet rides the finger; the scrim behind it stays put
    var sh=ov.querySelector('.sheet')||ov;
    var sx=0,sy=0,dx=0,dy=0,mode=null,armed=false,noswipe=false;
    ov.addEventListener('touchstart',function(e){
      armed=true;mode=null;dx=dy=0;
      sx=e.touches[0].clientX;sy=e.touches[0].clientY;
      // drags that start on a scrolling or scrubbable chart stay with it
      noswipe=!!e.target.closest('.cz-scroll,.rochart');
    },{passive:true});
    ov.addEventListener('touchmove',function(e){
      if(!armed)return;
      dx=e.touches[0].clientX-sx;dy=e.touches[0].clientY-sy;
      if(!mode){
        if(Math.abs(dx)<9&&Math.abs(dy)<9)return;
        if(Math.abs(dy)>Math.abs(dx)){
          if(dy>0&&ov.scrollTop<=2)mode='pull';
          else{armed=false;return;}
        }else{
          if(noswipe){armed=false;return;}
          mode='swipe';
        }
      }
      e.preventDefault();
      if(mode==='pull'){
        var t=Math.max(0,Math.min(dy*0.55,280));
        sh.style.transition='none';
        sh.style.transform='translateY('+t+'px)';
      }else{
        body.style.transition='none';
        body.style.transform='translateX('+(dx*0.4).toFixed(1)+'px)';
        body.style.opacity=String(Math.max(.35,1-Math.abs(dx)/480));
      }
    },{passive:false});
    function end(){
      if(!armed){mode=null;return;}
      armed=false;
      if(mode==='pull'){
        var t=Math.max(0,Math.min(dy*0.55,280));
        if(t>90){
          sh.style.transition='transform .26s var(--e-exit)';
          sh.style.transform='translateY(105%)';
          ov.style.transition='opacity .24s ease';ov.style.opacity='0';
          setTimeout(function(){
            onDismiss();
            // let the close timer hide it before the inline styles let go
            setTimeout(function(){
              sh.style.transition='';sh.style.transform='';
              ov.style.transition='';ov.style.opacity='';
            },300);
          },240);
        }else{
          sh.style.transition='transform .35s var(--snap)';
          sh.style.transform='translateY(0)';
          setTimeout(function(){sh.style.transition='';sh.style.transform='';},360);
        }
      }else if(mode==='swipe'){
        body.style.transition='';body.style.transform='';body.style.opacity='';body.style.animation='';
        if(Math.abs(dx)>70)onPage(dx<0?'left':'right');
      }
      mode=null;
    }
    ov.addEventListener('touchend',end);
    ov.addEventListener('touchcancel',end);
  }
  attachOverlayGestures($('czOverlay'),$('czBody'),function(dir){
    var i=CZ_ORDER.indexOf(czKey),ni=dir==='left'?i+1:i-1;
    if(ni>=0&&ni<CZ_ORDER.length){
      buzz(4);
      openChartZoom(CZ_ORDER[ni],dir);
    }
  },closeChartZoom);
  attachOverlayGestures($('dpOverlay'),$('dpBody'),dpPage,closeDayPage);

  /* ---- day pager wiring ---- */
  $('dpBack').addEventListener('click',closeDayPage);
  $('dpPrev').addEventListener('click',function(){dpPage('right');});
  $('dpNext').addEventListener('click',function(){dpPage('left');});
  $('dpBody').addEventListener('click',dayEditAction);

  /* ---- section pages ---- */
  $('detailBack').addEventListener('click',closeDetail);
  $('czBack').addEventListener('click',closeChartZoom);
  /* scrub-to-read: one delegated layer serves every big chart. A slide or
     tap reads the zone under the finger; tapping an already-selected day
     zone opens its day page. */
  (function(){
    var lastZone=null,wasOn=false;
    function scrub(e){
      var t=document.elementFromPoint(e.clientX,e.clientY);
      var z=t&&t.closest?t.closest('.rohit'):null;
      if(!z)return;
      if(e.type==='pointerdown')wasOn=(z===lastZone);
      if(z===lastZone)return;
      if(lastZone)lastZone.classList.remove('on');
      z.classList.add('on');lastZone=z;
      var host=z.closest('.rochart'),strip=host&&host.querySelector('.ro-strip');
      if(strip)strip.innerHTML=(z.dataset.ro||'')+
        (z.dataset.k?' <span style="color:var(--faint)">· tap again to open</span>':'');
    }
    var body=$('czBody');
    body.addEventListener('pointerdown',scrub);
    body.addEventListener('pointermove',function(e){
      // touch scrubs while the finger is down; a mouse scrubs on hover
      if(e.pointerType==='mouse'||e.buttons)scrub(e);
    });
    body.addEventListener('pointercancel',function(){
      // the browser took the gesture (scroll or pan) — an aborted touch
      // must not arm the second-tap latch or hold a selection
      wasOn=false;
      if(lastZone){lastZone.classList.remove('on');lastZone=null;}
    });
    body.addEventListener('click',function(e){
      // open the SELECTED zone (the one the strip is describing), not
      // whichever sliver the second tap technically landed on
      if(!wasOn||!lastZone||!lastZone.dataset.k)return;
      if(!e.target.closest('.rohit'))return;
      openDayPage(lastZone.dataset.k);
    });
  })();
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      if(!$('dpOverlay').hidden)closeDayPage();
      else if(!$('czOverlay').hidden)closeChartZoom();
      else if(!$('detailOverlay').hidden)closeDetail();
      return;
    }
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!$('dpOverlay').hidden){
      // don't hijack the arrows while typing in the editor's time input
      if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
      e.preventDefault();
      dpPage(e.key==='ArrowLeft'?'right':'left');
      return;
    }
    if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute&&e.target.getAttribute('data-key')&&e.target.classList.contains('chip')){
      e.preventDefault();
      openDayPage(e.target.getAttribute('data-key'));
      return;
    }
    if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute&&e.target.getAttribute('data-big')){
      e.preventDefault();
      openChartZoom(e.target.getAttribute('data-big'));
    }
  });
  document.addEventListener('click',function(ev){
    var dz=ev.target.closest('[data-czgo]');
    if(dz){
      var ni=CZ_ORDER.indexOf(dz.dataset.czgo),ci=CZ_ORDER.indexOf(czKey);
      openChartZoom(dz.dataset.czgo,ni===ci?null:(ni>ci?'left':'right'));
      return;
    }
    var ch=ev.target.closest('.chip[data-key]');
    if(ch){openDayPage(ch.dataset.key);return;}
    var zb=ev.target.closest('[data-big]');
    if(zb){
      // Safari doesn't focus tabindex elements on tap — do it ourselves so
      // closing the chart returns focus to where the user was
      try{zb.focus({preventScroll:true});}catch(e){}
      openChartZoom(zb.dataset.big);
      return;
    }
    var xb=ev.target.closest('.xopen');
    if(xb){openDetail($(xb.dataset.target),xb.dataset.title);return;}
  });

  /* ---- cockpit tile wiring ---- */
  [['dtHero','todayCard','Today'],['dtScore','todayCard','Today'],
   ['dtWindow','todayCard','Today'],['dtZero','stepSection','The step-down']].forEach(function(m){
    $(m[0]).addEventListener('click',function(){openDetail($(m[1]),m[2]);});
  });
  $('dtTrend').addEventListener('click',function(){openChartZoom('trend');});
  $('dtUrge').addEventListener('click',function(){
    if(!data.urgeStart){data.urgeStart=Date.now();}
    else if(Date.now()-data.urgeStart>=URGE_MS){data.urgeStart=null;}
    else if(confirm('Cancel the 20-minute timer?')){data.urgeStart=null;}
    else{return;}
    buzz(5);
    save();renderUrge();renderDash();
  });
  if(dashMQ.addEventListener)dashMQ.addEventListener('change',function(){renderAll();});

  /* ---- fold state: remembered per fold, deliberately outside the ttz2 shape ---- */
  (function(){
    var FOLD_KEY='ttz-folds';
    function foldPrefs(){try{return JSON.parse(localStorage.getItem(FOLD_KEY)||'{}');}catch(e){return {};}}
    document.querySelectorAll('details.fold').forEach(function(d){
      var s=foldPrefs();
      if(s.hasOwnProperty(d.id))d.open=!!s[d.id];
      d.addEventListener('toggle',function(){
        var p=foldPrefs();p[d.id]=d.open?1:0;
        try{localStorage.setItem(FOLD_KEY,JSON.stringify(p));}catch(e){}
      });
    });
  })();

  /* ---- smooth <details> accordions ---- */
  document.querySelectorAll('details').forEach(function(d){
    var sum=d.querySelector('summary');
    if(!sum)return;
    var anim=false;
    sum.addEventListener('click',function(e){
      e.preventDefault();
      if(anim)return;
      if(!motionOK){d.open=!d.open;return;}
      var startH=d.offsetHeight;
      anim=true;
      if(!d.open){
        d.open=true;
        var endH=d.offsetHeight;
        d.style.height=startH+'px';
        void d.offsetHeight;
        d.style.transition='height .38s var(--spring)';
        d.style.height=endH+'px';
        setTimeout(function(){d.style.height='';d.style.transition='';anim=false;},390);
      }else{
        var cs=getComputedStyle(d);
        var closedH=sum.offsetHeight+(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0);
        d.style.height=startH+'px';
        void d.offsetHeight;
        d.style.transition='height .3s var(--spring)';
        d.style.height=closedH+'px';
        setTimeout(function(){
          d.open=false;
          d.style.height='';d.style.transition='';anim=false;
        },310);
      }
    });
  });

  /* ---- scroll reveal ---- */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
      });
    },{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.history,.guide-link,details:not(.fold),.footer').forEach(function(el,i){
      el.classList.add('reveal');
      el.style.transitionDelay=((i%3)*0.06)+'s';
      io.observe(el);
    });
    // section headings and phase lists reveal as blocks
    document.querySelectorAll('.section > h2').forEach(function(el){
      el.classList.add('reveal');io.observe(el);
    });
    // trend + record cards already covered by .history
    var pw=$('phases');
    if(pw){pw.classList.add('reveal');io.observe(pw);}
  }

  /* re-render when returning to the app (new day, timer state) — and if
     another context (Safari tab vs installed app) saved newer data while we
     were hidden, adopt it instead of clobbering it with our stale copy */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){
      // don't leave a card view-transition frozen mid-flight when Safari
      // backgrounds us — skip it so the overlay can't wedge half-drawn
      if(activeVT&&typeof activeVT.skipTransition==='function')activeVT.skipTransition();
      return;
    }
    if(adoptNewerRecord())rcClear();
    renderAll();
  });
  // a page restored from the back-forward cache never fires visibilitychange
  window.addEventListener('pageshow',function(e){if(e.persisted){if(adoptNewerRecord())rcClear();renderAll();}});
  /* Reconciliation used to live only in visibilitychange, which fires on a
     hidden→visible transition. Two contexts BOTH visible — the installed
     PWA beside the same page in a Safari tab, or iPad Split View — never
     transition, so each kept writing its own stale copy over the other's
     logged hits. 'storage' fires in every other context the moment one of
     them saves, which is exactly the case that was missing. */
  function adoptNewerRecord(){
    try{
      var raw=localStorage.getItem('ttz2');
      if(!raw)return false;
      var d=JSON.parse(raw);
      if(validShape(d)&&(d._ts||0)>(data._ts||0)){data=normData(d);return true;}
    }catch(e){}
    return false;
  }
  window.addEventListener('storage',function(ev){
    if(ev.key&&ev.key!=='ttz2')return;
    if(adoptNewerRecord()){rcClear();renderAll();}
  });

  /* clock tick: "left this session", "next session", and the 4am day
     boundary are all time-driven — without this they only refresh on an
     interaction or a tab switch, so a screen left open shows a session
     as still open hours after its 30-minute window closed */
  var tickKey=null;
  setInterval(function(){
    if(document.hidden)return;
    computeToday();
    if(todayKey!==tickKey){tickKey=todayKey;dailySnap();renderAll();return;}
    safe(renderToday);
    safe(renderDayHead);
    safe(renderYday);
    // the cockpit is the one surface with no scroll and no interaction — a
    // phone propped in landscape only ever repainted it on rotation, so its
    // countdown and "since last hit" tiles sat frozen at whatever time it
    // was turned sideways. It is the view most likely to be left watching.
    safe(renderDash);
    // never repaint the pager out from under an open editor — dpRender
    // replaces #dpBody, and a half-filled <input type="time"> goes with it
    if(!$('dpOverlay').hidden&&dpKey===todayKey&&!dpEditOpen)safe(function(){dpRender(dpKey,true);});
    safe(feelLive);
    TICK_HOOKS.forEach(safe);
  },30000);

  renderAll();
  booted=true;
  tickKey=todayKey;
  safe(function(){staggerView(document.body.dataset.view||'today');});

  /* theme toggle: auto -> dark -> light -> auto */
  (function(){
    var btn=$('themeBtn');
    var mq=matchMedia('(prefers-color-scheme: dark)');
    function pref(){try{return localStorage.getItem('ttz-theme');}catch(e){return null;}}
    function apply(){
      var p=pref();
      var dark=p==='dark'||(p!=='light'&&mq.matches);
      document.documentElement.classList.toggle('dark',dark);
      document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){
        m.setAttribute('content',dark?'#0A0C11':'#F2F3F6');
      });
      btn.innerHTML=icon(p==='dark'?'moon':p==='light'?'sun':'auto');
      btn.setAttribute('aria-label','Theme: '+(p||'auto')+' — tap to change');
      // capRGB/_paper are theme-aware and write inline colours — repaint
      // everything that calls them, or it stays tuned to the old theme
      if(typeof booted!=='undefined'&&booted){safe(renderStairs);safe(renderPhases);safe(renderTodayPlan);safe(renderDash);}
    }
    btn.addEventListener('click',function(){
      var p=pref();
      var next=p==='dark'?'light':p==='light'?null:'dark';
      try{
        if(next)localStorage.setItem('ttz-theme',next);
        else localStorage.removeItem('ttz-theme');
      }catch(e){}
      apply();
    });
    if(mq.addEventListener)mq.addEventListener('change',apply);
    apply();
  })();

  /* offline support */
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').then(function(reg){
      document.addEventListener('visibilitychange',function(){if(!document.hidden)reg.update().catch(function(){});});
    }).catch(function(){});
    /* a new build took over: reload, but never under an open sheet, editor
       or half-typed field — wait for the next time the app is put away.
       Unless nothing has been touched since the app came to the front: the
       update check runs on every reopen, so the new build usually lands a
       second or two after it, before a finger is down. Waiting for the next
       time the app is put away is what made an update take two reopens;
       a reload before any press can't lose anything. */
    var hadCtl=!!navigator.serviceWorker.controller, swReload=false, swTouched=false;
    ['pointerdown','keydown','input'].forEach(function(t){
      document.addEventListener(t,function(){swTouched=true;},true);
    });
    document.addEventListener('visibilitychange',function(){if(!document.hidden)swTouched=false;});
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(!hadCtl){hadCtl=true;return;}
      if(swReload)return;swReload=true;
      function go(){location.reload();}
      if(document.hidden||!swTouched)go();
      else document.addEventListener('visibilitychange',function v(){if(document.hidden){document.removeEventListener('visibilitychange',v);go();}});
    });
  }
})();
