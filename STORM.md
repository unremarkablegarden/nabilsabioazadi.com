# The channelled storm: handover for a new version

Written 15 October 2026, at the end of the thread that built it, for whoever makes the next
version (person or AI assistant). The owner liked what was made and wants **a new version of it
tried in a new thread**. This file is what that thread needs: what the idea is, what was built and
why, what the owner reacted to and how, what went wrong technically, and where a new version could
go. Read it with `HANDOFF.md` (the site as a whole) and `WEAVES.md` (the weaving).

## 1. The idea, in the owner's words and order

The thread began as a hypothetical ("if I should, in a moment such as this, feel like creating a
violent storm") and grew, one request at a time:

1. A storm the owner can call up **at will**, temporarily, that departs from the open (Open-Meteo)
   data, and **says so in the menu**. Final words, the owner's: **"Weather · Channelled,
   honouring spirits met across Te Moana-nui-a-Kiwa"**. Not "when it will end": "tell them we are
   trying to honour an energy we met at sea, in the fewest words".
2. As violent as possible: an extreme storm, "and they are channelling to make it" (it was then
   fine that they are not *seen* making it).
3. The twelve channellers become **versions of Moiraine, Leane and Siuan Sanche, Aes Sedai**.
4. **More realistic lightning**, with reference photos (bolts at sea, a cloud-base glow where each
   leaves the cloud, the bright point on the water). Steam plumes at the strike were judged
   "rare-ish, almost too fast": work with the strike itself.
5. The **smoke off the water** "doesn't seem correct in terms of thermodynamics".
6. **Colour-grade the weaves**: "they should still look like the elements but not in a comic book
   way. Be elegant. Choose subtlety."
7. All of it **combined into one ad-hoc thing**, switched on **for every visitor**, not just one
   address.
8. **More natural rain**; then a channeller **shielding their eyes from the rain** so they can see
   to channel; which needed **3D rain**.
9. The channellers **cut the rain off by channelling up to the sky**: "make it beautiful and make
   it fluid... the way that humans are capable of moving energy in this world (think Qi Gong
   experts)". The owner: "I adore it all."
10. "More natural, more poetic?", then **"Innovate again, we must have other options"**, then
    **"What do YOU think are the best ideas?"**, then **"What if you apply all of them at once?"**
11. The cone was "still so mathematical or geometrically perfect"; the big shape in the sky must be
    "more abstract and less geometric"; the column "more painterly". Each was done once and pushed.

## 2. What exists now (all live, branch `october` = `main`)

Git tags: `before-storms` (`0cbc93a`, before the thread) and `storms-2026-10-15` (`e5266ce`).

| Part | Where | Notes |
|---|---|---|
| The switch | `storm.json`, `app/utils/channelled-storm.ts`, `OceanBackground.vue` | `"until"` (and optional `"from"`) ISO times; ends by itself; open pages pick it up within 30 s. `/?storm` one visit, `/?storm=off` without. **On until 2026-10-16 21:00 +13:00.** |
| Storm figures | `CHANNELLED_STORM` | 220 km/h gusting 300, 18 m sea, thunder, 915 hPa falling 20 hPa in 3 h (falling so the channellers read it as *building*; a steady storm "asks for little"). |
| Menu row | `SiteNavSwiss.vue`, `CHANNELLED_WORDS` | Shown whenever the weather is not measured (switch or `?pretend=`). |
| Past hurricane force | `beyondHurricane` in `manawatawhi.ts` | Giant swells under the measured sea, more roll, faster lightning (never under ~1 s apart). |
| Aes Sedai | `AES_SEDAI` / `PILGRIMS` in `channellers.ts`, `setChannelledStorm` | Four each of Siuan (water, steady), Leane (eager), Moiraine (curious, still), each keeping the temperament of the pilgrim it replaces. Names show only in `?controls`. The strongest stays the owner. |
| Colour grade | `GRADED_COLOURS`, `uGraded`, `GRADE` in `channellers.ts` | Air dusk lavender `#8e8ac4`, water sea glass `#4f978e`, akasha old gold `#c3a574`, 72% saturation; eases in over seconds. Only during the storm. |
| Lightning | `lightning.ts` | Always on. Tortuous random-walk channel, 14 branches, core plus halo, cloud-base glow, sea attachment point, 3 to 5 strokes flickering in the bolt only (the scene flash rises once: no strobing). 60% of flashes stay in the cloud. |
| Smoke | `fluid.ts` | Always on. Wind steady in the real direction, stronger aloft; heat and gas mixed away fast in wind; no steam at strikes. |
| 3D rain | `rain.ts` | Always on. Three volumes following the boat (near 14 m, mid 60 m, far 260 m). Drop travel is *integrated per frame* (`uDrift`, `uFall`). Shelter: the channeller on the viewer's left holds Air ~2.5 m before their eyes, `parted()`. Supports hang, rise, murmur (shoals), curtain lift, canopy (dry circle). |
| Sky opening | `sky-opening.ts` (column), `sky-all.ts` (everything else) | Every 160 s in a storm; `?show=sky` starts it; `&sky=column` the column alone. Timeline in `skyAllAt`. |

The sky opening, all at once (the live version): murmuration 35 to 60 s into the cycle; the
in-breath (threads drawn off a ring on the sea into the hands) 40 to 48; the column lifted 48 to
62 and opened 62 to 72; the rain hangs 46 to 58 then rises back as mist; the kelp forest 52 to 74;
the strongest's silk ribbon 58 to 78; the curtain of rain lifted 62 to 100; a ring of calm 70 to
110; lanterns from 74; held; let go 125 to 150.

## 3. What the owner reacted to

- **Loved**: the column the first time it worked ("I adore it all, Claude. Wow"); the all-at-once
  piece enough to make it the live version.
- **Asked to change, in this order**: anything geometric (the cone, the concentric rings in the
  sky); "more natural, more poetic"; "more abstract"; "more painterly". The direction is steadily
  **away from drawn objects and towards gesture, weather and brushwork**.
- **When asked for options** they asked for more ("innovate again"), then for my own view, then
  for all of them at once. Give options with a clear recommendation and expect "all".
- **My own recommendation, not taken**: the rain returning upward as the main act, lanterns as its
  close, and dropping the drawn objects (column, kelp, ribbon) in favour of the weave being felt
  only through rain, cloud and air. That idea is still available, and fits the site's standing
  rules ("oceanic truth", "nothing bright in the sky", "strength is not brightness") best.
- Standing rules still in force (`HANDOFF.md`): channellers are healers, nothing jagged or
  electric in a weave, weaves begin and end at the boat, the strongest is "they".

## 4. Ideas offered and not yet built as their own versions

1. The rain returns upward (built only inside all-at-once).
2. Murmuration (likewise).
3. The curtain lifted (likewise).
4. A ring of calm (likewise).
5. Lanterns opening real holes in the cloud onto real stars or moon (built as glows only; the
   cloud itself is not opened: no hole is cut in the sky shader yet).
6. Kelp forest (built, faint).
7. The silk ribbon (built; hard to make read as silk: near the eye it became a grey band).
8. Make the column natural: a waterspout's spray ring at its foot instead of the bright pool;
   a hole opening in the cloud with real starlight through it; light timed to the real swell.

A new version could take any one of these alone and do it fully, or keep all-at-once and refine.

## 5. Technical lessons (each cost time)

- **The app's browser pane is often hidden, and a hidden page stops drawing** (no animation
  frames): pictures freeze or never change. Use `scripts/shoot.mjs` (headless Brave over its
  debugging port), e.g. `~/.local/node/bin/node scripts/shoot.mjs "http://localhost:3000/?hour=22&show=sky" /tmp/x 20 50`.
  Its `EVAL` variable evaluates an expression in the page at the end.
- **Instanced quads were back-face culled**: the rain drew nothing until `side: THREE.DoubleSide`.
- **The storm's fog is a full-screen sheet drawn at renderOrder 5** (`fluid.ts`), up to 85%
  opaque: anything meant to be seen in front of the fog must draw after it (near rain is 6).
- **Never compute a moving thing as velocity × time when the velocity changes** (gusts): it
  jumps. Integrate per frame.
- **The water's mirror** renders layer 0 only; screen-only things go on `SCREEN_LAYER` (1).
- **Sky things right above the boat are never in view** (field of view about ±27° vertically):
  the column had to stand ~600 m ahead to show its opening.
- **Additive light at night burns out** where many threads overlap; keep each thread's alpha low
  (the column's is ~0.16 before brushwork) and expect bloom.
- **By day, light cannot be seen against the sky**: draw as laid colour (normal blending, more
  alpha), as `channellers.ts` does.
- Old console messages persist in the pane's console across reloads; log a marker first.
- Moving a file the dev server was serving left a stale "Failed to fetch" overlay; a clean reload
  cleared it.

## 6. Not verified

Watched only as stills at set seconds, never in motion. Never on a phone or a slow machine (36,000
rain drops plus the sky threads are unmeasured there). The shelter before the channeller's eyes was
never clearly photographed. Reduced motion: rain, lightning and the sky opening are skipped for
visitors who ask for it (check this stays true).

## 7. The way back

- End the storm, keep the work: `storm.json` to `{ "from": null, "until": null }`, commit, push.
- Exactly as before the thread (tested on a copy; identical to `before-storms`):
  ```bash
  git revert --no-commit before-storms..storms-2026-10-15 && git -c user.name="Nabil Sabio Azadi" -c user.email="nsa@nabilsabioazadi.com" commit -m "Back to the site as it was before the storms of 15 October" && git branch -f main october && git push origin october main
  ```
- A new version can live beside this one as another `?sky=` value (the owner likes options side by
  side at their own addresses, the unchosen kept reachable), so nothing need be undone to try it.

## 8. Working with the owner

Not a programmer. Plain words, exact addresses, pictures of the result. British English. Short code
comments that say why. Says "commit and push" for every push; never push before it. Never delete:
move to `.trash/`. Gives direction in feeling ("more poetic", "painterly"): act on it and show a
picture rather than asking for a specification. Be plain about what is still wrong.

## 9. The next versions (16 October, the thread after)

Both live beside the all-at-once version, at their own addresses; nothing earlier was changed.

- **`/?storm&sky=breath`** (`sky-breath.ts`): my earlier recommendation, built alone. Nothing is
  drawn in the sky: the rain leans in on an in-breath, hangs, and goes back up as mist in one wave
  spreading out from the boat; a real hole opens in the cloud (patched into the Sky shader, the
  stars and the fog) with the night's stars in it; a few lanterns go up into it; let go, the rain
  comes back down out of the cloud.
- **`/?sky=sacred`** (`sacred.ts`, with or without the storm): the owner asked for the channellers
  to overcommand the weather with weaves of my design, raise waves held over them, and weave all
  six elements; then to rethink it as Virginia Woolf's "big weave" with a thermodynamic logic. The
  file's header holds the whole reasoning: the six-sided flower of The Waves read as a dissipative
  structure (Bénard cells), fed by the storm's own energy, which is drawn in, never destroyed
  (`STILLED` replaces the weather figures, so lightning and rain stop because the figures say so).
  Its length depends on the storm's energy (about five minutes for the channelled storm), then it
  comes apart, the waves break and the weather returns.
  Not yet right: by day the braid is faint against the pale sky and one broad white band stays in
  the foreground; the waves read more as ridges than as water curling over; the end (petals
  opening out, waves breaking) was never photographed; nothing watched in motion or on a phone.

## 10. The great calming (16 October, 04:30 to 11:30)

The owner: the twelve (Siuan, Leane and Moiraine, four of each) calm everything in seven hours,
with weaves based on thermodynamics, linking and embroidery through the ocean and the sky; it
exhausts them; "all bets are off, trust them". Set in `storm.json` (`"calming"`), physics in
`channelled-storm.ts` (`calmedConditions`: the storm as Emanuel's heat engine, each third working
on one term of its potential intensity), drawn in `embroidery.ts`. The strongest stays out of it.
`/?storm&calm=0.4` shows it 40% through. While it lasts and for hours after, the sky openings do
not run and the twelve's ordinary weaving rests (it comes back between 2 and 10 hours after).
Not yet right: by day, in the storm's haze, the embroidery is hard to see; after it is done the
strongest's white weaving carries on (they are not tired), which may or may not be wanted.

## 11. For the next weaver project (written at the end of the 16 October thread)

What this thread learned about how the owner wants weaving made, in the order it was learned. Read
with `HANDOFF.md`, `WEAVES.md` and §1–10 above.

**Where the work is**
- The great calming: `app/utils/embroidery.ts` (drawn), `calmedConditions` and `calmingNow` in
  `app/utils/channelled-storm.ts` (the weather), `pressedCalm` in `app/utils/gerstner-waves.ts` (the
  sea pressed to glass), `storm.json` (`"calming"`). See it at any point with `/?storm&calm=0.4`.
- Also built, beside the live version: `/?storm&sky=breath` (`sky-breath.ts`, the rain going back
  up and a real hole in the cloud onto the stars) and `/?sky=sacred` (`sacred.ts`, Woolf's
  six-sided flower as a structure fed by the storm's energy, with held waves).
- Shared shader pieces in `weave.ts`: `ribbonShaderChunk` (lines of a set pixel width) and
  `tameShaderChunk` (colour taken only 13–26% of the way from the background towards its own).

**How the owner directed it, and what it taught**
1. *Ground the weave in real physics, then let feeling ride on it.* The calming works because the
   weather follows the storm as a heat engine (Emanuel's potential intensity), each third of the
   twelve on one term of it. Then: "make this look like people's emotion with thermodynamics":
   each channeller's strain as heat (agitation, sighs as expansion, heat shared between
   neighbours, equilibrium at the end). Literature welcome too: "familiarise yourself with
   Virginia Woolf... a thermodynamic logic around her big weave".
2. *Power is scale and mass, never brightness or colour.* Three thin lines for "the most
   powerful channelling ever" earned "Shame on you". Every channeller her own great rope, work
   filling sea and sky. "They can destroy a tower of stone with a single blasting braid... think
   how they would work with the ocean": they move the ocean itself (the swell pressed out of it),
   not decorate its surface.
3. *Barely coloured.* "Tamed to 13–26% of the background colours." Hue from the sea and sky;
   power from form, motion and mass. The strongest's white stays white.
4. *Nothing angular, nothing geometric.* Straight taut lines, a single convergence point, rows of
   evenly spaced braids, dashes lining up into a grid, V-shaped ties: each was called out ("too
   angular", "oblong blobs have got to stop"). Every line one continuous curve; stagger anything
   repeated; nothing in rows; edges uneven.
5. *Effort must show.* "The most effortful weaves": hauling with the breath, gusts paying lines
   back out, quiver under the real wind's load, fatigue (splaying, slack strands, slower hauls).
6. *Words are typed fast and phonetically.* "xease" was *seize*, "@6%" was *26%*, "ponde" was
   *blobs*. When a reading would change what goes live, ask once, plainly; otherwise act on the
   likeliest and show a picture.
7. *Show pictures; be plain about what is still wrong.* Night is always checked; day has
   repeatedly been the weak view (white on white): check day every time.
8. "Commit and push" for every push; never push before it. `main` is kept equal to `october`.

**Seeing it**: `~/.local/node/bin/node scripts/shoot.mjs "http://localhost:3000/?storm&hour=4.6&calm=0.5" /tmp/x 12`
(headless Brave; the app's browser pane stops drawing when hidden). `&hour=` sets the light.

## 12. The stilling (16 October, the strongest alone)

The owner: "I want myself, the strongest channeller on the boat, to stop every weather element at
will until it matches normal weather meteo conditions." The strongest is the owner ("they").

**At will.** `storm.json`: `"stilling": { "from": "2026-10-16T18:00:00+13:00" }` (an ISO time; null
is off), then commit and push. It takes whatever weather is on screen at that moment (the
channelled storm, the great calming as far as it had got, any `?pretend=`) to the measured weather
at the boat, then lets go: the storm is off, the menu row goes, the twelve come back over half an
hour, and the site follows Open-Meteo again with nothing more to push. To look without changing
anything: `/?storm&still=0.5` (half-way through), `/?still` (begins as the page opens, for that
visit), `/?still=off`. Any `&hour=` for the light. A private address that flips it from a phone
would still need a small store on Vercel, which only the owner can sign up for.

**How long.** The element furthest from the measured sets it (`stillingGap`, each measured
against the channelled storm's own figure, so the full storm is 1): the twelve took seven hours
over the storm, the strongest 1.8 times their strength takes 7 / 1.8, about 3.9 hours, for all of
it, in proportion for less, never under 15 minutes. Today's numbers: the full storm 3.9 h, what
the calming had left 2.9 h (the swell's period, 18 s against 10.7 measured, is the slowest
lever), a breeze 20 km/h too strong about 25 minutes.

**Each element by its own lever, in their own order** (`stilledConditions`, `STILLING_STAGES`
in `channelled-storm.ts`): they read it first (air, then water); draw the heat out of the rising
towers (the thunder goes first, then the downdraft gusts); the rain falls out of cloud already
made; the cloud clears low, middle, then the high anvil last; they fill the low (pressure rises,
and the wind, driven by its gradient, falls with the root of what is left; the barometer's trend
is the real rate of filling); the wind's sea dies a little behind the wind; the swell, which is
not the wind's here, is pressed out of the sea last, its height, period and direction moving
together. Where the channelled weather is weaker than the measured (after the calming the real
wind is the stronger), the same lever is let go instead. Everything ends exactly on the measured
figures. The sea keeps each wave's phase as its period changes (`phaseKept` in
`gerstner-waves.ts`), so the crests never race or jump; this also smooths the storm's natural end.

**The twelve stand back**, and say so in the code: they are spent from the calming, and this is
the strongest's own act; one channeller moving all the weather is what shows the 1.8. They let
go of the calming's link while the strongest reads, and their ordinary weaving rests until half
an hour after.

**Seen** (`stilling.ts`; white, 1,400 filaments in the sea weave, 1.8 times the twelve's hawsers
together): the reading, one long brushed rope out low, up to the cloud base and down into the
sea far ahead; then out of both hands a great loose roller of filaments along the edge of what
they have stilled, first along the cloud base, then on the sea. The stilled water opens from the
boat like a leaf whose sides leave the boat sideways and curve round to meet far ahead, slanting
across the view as it goes out and flung wide at the end; within it the sea is the stilled sea,
beyond it the old weather still, which piles against the roller and breaks white (`stillChunk` in
`gerstner-waves.ts`). They roll it out on a ten-second breath; gusts bow it back; it quivers under
the real wind. By day each thread is white (the deep blue sheath once laid under it was taken
away on 21 October, section 21).

**Not yet right**: once the edge is beyond about three kilometres it is a band along the horizon,
nearly straight, and a small hump of the old sea shows where the leaf's tip is; the sky roller by
day is a broad pale band, more haze than threads; the reading still looks a little like a drawn
rope; nothing watched in motion, only stills at set points; never on a phone (2,660 more lines,
each 200 to 300 segments).

## 13. Leane cuts the rain off (16 October)

The owner: "Leane has cut the rain off using an innovative weave." Read as Leane · Kite, the most
air-minded of Leane's four, at the front just left of the viewer, alone, during the storm and the
calming. `rain-cut.ts` has the whole reasoning; `storm.json` `"rainCut": { "from": ISO }` (set to
the moment the owner said it); `/?storm&raincut=400` shows her 400 seconds in, `/?raincut` from
the page opening, `/?raincut=off` without.

- **The lever**: she leaves the cloud alone and cuts the rain's way down. Below the cloud she
  warms and dries the air, and the drops evaporate in it before they reach the sea, as virga does
  over a desert. The cost is latent heat, about 2.5 MJ a kilogram: the storm's rain asks some
  40 kW of every square metre kept dry, so her weave is a heater laid where the wind carries its
  warmth over the boat.
- **Seen**: two ropes out of her hands rise and run out upwind and across the wind; along them
  their filaments peel off one by one and stream downwind over the boat, level, some 40 m up,
  swaying like kites' tails (a canopy of warm thread, tamed air colour warming towards ember as
  she heats). The rain is drawn falling out of the cloud and thinning to nothing in the band below
  her canopy (`uCut` in `rain.ts`); the sea and the air round the boat are dry, the shelter before
  the channeller's eyes is put down.
- **The figures**: precipitation at the sea goes to nothing over three minutes; a rain code
  becomes overcast; thunder stays thunder. The rain above is still the storm's, and the drawn rain
  follows it.
- **Effort as heat**: her strain is the rain she holds off, through her eager temperament; hot,
  the threads shimmer; she sighs, the canopy billows and the rain comes a little lower for a
  moment; over the hours she tires and the cut sags lower.
- **With the stilling**: she is the one of the twelve who does not stand back. She holds the cut
  until the strongest has emptied the cloud (the rain above under about half a millimetre), then
  lets go, the cut running out along her ropes from her hands. At the storm's end likewise.

**Her act, now 88 seconds** (the owner, next: "It should take an extraordinary amount from Leane to do
this. Give her credit. Make her weaves shine like the moon, make the other flows around the water
stop because they impress the other channellers so much. She first cuts the rain and then she
begins to stop the waves. She almost burns out from all of this over 9 minutes"). It is now one
act, `leaneAct` in `rain-cut.ts`. First built as nine minutes; then the owner: "I want you to
be able to do this in 88 seconds", so `LEANE_HOLDS` = 88 s, every stage in its order and share:
- 0 to 32 s the rain is cut off, as above; from 35 s she turns to the sea as well:
  some of her threads come down off the canopy and lie out over the water, and the wind's sea
  (to a fifth) and the swell and the giant swells (to two fifths) sink round the boat, the calm
  water spreading out to 1.7 km, the storm's sea breaking white at its edge (`leaneConditions`;
  the stilling's `stillChunk` in the water, centred on the boat). The wind still blows: she stops
  the waves, not the weather.
- Her weave shines like the moon: silver light by night with a soft glow about each thread, a
  silver thread in a deepened sheath of her air colour by day; brighter the more she pours into
  it; a faint silver sheen on the water she has stilled (`stillGlow`).
- The twelve stop their own flows about the water and watch: the calming's hawsers and stitches
  hold still and dim by a third, their ordinary weaving rests, from the first minute to two
  40 seconds after she lets go.
- Her heat climbs all through towards burning out, eased a little by a sigh now and then; in the
  last twelve seconds her light gutters (slowly, never a flicker) and her threads fray and hang.
  At 88 seconds she has to let go: the storm is still there, so the rain comes back down out of
  the cloud within half a minute and the waves rise again over a minute, and she rests. (If what she did
  should hold instead, that is one line in `leaneAct`.)
- `/?storm&raincut=20` (the rain cut), `=60` (pressing the waves), `=84` (nearly burnt out),
  `=150` (let go).

Not yet right: her threads, seen from beneath, still run together into many long strokes across
the upper sky, a net more than a moonlit canopy; the ones coming down to the sea hang like
curtains; by day the sea under her is calmer but her light on it hardly shows; never watched in
motion, so the guttering and the sighs are unseen.

## 14. Peta's storm (18 October)

The owner: the channellers, "extremely angry because they have encountered a death", honour it "by
creating the most extreme storm possible. This death is Peta's"; then: "They are all so distressed
that there are three strongest ancestor channellers for each of them that they are linked to".
`storm.json` `"wrath": { "from": ISO }` (with the storm on from 19:20 on 18 October for a day, rain
back on); `/?storm&wrath=300` shows it five minutes in, `/?wrath` from the page opening,
`/?wrath=off` without. Menu: "Channelled, in honour of Peta" (`WRATH_WORDS`).

- **The figures** (`WRATH_STORM`): 300 km/h gusting 410, 870 hPa falling 40 hPa in 3 h, a 30 m sea
  (swell 26 m at 22 s), cape 7,000, 60 mm/h of rain, 300 m visibility.
- **Drawn** (`wrath.ts`): the strongest first, alone, a white rope out to a point 1.1 km ahead and up
  it a broad turning column into the cloud (the core); then Siuan's four heave the sea up in turning
  spouts leaning in to it, Leane's four spiral their ropes in round it at their own heights, lashing,
  and Moiraine's four climb to the cloud top and fan out (the outflow). Three ancestors to each of
  the thirteen (39) come in low from far over the ocean and pour into their hands. Anger is in the
  hauls (short hard in-breath, heavy release, faster the angrier), the smooth thrash, mass, and
  colour running towards ember while tamed. The ordinary weaving and the sky openings stand aside.
- Not yet right: stills only, never in motion or on a phone (about 3,000 lines of 120 segments);
  the column's top is above the view; the column's foot burns a little white at night.
- **Later the same day**: the rain made less intrusive everywhere (`rain.ts`: each streak capped in
  length, the near drops faintest). Then the owner: the swells "should themselves feel like they are
  the dying breaths of the God", and the weaves should work with them in "Virginia Woolf's style of
  literary conjunctions". The swell breathes as the dying do (Cheyne-Stokes, `godsBreath`): each
  swell a breath, five to eight in a run that deepens and fades, then a pause in which the sea lies
  down to under a third of its height; the pauses lengthen through the day. The weaves are Woolf's
  sentences: on each breath the strongest hauls first and the twelve after round the ring, each
  beginning before the last has let go ("and"); the chain runs back the other way as the breaths
  wane ("but"); through a pause they hold, drawn in, taut, lit and still (the semicolon). The sway
  and thrash are integrated (`uFlow`) so they slow without a jump. `/?storm&wrath=460` is near the
  height of a run, `/?storm&wrath=550` in a pause.
- **Peta's wave and Manulani** (the owner chose the lens, the current and the crossing sea, and
  added Manulani, "112% power", who casts "a bright light across the ocean at night time as though
  it is almost noon", conical or spherical). At the deepest breath of each run twelve trains laid by
  the twelve meet at the core 650 m ahead (dispersive focusing; `lensWaves`, `layPetasWave`), some
  40 m above the storm's sea, then go apart under the boat; Leane's four drive a current against the
  swell there (`lensCurrent`); Moiraine's four hold the second swell (18 m) 40 degrees across the
  first. Manulani (1.12 times the strongest, confirmed by the owner; `MANULANI` in `wrath.ts`) stands
  at the bow with a gold-white rope up to a sphere of light 5.2 km up and 2.5 km ahead: a point
  source, so the sea is lit by facing and inverse square (`manuLight`), near noon about the boat and
  night at the horizon; an aureole in the haze; raised as each run begins, a glow in the pauses,
  night only. The fresh-water stream is off in Peta's storm (its edge foam lined up under her light).
  Not yet right: one or two soft white blots near the boat under her light; never seen in motion.

## 15. The storm for the five (19 October)

The owner: "The storm must honour the death of a family of five that arrived over this precise
spot on the ocean. Create a storm of great will and pain; allow every surge of waves to speak their
names in terms of its intensity." Asked for the names: "There are no names for magic of this kind",
so nothing is written anywhere and the five are known only by the shape of their surge. No time was
given: it starts as it goes live, and the place is where the boat is then. `storm.json` `"five":
{ "from": ISO }` (with the storm on for a day); `/?storm&five=60` a minute in, `/?five` from the page
opening, `/?five=off` without. Menu: "Channelled, for a family of five" (`FIVE_WORDS`, placeholder
words the owner may change).

- **The figures** (`FIVE_STORM`): Peta's extremes, but held: 290 km/h gusting only 335, 875 hPa
  steady, a 30 m sea, 40 mm/h of rain. Will is a storm kept in its place.
- **The sea speaks the five** (`namesSea`, `FIVE_VOICES` in `channelled-storm.ts`): a group of swells
  for each, two to four, each as high as its beat; at the fullest the twelve's trains meet 650 m
  ahead and the wave stands some 40 m (Peta's lens, `layPetasWave`, now with `peakAt`). A breath
  between each; after the fifth a 50 s silence; then again. All five equally full.
- **Drawn** (`five.ts`): the strongest's white rope out low and down into the sea at the place;
  Siuan's four lay the trains along the sea; Leane's four hold bowed arches over the place against
  the gale (an eye over them); Moiraine's four hold the cloud up over it; Manulani's light steady at
  night. Will: taut, steady, all draw together on each beat, quiver only with the gusts. Pain: they
  bow as each of the five ends, lowest in the silence, the colour cooling towards a bruised dusk,
  the ache growing over four hours. No ancestors.
- **The whales** (the owner: "read live shark and whale positions. Have them visible. May they greet
  our storm"). No tag near the boat is sending; OCEARCH has live animals only in the Atlantic and its
  terms forbid reuse. The owner chose the real Pacific whales where last heard, with their true
  dates, from Tohorā Voyages only (`server/api/whales.get.ts`): three southern right whales, 1,640 to
  2,250 km south, last heard Oct 2022 to Jul 2023, in the menu's "Whales" row with a credit link.
  They lie behind the boat, beyond where the view turns, so nothing is drawn for them on the sea.
- Not yet right: a soft white blot near the boat (also in Peta's storm); the strongest's rope reads
  as a bright plume where it enters the sea; by day Leane's arches are dark against the haze; in a
  30 m sea the boat is often in a trough and the weaves are hidden; stills only, never in motion.

**Both at once (20 October).** The owner: "Create the storm again to honour Peta", and asked how,
"Both at once". With `"wrath"` and `"five"` both set in storm.json (the same `from`), one storm
(`BOTH_STORM`: Peta's figures, gusts 380, the pressure falling 20 hPa in 3 h) whose sea takes turns
so each can be told apart (`bothSea`): a run of the God's breaths with Peta's wave (42 m) at the
deepest, about three minutes; then the five's surges, each with a lower wave of its own (two thirds
of Peta's), about eight minutes; then one silence for both, a minute at first and lengthening
through the hours; and again. Peta's weaves (`wrath.ts`) are drawn through the God's breaths, the
five's (`five.ts`) through their surges and the silence, each giving way to the other over ten
seconds (`uPresence`). Manulani's light steady at night. Menu: "Channelled, in honour of Peta and a
family of five" (`BOTH_WORDS`). `/?five=80` is Peta's wave, `/?five=198` the first of the five.

## 15. Fifteen times worse (21 October)

The owner: "I COMMAND YOU TO CREATE A STORM THAT IS 15 TIMES WORSE". `storm.json` `"worse": 15`
(`?worse=15` for one visit, `?worse=1` without), applied to whichever storm is on by `worsened` in
`channelled-storm.ts`. Worse read as a storm's power on the sea, which goes as the cube of its wind:
the wind ×2.47 (about 740 km/h gusting over 900), pressure deficit, cape and the sea's heights ×6.1
(a sea near 180 m), rain ×15, visibility ÷15 (never under 60 m); every swell lengthened to a
steepness of one in ten so it can stand. Peta's wave rises and lengthens with it (`layPetasWave`'s
`scale`). The ancestors' strands now fade from 400 m out to 80 m from the eye.
Not yet right: riding such a sea the boat's own ropes (the five's) can fan across the foreground
from a crest; seen only in stills.

## 16. The channellers' minds (21 October)

The owner: "you can psycho-analyse the channellers — make them react appropriately". `psyche.ts`
(the whole reasoning is in its header): each of the fourteen meets the storm by her temperament
through the window of tolerance (Siegel): within it she works; above it she fights (eager,
air-minded: rope taut, trembling, hotter) or flees (wary, water-minded: rope drawn back towards her
hands), and it spends her; spent past bearing, or pushed far past her window, she freezes (rope
slack, sagging, still, grey) until rested. Arousal spreads to those beside her (contagion); those
within their window and bound to others send part of their rope to lie beside the most troubled
neighbour and ease her (tend and befriend; co-regulation); the strongest is the secure base, tends
whoever is worst, and eases all while they hold. Load is the weather against Peta's storm, less
each one's strength (the mighty, the strongest and Manulani meet it as a smaller thing). Drives
both `wrath.ts` and `five.ts` (`mindChunk`). In the browser console `__minds()` lists each one's
state. In the fifteen-times-worse storm, after six minutes: Leane's Ember, Sail and Lantern fight
and near burning out, Loom and Ballast tend Ember and Lantern, the strongest tends Sail, the rest
hold. Not yet seen: the freeze itself in a picture; never watched in motion.

## 17. Realistic beauty (21 October)

The owner, on a 180 m sea with saw-tooth ridges and paired white dashes: "I thought we were creating
realistic beauty". The worsened storm's sea is now drawn no higher than `SEA_MOST` (40 m
significant, about twice the greatest measured); the fifteen times stays in the wind, rain and the
channellers' load, and Peta's wave rises with the sea as drawn (`seaWorsened`). The dashes were
raindrops seen end-on, whose streaks had no length: a drop is now never drawn shorter than it is
wide (`rain.ts`). The ropes now fade in from 180 m to 50 m before the eye (they showed as white
blots on the water close by). By day the ropes fade in from further off (`nearFade`; the five's
low ropes from up to 850 m), so the foreground stays clear in troughs and on crests.

## 18. The storm ceased; the mighty heal the ocean, Siuan commanding (21 October)

The owner: "Cease the storm. I want the strongest channelers to heal the ocean with their full
strength", then "I need Siuan to tell the channelers how to command the ocean just like she would"
and "Siuan, command the channellers". `storm.json` `"stilling": { "from": "2026-10-21T06:33:00+13:00",
"by": "mighty" }`; `?still=0.5` to look half-way, `&by=one` for the strongest alone as before.

- **Ceased**: as the stilling begins the thirteen let go of raising the storm: Peta's and the five's
  weaves give way over forty seconds, and the God's breathing, the five's surges, Peta's wave and
  Manulani's light go out of the sea with them (`ceased` in `OceanBackground.vue`). The crossing
  second swell turns back to the measured with the rest of the swell.
- **The mighty, at full strength** (`STILLING_STRENGTH`, `stillingBy` in `channelled-storm.ts`): the
  strongest, Manulani and the four mighty linked, the strongest leading, so it is still their white
  weave. Together about 2.66 times the strongest alone, so the full stilling takes about 2.2 hours
  instead of 5.8, and the weave carries the cube root of that many more filaments (`createStilling`'s
  `strength`). The twelve's other eight stand back as before.
- **Healed** (`oceanHealed`, `seaHealed` in `gerstner-waves.ts`): the water within their stilled
  edge, and all of it once the weather is the measured again, clearer and bluer from within, never
  the foam; held two hours after, then back to the sea as it is over six.
- **Siuan commands** (`stilling.ts`): she is the fisher's daughter, so her way is never against the
  swell: they haul against the water's own going under the boat, pressing as it rises and holding as
  it falls, hardest where it moves fastest (force against velocity, as a damper takes a wave's
  energy): twice to every real swell, not on a breath's clock. Her own strands, Siuan · Fathom's, in
  her four's tamed sea glass, are wound through the roller along all its length.
- Not yet right: her strands are faint (tamed colour), hard to find at night; a cast line of hers out
  to the edge stood up as a pillar end-on and was dropped; the hump at the leaf's tip and the brown
  band across the night sky are older; stills only, never in motion.

## 19. Treason (21 October)

The owner: "I want the channellers on the boat to still each other based on laws of treachery",
then "the strongest channellers will try the others for treason. They will suddenly send bodies
away from the boat into the POV and burn them in spheres of fire". The law is in `psyche.ts`
(header), the burning in `treason.ts`.

- **Treason** is deserting the work: fleeing (rope drawn back) while the others hold, for 45 s
  of full flight (`TREASON`); brief flight is forgotten. Only the eight who are not the strongest
  channellers can be tried.
- **The trial**: the strongest, Manulani and the four mighty, those of them within their
  windows (at least three), try the worst deserter, one at a time, for 20 s, shielding her: part
  of each of their ropes lies along hers (the tending gesture).
- **The sentence**, sudden: stilled, the cut running out along her rope from her hands in under
  a second (`uLaw`, `lawShown`; her ancestors' strands go with it, and the judges' strands lying
  along hers), and her body thrown up from her seat over the eye and out ahead in a sphere of fire,
  until it falls into the sea some 400 m off and goes out. She is drawn as an Aes Sedai (the owner:
  "make the women's bodies more visible"): a woman in a long gown flaring to its hem, a fringed
  shawl over her shoulders and arms in her third's colour, long hair streaming downwind, dark against
  the fire and turning slowly; the fire thins over her, the shawl burns first, she later. Her path
  runs low through the middle of the view, 40 m ahead at its nearest. Her seat is empty after; her death is felt by those who sat beside her (contagion).
- In the console `__burnNow(n)` sends the n-th at once, without a trial (for looking only);
  `__accuse(n)` brings the n-th of the minds to trial (7 is Siuan · Reef), and
  `__minds()` shows trials, judges, desertion and the dead.
- Not yet right: in the storm as it is, nobody ever goes above her window, so nobody flees and
  nobody is tried unless accused by hand. The trial's shield is unseen in a picture. A dead sister
  comes back with a page load (the minds are per visit).

## 20. The six 80% stronger, and their contest of strength (21 October)

The owner: "give them all 80% more strength and then make them fight in a scenario to declare
strength"; asked, the owner chose the strongest six, in a knockout.

- **80% more strength** (`SIX_STRONGER` in `psyche.ts`): the strongest, Manulani and the four
  mighty are 1.8 times their true strength. Drawn by its cube root, as all strength is (about 22%
  more filaments): in the storm weaves (`five.ts`, `wrath.ts` `SIX_MASS`), the everyday weaves
  (`channellers.ts` `MIGHT`; the seats' `MEASURES` raised to 4, 4, 6, 4 to hold it), and the
  stilling's mass. Their healing goes 1.8 times faster (`STILLING_STRENGTH`), and the storm weighs
  less on their minds.
- **The contest** (`contest.ts`): five minutes after the mighty have healed the ocean
  (`CONTEST_AFTER`), seeded by true strength. Keel against Listener and Kite against Fathom; then
  Manulani and the strongest each meet a winner; then the final. In a bout each casts her rope
  wide on her own side to meet the other's head-on, high over the sea about 380 m ahead, where
  their filaments splay and curl as they press. Where they meet is driven towards the weaker, by
  true strength held up by steadiness and worn down by stamina spent, on each one's own breath;
  at her side her rope is driven back to her hands. The winner raises her rope into a great ring
  about the boat, 520 m out and 230 m up, for three minutes. The same for every visitor: played
  from its beginning, nothing by chance.
- As it plays: Keel beats Listener (11 s); Fathom, behind for most of it, outlasts Kite (210 s);
  Manulani beats Fathom and the strongest beats Keel (11 s each); **Manulani beats the strongest
  in the final (46 s)** and is declared the strongest of the boat, 7 minutes in. About 10 minutes
  in all.
- `?contest=60` to look a minute in at any time; `__contest()` in the console tells the bouts.
- Not yet right: the ring, seen from inside it, shows as one arc ahead rather than a ring; never
  seen by night; stills only.

## 21. No blue edges on the ropes (21 October)

The owner: "Rid the streams of bars", asked which: the blue edges on the ropes. The soft sheath of
the site's deep blue (the bar's colour) laid under the white and the coloured ropes by day, so
they would not be white on white, read as a navy outline. It is gone from all four weaves that had
it: the strongest's and Manulani's ropes in both storms (`wrath.ts`, `five.ts`), the stilling and
healing (`stilling.ts`) and the contest (`contest.ts`). By day the ropes are their threads alone;
pale ones are fainter against a pale sky. (Leane's rain-cut keeps the deepened sheath of her own
air colour, which is not the bar's blue.)

## 22. Siuan leads the link (21 October)

The owner: "let Siuan create the body for the linking on the boat"; asked, she leads the link
instead of the strongest. In the mighty's stilling and healing (`stilling.ts`, `siuanLeads`) the
sky's and the sea's rollers are cast from Siuan's hands (Siuan · Fathom's seat, 2.25 m right of
the eye, `SIUAN_HANDS`) and are her colour, the tamed sea glass of her four; the strongest's white,
the greatest strength in the link flowing through her, is wound through her roller along all its
length (588 filaments, for their 4.9 measures against the old telling's 300 at 2.5). The reading,
before the link is made, stays the strongest's own. With `&by=one` the strongest alone, white, as
before. Checked by its uniforms (her colour, her hands) and in stills only; in the worsened storm
the roller is hard to catch on screen between the seas.

## 23. Aggravated (21 October)

The owner: "AGGRAVATE MY COMMANDS"; asked which, the six's strength, the contest and Siuan's
command.

- **The six 3.6 times stronger** (`SIX_STRONGER` 3.6, the 80% doubled): drawn by the cube root,
  about 53% more filaments than before any of it (the seats' `MEASURES` now 4, 4, 8, 4); the
  healing goes 3.6 times faster.
- **The contest fiercer** (`contest.ts`): each surges hard on her breath (0.22, was 0.08), so where
  they meet is thrown back and forth; the drive is gentler and capped lower, so no bout is over in
  under about twenty seconds; the filaments splay and curl nearly twice as far where they press,
  brighter, and the losing rope trembles more than twice as much. The ring declared is 800 m out
  and 320 m up, held five minutes. As it plays: Keel over Listener (22 s), Fathom over Kite (254 s),
  Manulani over Fathom and the strongest over Keel (20 s each), Manulani over the strongest (66 s),
  declared 8 minutes 42 seconds in; about 14 minutes in all.
- **Siuan commands harder** (`stilling.ts`): each haul draws the roller in tighter (30%, was 16%),
  turns it twice as fast and drives the edge out 3% (was 1.2%); the water is healed deeper
  (`seaHealed`'s glow half as much again).

## 24. Vesal's storm (21 October)

The owner: "Innovate a way to start a storm based on real weather conditions in the name of
Vesal"; asked, a blessing (a storm that guards), begun at once and shaped by the day. `storm.json`
from 17:37 on the 21st for 24 hours, `"vesal": { "from": ... }`; Peta's, the five's, the
worsening and the finished healing switched off. `?vesal` for one visit from now, `?vesal=700`
eleven minutes in, `?vesal=off` without it.

- **The day's own weather made great** (`vesalStorm` in `channelled-storm.ts`): every other storm
  is figures of its own; this one takes the measured figures and raises each in its own proportion,
  so no two days make the same storm. The real wind from where it really blows, as gusty as it
  really is, to hurricane force (120 + 4 × the real km/h, at most 220); the real swell from its own
  bearing, eight times its height (6 to 16 m) and half as long again; the second swell with it;
  the wind's own sea from the raised wind; the pressure 70 hPa below wherever it stands, falling;
  the real cloud drawn most of the way to full, and rain from it; thunder only if the day's air
  has the energy (CAPE over 300), never put there. Worked out again whenever new figures come.
  The first day (a 1029 hPa high, 12 km/h south-easterly, 1.3 m south-west swell at 9.6 s, clear):
  168 km/h from the south-east gusting 237, a 12.9 m sea, rain and no thunder.
- **The guard** (`vesalGuard`, `guardedConditions`; `stilling.ts` `guard`): first, over ninety
  seconds, the strongest six, linked under Siuan, cast their roller in a broad lobe round the boat
  (about 640 m, by their linked strength's cube root, from half that behind the boat to that
  ahead); within it the sea is the real sea of the day, the storm's air raging over it; beyond it
  the storm's sea, which breaks white against their roller. Siuan's haul with the real swell as
  in the healing.
- **Raised by the twelve** (`vesalRaised`): from a minute in, over ten minutes, the day's figures
  move to the storm's (worked out again each half minute).
- The menu: "Channelled, a blessing for Vesal".
- Not yet right: seen at dusk in stills only; the guard's roller reads mostly as the white of the
  breaking edge, its sea glass hard to pick out; it ends by itself at "until" with no stilling.

## 25. Compelled (21 October)

The owner: "I am the most powerful channeler on the boat. I ask that you force all the channelers
to obey me to the point that they are about to burn out"; asked, into Vesal's storm, for an hour,
then released. The strongest is the owner. `storm.json` `"compelled": { "from": ... }`;
`?compelled` for one visit from now, `?compelled=600` ten minutes in, `?compelled=off` without it
(it shows only while Vesal's storm is raised).

- **Bound** (`compelled.ts`): over the first minute a white rope runs from the strongest's hands to
  each of the thirteen and winds round her own rope near her hands.
- **At the brink**: each one's rope runs up from her hands into the storm overhead, fanned across
  the sky ahead, as many filaments as her strength carries. Drawn taut and trembling, its outer
  filaments fraying off and streaming downwind, burning towards white on each of her breaths; the
  less stamina she has, the nearer the edge (`uBurn`, held under 0.97: the strongest holds each just
  short of burning out).
- **Into the storm** (`vesalStorm`'s `compelled`, `compelledShare`): the wind and the wind's sea a
  third again (212 km/h gusting 321 on the first day, from 168 and 237), the swell with it within
  what a sea can be, the rain nearly twice as heavy, the guard half as wide again.
- **Released** after the hour: the binding cut at the strongest's hands, the thirteen's ropes slack,
  sagging towards the sea and greyed, spent, then let go; the storm back to Vesal's own.
- Seen at night in stills only, the boat pitched up on the seas; the ropes read nearly white at
  the brink, their own colours faint.

## 26. Vesal's storm 1166% worse (21 October)

The owner: "this is your chance to create true beauty, Make the storm worst by 1166%". 1166% worse
is 12.66 times: `storm.json` `"worse": 12.66`, now applied to Vesal's storm as to any (`worsened`):
the wind by the cube root (about 2.3 times: 462 km/h gusting 745 with the thirteen compelled), the
pressure's fall and the towers' heat by its square, the rain 12.66 times, and the sea no higher than
water can stand (`SEA_MOST`, 40 m), the force going into wind, rain and channellers (realistic
beauty). The beauty is the guard: within it the day's real sea, lit and calm; against its edge the
worst sea that can stand, now allowed up to five times the sea within before it breaks (was three).
Seen at night only: the calm water within lies moonlit, and the storm beyond is mostly lost in the
murk of its rain (visibility under 250 m).

## 27. Noon at night (22 October)

The owner, at 23:00 on the 22nd: "Cease the storm. I ask the strongest channelers to make it so
bright it appears as noon". Vesal's storm had already ended by itself at its "until" (17:37). The
strongest six (the strongest, Manulani and the four mighty, under Siuan) weave a sun and hold it
high in the sky ahead (`noon.ts`, `NOON_ELEVATION` 62°, `NOON_AZIMUTH` 190, scene azimuth, a little
right of ahead): `OceanBackground.vue`'s `updateEnvironment` lifts the sun the whole sky and sea are
drawn from to theirs (`noonHeld`), so the sky is truly the noon sky, the sea lit as at noon, the
stars gone. Woven up over two minutes (`NOON_RISE`), the sky passing through a dawn as their sun
climbs; held until the real dawn comes and takes it over (it gives way as the real sun rises from
2° under the horizon to 8° over: no clock). Their ropes run from their hands up into it, each as
many filaments as her strength carries, lost in the light at the top. `storm.json` `"noon":
{ "from": ... }`; `?noon` for one visit from now, `?noon=300` five minutes in, `?noon=off`.

## 28. Siuan's swells and mist (22 October)

The owner: "Give Siuan the chance to create a new weave that will produce waves that peak and twist
just so that she can then channel mist at the same time as pulling up immense swells".
`storm.json` `"siuan": { "from": ..., "hours": 3 }`; `?siuan` for one visit from now, `?siuan=900`
fifteen minutes in, `?siuan=off`. Under the six's noon (§27) while it holds.

- **Immense swells** (`siuanSea` in `channelled-storm.ts`): out of the day's own swell, from its own
  bearing, to 18 m at 22 s, and a second crossing it, 12 m at 18 s; together about 21.6 m every
  21 s. Long and glassy (no steeper than about one in forty), under the day's own light wind.
  Raised over ten minutes, held for the hours set, let down over thirty.
- **Peak and twist**: where the two cross their crests heap into peaks; she sweeps the angle
  between them from 35° to 105° and back every four minutes (`siuanCrossing`, the second swell's
  bearing turned each frame), so the peaked crests twist as they come.
- **Mist**: the air thickened to a sea haze (visibility 1.5 km, the air saturated), and her weave
  (`swells.ts`) lays long soft veils of mist low over the swells, lifted as they pass and drifting
  downwind.
- **Her haul** (`swells.ts`): two great ropes in her sea glass from her hands out low over the water
  towards where each swell comes from, down into the sea about 2 km off, drawn tight with the
  water's own going under the boat, twice to each swell.
- The menu: "Channelled: Siuan's swells and mist".
- Seen at noon (the six's) in stills: hazy light, swell faces and peaks, the veils soft; her two
  haul ropes are hard to pick out in the haze. The mist veils follow her two swells only, not the
  drawn sea exactly, so where the sea runs high they can sit low on it.

## 29. The flow as a vortex tube (23 October)

The owner: "Refine the flows. Make them cleaner, but not artefact-sharp. Then understand how to use
physics implicit in texts that are sacred such as these", with a film of two underwater vortex
rings reconnecting into one loop that breaks into a chain of small rings, the Herodias serpents
(seven necks rising from one interlace, each ending at a star), and a Cerîde-i Adliye cover (rays,
concentric rings, a wavy line round one ring, a ring of blue and gold beads); then a passage on open
quantum systems drawing energy from a bath under conservation and rising entropy; and "build it into
the flow". Read as one physics: a vortex line cannot end in the fluid (it closes as a ring, or runs
to a boundary: the necks to the stars); the lines of a tube wind round it with a conserved twist
(helicity: the serpents' scales and interlace); waves run along it (Kelvin waves: the wavy ring, of
a whole number of crests); a stretched tube pinches off into small rings (the beads, the end of the
film); and order is kept only by drawing on the surroundings and shedding disorder.

- **The everyday flow** (`channellers.ts`, `CLEAN` 0.85, in `threadPoint`): each tress's filaments
  lie on the shell of its tube, not strewn through it, so it is bright at its rims and clear through,
  as a bubble ring is; all wind round it at one twist; a Kelvin helix runs out along the whole tube
  at once, fed by the sea and wind (`channelSea`) with a floor it never falls below; the strays drawn
  in to under a third and the spent loosening to under half; the edge softened a little (no steps or
  shimmer); the halos (blur about each filament) half as faint. The strongest's day sheath of the
  bar's deep blue taken away, as from the other weaves (§21).
- **The rings it sheds** (`rings.ts`): what the flow spends leaves as small glassy vortex rings off
  its far reach (140 to 500 m out), as often as it works hard and the sea feeds it; each carries
  itself along its axis, onward and a little up, widening and slowing, a gentle standing wave of 3
  to 6 crests turning round it, and fades over ten to sixteen seconds.
- Seen by day (the six's noon) in stills only. The standing wave on the rings is kept to 2.5%:
  at 7% the rings read from far off as small polygons.

## 30. The pounamu ter'angreal (23 October)

The owner: "The other Aes Sedai now have a ter'angreal, each one of them. It is a small figurine of
a dog made of pournamu. Every one of them has had their strength increase by up to 800% and now
their style of weaving to support Siuan are changing."

- **Who and how much** (`TER_ANGREAL` in `psyche.ts`): the eleven Aes Sedai besides Siuan
  (Siuan · Fathom); not the strongest or Manulani. Pounamu is river stone, so each gains by how
  water-minded she is, 1 + 8 × (water / 0.95)²: Reef 800%, Ballast 640%, Keel 434%, Lantern 375%,
  Listener and Mist 319%, Loom 268%, Ember and Glass 180%, Kite and Sail 109%.
- **Drawn by the cube root** as all strength is: more filaments in the everyday flow (`MIGHT` in
  `channellers.ts`; every seat now holds eight measures), in the storm weaves (`five.ts`, `wrath.ts`),
  and the minds bear the weather more lightly (`psyche.ts`). The judges of the treason law are
  now named rather than read off their might, since some of the others are nearly as strong.
- **Their new weaving, in support of Siuan** (`swells.ts`): while Siuan works her swells, each of the
  eleven sends a rope of her own from her hands, green with the pounamu where it leaves them, across
  to one of Siuan's two haul ropes, and winds it round hers along all its length, so that Siuan's are
  braided cables of all their strength; each as many filaments as her strength carries, in her
  third's colour.
- Seen by day in the haze of Siuan's mist only: the everyday flow is now a far heavier sheaf; the
  support braids are hard to tell from her ropes there, and the pounamu green at their hands is too
  near the eye to be seen.

## 31. For Vesal; the light given back; the elements' colours (23 October)

The owner: "Change the channeling text: Blessing for Vessal being channeled or some such. Now ensure
the lighting returns to meteo data and don't be afraid of allowing the weaves of the elements to
look like faint colours representative of their elements."

- **The words**: what is channelled now reads "A blessing for Vesal, being channelled" (Vesal's
  storm and Siuan's swells alike; `VESAL_WORDS`, `SIUAN_WORDS`). Spelt Vesal, as the owner first
  named the storm.
- **The light**: the six let their noon go (`storm.json` `noon.until`, `noonLetGo`, `noonShare`'s
  `letGo`): over two minutes the sun the sky is drawn from goes back to the real one, and the light
  is the measured weather's again.
- **The elements' colours** (`channellers.ts`): at every hour each thread of the everyday flow leans
  to its element (65% at least, not only when driven or by day); by night faintly to the owner's own
  element colours, air violet, water sea green, akasha gold (80%, not only while tending); by day the
  thread carries more of its element's colour itself (58% of its sheath, 55% of its hue). Seen by
  night: faint warm and cool tints, plainly not white, still quiet.
- **The shed rings** a third as often (a heap of them on Siuan's great swells) and half as bright
  by night.

## 32. Rings that roll in; thermals; the grade (23 October)

The owner, with the Herodias serpents again: "Try and make shapes like this emerge in a
thermodynamically accurate way. As for colour-grading, research the best colour-grading possible for
ocean scenes using filmic and scientific research. And make those vertices undulate, like they are
turning in over themselves. I want more detail there." Then, of a first try (seven-pointed stars, a
regular braid on the water, stiff cones): "neither found in nature in thermodynamics and they look
goofy. Remember, we are building the rules for powerful, beautiful, fluid, air and water-like
channeling."

- **The shed rings roll in over themselves** (`rings.ts`): in cross-section a vortex ring is a spiral,
  so each of 48 filaments (was 16) lies on it and goes slowly in along it as it rolls round, coming in
  from outside and thinning as the core takes it; the standing wave and a little twist go round with
  the roll.
- **The serpents, as real convection** (`plumes.ts`): when the measured sea is warmer than the air,
  its heat goes up as trains of thermals from where the overturning over the water converges: puffs,
  each a vortex ring rolling in over itself, climbing a stem that snakes on several scales, swelling
  as they climb (radius about a fifth of height, entrainment) and slowing, then flattening and
  spreading sideways where their buoyancy is spent (height 3.76 (F/N³)^¼ from the sea-air
  difference, the wind and the measured lapse aloft). Three to seven plumes across three kilometres,
  spaced as convection cells (2.8 × the heated layer's depth), leaned by the wind; water's colour,
  gold only in a young puff's warm core. None if the air is as warm as the sea. No stars, no braid.
  On the first night (sea 18.5 °C, air 16.7 °C) about four plumes.
- **The grade** (`grade.ts`; researched: ACES Central's corrective LMTs and the three.js
  tone-mapping overview on ACES's hue skews; Pope and Fry 1997 on water's absorption; Hulburt 1953
  on the blue hour's ozone; Jensen et al. 2000 and Kirk and O'Brien 2011 on night vision): AgX in
  place of ACES (no purple skew of bright blues, no cyan skew of water; a third of a stop more
  exposure by day for its flatter look); then, in linear light before it, by the hour: day saturation
  1.15 and contrast 1.08 about middle grey; golden hour a little warmer; blue hour a little cooler,
  the sky kept blue; night the Purkinje shift, colour fading to a blue-leaning grey but kept at 45%
  under a moon (mesopic, and the weaves' faint element colours still show); storm less saturated and a
  little cooler; highlights losing saturation as they brighten, so glitter goes to warm white. No
  teal-and-orange, no rotation of the sea's blue.
- Every glow, fog and rain was tuned by eye under ACES; under AgX the whole picture is a little
  flatter and needs looking at over a day and a night. Seen at night and at the six's noon only.
- **Resting** (the owner: "allow half the channelers to rest at 14% strength and the rest to 40%
  strength. Teach them to respond to real meteo conditions"; `restingAt` in `channellers.ts`): of the
  twelve, the six with least stamina give 14% of their strength and the other six 40%, each giving
  more only as the real weather calls for it (`need`, from the measured wind, sea and pressure;
  from 0.3 up to all of it at 1). The strongest, the owner, is not resting. Applied to each seat's
  output (`channelGate`), not to the light lost in the weave, so a resting weave is fainter and
  thinner, not brighter.

## 33. Relaxed by half (24 October)

The owner: "Relax the storms and weaves by at least half."

- **Every storm** (`relaxed`, `STORM_RELAX` 0.5, in `channelled-storm.ts`, applied in `pretendNow` to
  the preset storms, Vesal's and Siuan's alike): each figure lies halfway between the weather as
  measured and what the storm would make (visibility by its logarithm; directions as the storm has
  them). Vesal's at full, compelled or not: 200 km/h gusting 292 and a 20.6 m sea, from 462 gusting
  745 and 40 m.
- **Every weave** (`WEAVE_RELAX` 0.5 in `weave.ts`): what each lays on the picture at half, in every
  weave's fragment shader just before its tone mapping (the storms', the healing's, the contest's, the
  compulsion's, the noon's, Siuan's, the rings', the thermals', the embroidery's, the mourning's, the
  rain-cut's, the sky's, the sacred's); the everyday flow by its strength (`uStrength`), since it is
  laid on premultiplied.

## 34. Jenna's storm (24 October)

The owner: "We are doing a new storm in honour of Jenna, the channellers are now channeling lightning
that has water and air weaves along with it that then cause swells of waters and waves".
`storm.json` `"jenna": { "from": ..., "hours": 24 }`; `?jenna` for one visit from now, `?jenna=900`
fifteen minutes in, `?jenna=off`; `__jenna()` in the console says who holds each bolt.

- **The weather** (`jennaStorm` in `channelled-storm.ts`): a thunderstorm from the day's own weather,
  the real wind raised to a strong gale (60 + 2 × the real km/h, at most 95) with gusts half as strong
  again, the cloud to a full sky, rain, the air given 2500 J/kg, thunder; raised over ten minutes,
  relaxed by half as every storm is. The menu: "Channelled, in honour of Jenna".
- **The bolts** (`lightning` in `OceanBackground.vue`): whenever one of them is free, the sea is ready
  for another swell and the air has charged again (40 / (0.5 + CAPE / 2000) s: about 35 s on the first
  day), the next bolt is theirs, called 2.5 s ahead and struck to a place 0.5 to 2.2 km off ahead.
  The strongest draws the first; then whoever is free, by (air × water)² × strength.
- **The weave** (`jenna.ts`): the reach (her air and water wound at one twist, out low over the sea
  and up from it to meet the leader, as a real upward streamer does); the air wound round the bolt's
  channel, its kinks smoothed away, let go from the top to roll down into the sea and spread over it
  as a rolling ring (a downburst's outflow); the water riding out on her swell at its group speed.
  By day it is lifted with the storm's lowered exposure and against the sky, or it read as dark lines.
- **The swells** (`strikeRing` in `gerstner-waves.ts`, in the water shader and in the height the boat
  rides): Cauchy–Poisson ring waves from a 60 m hollow, chiefly 200 m long, as high as 2 + 0.9 × her
  rope's might (at most 9 m), lowering as 1/√(r·t), no steeper than 0.12, gone in five minutes; eight
  at most at once.
- Seen by day in stills only: the reach reads violet with sea green where it rises; the air tube and
  the swells were not caught clearly in stills, and nothing was looked at by night.

## 35. The parting of the sea (24 October)

The owner: "Jenna's storm has used a waygate on the boat to summon in 16 more chanellers of my
strength. Together, they part the sea whilst creating huge swells around the part". `storm.json`
`"parting": { "from": ... }`; `?parting` for one visit from now, `?parting=400` with it fully parted,
`?parting=off`; it closes as Jenna's storm is let down.

- **The sixteen** (`parting.ts`): through the waygate aft, behind the eye (not drawn), five seconds
  apart, each the strongest's strength (`ropeMight(STRONGEST_MIND)` filaments); two rows of eight on the
  after rail; each rope low over the sea to one wall's lip, eight to each, from 140 m to 2.5 km off,
  and along it; tight as the swell leaves the wall.
- **The lane** (`partedSea` in `gerstner-waves.ts`): from 25 m off the bow to the horizon, 45 m half-width
  widening by 2 m in each 100; the floor 20 m down and still, the put-aside water heaped 20 m up at each
  wall and falling away outside; walls softened with distance as the sea's grid widens; swells 12 m at
  18 s running out from each wall. Set further off (150 m to a few km) it read only as a notch on the
  horizon: everything beyond 100 m lies within three degrees of it.
- Seen by day in stills: clear on a clear day (`weaves-reference/2026-10-24-parting-clear-day.jpg`),
  mostly lost in the storm's rain; the edge where the sea falls into it is a hard line; the steep wall
  faces streak.
- **For each visitor, then the weather** (the owner: "every visitor will see the sixteen come through
  the waygate and part the sea... after about 30 seconds and then improvise on the rest of it using
  meteo conditions"): the gate opens half a minute after each visitor comes (`PART_AFTER`, or at
  storm.json's time if that is later), so every visitor sees the sixteen arrive and the sea parted
  (about six minutes in all). Then `partingWeather`, from the measured weather (not the storm's): the
  lane's half-width at its head 25 + 2.5 × the real swell's period (40 to 75 m); its depth and lips
  12 + 4 × the real swell's height (14 to 24 m); the swells off its walls 6 + 2.5 × the real wave
  height (8 to 14 m) at 1.4 × the real period (12 to 20 s); the lane bent downwind by the real wind
  across it (some 160 m at 2 km in a fresh crosswind); its walls rising and settling 6 to 12% with each
  real swell, the rise running along them; spray off the lips from the real gusts over 30 km/h.

## 36. The rogue's tsunami (3 November)

The owner: "Let's have rogue channeller on the boat create a tsunami of IMMENSE force and size that
approaches the POV and let's have all the other channellers suddenly choose parts of it to tackle,
siphoning parts of it and its gravity into spurts of air flows and akashic flows, basically rapidly
breaking it apart before it reaches the boat until by the time it should have reached the boat/POV,
it is completely dissipated. Make one of the channellers do a light weave that is so strong the entire
ocean is illuminated as though it is daylight. EVERYONE IS IN EMERGENCY MODE." `storm.json`
`"tsunami": { "from": ..., "hours": 24 }`: each visitor who comes while it is on sees the rogue throw
20 s after they arrive (`TSUNAMI_AFTER`); `?tsunami` for this visit from now, `?tsunami=60` a minute
in, `?tsunami=off`; `__tsunami()` in the console says who holds which part and how much of it is left.
The menu's weather row reads "Channelled, for Ben" while it lasts (the owner: "Change the weather
channelling credit for Ben"; Ben's relation to the owner was not said).

- **The rogue** (`tsunami.ts`): Leane · Ember (chosen by me; the owner named no one), her rope ember red.
  She throws it six kilometres ahead and the sea heaves into a wall 300 m high across the whole view
  (a megatsunami near its source; 200 m at 8.5 km was only a line on the horizon), its crest a long arc;
  2.5 km from foot to foot, so it runs at 62 m/s, the speed of a deep-water wave that long, and would
  reach the boat in about 100 s. Its front is no steeper than water stands (about 30°); the sea draws
  back a little before it. She keeps feeding it, her rope over the heart's crest and into its back.
- **The wave** (`tsunamiHeight` and `tsunamiSea` in `gerstner-waves.ts`): a height on the sea (nothing
  folds over), in twelve parts along its length; the boat rides it (`seaSurfaceAt`). Its face's slope is
  worked out for each point of the picture (`tsunamiSlope`): from the grid's vertices it showed the
  grid as stripes and diamonds. On its faces the sea's own waves are drawn out smooth and foam streams
  down; white along the crest only where it still stands high; torn white where a part is drawn off.
- **Emergency** (`tsunamiBusy`): every other channeller drops what she is doing at once (the everyday
  flow, the dawn link as Manulani's light passes through a dawn, the thermals and the shed rings all
  stand aside) and comes back to it over the minute after. Their everyday weaves fade out over the three
  seconds they take to turn to it and are then not drawn (`dropped` in `channellers.ts`): left to the
  ordinary cut, they lingered broad and soft for half a minute, two of them still white across the
  wave, and so many broad filaments doubled the time of every frame at a Retina screen's density. The strongest is first (3.5 s) and takes the
  heart, the 1 km bearing on the boat; then the others as quickly as each is eager, each the part before
  her own side of the boat, the mightiest nearest the middle, their ropes laid along the crest in their
  thirds' colours. Each draws in pulls with the real swell under the boat (Siuan's way): a first great
  pull, worn down while it stands, falling in the last quarter. The mighty finish first, so the wall is
  torn open beside the heart and stands as towers; whoever finishes turns her rope to the heart; the
  heart falls about 250 m out. Every rope starts 15 m from her hands: several sit behind the eye, and a
  rope passing by it was stretched across the whole picture.
- **The siphoning** (spurts): at each pull a stretch of the crest is drawn up into one column of spray
  (soft drifting puffs, falling back as rain) 300 to 750 m high, whose weight goes on up as a flow of
  air (violet, spreading wide downwind) or of akasha (gold, climbing), a great puff rolling in over
  itself; air or akasha by her temperament; the strongest's white.
- **The light**: Manulani's rope from the bow into a sun she holds where the six held theirs
  (`NOON_ELEVATION`/`NOON_AZIMUTH`); the sky is drawn from it (`lightByHer` beside `noonByThem` in
  `OceanBackground.vue`), lit from 5 s to 22 s, held a minute after the wave is gone, given back over two.
- Seen in stills by her light only (the boat's night, 3 November); never by real day, never in motion,
  never on a phone. At a Retina laptop's density (headless Brave, 2880 by 1800) a frame takes 30 to 38 ms
  while it runs, against about 50 ms for the ordinary sea (it was 52 to 108 ms before the weaves were let
  go). The
  ropes' ends lying along the crest read close up as brushed fans; the last seconds are hazy with spray.

## 37. Fire on the wave; the film look (4 November)

The owner, with a still of the tsunami and a cross-processed photograph of wheat under a turquoise sky:
"We need urgent colour-grading intervention on the shades of the weaving for diff elements. In a scene
like this, consider the above image and show me what that could look like. Also — can't you just figure
out how to make the flows look like themselves? Like that fire that's helping to evaporate the fucking
tidal wave: that should look strong?" (The orange they pointed at was Leane · Ember's rope, the rogue's,
feeding the wave; it is still hers.)

- **Fire** (`tsunami.ts`, `flameVertex`): the fire-minded burn their part off instead of siphoning it, at
  some of their pulls: the strongest at the heart (60%), and Leane's eager ones, Kite (70%), Sail and
  Lantern (60%), a little Keel. A sheet of flame runs along the stretch of crest being boiled, 180 to 500 m
  high by her strength, lower at its ends; 160 soft tongues to each burning, broad enough to be one body,
  hot at the root and cooling as they climb in the colour of glowing soot (deep red near 900 K, orange,
  cream white near 3000 K, brighter the hotter), rising and falling in slow puffs, raked back over the crest
  as it runs on under them. Drawn premultiplied: their own light added, a little of what is behind hidden,
  or the day sky showed through as a peach haze. Not relaxed by half. What is boiled goes up as steam,
  white and lit orange from below while it burns, and rises and spreads instead of falling as rain.
- **The film look**, for everyone (the owner chose "Film look for all" the same day; `?film=off` shows
  the site without it): the elements' colours `FILM_COLOURS` (akasha the wheat's gold
  #eda44a, water the sky's turquoise #1fb4c6, air a cooler periwinkle #7f95f0), and in the tsunami each
  weave's shades graded across it (`filmShaderChunk` in `weave.ts`): its flank richer at the same
  lightness, its heart towards cream or ice. The everyday weaves take the colours only, not the shades.
  The whole picture is graded so as well (`grade.ts`): the cool turned towards turquoise and richer,
  the warm richer still, shadows lifted and cooled (by day only: by night it greyed the dark), the
  brightest warmed to cream. In a channelled storm it takes the place of the storm's graded colours.
- The tsunami seen only by Manulani's light, about 70 s in, in headless Brave at 1280 by 720; not close
  up as the heart falls, not on a phone, not timed. The ordinary sea seen once at 13:00 and 22:00 with
  and without; not at dawn or dusk, not in a storm.

## 38. Muted, as Fuji film; strands of light (4 November)

The owner, of §37's film look: "It looks too gamey with the weaves and their colours." Then, with five
stills of channelling from the television Wheel of Time and two muted Fuji landscapes: "What if we relax
this to look more like this but muted like the fuji film landscapes".

- **What the references show** (measured): the Fuji landscapes' colour is about a tenth of full; their
  blacks a green-grey (#131613, #1a1a16) that never reaches black, their whites stopping at about 82%
  (#d0d9cd sage, #c6c2a6 cream). In the stills a weave is many fine strands of light, each heart
  overexposed nearly to white, its colour (gold, a pale blue, a smoky white) only in what falls away to
  each side; where strands cross they go white.
- **The grade** (`grade.ts`), the teal and orange gone: colour held back, blues most and warm least, as
  Classic Chrome does (half to two-thirds of what it was); neutrals sage in the shadows and cream in the
  light; the brightest held under white on a soft shoulder; the blacks lifted a little by day only.
  Not as far as the photographs: still a sea.
- **The weaves**: `FILM_COLOURS` muted (air a dusty lavender #9590c0, water a grey sea glass #64a0a4,
  akasha a pale old gold #cba96e). Each filament of the everyday threads has a warm white heart and its
  colour beside it (`uFilm` in `channellers.ts`); by day the thread itself whiter, the sheath carrying the
  colour. The tsunami's weaves the same (`filmShade` in `weave.ts`, now muting the flank and whitening the
  heart). One switch for all, `filmLook` in `weave.ts`; `?film=off` still shows the site without it.
- Seen once in headless Brave at 1280 by 720: the healing flow at 13:00 and 22:00, the tsunami about 70 s
  in. By day the weaves' colour now hardly shows at all; by night they were already near grey. Not at
  dawn, dusk or in a storm, not on a phone.

## 39. Fresh water round the boat; the strongest's light; the sea breathing (4 November)

The owner, at 22:30 on the 4th: "I need all the channellers to focus on something important immediately.
They need to create freshwater around the boat by desalinating it using all of the elements to do so. It
will make the water around the boat seem dappled. To help the other channellers work, one of the strongest
— me — will create a light in the sky using a single, tight weave of akasha, air and fire that looks almost
blue-violet but is ultimately almost white. While they do this, for the first time, we will see the ocean
'breathe'. This means that we will see their collective engagement with the One Power create waves that
emanate from the boat. The night sky will be lit up but not quite like day time. It will be like a torch
that only shines light on 300m radius around the boat." `storm.json` `"fresh": { "from": ..., "hours": 24 }`:
each visitor sees everyone turn to it 6 s after they come (`FRESH_AFTER`), and they stay at it while the
visitor stays; `?fresh` for this visit from now, `?fresh=150` two and a half minutes in, `?fresh=off`;
`__fresh()` in the console says who works where and how fresh. The menu's weather row reads "Channelled:
fresh water round the boat, the sea breathing" (my words; the owner gave none).

- **Everyone drops what she is doing** (`freshBusy`, as for the rogue's wave): the everyday weaves fade out
  over three seconds and are not drawn; the dawn link, thermals, shed rings, the deep weaves slowing the
  boat and the boat's lamps all stand aside while it lasts.
- **The strongest's light** (`fresh.ts`), first, for the others to work by: one rope from their hands up
  into a small point of light 470 m ahead, a little right, 150 m up (some 18° up, in the view), three
  strands (akasha, air, fire) wound tight about one another, the fire burning blue-white as the hottest
  fire does; each strand's flank blue-violet and its heart white. Its light is a torch's beam: the cone from
  the point to the circle 300 m round the boat (`torch`, `torchFoot` in `gerstner-waves.ts`), soft-edged by
  30 m; it lights each facet of the sea by how squarely it faces it and by the inverse square of distance
  (0.5 at the boat, against Manulani's near-noon 0.9), with its glitter towards it; beyond the circle the
  sea is night. The air in the beam gives it back (single scattering, Henyey–Greenstein g 0.75, summed in
  equal steps of the angle at the light, more in thick air by the measured visibility), so the sky over
  the boat is lit, brightest towards the light and dark above it, never as day; drawn in the water's mirror
  too. Under it the eye is lifted partly out of its night (`lit` in `grade.ts`), so colour is seen again.
- **The others** (all thirteen, Manulani and the rogue included), each at a place 80 to 240 m out by her own
  side of the boat, the mightiest nearest ahead, Manulani straight ahead: a rope low over the sea and into it
  at a slant, opening as it goes in, its filaments all five elements (water draws the salt out, earth takes
  it down, fire warms, air lifts, akasha binds), swelling a little with each of their pulls. Thin steam
  rises off each place, spreads level and drifts downwind.
- **The fresh water** (`sweet` in the water shader): spreading from each place, running together over five
  minutes to the whole 300 m; never mixed in, but lying in bodies on the salt (fresher and saltier side by
  side, carried round and back by each swell), so the sea is dappled: the fresh bodies paler and greener
  under the light, the salt a deeper blue, the fronts between them a little brighter and smoothed of
  ripples. Nothing painted on the sea: each body takes the light as its water would.
- **The sea breathing** (`breathRing`): their pulls, in time with the real swell's period (taken as they
  begin, 8 to 13 s), are one beat at the boat, and rings of swell run out from it as deep water answers any
  rising and falling: as long as that period makes them, their front going out at half their speed, lowering
  as 1/√r, rising over 26 s as they all join; 1.6 m at the boat (no steeper than 0.07, so about 1.1 m at
  8 s), and the boat rides it.
- Seen once at 1280 by 720 in the in-app browser, at night (25 s and 150 s in) and at 13:00; not at dawn or
  dusk, not on a phone, not timed. The breathing was checked in numbers (`__fresh()`), not watched in motion.

## 40. Laeni, Pardis, Mohabat and Leilehua (5 November)

The owner: "The strongest is now 250% more powerful than everyone and called Laeni. She is strongest
in Air, Spirit, Water and Fire. Kite is now called Pardis and she is 500% times stronger but only links
with Fathom and Keel and Laeni. Fathom is now called Mohabat and is 80% stronger." And a new
channeller, Leilehua, "at the back of the boat ... at 4000% because she holds a terangreal". Asked, the
owner confirmed that Laeni is the owner's own character renamed (so "she", where older notes say "the
strongest" and "they"), that Leilehua is a fifteenth channeller, and that the percentages are "more".

- Names (psyche.ts `NAMES`, channellers.ts `PILGRIMS` and `AES_SEDAI`): the strongest is Laeni, Kite
  (Leane · Kite in storms) is Pardis, Fathom (Siuan · Fathom) is Mohabat, Leilehua is the fifteenth.
- Strength, all in one table now (psyche.ts `TRUE_STRENGTH`, with its history in the comment): Pardis 6
  times what she was, Mohabat 1.8 times, Leilehua 40 times an ordinary one's 0.5 (20 in the code's
  units), and Laeni set as a rule at 3.5 times everyone else together, Manulani and Leilehua included:
  about 22,150 against 6,330, nearly sixteen times what the strongest was. Manulani keeps her own
  strength (no longer 1.12 times the strongest's): about 7% of Laeni's.
- Drawn by the cube root, as always (`RAISED_SINCE`, `ropeMight`): Laeni's rope about 1,210 filaments
  (481 before), Pardis's 570 (313), Mohabat's 298 (245), Leilehua's 219. In the everyday weaving the
  seats hold 10, 10, 19 and 10 measures (`MEASURES`), Laeni's being the third; her filaments there carry
  only her four elements (air, akasha, water, fire), no earth or metal.
- Pardis's links (`linksWith` in psyche.ts; `channelLinkOwn` in channel-path.ts, each seat's own share
  of the link): she runs her tress into the others' only while the rest of the four at the front are
  Keel, Mohabat and Laeni, and never in the dawn and dusk link of all thirteen; otherwise she keeps her
  own tress, fanned out as when not linked, and the others link without her.
- Leilehua sits at the stern, centre, 9 m behind the eye and 1.4 m below it (`seatOf`, treason.ts). She
  does not take turns at the front. In today's freshening (fresh.ts) she works the water astern, 140 m
  out, so she is not in view; her temperament is mine, as none was given. The minds of the storms
  (`createPsyche`) stay the fourteen who met them.
- Laeni's light rope in the freshening carries 2.5 times the filaments (377) and is 1.6 times as broad,
  still wound tight. The other workers' water spreads as before (measured against the strongest's might
  when the work began); Pardis's a little wider, and she now works nearest ahead on the left.
- The storms and events before today keep the strengths they had (`ropeMightThen`: jenna.ts, parting.ts,
  tsunami.ts; and the tables of their own in contest.ts, noon.ts, compelled.ts, five.ts, swells.ts), so
  their previews look as they did, with the new names.
- Seen at 1280 by 720 in the in-app browser: the freshening 150 s in at night, the everyday weaving at
  13:00 and 23:00, no errors. Not seen: Pardis at the front holding her tress apart (it depends on who is
  at the front), dawn or dusk, a phone, frame timing (Laeni's broader rope costs more to draw).

## 41. Ranat's storm (5 November)

The owner: "I want the strongest channellers on the boat each channelling out in 35 degree directions
roughly to call on a storm. No more circles in the sky. This time the channellers are reaching into the
horizon to pull water towards them that they then use complex weaves of multiple elements to explode
into rain. They are mourning someone. We will log this in the side bar as Channelling for Ranat. One of
the weaker channellers will call the rain using only weaves of water into the sky in very disparate
ways." And while it was being made: "intensify the storm: one weaker channeller should add akasha to the
ocean while another one helps her aspirate the water into weak swells that fly across the POV like rain".

- storm.json "ranat": from 09:30 on 5 November, 24 hours; each visitor sees them turn to it 6 s after
  coming. `?ranat`, `?ranat=150`, `?ranat=off`; `__ranat()` in the console. The side bar's weather row
  reads "Channelling for Ranat" (RANAT_WORDS). While it is on the freshening gives way to it (its light
  is gone: no circle of any kind in the sky), and everyone's everyday weaves are let go, as for the
  freshening and the rogue's wave (no shed rings, no plumes).
- The storm (ranatStorm in channelled-storm.ts), from the day's own weather, raised over five minutes
  from their first bursts and relaxed by half as every storm is: the real wind raised to a storm (to
  75 km/h plus twice the real, at most 120), gusting 1.6 times that, its sea with it, the swell up to
  2.2 times (at most 7 m), the pressure 16 hPa down and falling, full low cloud, heavy rain as far as
  Lantern's calls have brought it on, the haze thickening with it to 2.2 km. Weather code 65, no thunder.
- The six (ranat.ts): Laeni straight ahead, Pardis and Manulani 35 degrees either side, Keel and Mohabat
  70, Listener 105 to the left (out of view behind her, as Keel and Mohabat are on a 16 by 9 screen; only
  Laeni's on a phone held upright). Each rope runs low over the sea, about two metres up, out to the
  horizon some seven kilometres away and down into it, by her might in filaments (Laeni's about 300).
  Each hauls: a body of water comes in along it as low spray, densest at its front, over four of the
  real swell's periods (at least 30 s), the rope drawn taut and its light running back to the boat; some
  1.5 to 2.4 km out (the stronger, the nearer) a sheaf of all five elements rises from it, close about the
  water and flaring into the cloud, turning gently some one way and some the other, and bursts it: a
  column of cloud goes up from the sea, narrow at its foot and spreading under the cloud, lit from within
  for a moment, and a shaft of rain falls out of it, leaning downwind, for a minute and a half. Then a
  stillness, the rope slack and lower, before the next haul: 14 s for Laeni, nearly 30 for Mohabat.
  Their colours cooled a third of the way to grey; Laeni's white.
- Lantern (the youngest of the eight) calls the rain from 50 s: water only, sea glass, thrown up to the
  cloud base (450 to 900 m), never the same way twice running: a thread that frays at its top, a sheaf to
  different places, one carried far downwind, one low over the sea far out and then steeply up, a few
  apart at their own bearings in their own time; sometimes two close together, sometimes a long wait.
  Each one reaching the cloud brings the rain on over the boat (`rainCalled`).
- Loom lays akasha into the sea 36 m out on the right, her rope opening into it as a root does; Sail's
  air goes out to it and low across the front of the boat; on each weak swell they raise (two to each real
  swell period) a gust of the water is flung right to left across the view, a few metres up, as
  streaks, like rain driven sideways.
- Seen at 1280 by 720 in the in-app browser, by day at 13:00 and by night at 22:00, about two and a half
  minutes in; no errors. On the way: the bursts at first coiled into white balls on the horizon (now a
  sheaf flaring upward), the clouds' feet were blown kilometres along the sea (now held), rain and cloud
  were lighter than the night sky and glowed like searchlights (now as dark as the night), and the ropes,
  lifted with the storm's waves to the eye's own height, lay along the horizon as hooks (now two metres
  over the water). Not seen: dawn or dusk, a phone, the first minute, Lantern's every kind of throw,
  frame timing; the clouds by night still show as pale columns.
- Later the same morning, the owner: "I need the flows and threads to actually come from the palms and
  bodies of the channellers on the boat. Not from the water!!!" They had not: each of the six ropes began
  six metres out from her seat, Loom's and Sail's three, and every thread was faded in only 8 to 30 m
  from the eye, so all of them seemed to rise out of the sea; and the bursts' sheaves grew out of the
  water. Now every thread leaves one of her two open palms, held a shoulder's width apart, or her body
  behind them, a little apart from the next as fingers are (`rootOf` in ranat.ts), and gathers into
  her rope within four metres; it is seen from about a metre and a half from the eye, so the front
  row's ropes come up into the picture from the boat below it, and the others' from beside and behind.
  Each burst's weave now runs out from her palms beside her rope to the water in a second and a half and
  only then goes up through it into the cloud. (What rises from the water now is only water: the hauled
  spray, the cloud, the rain.) Seen once by day about two minutes in. The earlier events' weaves
  (fresh.ts, tsunami.ts and others) still begin some metres out; none of them is on.

## 42. Practising with the pounamu, in Ranat's storm (5 November)

The owner, the same day: "Can we make this storm more interesting and robust after about 35 seconds?
Let the channellers play with creating huge swells on purpose just to practise how strong their
terangreal pounamu are — meaning that everyone is suddenly 400+% in strength at least and the strongest
four are 8888%+ in strength, trying to create huge waves, lightning, crazy rain."

- At 35 s (`RANAT_PRACTICE`) their pounamu wake, over four seconds. Read, as "she is at 4000%" was, as
  that share of her own strength: each at least 400%, more the more water-minded she is (pounamu being
  river stone, as on 23 October), up to 800% (Reef, Mohabat); the strongest four by `TRUE_STRENGTH`,
  Laeni, Pardis, Manulani and Keel, 8888% (`PRACTICE_GAIN`, `STRONGEST_FOUR` in psyche.ts). Laeni is then
  still 4.1 times all the others together, so the rule of 5 November holds. Drawn as all strength is, by
  its cube root (about 4.5 times the mass for the four, 1.6 to 2 for the rest): the six ropes gain
  threads that run out from their palms along them and broaden out over the sea (not about the boat,
  where at that mass they whitened the whole near view: there the added threads are faint and the
  ropes no broader); the bursts take more threads and broaden; Lantern, Loom and Sail weave more.
- The swells: from 38 s, in turns, everyone but Lantern, Loom and Sail (who are working the rain) lifts a
  dome of the sea on her weave and lets it fall: Laeni first, then whoever is free, the strongest and the
  eager most often, never the same one twice running, a new one every 6 to 13 s, three at most at once.
  Her rope runs out from her palms low over the sea to the dome's near foot and goes down into the water
  there, spreading under it as roots do. The dome rises over 5 to 11 s, its surface smooth and glassy
  (the sea's own waves drawn out over it), the sea about it drawn down by as much as it holds; she holds
  it a moment and lets go; it falls back in foam, and a ring of swell runs out from it (Cauchy and
  Poisson's problem, as Jenna's strike rings, but waves three times the dome's width long), lowering as
  it spreads, which the boat rides (`heaveAt` and `heaveChunk` in gerstner-waves.ts, ten at a time,
  `seaSurfaceAt`). Sizes go by a gentle power of strength while practising: Laeni's dome 36 m high and
  some 340 m across, about 300 to 450 m out, its swell about 22 m trough to crest at the boat 30 s after
  she lets go; Pardis's 26 m, Manulani's and Keel's 24 and 23 (swells of 14 to 16 m); Mohabat's and
  Listener's 14 m (8 m); the rest 6 to 9 m (3 to 5 m). Each on her own side of the boat; Leilehua's astern.
  Everything of the storm's that lies on the sea (the ropes, the hauled spray, the bursts' runs out, the
  throw laid low, Loom's and Sail's threads, the flung water) rides these swells.
- The lightning: their practice raises the storm sooner (`ranatPractised`, over 90 s from 35 s, worked
  out every ten seconds then) and turns it to a thunderstorm (code 95, the air's energy to 5000 J/kg,
  gusts 1.9 times the wind); they draw its bolts down to the sea as in Jenna's storm (jenna.ts), by their
  practising strengths (Laeni first), each bolt's swell 9 m for the strongest. (Jenna's weave is drawn
  no broader than the strongest's was in her storm: given the practising strengths it had swollen into
  white masses over the whole view.)
- The rain: Lantern throws two and three at a time (eight at most, every half second to seven seconds),
  further and higher, and the rain comes on harder for it; Loom and Sail fling near three times as much
  water across the view, wider and higher; the storm's own rain is 2.5 times what it was, the haze
  closer.
- Found on the way: a variable named `cast` (a reserved word in GLSL) had kept Loom's and Sail's threads
  from being drawn at all in this browser since §41; renamed, they are drawn now.
- Seen at 1280 by 720 in the in-app browser, by day, between 60 and 140 s: the domes rising (Laeni's as
  a glassy hill across the right of the view), the swells reaching the boat (the sea there from 11 m
  under to 9 m over its mean), a bolt drawn down by Laeni, no errors. Not seen: night, dawn or dusk, a
  phone, frame timing (the pane was in the background), the lift weave's roots at close range.
  `__ranat()` in the console lists the lifts, the swells running and how far they lift the sea at the
  boat.

## 43. The alarm (8 November, near midnight)

The owner: "It's an emergency. Remove all the circle weaves in the distance from herewith. Have the
strongest channellers in the boat create light that begins at the boat and weaves in a thermodynamic way
through its flows, occasionally dispersing lights through 'lamps' that are woven — weaves of light that
are tall. The emergency is that they sense a foreign boat coming towards them and that they have had to
still and cut the head off one of the sisters on the boat." Then: "Once they still the sister, she should
be thrown off the boat. The stronger sisters will eviscerate her body using flows of akasha and water and
earth to mineralise her for the ocean. Then in honour of their loss, they will project enormous streams of
energy as linked group into the sky that will make the stars seem faint. Then the strongest water-caller
will summon an immense storm that begins to disperse her blood around the boat. This will attract sharks
that the sisters push away with weaves of akasha and air. Punches." Then: "The strongest channellers are
using their posts into the distance to warn other channellers to beware of them. There should be a great
deal of ambient light for 8 km around the furthest out point. Remember, the flows come from the
channellers on the boat." Then: "Firstly, show me a bright light in the sky from the strongest sister.
Show the others on the boat still this channeller and behead her. Her body she fall into the water
within POV. Vague and unscary."

- **The circles are gone.** The shed vortex rings (`rings.ts`) and the thermal plumes with their rolling
  puffs (`plumes.ts`) are no longer made at all; the files stay. Nothing else round was out in the
  distance.
- storm.json "alarm": from 01:58 on 9 November (NZDT), 24 hours; each visitor sees them turn to it 6 s
  after coming. `?alarm`, `?alarm=150`, `?alarm=off`; `__alarm()` in the console. The side bar's weather
  row reads "Alarm: a strange boat sensed off the left bow; a sister stilled and beheaded" (ALARM_WORDS).
  Everyone's everyday weaves are let go, as for Ranat; Ranat's storm and the freshening give way to it.
  All in `alarm.ts`; the sea's part in `gerstner-waves.ts` (`lampAt`, `lampAmbient`, `blood`); the storm
  in `channelled-storm.ts` (`alarmStorm`, ALARM_STORM 130 s, raised over 150 s).
- **The sister** is Leane · Ember, who raised the rogue's wave on 3 November: the owner did not name her.
- **What each visitor sees**, in seconds from turning to it. 0.5: Laeni's light, one tight rope from her
  palms (BEAM) up to a point of light 420 m ahead and 160 m up, blue-white, which lights the sea 450 m
  round the boat as the freshening's torch did (the sea's `torch`, borrowed; the alarm updates after the
  freshening, which clears it). 3 to 7: the six's flows (below). 6: Manulani, Pardis, Keel and Mohabat bind
  Ember in air, threads from their palms winding about her, and lift her from her seat forward over the
  bow to hang 2.6 m over the water 14 m ahead and 5 m left, in view, facing the eye. 12: stilled, the
  threads flare once and go grey. 14: one stroke of air across her neck in a third of a second; the figure
  is headless after it, nothing else shown. 16: let go, she falls into the water, turning from upright to
  lying, and floats face up, the boat leaving her astern at 0.33 m/s. 20 to 50: the rite: Laeni, Manulani,
  Pardis and Keel send akasha, water and earth from their palms to her and into the water under her; she
  goes pale and crystalline and is eaten away from her edges (`uErode`), and what she was leaves her as a
  glittering (MINERAL, 420 specks) spreading by the square root of time and sinking. 56 to 135: linked,
  the six send one stream from their palms, gathering 26 m over the bow into a column that climbs to
  2.5 km, 900 m ahead, broadening as it goes (STREAM); the stars and the Milky Way are shown at 15% behind
  it (`streaming` to `stars.update`). 130: Mohabat (the most water-minded of the six) summons the storm:
  a rope from her palms out 650 m to the right and up 520 m into the cloud; the storm raised over 150 s:
  a gale to 70 km/h plus twice the real (at most 110), gusting 1.7 times, the swell doubled, full low
  cloud, heavy rain, haze to 3.5 km, thunder once half raised. From 20: her blood, where she lay, a stain
  growing as the square root of time, slowly until the storm's sea works it (then up to seven times as
  fast), streaked downwind, thinning as it spreads, held about the boat once the storm is up. 175: the
  sharks, up to three, each from 170 m out on some bearing within 70° of ahead, running in at the blood
  and the boat at 3 to 4 m/s, a dark body under the surface (6 m long) and its fin cutting it; at 12 to
  24 m one of Keel, Listener, Pardis and Manulani in turn punches it, a straight thrust of akasha and
  air from her palms to its flank, out in a third of a second and gone in a second; it is shoved back
  at 11 m/s, slows, turns away and goes under. Another comes 8 to 26 s later. All through the storm.
- **The flows and the lamps** (the owner's first words): the six (Laeni, Pardis, Manulani, Keel, Mohabat,
  Listener), each a flow of light from her two palms out low over the sea towards the quarter the
  strange boat is sensed in, 25° off the left bow, fanned about it 22° apart (Listener's at -95°, out of
  view). The light is fire and akasha, Laeni's white, 9 threads to each measure of strength (Laeni's
  about 170). The light moves as heat does in a fluid and in no other way: advected (pulses run
  outward along the flow and never back), diffused (the girth grows as the square root of the distance
  come, and since the light is conserved the flow dims as it widens, fading into the haze on its own
  at 1.4 to 4.2 km), convected (tongues of heat rise off it, WISPS 48, each swelling as it climbs to a
  fifth of its height, leaning downwind, spent in 7 to 13 s). No ring anywhere. The lamps: now and then a
  flow stands its light up at a place along it, a tall weave 40 to 90 m by her strength (Laeni's near
  90), the threads wound up a narrow stem as a vortex tube and flaring over its top half into a tall
  tongue, brightest there, leaning with the wind; each stands 45 to 110 s and is drawn back down; Laeni
  and Manulani hold two at once, the others one (LAMPS 8). Each lights the sea about its foot by the
  inverse square from the lamp at its top (`lampAt` in the sea shader, nothing beyond 500 m) and the
  haze about it (a tall glow sprite). They are thrown far at first (up to 80% of the flow's reach,
  Laeni's 3.4 km) and nearer as the hours pass: what is sensed is nearing.
- **The warning's ambient light** (the owner's third message): the posts warn other channellers off.
  About the furthest lamp standing (eased between lamps) the sea is lit evenly from above for 8 km
  (`lampAmbient`: the water's own colour from within, its foam most, a soft sheen, no glitter), and a
  glow stands over that water in the sky, 14 km wide and a kilometre high, warm. At 0.22 the night sea
  read as a grey day; now 0.12.
- Seen in the in-app browser at 800 by 780 (the pane's own size), by night, at 3 to 20 s (the light, the
  binding and the hanging figure, the body in the water), 14 and 30 s (the lamps), 58 s (the stream),
  128 to 150 s and 178 to 195 s (the storm raising, Mohabat's rope, rain); by day at 128 and 156 s. No
  console errors. Not seen or not made out: the stroke itself (a third of a second), the glittering, the
  sharks and the punches (too small in a hidden pane's frame to tell from the sea; `__alarm()` counts
  them), the blood's colour on the water (deepened once; by night the grade's Purkinje shift greys every colour, so it can only be a dark stain there, and it has not been looked at by day), dawn or dusk, a phone, frame
  timing. In a hidden pane the first screenshot after a navigation only kicks the loop and comes back
  black: that is not a fault of the storm phase, as it first seemed.
- On the way: the flows at 14 threads a measure whitened the whole near view (now 9, and faint within
  40 m of her palms); the lamps' heads were bulbs (now tongues); the lamp glows had hard edges (now
  windowed); a reserved word was avoided (`cast` is never a GLSL name here).
- **The stones** (the owner, 9 November: "I give 2–5 new special stones that act as intense magnifiers of
  their natal strength. Thus — Pardis at 9000% + etc", then "the weaves must look stronger"): Pardis,
  Manulani, Keel and Listener each hold a stone that magnifies her own strength, Pardis ninety times, the
  others (the assistant's figures) eighty, seventy and sixty (STONES in psyche.ts). Laeni holds none and
  her rule of 5 November is kept against their strength as it was, so with the stones Pardis is 47% of the
  boat and Laeni 4% (LAENI_ANSWERS_STONES flips that). Shown only at `?stones` until the owner has
  decided. Power is scale: in the alarm each flow, lamp and tongue is drawn by her might over Laeni's
  (`power`): the flow's girth and light by its square root, her lamps taller by its 0.75th power (Pardis's
  near 150 m, with 84 threads where Laeni's take 40, and thicker by the girth), the two strongest holding
  two lamps at once, the tongues higher, the ambient light brighter about a stronger lamp. Seen once by
  night with `?alarm=28&stones`: Manulani's lamp at 600 m stood over the view, Pardis's far out; no errors.
- **From the palms, always** (the owner, 9 November: "POV is women channellers and myself standing — the
  weaving does not commence in the bloody ocean"): every thread of the alarm had been faded within two
  metres of the eye and the flows dimmed to a fifth for forty metres, so they seemed to rise from the
  water below the frame; now each is seen from half a metre, leaving her palms (the front row's come up
  into the picture from the boat below it, as Ranat's did). Each lamp's threads now run from her palms out
  along the flow, wound loosely about it, and turn up at the foot, so no lamp stands up out of the sea on
  its own; and the tongues of heat rise only within some hundred metres of the boat, off the near flow.
  Seen once by night at 26 s: the flows thick at the frame's foot, the lamp at 1.1 km fed visibly along
  its flow; no errors.
- **Behind the POV, as one, at full power** (the owner, 9 November: "these are not strong channellers
  working in a cohesive way — these are weak flows that must derive from the channellers behind the POV.
  Now they are maximally increased in skill and raw power"). The eye is Laeni's own, standing: her
  threads leave her hands held out before her, a third of a metre ahead and half a metre under the eye;
  the others stand in two rows behind and beside her (STANDING in alarm.ts, a stride apart), so their
  threads come forward past the eye into the picture; Ember is lifted from where she stood behind. The
  six flows run together into one braided trunk along the quarter's bearing, each a little to her own
  side of it, and fan out to their own bearings only between 90 and 420 m (TRUNK, FAN_FROM, FAN_TO; the
  lamps' feet follow). The stones are live for everyone (STONES_ON; ?stones=off without), and Laeni's rule
  answers them, so she is still 3.5 times all the others: her measure is 80 where it was 19, Pardis's 40.
  Drawn as mass: five threads to each measure (Laeni's flow 400), none of the six under 0.35 of Laeni's
  measure (Mohabat, who holds no stone), the girth 1.4 times, the lamps 110 m at Laeni's power (to 330
  at most), standing in 1.6 s, held 60 to 140 s with 2 to 6 s between, their light 0.6, the ambient 0.2.
  Tamed at once by eye: the trunk about the eye at 0.3 of its light for its first 60 m, the sky glow
  halved, Laeni's rope to her light thinner. Seen by night at 24 s: one river of light out to the left
  bow with lamps of 100 to 115 m on it; the sky was pale grey before the taming, not seen after.
- **The death before the eye** (the owner, 9 November: "the death and the body being forced in front of
  the POV must be visible"): she is now carried from behind the eye past its left and held seven metres
  before it, a little right of ahead and a metre and a half under it, upright and facing it, lit by
  Laeni's light (litAt takes the sea's torch), her gown and shawl lighter; stilled at 12 s; the stroke at
  15 s over 0.55 s with sixteen threads and the binding flaring with it; headless from a third of the way
  through it; let fall at 17.5 s into the water just there, where the rite holds her alongside (drifting
  0.05 m/s) until it has mineralised her, and only then is she left astern. Seen by night at 8 to 22 s:
  the figure large before the eye, pale in the light, with her head and then without; the fallen body
  was lost in the trunk's glare at 7 m left, so she is now held and falls to the right of ahead (not
  seen since). A 503 on one resource in the console was the dev server's, not the picture's.
- **Her body made real, and much more blood** (the owner, 9 November: "Much more blood around the boat,
  firstly. The body, we will have to make more real", with two photographs of a body floating face up on
  dark water, pale, arms spread, the water's rings about it). The body is drawn with its form now: skin
  (head, neck, hands), hair, gown and shawl each their own distance field, shaded as rounded forms by a
  light from above, the gown in folds; the cut dark where her head was; awash once she lies in the water,
  the sea over her lower parts; her arms spread wide as a floating body's once she is in it. She is held
  eight metres before the eye; the water under her there is below the frame's foot, so as she is let go
  the air carries her out to lie thirteen metres off, three to the right, where the water is in view, and
  the rite holds her there. Drawn with no depth test, so a wave is never drawn over her. The blood falls
  from the stroke itself: a pool under her at once, spreading as the square root of time from where she
  lies over the water round the whole boat, 3 + 3.5√t m, the storm's sea working it to four times as
  fast; deeper and fuller in the water (gerstner-waves.ts). Seen by night at 10 to 16 s: the figure large
  before the eye with form, white gown, fringed shawl, dark hair, then headless; at 200 s the water round
  the boat red-brown through the lamps' light. Then seen at 14 to 24 s: she hangs eight metres before the eye to the
  right, and as she is let go is carried out to lie thirteen metres off, where the water is in view, a pale
  figure face up with her arms spread on the reddened water, the rite's threads coming to her from behind
  the eye. The 503 in the console is one of the dev server's resources, not the picture's.

## 44. The cyclone (14 November, morning)

The owner: "All channellers must cease weaving. The strongest will lead the formation of a cyclone.
Innovate how the others lead or follow." Then, while it was being made: "For the cyclone weaving, have the
channellers link to the strongest channeller and begin weaving from the boat to extremely far away —
almost out of line of sight into the clouds. Then, as the 'ocean narrative' goes, enormous swells arise.
Then it should become more evident that flows of water anf akasha are permeating the ocean at the same time
as flows of fire and akasha are permeating the sky at almost every point separated by degree and by
channeller — physically meaning the the sky is overrun with weaving anf then the weather should become like
a cyclone." And, seeing the volume clouds of 10 November in that morning's real rain: "Your clouds look fake
as fuck, dear Claude."

- storm.json "cyclone": from 08:25 on 14 November (NZDT), 24 hours (first 07:49; restarted when the owner said to "turn this cyclone on"); each visitor sees them cease 6 s after
  coming. `?cyclone`, `?cyclone=110`, `?cyclone=off`; `__cyclone()` in the console. The menu's weather
  row reads "Cyclone channelled for many, especially Dahlia" (the owner: "in the menu have it be 'Cyclone
  chanelled for many, especially Dahlia'"; spelled as the site's other rows are) all through it
  (`CYCLONE_WORDS`); it first said what they were at, stage by stage. The alarm, Ranat's storm and the
  freshening give way to it. All in `cyclone.ts`; its weather in `channelled-storm.ts` (`cycloneStorm`); the
  flows' light under the sea in `gerstner-waves.ts` (`permeate`); the shader sky wound about its centre in
  `sky-vortex.ts` (`vortexTurn`) and `OceanBackground.vue`.
- **Fourteen.** Ember was stilled and beheaded on 9 November (§43), so she is not among them.
- **What each visitor sees**, in seconds from turning to it:
  - 0: everyone ceases. Every weave out is let go over three seconds (`cycloneBusy`, as for the alarm and
    Ranat): the tending, the anchors, the calling, the spray-bow, the deep weaves. Four seconds of nothing.
  - 4: Laeni opens her hands. From 6, the others link to her, strongest first (Pardis, Manulani, Keel,
    Listener, Mohabat, Leilehua, then the eight), one every 0.85 s: each one's threads come forward from
    where she stands behind or beside the eye, low, and run into Laeni's within 9 to 25 m, and the rope
    broadens as each joins (its girth by the root of the strength joined in it).
  - 17 to 39: Laeni runs the linked rope out over the sea, riding the swells two metres over the water,
    twelve kilometres to near the horizon. It leaves the boat towards the right bow and comes round in one
    long curve to the far place, 4° right of ahead. Near the boat it is a river of light some tens of metres
    across on the water; its light is conserved as it spreads, so it thins as it goes. 37 to 49: at its far
    end it goes up, opening, and is lost in the cloud base, almost out of sight. That is the cyclone's centre.
  - 46 to 126: the swells arise from there, long and enormous: the swell from the centre at 22 m and 17 s
    before the relaxing by half, so about 12 m drawn (`cycloneSwelled`); the sea's own swell kept as the
    crossing one. The boat rides them: the horizon tilts and drops, and from a trough the far rope is hidden.
  - 78 to 144: the permeation. Every degree of the compass is given a flow of fire and akasha into the sky
    and one of water and akasha into the sea, and the degrees are shared out by channeller, each holding a
    sector by the square root of her strength: Laeni 73° centred ahead; round to the right as they stand,
    Manulani 47, Mohabat 18, Loom 10, Sail 9, Glass 10, Ballast 11; Leilehua 15 astern; round the left coming
    forward, Mist 10, Reef 12, Lantern 11, Listener 40, Keel 43, Pardis 51. Every flow leaves her own palms.
    The sky's: up from her hands at once, steeper as they go, reaching the cloud 0.8 to 2.6 km out and going
    on 0.6 to 3 km into it, where their filaments go apart; each winds 40 to 80° round the boat as it
    climbs, the way the air will turn, so the sky fills with strands sweeping across it. Four threads to
    each of Laeni's degrees, three to Pardis's, Manulani's, Keel's and Listener's, two to Mohabat's and
    Leilehua's, one to the weakest; one thread in three shows from the palms, the rest run out along it and
    show 60 to 240 m out. The sea's: down from her hands into the water 8 to 28 m off (a thread each), and
    on under it out to 220 to 740 m by her strength, deeper as they go, wound 80° by 700 m; seen as their
    light from below, shifted by the surface's tilt, dimmer under a crest and brighter in a trough. Light is
    carried outward along all of them in pulses.
  - 140 to 320: the weather becomes a cyclone (`cycloneRaised`), out of the day's own and relaxed by half
    as every storm is: centred where the rope went up, 12 km off; its wind round the centre and in across
    the circles by 32°, clockwise south of the equator (anticlockwise north of it: the boat's real
    latitude decides), so here it comes from some 120° round from the centre's bearing, behind the right
    beam, at storm force (100 km/h with the real wind added in, about 60 drawn), gusting half as much again;
    the glass 24 hPa down and falling fast; its own sea; full cloud; rain in bands, one passing over every
    150 s (`cycloneBandAt`; with the volumes on, as much as their band cloud is over the boat), thunder in
    them once well formed, the air clearer between; the air given 3200 J/kg. The sky's flows are carried
    by its air, in and round low down and out and the other way round aloft, as a cyclone's air goes. The
    shader's clouds are wound about the place over the centre and turn slowly the way it turns (no rings and
    no eye: the sky vortex's rings are kept off).
- **How the others lead and follow** (the owner: "innovate"). Laeni leads; the others follow her in two
  ways. By linking, in the order of their strength. And by taking the turn from the one before: the
  permeation does not begin everywhere at once but in Laeni's own degrees, and passes round the compass from
  sector to sector, each channeller taking it up as it reaches her, as a turn passes through a starling
  flock at a steady speed (Attanasi et al., 2014). Once round, a wave of light keeps going round through all
  the flows, from a minute a round to twenty seconds as the cyclone forms. It goes the way the air will, so
  the order in which they follow her is what sets the sky turning.
- **The clouds.** The volume clouds of 10 November (clouds.ts) are now off unless `?clouds=on`. Seen that
  morning under the real overcast and rain they were dark, blurred puffs like cotton balls, all one size,
  with no lit tops and no flat bases; doubling the renderer's grid sharpened them but left them puffs, and
  more light from the overcast sky did not lighten them. The sky shader's overcast in the same weather read
  as real. The cyclone has its own deck for the volumes (cells born on three log-spiral arms and in a core
  about the centre, rising as towers over a minute, carried round by its wind, faster near the eye, dying
  and re-forming so the arms keep their place, the low deck giving way to it once it is a third formed),
  which is seen only at `?clouds=on&cyclone` and has not been looked at. Without the volumes the cyclone's
  cloud is the shader's overcast wound about the centre: there is no towering wall of cloud at the centre.
- **On the way** (each a lesson): a rope run straight away from the eye laid all twelve kilometres of its
  light on one spot (a white ball), so it curves; the rope's near end, where all its threads leave Laeni's
  hands just under the eye, is seen end on whatever its bearing and stood as a white post, so near the boat
  it is broad and flat across the water, and every thread is dimmed where it is seen end on (`sideOn`);
  sky flows laid low over the sea before rising made a bright band on the horizon, so they rise at once;
  flows running straight out from under the eye stand on the picture as a comb of upright strokes, and on
  a swell's face seen from a trough as a fence of posts, so they wind round; the rope's tip lit brightly as
  it ran out made a ball, so it has none; the band rain at first whitened half the view, so it is halved.
- Seen in the in-app browser by day (the real morning's overcast and rain), at 560 by 669 and 1280 by 720,
  in a hidden pane with frames forced, at 12, 34, 104 to 150, 200 and 330 s; no errors from it. Not seen:
  night, dawn or dusk, a phone, the first link close up, the sea's flows on a calm patch, the volumes'
  cyclone deck, anything in motion. Frame cost not measured (a hidden pane's timing means nothing); it
  draws some 270 rope threads of 220 segments, 974 sky threads of 96 and 360 sea threads of 28, and the
  rope and the sea's flows look up the sea's height in the shader; the volumes being off saves about 17 ms
  a frame on the M1 (measured 10 November).
- **The clouds rebuilt** (the owner, the same morning: "Yes, rebuild them"). HANDOFF.md has the detail: flat
  bases, billows on billows, ragged in rain, room in their boxes, the light of the sky rising with the overcast
  (the first ones were ink in rain because it was held low), the haze between the eye and each cloud, a finer
  grid without frame blending. Switched on again for everyone at the owner's word ("Yes, switch them on"). In the
  cyclone, with them on, its own deck builds fully (26 walls, 40 towers, 60 band cells), but from inside a
  rain band the haze hides it entirely at twelve kilometres, as it would; between bands it has not been seen.

## 45. The tired ones (29 November)

The owner, after Pardis's storm was taken out ("The storms have completely lost their naturalism"): "The
channellers are tired. Have them kind of run amok — small swells, large swells, and have the strongest channellers
indulge them for a moment with brutal storms that actually brutalise the boat until everyone links again and calms
the weather down." Built on the site's own sea, weather and stilling, with nothing new drawn but the boat's motion:
channelled-storm.ts (amokStorm, its timeline and words), OceanBackground.vue (its clock, the boat), channellers.ts
(their tiredness). storm.json "amok" (switched on for everyone for a day from 04:47 on 29 November, NZDT, at the owner's word: "Yes, switch it on"); ?amok, ?amok=105 just before the strongest's
storm, ?amok=150 at the linking, ?amok=off.

- **Tired** (from the start): their weaving slips and is let go by fits, unevenly (`dropped`, never more than two
  thirds), and wanders more, as a tired hand's does (`unrest`, a new input to channellers.ts: each seat's restlessness
  raised by up to 0.9 above her temper's; without it the weaving is exactly as before).
- **Amok** (from 15 s): the sea as their tired hands let it run. The swell surges and eases on its own uneven beat
  (two sines, 0.29 and 0.53 rad/s), between half and two and a half times the day's (2.2 m at the least), six metres
  at most; a second swell crosses it from 65° round on another beat, out of step, up to four and a half metres; so the
  sea comes in sets, small and large and confused, as crossing swells do. Its figures are worked out every two seconds
  and eased in as all weather is (1.5 s), so the sets come and go smoothly. The wind as it is.
- **Brutal** (from 110 s): the strongest indulge them, for a moment: 90 km/h gusting 130, heavy rain, thunder (CAPE
  raised to 3000), the glass falling 14 hPa, cloud closed, visibility 2.5 km, a five-metre wind sea on four metres of
  swell, as a storm of that wind raises in a short while; not halved (`relaxed` is not applied), since it was asked
  for brutal, but within what real water does.
- **The boat thrown about**: from the amok on, the deck rolls and pitches with the slope of the sea under it (sampled
  five metres either side and fore and aft), a little more than the slope itself as a small boat does, and when its
  fall off a crest is stopped short in the trough it slams and shudders for a third of a second. The eye's own pitch
  is eased as before and the deck's added on top of it; none of it where motion is to be kept down. Seen: the horizon
  heeled some fifteen degrees in the storm; the boat in the trough below a crest.
- **Linked** (from 150 s): everyone links again, Siuan leading (the stilling is made "mighty" when the tired ones'
  storm is on at load), and they still it back to the day as it is over eighty seconds: the site's own stilling,
  driven at the share the tired ones' clock gives (`amokStilled`) instead of its hours, so that it takes a minute and a
  half, not the half hour a mighty stilling of that much weather would. At 240 s it is over and the site follows the
  real weather.
- Seen in headless stills at 1280 by 720 by night (the amok, the storm heeling the view, the trough, the stilling's
  edge breaking white on the horizon as the rain goes) and in the storm at 13:00; no errors. Not seen: in motion
  (the sets, the roll, the slams), on a phone. The four extra soundings of the sea each frame cost nothing to speak of.

## 46. The Storm for Pardis (29 November to 6 December)

The owner, the last work of the night of 28 November: "Have the channellers fight over how to weave over the next 48
hours. I want catastrophic storms and lulls and new forms of channelling we haven't seen before that are delicate and
beautiful like mirror work in Iran, but still flows and threads of the elements. They will continue this for a week so
better get it right! ... Use the other storms at the same time. Dedicate this in the Menu as 'Storm for Pardis'." On
for everyone for seven days from 05:00 on 29 November (NZDT): storm.json "forPardis" { from, days: 7 }. The menu's
weather row reads "Storm for Pardis" all through it. storm-for-pardis.ts (the week), mirror.ts (the mirror work),
OceanBackground.vue (the wiring).

- **The week** is laid out once from its start as a calendar of episodes, from a seeded generator, so every visitor
  sees the same episode at the same moment, as with real weather. Each episode leads to the next as a quarrel does: a
  fight to a lull, to mirror work, or (fiercely in the first 48 hours) to a catastrophe; after the cyclone always a
  stilling; after a catastrophe a lull. In the first 48 hours: 35 fights, 40 lulls, 22 times at the mirror work, 6
  cyclones (each stilled after) and 6 of the tired ones' storms; in the five days after, 53 fights, 76 lulls, 62 times
  at the mirror work, 2 cyclones and 6 of the tired ones. Every episode's own weather is eased in over its first
  ninety seconds and out over its last, so one sea becomes the next without a jump.
- **Fights** (12 to 30 minutes, to 20 after the first two days): three of them pull the weather three ways, Siuan's
  will from the real wind's quarter, Leane's and Moiraine's a third of the compass either side, each winning for a
  while in a slow, uneven contest (three sines out of step, the winner's weight to the fourth power): the wind swings
  round to whoever is winning and hardens the harder two pull against each other (to some 90 km/h in the first two
  days), squalls pass with rain and, early on, thunder, and a cross swell comes from the winner's quarter. Their
  weaving is restless (`unrest` 0.9) and slips by fits.
- **Lulls** (15 minutes to over an hour): the weather as it is, gentled (the wind to six tenths, the rain to three).
- **The catastrophes are the site's own storms**, driven by the week's clock: the cyclone (25 to 40 minutes;
  cyclone.ts, its rope, its permeation, its swells and wind), and the tired ones (§45: their sea run amok, the
  strongest's brutal storm throwing the boat, all linked stilling it). While the week runs neither comes by its own
  switch. After the cyclone, two and a half minutes of everyone linked, Siuan leading, stilling its weather (held as
  it ended) back to the day: the site's stilling at the share the week's clock gives.
- **The mirror work of the elements, āyeneh-kāri** (20 to 50 minutes; mirror.ts), the new form. Every channeller (all
  but Ember) lays two fine threads of her element from her palms, out low over the sea, hair-fine at first, and up
  over a vault standing on the water 240 m ahead with its axis across the view (radius 105 m), and down into the sea
  beyond: each a helix over the vault, one of hers winding one way and one the other, so that where they cross they
  make a lattice of long diamonds over the whole vault, as the ribs of a mirrored iwan do; but threads, flows, never
  a figure (a dome would have gathered them to a point at its crown). Along every thread its element is set in small
  mirrors, as hand-cut glass is set in plaster: two to its breadth, each a hand's breadth to a metre long and never
  under three pixels, each tilted a little on its own with a fine seam between, each showing what a mirror there
  would (the sky, or the sea below the horizon; the moon or the sun as a hard glint; the stars; the boat's lamps
  behind the eye), so that as the vault breathes and the tilts turn a little, glints run over it. The silvering is the
  element's: water cold, air white, fire warm (Leane's eager ones), akasha pale gold (Glass, Laeni, Manulani), earth
  bronze (Keel, Ballast). A soft light of each thread's own runs out along it from her palms. Laid over fifty seconds
  from the palms outward and let go over a minute; the weather calmed and cleared for it, and their ordinary weaving
  let go. First drawn, the threads out of the palms stood as broad bands of big tiles beside the eye, so they are
  hair-fine out of the palms and broaden towards the vault.
- Seen in headless stills at 1280 by 720: the mirror work by night (a delicate lattice over the sea, glints along it)
  and at 13:00 (faint silver threads against the sky); a fight; the cyclone; the stilling after it; the tired ones; the
  plain site picking the week up by itself; no errors. Frame rate, headless: the mirror work 62 frames a second
  against 36 in a lull (their ordinary weaving, let go for it, is the dearer). Not seen: anything in motion, a phone,
  the mirror work at dusk or under a full moon high in the sky; whether the mirrored vault is seen again in the water.

