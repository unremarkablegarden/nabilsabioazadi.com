<script setup lang="ts">
// Based on the three.js example webgl_shaders_ocean (r186).
import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";
import { Sky } from "three/addons/objects/Sky.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const container = ref<HTMLDivElement>();
const veil = ref<HTMLDivElement>();
// Only the 6500 navigation stands on the horizon (it reads --horizon and --roll).
const route = useRoute();
// Seconds into the story (see storm-cycle.ts). The dev slider moves it.
const cycle = ref(0);
// The page opens on the sea as it is now where the boat is: the boat's clock and the live
// conditions there. Only the weave is still set by hand.
const OPENING = { weather: 0.3, weave: 0.11, storm: 0, bond: 0.9 };
// September's opening look, chosen by the owner for its sharpness and colour grading: late
// morning, a light sea, a strong storm sky and the first threads of the weave. ?look=september
// shows it; it holds until the "now", "live" or "play" links are used.
const SEPTEMBER = { hour: 11.05, weather: 0.08, weave: 0.11, storm: 0.69, bond: 0.9 };
// The weave (the channelling) and the storm (the weather) are separate things, both 0..1.
// The story sets them. Moving either dev slider stops the story and sets them by hand.
const followStory = ref(false);
// September's weave to the knot in the sky is put away (its threads read as lightning striking the
// sea, and the owner's channellers are healers). It shows in September's look, in the story, and
// when its own dev slider is moved.
const weaveByHand = ref(false);
const weaveLevel = ref(OPENING.weave);
const stormLevel = ref(OPENING.storm);
// 0..1 how far the channelling takes hold of the weather once the knot has formed. At 0 the fog,
// the air and the gusts follow the wind as in any storm; at 1 they all turn about the knot.
const bondLevel = ref(OPENING.bond);
const showFog = ref(true);
const showAir = ref(true);
const showThunder = ref(true);
// The dev sliders are hidden for now (the owner's request, for looks). Adding ?controls to the
// address brings them back.
const showControls = ref(false);
// The elements' colours, for talking about them with the owner: /?colours shows a strip of four
// swatches at the foot of the page. A change shows at once and is kept in the address
// (?air=9e7bf3&water=...), so an address is a palette and can be kept, compared or sent.
const showColours = ref(false);
const colours = reactive({ ...ELEMENT_COLOURS });
const COLOUR_NAMES = ["air", "water", "akasha", "strongest"] as const;
let applyColours: ((picked: typeof ELEMENT_COLOURS) => void) | undefined;
const pickColour = () => {
	applyColours?.(colours);
	const address = new URL(window.location.href);
	for (const name of COLOUR_NAMES) address.searchParams.set(name, colours[name].slice(1));
	window.history.replaceState(null, "", address);
};
// Set by the navigation's pause button (WCAG 2.2.2): while true nothing is redrawn.
const motionPaused = useState("motion-paused", () => false);
// Set once the sea has come up; the analytics wait for it (plugins/analytics.client.ts).
const seaShown = useState("sea-shown", () => false);
// The navigation's drawer; while it is open the view holds still.
const menuOpen = useState("menu-open", () => false);
// The navigation can show the place, time and conditions itself, in which case the caption here is left out.
const readout = useState<{ place?: string; time: string; waves?: string; wind?: string; weather?: string; holding?: string; calling?: string; bow?: string; whales?: string }>("scene-readout", () => ({ time: "" }));
// When the weather is not the measured weather (a channelled storm, or ?pretend=), the menu says so.
const channelled = ref(false);
// Peta's storm (wrath.ts), whose words the menu gives in place of the storm's.
const wrathRaised = ref(false);
// The storm for the five (five.ts), likewise.
const fiveRaised = ref(false);
// Vesal's storm (channelled-storm.ts): the day's own weather made great, the six guarding the boat.
const vesalRaisedNow = ref(false);
// Siuan's swells and mist (channelled-storm.ts, swells.ts).
const siuanRaisedNow = ref(false);
// Jenna's storm (channelled-storm.ts, jenna.ts).
const jennaRaisedNow = ref(false);
// The rogue's tsunami (tsunami.ts), while it lasts.
const tsunamiNow = ref(false);
// The freshening, and the sea breathing (fresh.ts), while it lasts.
const freshNow = ref(false);
// Ranat's storm (ranat.ts), while it lasts.
const ranatNow = ref(false);
// The tired ones running amok, and the strongest indulging them (channelled-storm.ts amokStorm), while it lasts.
const amokNow = ref(false);
// The Storm for Pardis (storm-for-pardis.ts), while its week lasts: the menu's weather row is dedicated to it.
const forPardisNow = ref(false);
// The alarm (alarm.ts), while it lasts.
const alarmNow = ref(false);
// The cyclone (cyclone.ts): what it is at, in words, while it lasts.
const cycloneWords = ref<string>();
// The sea-anchors that read the air (anchor.ts), while any is out.
const anchorNow = ref(false);
const ANCHOR_WORDS = "The boat held back by Ballast's sea-anchor, its telltales reading the wind";
// Calling the weather (forecast-call.ts): what the six are calling and when it is due, or whether it came.
const callingNow = ref<string>();
// The spray-bow (spray-bow.ts), while the spray is thrown.
const bowNow = ref(false);
const BOW_WORDS = "Loom, Sail and Lantern throw spray down-sun, and a bow stands in it";
// The whales who greet it, where they were last heard (server/api/whales.get.ts).
const whalesLine = ref<string>();
const captionInNavigation = useState("caption-in-navigation", () => false);
let dispose: (() => void) | undefined;

const clockHour = () => boatHour();
// Time of day on the boat in hours (0..24). The dev slider sets it and stops it following the clock.
const hour = ref(clockHour());
const followClock = ref(true);
// A day other than today, for trying (?date=).
const pretendDate = ref<Date>();
// Where the boat is at the time shown, in words.
const placeLabel = computed(() => {
	const boat = boatAt(dateAtBoatHour(hour.value, pretendDate.value ?? new Date()));
	const degrees = (value: number, plus: string, minus: string) => `${Math.abs(value).toFixed(1)}° ${value >= 0 ? plus : minus}`;
	const where = `${degrees(boat.latitude, "N", "S")}, ${degrees(boat.longitude, "E", "W")}`;
	const km = (value: number) => `${Math.round(value).toLocaleString("en-GB")} km`;
	if (boat.done <= 0) return `Manawatāwhi, Three Kings Islands (${where})`;
	if (boat.done >= 1) return `Hawaiʻi (${where})`;
	return `At sea, ${where}: ${km(boat.gone)} out from Manawatāwhi, ${km(boat.left)} to Hawaiʻi`;
});
const hourLabel = computed(() => {
	const minutes = Math.round(hour.value * 60) % 1440;
	return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});
// The time with what it is the time of: people's clock time, as against the sun's.
const timeLabel = computed(() => `${hourLabel.value} (${boatTimeZone(dateAtBoatHour(hour.value, pretendDate.value ?? new Date()))})`);
const resetToClock = () => {
	followClock.value = true;
	hour.value = clockHour();
};
// 0 = calm, 1 = storm. Used until the live conditions arrive, and when the dev slider overrides them.
const weather = ref(OPENING.weather);
// Shared, so the menu's figure can draw the weather too.
const conditions = useState<SeaConditions | undefined>("sea-conditions", () => undefined);
// The moment shown, for the same reason.
const shownAt = useState("scene-moment", () => Date.now());
// The weather and storm sliders stop the picture following the live conditions; "live" resumes it.
const followLive = ref(true);
// September's light was staged: the sun kept near the view, and a full moon up every night.
// ?look=september keeps it. Otherwise the sun and moon are where they really are.
const stagedLight = ref(false);
const live = computed(() => (followLive.value ? conditions.value : undefined));
// The server fetches the conditions too and sends the page out with them already in it, so the
// first sea a visitor sees is the real one. (Where there is no server the page asks for itself.)
const { data: served } = useFetch<SeaConditions>("/api/conditions", { key: "sea-conditions-served" });
const seaAmount = computed(() => (live.value ? seaState(live.value) : weather.value));
const skyAmount = computed(() => (live.value ? skyState(live.value) : weather.value));
const wavesLabel = computed(
	() => live.value && `${live.value.waveHeight.toFixed(1)} m from the ${compassPoint(live.value.waveDirection)}, every ${Math.round(live.value.wavePeriod)} s`,
);
const windLabel = computed(
	() => live.value && `${Math.round(live.value.windSpeed)} km/h from the ${compassPoint(live.value.windDirection)}, gusts ${Math.round(live.value.windGusts)}`,
);
// How far the weather models are apart on a figure, when they are.
const between = (doubt?: [number, number]) => (doubt && doubt[1] - doubt[0] >= 1 ? ` (models ${doubt[0].toFixed(0)} to ${doubt[1].toFixed(0)})` : "");
// Every live figure, for checking the picture against the data in the dev panel.
// Who at the front is at what, and what is calling them, in words (from channellers.ts).
const crewNow = ref("");
// How fast the picture is being drawn and with how many pixels, in words (see watchFrameRate).
const drawingNow = ref("");
const liveFigures = computed(() => {
	const c = conditions.value;
	if (!c) return [];
	return [
		["as of", `${c.observedAt.slice(11)} UTC`],
		["waves", `${c.waveHeight.toFixed(1)} m · ${compassPoint(c.waveDirection)} · ${c.wavePeriod.toFixed(0)} s`],
		["swell", `${c.swellHeight.toFixed(1)} m · ${compassPoint(c.swellDirection)} · ${c.swellPeriod.toFixed(0)} s`],
		["2nd swell", `${c.secondSwellHeight.toFixed(1)} m · ${compassPoint(c.secondSwellDirection)} · ${c.secondSwellPeriod.toFixed(0)} s`],
		["wind sea", `${c.windWaveHeight.toFixed(1)} m · ${compassPoint(c.windWaveDirection)} · ${c.windWavePeriod.toFixed(0)} s`],
		["wind", `${c.windSpeed.toFixed(0)} km/h · ${compassPoint(c.windDirection)} · gusts ${c.windGusts.toFixed(0)}${between(c.doubt.windSpeed)}`],
		["current", `${c.currentSpeed.toFixed(1)} km/h to ${compassPoint(c.currentDirection)}`],
		["tide", `${c.tide.toFixed(2)} m`],
		["cloud", `low ${c.cloudLow.toFixed(0)}%${between(c.doubt.cloudLow)} · mid ${c.cloudMid.toFixed(0)}% · high ${c.cloudHigh.toFixed(0)}%`],
		["rain", `${(c.precipitation * 4).toFixed(1)} mm/h`],
		["visibility", `${(c.visibility / 1000).toFixed(1)} km`],
		["thunder", `code ${c.weatherCode} · ${c.cape.toFixed(0)} J/kg`],
		["pressure", `${c.pressure.toFixed(0)} hPa`],
		["twilight air", `${Math.round(twilightAir(c).density * 100)}% of standard · thins over ${(twilightAir(c).height / 1000).toFixed(1)} km · haze overhead ${twilightAir(c).overhead.toFixed(2)}${c.aerosolDepth == null ? " (assumed)" : ""}, standing ${Math.round(twilightAir(c).hazeHeight)} m deep`],
		["air · sea", `${c.airTemperature.toFixed(1)} °C · ${c.seaTemperature.toFixed(1)} °C · ${c.humidity}%`],
		["next 3 h", `wind ${c.windTrend >= 0 ? "+" : ""}${c.windTrend.toFixed(0)} km/h · waves ${c.waveTrend >= 0 ? "+" : ""}${c.waveTrend.toFixed(1)} m · pressure ${c.pressureTrend >= 0 ? "+" : ""}${c.pressureTrend.toFixed(1)} hPa`],
		["picture", `sea ${Math.round(seaState(c) * 100)}% · sky ${Math.round(skyState(c) * 100)}% · storm ${Math.round(stormFury(c) * 100)}%`],
		["channellers", `building ${Math.round(building(c) * 100)}% · called for ${Math.round(calling(c) * 100)}%`],
		["pace", `carried ${carried(c, PLACE.bearing).toFixed(1)} km/h · needs ${PACE.toFixed(1)} · holding back ${Math.round(holdingBack(c, PLACE.bearing) * 100)}%`],
		["storm", `linked on the waves ${Math.round(stormy(c) * 100)}%`],
		["unusual", `air ${Math.round(unusual(c).air * 100)}% · water ${Math.round(unusual(c).water * 100)}% (the strongest attends to 84% of it, and looks into it when that passes 50%)`],
		["strongest", `${Math.round((1 - strengthBelow(c, PLACE.bearing)) * 100)}% ahead (${calling(c) >= 0.6 ? "linked" : "not linked"}) · ${Math.round(strengthBelow(c, PLACE.bearing) * 100)}% below, round the boat`],
		["tomorrow", `wind ${c.tomorrowWindSpeed.toFixed(0)} km/h from the ${compassPoint(c.tomorrowWindDirection)} · quiet enough to scout ${Math.round(quietEnoughToScout(c) * 100)}%`],
		["sky", windsAloft(c).map((layer, height) => `${["sea", "750 m", "1.5 km", "3 km", "5.5 km"][height]} ${layer.speed.toFixed(0)} ${compassPoint(layer.from)}`).join(" · ")],
		["sky cools by", lapseAloft(c).map((lapse, layer) => `${["sea to 750 m", "to 1.5 km", "to 3 km", "to 5.5 km"][layer]} ${lapse.toFixed(1)}`).join(" · ") + " °C/km (9.8 rises freely · under 0 is a lid)"],
		["air", thermal(c) > 0.1 ? `sea warmer by ${(c.seaTemperature - c.airTemperature).toFixed(1)} °C: thermals ${Math.round(thermal(c) * 100)}%` : thermal(c) < -0.1 ? `air warmer by ${(c.airTemperature - c.seaTemperature).toFixed(1)} °C: still, layered ${Math.round(-thermal(c) * 100)}%` : "sea and air alike: neither rising nor layered"],
		["drawing", drawingNow.value],
		["at the front", crewNow.value.split(" | ")[0] ?? ""],
		["calling", crewNow.value.split(" | ")[1] ?? ""],
	];
});

watchEffect(() => {
	shownAt.value = dateAtBoatHour(hour.value, pretendDate.value ?? new Date()).getTime();
	readout.value = { place: placeLabel.value, time: timeLabel.value, waves: wavesLabel.value, wind: windLabel.value, weather: forPardisNow.value ? FOR_PARDIS_WORDS : cycloneWords.value ? cycloneWords.value : amokNow.value ? AMOK_WORDS : alarmNow.value ? ALARM_WORDS : ranatNow.value ? RANAT_WORDS : tsunamiNow.value ? TSUNAMI_WORDS : freshNow.value ? FRESH_WORDS : channelled.value ? (jennaRaisedNow.value ? JENNA_WORDS : siuanRaisedNow.value ? SIUAN_WORDS : vesalRaisedNow.value ? VESAL_WORDS : fiveRaised.value && wrathRaised.value ? BOTH_WORDS : fiveRaised.value ? FIVE_WORDS : wrathRaised.value ? WRATH_WORDS : CHANNELLED_WORDS) : undefined, holding: anchorNow.value ? ANCHOR_WORDS : undefined, calling: callingNow.value, bow: bowNow.value ? BOW_WORDS : undefined, whales: channelled.value && fiveRaised.value ? whalesLine.value : undefined };
});

onMounted(async () => {
	// Setting the picture up is long work (every weave is built), and it is done in pieces with
	// the browser let in between, so that the page answers a click, a key or a scroll all through
	// it: on a slow machine it was seconds in which the menu could not be opened. Nothing is drawn
	// until it is all set up, so the picture is the same.
	const breathe = () =>
		new Promise<void>((resolve) => {
			const scheduler = (window as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
			if (scheduler?.yield) return void scheduler.yield().then(resolve);
			// (A message, not a timer: a timer in a tab that is out of sight waits a second or more.)
			const channel = new MessageChannel();
			channel.port1.onmessage = () => resolve();
			channel.port2.postMessage(null);
		});
	// Taken up here and no sooner. The server's answer reaches it only after it has drawn the menu,
	// so its menu has no Waves or Wind rows; taken up any earlier in the browser, the browser's
	// menu had them, and Vue complained on every load that the two did not match.
	if (served.value && !conditions.value) conditions.value = served.value;
	const query = new URLSearchParams(window.location.search);
	showControls.value = query.has("controls");
	showColours.value = query.has("colours");
	for (const name of COLOUR_NAMES) {
		const given = query.get(name);
		if (given && /^[0-9a-f]{6}$/i.test(given)) colours[name] = `#${given.toLowerCase()}`;
	}
	// For seeing another time of day without the panel: ?hour=22 (or 21.5 for half past nine).
	if (query.has("hour")) {
		followClock.value = false;
		hour.value = Number(query.get("hour"));
	}
	if (query.get("look") === "september") {
		followClock.value = followLive.value = false;
		stagedLight.value = true;
		hour.value = SEPTEMBER.hour;
		weather.value = SEPTEMBER.weather;
		weaveLevel.value = SEPTEMBER.weave;
		stormLevel.value = SEPTEMBER.storm;
		bondLevel.value = SEPTEMBER.bond;
	}
	const el = container.value!;
	const lerp = THREE.MathUtils.lerp;
	// From one bearing towards another the short way round, `left` of the way still to go (1: at `from`).
	const turnedTowards = (to: number, from: number, left: number) => (to + (((((from - to) % 360) + 540) % 360) - 180) * left + 360) % 360;

	const renderer = new THREE.WebGLRenderer({ outputBufferType: THREE.HalfFloatType });
	// Checking each shader for mistakes makes the browser wait for it to be built. That is for
	// while developing; on the live site the shaders are known to be sound.
	renderer.debug.checkShaderErrors = import.meta.dev;
	// Beyond 2 the extra pixels cost a great deal and show very little. And on a machine that
	// cannot keep the picture moving smoothly at that, it is drawn with fewer (see watchFrameRate):
	// these are the steps down, never below one pixel of the picture to one of the page.
	const fullRatio = Math.min(window.devicePixelRatio, 2);
	const RATIOS = [fullRatio, ...[1.5, 1.25, 1].filter((ratio) => ratio < fullRatio)];
	// (/?ratio=2, or 1.5, 1.25, 1, holds the picture at that, for comparing them by eye.)
	const heldRatio = Number(query.get("ratio"));
	if (heldRatio >= 0.5 && heldRatio <= fullRatio) RATIOS.splice(0, RATIOS.length, heldRatio);
	let ratioStep = 0;
	const usePixelRatio = (step: number) => {
		ratioStep = step;
		pixelRatio.value = RATIOS[step]!;
		renderer.setPixelRatio(RATIOS[step]!);
	};
	usePixelRatio(0);
	renderer.setSize(window.innerWidth, window.innerHeight);
	// AgX, not ACES (the owner, 23 October, on the best grading for the sea; grade.ts has the why).
	renderer.toneMapping = THREE.AgXToneMapping;
	el.appendChild(renderer.domElement);

	const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.1, 0, 0);
	// The colour grade, by the hour, in linear light before the tone mapping (grade.ts).
	const grade = createGradePass();
	renderer.setEffects([bloomPass, grade.pass]);

	const scene = new THREE.Scene();
	// Density is set each frame; 0 is no fog. Only the water is fogged, the veil covers the sky.
	const fog = new THREE.FogExp2(0x000000, 0);
	scene.fog = fog;
	const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 20000);
	// It starts at the height of the boat's deck, where the live picture keeps it. (It used to
	// start at September's 18 m and sink to the boat in the first second: the "duck" on loading.)
	camera.position.set(0, 5, 100);
	camera.rotation.order = "YXZ";
	// Layer 1 holds what only this camera should see, not the water's mirror camera.
	const SCREEN_LAYER = 1;
	camera.layers.enable(SCREEN_LAYER);

	// Pointer position in -1..1 on both axes.
	const pointer = new THREE.Vector2();
	// Where the view is aimed, in the same terms; the camera eases towards it each frame. It is
	// the pointer, less the reaching for things (the owner, October: going to the menu turned the
	// view far to the left and high up, which could disorientate). The view follows the pointer
	// as it wanders, not as it is carried quickly across the screen to something, and it holds
	// while the pointer is on the navigation or anything else to be pressed, and while the menu is
	// open. When the pointer settles again the view goes on to where it now is.
	const aim = new THREE.Vector2();
	const lastPointer = new THREE.Vector2();
	// How fast the pointer has lately been moving, in screen half-widths a second.
	let pointerSpeed = 0;
	// Above about this speed the pointer is reaching for something rather than looking about.
	// (/?reach=1.5, or another speed, tries it by feel.)
	const REACH = Number(query.get("reach")) > 0 ? Number(query.get("reach")) : 1.5;
	let onControl = false;
	const CONTROLS = "header.site, a, button, input, select, textarea, label, summary, [role='button']";
	const onPointerMove = (event: PointerEvent) => {
		// A finger has no hover to wander with; it drags the view instead (below).
		if (event.pointerType === "touch") return;
		pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
		onControl = event.target instanceof Element && !!event.target.closest(CONTROLS);
	};
	window.addEventListener("pointermove", onPointerMove);
	// On a phone the view is taken in hand: a finger dragged across the screen carries the sea and
	// sky with it, from wherever the view already is, and leaves it there when lifted (the owner,
	// October: following the finger's place made it jump and ignore a quick swipe). Sideways drags
	// turn the view; up and down tilts it, unless the page is long enough to scroll, when up and
	// down is left to the scrolling. Touch events, not pointer events, since the browser cancels
	// a pointer once it decides the finger is scrolling.
	let touchStart: { x: number; y: number; axis: "" | "x" | "y"; tilt: boolean } | null = null;
	// A drag the width of the screen turns the view by this much of its range to one side.
	const DRAG = 1.1;
	// Once a finger has dragged it, the view stays where it was left rather than easing to a pointer.
	let dragged = false;
	const onTouchStart = (event: TouchEvent) => {
		const touch = event.touches[0];
		if (event.touches.length !== 1 || !touch || menuOpen.value || (event.target instanceof Element && event.target.closest(CONTROLS))) {
			touchStart = null;
			return;
		}
		const page = document.scrollingElement ?? document.documentElement;
		touchStart = { x: touch.clientX, y: touch.clientY, axis: "", tilt: page.scrollHeight <= window.innerHeight + 1 };
	};
	const onTouchMove = (event: TouchEvent) => {
		const touch = event.touches[0];
		if (!touchStart || !touch || event.touches.length !== 1) return;
		const dx = touch.clientX - touchStart.x;
		const dy = touch.clientY - touchStart.y;
		if (!touchStart.axis) {
			if (Math.hypot(dx, dy) < 8) return;
			touchStart.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
		}
		dragged = true;
		if (touchStart.axis === "x" || touchStart.tilt) aim.x = THREE.MathUtils.clamp(aim.x - (dx / window.innerWidth) * DRAG, -1, 1);
		if (touchStart.tilt) aim.y = THREE.MathUtils.clamp(aim.y - (dy / window.innerHeight) * DRAG, -1, 1);
		// A drag that moves the view is the view's, not the browser's: left to the browser, a finger
		// pulled down over the sea pulled the page down and reloaded it (the owner, 8 November:
		// "a scroll down to update function that doesn't need to exist"), and a sideways drag
		// could nudge the page along too. Only a drag up or down on a page long enough to scroll
		// is left to the scrolling.
		if (touchStart.axis === "x" || touchStart.tilt) event.preventDefault();
		touchStart.x = touch.clientX;
		touchStart.y = touch.clientY;
	};
	const onTouchEnd = () => {
		touchStart = null;
	};
	window.addEventListener("touchstart", onTouchStart, { passive: true });
	// Not passive: the move handler stops the browser scrolling or reloading on a drag it takes.
	window.addEventListener("touchmove", onTouchMove, { passive: false });
	window.addEventListener("touchend", onTouchEnd, { passive: true });
	window.addEventListener("touchcancel", onTouchEnd, { passive: true });
	// How far the view turns with the pointer (the owner's, October: "viewing higher than we do
	// and wider than we do, at least 180 degrees wide"). To either side 95°, so 190° from the far
	// left of the screen to the far right; up 62°, to see what is sent into the sky; down 6°, as
	// before. About the middle of the screen it turns as gently as it used to (20° and 6° for the
	// whole way, were it kept up): it is towards the edges that the view swings wide.
	const maxYaw = THREE.MathUtils.degToRad(95);
	const maxUp = THREE.MathUtils.degToRad(62);
	const maxDown = THREE.MathUtils.degToRad(6);
	const lookAcross = (x: number) => x * (20 / 95 + (1 - 20 / 95) * x * x) * maxYaw;
	const lookUp = (y: number) => (y > 0 ? y * maxDown : y * (6 / 62 + (1 - 6 / 62) * y * y) * maxUp);

	// The sky's reflection along the water's true angle, the ripples carried on it (the owner's, 31 October). ?water=old is the sea before.
	const trueWater = query.get("water") !== "old";
	const water = new Water(createFocusedPlane(10000, 512), {
		textureWidth: trueWater ? 1536 : 512,
		textureHeight: trueWater ? 1536 : 512,
		waterNormals: new THREE.TextureLoader().load("/textures/waternormals.jpg", (texture) => {
			texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
		}),
		sunDirection: new THREE.Vector3(),
		fog: true,
	});
	water.rotation.x = -Math.PI / 2;
	// Grid is densest under the camera.
	water.position.set(camera.position.x, 0, camera.position.z);
	scene.add(water);
	const waterUniforms = water.material.uniforms;
	const waveUniforms = addGerstnerWaves(water);
	if (trueWater) {
		waveUniforms.trueWater.value = 1;
		// A tilted wave looks further up the sky than the screen does, so the mirror's picture takes in more than the view.
		const WIDER = 1.7;
		const mirrored = waterUniforms.mirrorSampler.value as THREE.Texture;
		mirrored.generateMipmaps = true;
		mirrored.minFilter = THREE.LinearMipmapLinearFilter;
		mirrored.anisotropy = renderer.capabilities.getMaxAnisotropy();
		const stock = water.onBeforeRender;
		water.onBeforeRender = (...args) => {
			const view = args[2] as THREE.PerspectiveCamera;
			const [across, up] = [view.projectionMatrix.elements[0], view.projectionMatrix.elements[5]];
			view.projectionMatrix.elements[0] = across / WIDER;
			view.projectionMatrix.elements[5] = up / WIDER;
			stock.apply(water, args);
			view.projectionMatrix.elements[0] = across;
			view.projectionMatrix.elements[5] = up;
		};
	}

	const sky = new Sky();
	sky.scale.setScalar(10000);
	scene.add(sky);
	const skyUniforms = sky.material.uniforms;
	skyUniforms.mieDirectionalG.value = 0.8;
	skyUniforms.cloudElevation.value = 0.5;
	const vortexUniforms = addSkyVortex(sky);
	const twilightUniforms = addTwilightSky(sky);
	await breathe();

	// The moon's face, drawn for its phase with the lit edge to the right; the disc is then turned
	// so that edge faces the sun. Redrawn only when the phase has moved on.
	const moonCanvas = document.createElement("canvas");
	moonCanvas.width = moonCanvas.height = 128;
	const moonFace = new THREE.CanvasTexture(moonCanvas);
	let drawnPhase = -1;
	const drawMoon = (illuminated: number) => {
		if (Math.abs(illuminated - drawnPhase) < 0.004) return;
		drawnPhase = illuminated;
		const context = moonCanvas.getContext("2d")!;
		context.clearRect(0, 0, 128, 128);
		context.beginPath();
		// The lit edge is half a circle. The line between light and dark is half an ellipse:
		// on the lit side of the middle for a crescent, on the dark side for a gibbous moon.
		context.arc(64, 64, 62, -Math.PI / 2, Math.PI / 2);
		context.ellipse(64, 64, 62 * Math.abs(1 - 2 * illuminated), 62, 0, Math.PI / 2, -Math.PI / 2, illuminated < 0.5);
		context.fillStyle = "#fff";
		context.fill();
		moonFace.needsUpdate = true;
	};
	// Moon disc at its true size, half a degree wide (September's was 2°). Not tone-mapped so it
	// stays bright at night exposure; the water's mirror reflection picks it up as a moon path.
	const moon = new THREE.Mesh(
		new THREE.CircleGeometry(1, 48),
		new THREE.MeshBasicMaterial({ color: 0xf4f1e8, map: moonFace, toneMapped: false, transparent: true, fog: false }),
	);
	scene.add(moon);
	const towardsSun = new THREE.Vector3();
	// Kept for each frame, rather than made anew.
	const sunFrom = new THREE.Vector3();
	const moonFrom = new THREE.Vector3();
	const moonTurned = new THREE.Quaternion();
	const nightLit = new THREE.Color();
	const stormLit = new THREE.Color();

	const NIGHT_EXPOSURE = 15;
	const TWILIGHT_GLOW = Number(query.get("glow") ?? 0.24);

	// Sun intensity term of the Sky shader (sunIntensity() in Sky.js) for an elevation in degrees.
	const skySunIntensity = (elevation: number) => {
		const cutoffAngle = 1.6110731556870734;
		const zenithAngle = THREE.MathUtils.degToRad(90 - elevation);
		return 1000 * Math.max(0, 1 - Math.exp(-(cutoffAngle - zenithAngle) / 1.5));
	};

	const daySunColor = new THREE.Color(0xffffff);
	// Moonlight on the water, scaled for NIGHT_EXPOSURE.
	const nightSunColor = new THREE.Color(0xc8d4ff).multiplyScalar(0.05);
	const stormSunColor = new THREE.Color(0x333333);
	// Above 1 so the water body holds colour against the HDR sky reflection.
	const dayWaterColor = new THREE.Color(0x0b4f63).multiplyScalar(3);
	const nightWaterColor = new THREE.Color(0x021020).multiplyScalar(0.05);
	const stormWaterColor = new THREE.Color(0x0a1214);

	// The sun and moon are where they really are over the boat for the time shown, and the moon
	// shows its real phase. The camera looks along the bearing to Hawai'i (scene azimuth 180°), so
	// for much of the day the sun is out of the picture, and with no moon up the night is dark.
	// (September halved the sun's angle off the bearing to keep it near the view, and hung a
	// full moon in every night: stagedLight.)
	// The sky shader's light falls about 20x from noon to the horizon and is zero below
	// -2.3°, so day exposure is raised as the sun sets to keep dusk visible. At night the
	// sky keeps the real (set) sun and shows only its faint ambient term, at high exposure.
	// The moon is a separate light: a disc mesh plus the water's specular source.
	// Sky blends towards a storm sky: overcast, haze, grey light.
	// Sea blends towards a storm sea: longer and steeper waves, foam.
	const directionFrom = (elevation: number, azimuth: number, into: THREE.Vector3) =>
		into.setFromSphericalCoords(
			1,
			THREE.MathUtils.degToRad(90 - elevation),
			THREE.MathUtils.degToRad(azimuth),
		);
	let steepness = 0.2;
	let cameraHeight = 18;
	let exposure = 1;
	// How bright the twilight sky ahead is to come out on the screen (see twilight-sky.ts).
	let twilightGlow = 0;
	let daylight = 1;
	// 0..1 how far the four channellers are at work: at night, in the days about the new moon.
	let darkness = 0;
	// 0..1 how far night has fallen.
	let nightfall = 0;
	// 0..1 how far it is dawn or dusk: then all thirteen channellers link.
	let gathering = -1;
	let skyLight = 0;
	let gatheringNow = 0;
	let skyLightNow = 0;
	// 0..1 how far they are tending the sea and the air, each in their own way, linking every so
	// often: always (the owner's: moon or no moon), but for dawn and dusk, when all thirteen link.
	let seaAtBoat = 0;
	let toldAt = -1;
	let tending = -1;
	let tendingNow = 0;
	// 0..1 how far it is day: then their weaving is seen as colour and not as light.
	let dayNow = 0;
	let day = -1;
	// The moment shown, 0..1 how much of the stars' light the cloud lets through at it, and the
	// magnitude of the faintest star the sky then leaves to be seen.
	let shownMoment = new Date();
	let starsOut = 0;
	let faintestStar = -6;
	let milkyWayOut = 0;
	// Noon at night (noon.ts): how far the strongest six's sun is lit (set each frame), how far it
	// holds the sky now that the real sun is where it is, and where it stands.
	let noonByThem = 0;
	// And Manulani's light in the rogue's tsunami (tsunami.ts), which holds the sky as theirs does.
	let lightByHer = 0;
	// The real sun's height (degrees), for the grade's golden and blue hours.
	let sunHeightNow = 0;
	let noonHeld = 0;
	let noonTheirs = 0;
	const theirSun = new THREE.Vector3();
	const updateEnvironment = ([hour, sea, sky]: [number, number, number]) => {
		const when = dateAtBoatHour(hour, pretendDate.value ?? new Date());
		// The boat is wherever its voyage has brought it by then.
		sailTo(when);
		const realSun = sunPosition(when);
		sunHeightNow = realSun.elevation;
		// (The six's sun takes the sky while the real one is down, and gives it back as day comes.)
		const beforeDay = 1 - THREE.MathUtils.smoothstep(realSun.elevation, -2, 8);
		noonHeld = Math.max(noonByThem, lightByHer) * beforeDay;
		noonTheirs = noonByThem * beforeDay;
		const sunElevation = lerp(realSun.elevation, NOON_ELEVATION, noonHeld);
		const isNight = sunElevation < -2;
		const staged = stagedLight.value;
		// Scene azimuth of a compass direction.
		const offBearing = (azimuth: number) => ((azimuth - PLACE.bearing + 540) % 360) - 180;
		const sunAzimuth = lerp(180 - offBearing(realSun.azimuth) / (staged ? 2 : 1), NOON_AZIMUTH, noonHeld);
		const realMoon = staged
			? { elevation: isNight ? THREE.MathUtils.clamp(-sunElevation * 0.35, 8, 20) : -90, azimuth: 0, illuminated: 1 }
			: moonPosition(when);
		const moonAzimuth = staged ? 120 + (((hour + 6) % 24) / 12) * 120 : 180 - offBearing(realMoon.azimuth);
		daylight = THREE.MathUtils.smoothstep(sunElevation, -2, 8);
		const night = THREE.MathUtils.smoothstep(-sunElevation, 2, 12);
		// 0..1 how much moonlight there is. It falls off far faster than the lit share of the face:
		// a half moon gives less than a tenth of a full moon's light. And none from below the horizon.
		const moonlight = realMoon.illuminated ** 3.5 * THREE.MathUtils.smoothstep(realMoon.elevation, -1, 8);

		shownMoment = when;
		nightfall = staged ? 0 : night;
		// Dawn and dusk (the owner's): from the sun 9 degrees under the horizon to 8 degrees over it,
		// about an hour and a half each, there is most qi in the air, and they all link to draw on it.
		// (The clock moves the sun once a minute, so both of these are eased, or the weaving would
		// change in steps: the owner saw it "suddenly get blurrier" at first light.)
		gatheringNow = staged ? 0 : THREE.MathUtils.smoothstep(sunElevation, -9, -5) * (1 - THREE.MathUtils.smoothstep(sunElevation, 3, 8));
		// 0..1 how light the sky itself is. It is still dark when they first link before dawn, and
		// only a light sky calls for soft filaments.
		skyLightNow = staged ? 1 : THREE.MathUtils.smoothstep(sunElevation, -6, 3);
		// Tending takes over from the linking of dawn as that ends, and hands back to dusk's the same way.
		tendingNow = staged ? 0 : 1 - gatheringNow;
		dayNow = staged ? 0 : THREE.MathUtils.smoothstep(sunElevation, 3, 8);

		// Stars need a dark sky. As it darkens the brightest come out first, and a bright moon
		// drowns the faint ones (faintestSeen in stars.ts). Cloud hides them. (The cloud here dims
		// them all alike; it cannot yet hide the ones behind each cloud.)
		starsOut = staged ? 0 : 1 - sky ** 0.8;
		faintestStar = faintestSeen(sunElevation, moonlight);
		// The Milky Way needs full night and goes with any moon worth the name.
		milkyWayOut = starsOut * THREE.MathUtils.smoothstep(-sunElevation, 12, 18) * (1 - Math.min(1, 4 * moonlight));
		// The four work only in the phase when the moon's light is weakest: fully while less than
		// a tenth of its face is lit (about three days either side of new), not at all past a quarter.
		darkness = staged ? 0 : night * (1 - THREE.MathUtils.smoothstep(realMoon.illuminated, 0.1, 0.25));

		const sun = directionFrom(sunElevation, sunAzimuth, sunFrom);
		const moonDirection = directionFrom(realMoon.elevation, moonAzimuth, moonFrom);
		skyUniforms.sunPosition.value.copy(sun);
		theirSun.copy(sun);
		waterUniforms.sunDirection.value.copy(isNight && moonlight > 0 ? moonDirection : sun);
		// By day the moon is a pale mark in the sky; a new moon cannot be seen at all.
		moon.visible = realMoon.elevation > -1 && realMoon.illuminated > 0.01;
		moon.position.copy(moonDirection).multiplyScalar(4000).add(camera.position);
		moon.scale.setScalar(staged ? 70 : 4000 * Math.tan(THREE.MathUtils.degToRad(0.26)));
		moon.lookAt(camera.position);
		drawMoon(realMoon.illuminated);
		towardsSun.copy(sun).applyQuaternion(moonTurned.copy(moon.quaternion).invert());
		moon.rotateZ(Math.atan2(towardsSun.y, towardsSun.x));
		moon.material.opacity = lerp(0.35, 1, night) * lerp(1, 0.15, sky);

		// With the sun low, down or just down, the sky is the one worked out from the planet and
		// its air (twilight-sky.ts); the daylight sky hands over to it between 10 and 3 degrees.
		// It dims as the sun goes down, to nothing by the end of nautical twilight, and under cloud.
		twilightUniforms.uTwilight.value = staged ? 0 : 1 - THREE.MathUtils.smoothstep(sunElevation, 3, 10);
		twilightGlow = TWILIGHT_GLOW * THREE.MathUtils.smoothstep(sunElevation, -14, 2) ** 1.5 * lerp(1, 0.4, sky);

		skyUniforms.turbidity.value = lerp(2, 20, sky);
		skyUniforms.rayleigh.value = lerp(2, 0.5, sky);
		skyUniforms.mieCoefficient.value = lerp(0.002, 0.05, sky);
		skyUniforms.cloudCoverage.value = sky ** 0.8;
		skyUniforms.cloudDensity.value = lerp(0.3, 1, sky);

		// Storm colours are scaled like the night colours so a night storm stays dark.
		const brightness = lerp(0.05, 1, daylight);
		waterUniforms.sunColor.value
			.lerpColors(nightLit.copy(nightSunColor).multiplyScalar(moonlight), daySunColor, daylight)
			.lerp(stormLit.copy(stormSunColor).multiplyScalar(brightness), sky);
		waterUniforms.waterColor.value
			.lerpColors(nightLit.copy(nightWaterColor).multiplyScalar(lerp(0.15, 1, moonlight)), dayWaterColor, daylight)
			.lerp(stormLit.copy(stormWaterColor).multiplyScalar(brightness), sky);
		waterUniforms.distortionScale.value = lerp(2, 8, sea);
		steepness = lerp(0.15, 0.85, sea);
		waveUniforms.waveScale.value = lerp(0.6, 2.6, sea);
		// Storm crests reach about 25 units when the wave trains line up.
		cameraHeight = lerp(18, 27, THREE.MathUtils.smoothstep(sea, 0.4, 1));
		waveUniforms.foam.value = THREE.MathUtils.smoothstep(sea, 0.3, 1);

		const duskBoost = Math.min(5, (skySunIntensity(8) / Math.max(skySunIntensity(sunElevation), 1e-3)) ** 0.7);
		// Without the moon there is only starlight, about an eighth of what a full moon gives the picture.
		const clearExposure = isNight ? lerp(0.35, NIGHT_EXPOSURE * lerp(0.12, 1, moonlight), night) : 0.07 * Math.max(1, duskBoost);
		// The exposure was set with the sun in the picture. Now that it may be anywhere, the eye
		// opens up as it looks away from it, as an eye or a camera does: up to about a stop and a half.
		const awayFromSun = staged || isNight ? 0 : (1 + sun.z * Math.hypot(sun.x, sun.z)) / 2;
		exposure = clearExposure * lerp(1, 0.5, sky) * lerp(1, 2.8, awayFromSun);
	};
	const clockInterval = setInterval(() => {
		if (followClock.value) hour.value = clockHour();
	}, 60_000);

	// Keeps the last conditions if a request fails.
	// For seeing another day: ?date=2026-10-26 (a full moon) or ?date=2027-03-01 (the boat near the
	// equator). The sun, moon and stars are that day's and the boat is where it will be; the
	// weather is today's forecast for that spot.
	// A trial the owner is weighing: ?light=loss treats light as what a weave wastes, not its strength.
	// 0 is light as strength (how it was first built), 1 is light purely as loss. The owner wants
	// something between the two: half-way unless ?light= gives another amount (0..1, or "loss" for 1).
	const asked = query.get("light");
	const lightIsLoss = asked === "loss" ? 1 : asked !== null && asked !== "" && Number.isFinite(Number(asked)) ? Math.min(1, Math.max(0, Number(asked))) : 0.5;
	if (query.get("date")) pretendDate.value = new Date(`${query.get("date")}T00:00:00Z`);
	// For trying weather that is not there today: ?pretend=waveHeight:6,windSpeed:70,windGusts:95
	// replaces those live figures (names as in SeaConditions).
	const asPretended = Object.fromEntries((query.get("pretend") ?? "").split(",").filter(Boolean).map((pair) => [pair.split(":")[0], Number(pair.split(":")[1])]));
	// A channelled storm (see channelled-storm.ts): on for everyone by storm.json, or for this
	// visit by ?storm; ?storm=off looks at the site without it. Its figures go under any pretended.
	const stormAsked = query.get("storm");
	// The strongest's stilling (channelled-storm.ts, stilling.ts): set in storm.json, or ?still for
	// this visit from now, ?still=0.5 half-way through, ?still=off without it. Once it is done the
	// weather is the measured again: no storm, nothing pretended.
	const stillAsked = query.get("still");
	const pageOpened = Date.now();
	let stillDone = false;
	// Vesal's storm (vesalStorm): "vesal" in storm.json, or ?vesal for this visit from now, ?vesal=300
	// five minutes in, ?vesal=off without it. Its figures are the day's own, made great, so they are
	// worked out again whenever the measured figures come, and as the twelve raise it.
	const vesalAsked = query.get("vesal");
	const vesalSeconds = () => (vesalAsked === "off" ? undefined : vesalAsked !== null ? (Number(vesalAsked) || 0) + (Date.now() - pageOpened) / 1000 : vesalSince(new Date()));
	let realNow: SeaConditions | undefined = conditions.value;
	// The strongest compelling all thirteen into it (compelled.ts): "compelled" in storm.json, or
	// ?compelled for this visit from now, ?compelled=600 ten minutes in, ?compelled=off without it.
	const compelledAsked = query.get("compelled");
	const compelledSeconds = () => (compelledAsked === "off" ? undefined : compelledAsked !== null ? (Number(compelledAsked) || 0) + (Date.now() - pageOpened) / 1000 : compelledSince(new Date()));
	const compelledNow = () => {
		const since = compelledSeconds();
		return since === undefined ? 0 : compelledShare(since);
	};
	// Siuan's swells (siuanSea): "siuan" in storm.json, or ?siuan for this visit from now, ?siuan=900
	// fifteen minutes in, ?siuan=off without them.
	const siuanAsked = query.get("siuan");
	const siuanSeconds = () => (siuanAsked === "off" ? undefined : siuanAsked !== null ? (Number(siuanAsked) || 0) + (Date.now() - pageOpened) / 1000 : siuanSince(new Date()));
	const siuanUp = () => {
		const since = siuanSeconds();
		return since === undefined ? 0 : siuanRaised(since);
	};
	// Jenna's storm (jennaStorm): "jenna" in storm.json, or ?jenna for this visit from now, ?jenna=900
	// fifteen minutes in, ?jenna=off without it.
	const jennaAsked = query.get("jenna");
	const jennaSeconds = () => (jennaAsked === "off" ? undefined : jennaAsked !== null ? (Number(jennaAsked) || 0) + (Date.now() - pageOpened) / 1000 : jennaSince(new Date()));
	const jennaUp = () => {
		const since = jennaSeconds();
		return since === undefined ? 0 : jennaRaised(since);
	};
	// The parting of the sea in it (parting.ts): "parting" in storm.json, the gate opening for each
	// visitor half a minute after they come; or ?parting for this visit from now, ?parting=300 five
	// minutes in, ?parting=off without it. It closes as Jenna's storm is let down.
	const partingAsked = query.get("parting");
	const partingSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (partingAsked === "off") return undefined;
		if (partingAsked !== null) return (Number(partingAsked) || 0) + here;
		const byClock = partingSince(new Date());
		const since = byClock === undefined ? undefined : Math.min(byClock, here - PART_AFTER);
		return since !== undefined && since >= 0 ? since : undefined;
	};
	// The rogue's tsunami (tsunami.ts): "tsunami" in storm.json, the rogue throwing for each visitor
	// TSUNAMI_AFTER after they come; or ?tsunami for this visit from now, ?tsunami=60 a minute in,
	// ?tsunami=off without it.
	const tsunamiAsked = query.get("tsunami");
	const tsunamiSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (tsunamiAsked === "off") return undefined;
		if (tsunamiAsked !== null) return (Number(tsunamiAsked) || 0) + here;
		// (Only for a visitor who came while it is on.)
		return tsunamiSince(new Date(pageOpened)) === undefined ? undefined : here - TSUNAMI_AFTER;
	};
	// The freshening (fresh.ts): "fresh" in storm.json, everyone turning to it for each visitor
	// FRESH_AFTER after they come, and at it for as long as they stay; or ?fresh for this visit from now,
	// ?fresh=300 five minutes in, ?fresh=off without it.
	// Ranat's storm (ranat.ts, ranatStorm): "ranat" in storm.json, everyone turning to it for each visitor
	// RANAT_AFTER after they come; or ?ranat for this visit from now, ?ranat=300 five minutes in, ?ranat=off
	// without it. While it is on, the freshening has given way to it.
	// The cyclone (cyclone.ts, cycloneStorm): "cyclone" in storm.json, everyone ceasing for it for each visitor
	// CYCLONE_AFTER after they come; or ?cyclone for this visit from now, ?cyclone=150 two and a half minutes
	// in, ?cyclone=off without it. While it is on, the alarm, Ranat's storm and the freshening give way to it.
	// The Storm for Pardis (storm-for-pardis.ts): "forPardis" in storm.json, a week of the channellers fighting over
	// how to weave, the same episode for everyone at the same moment; or ?fight for this visit from now, ?fight=3600
	// an hour in, ?fight=mirror (fight, lull, amok, cyclone, still) at the first of that kind, ?fight=mirror:600 ten
	// minutes into it, ?fight=off without it. While it lasts the cyclone and the tired ones come only as its episodes.
	const weekAsked = query.get("fight");
	const weekCalendarNow = weekCalendar(forPardisSeed(), forPardisDays());
	const weekOffset = (() => {
		if (weekAsked === null || weekAsked === "off") return 0;
		const [kind, secs] = weekAsked.split(":");
		if ((EPISODES as string[]).includes(kind ?? "")) return (firstOf(weekCalendarNow, kind as (typeof EPISODES)[number]) ?? 0) + (Number(secs) || 0);
		return Number(weekAsked) || 0;
	})();
	const weekSeconds = () => {
		if (weekAsked === "off") return undefined;
		if (weekAsked !== null) return weekOffset + (Date.now() - pageOpened) / 1000;
		return forPardisSince(new Date());
	};
	const episodeNow = () => {
		const since = weekSeconds();
		return since === undefined ? undefined : episodeAt(weekCalendarNow, since);
	};
	const cycloneAsked = query.get("cyclone");
	const cycloneSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (cycloneAsked === "off") return undefined;
		if (cycloneAsked !== null) return (Number(cycloneAsked) || 0) + here;
		const episode = episodeNow();
		if (episode) return episode.kind === "cyclone" ? episode.since : undefined;
		const byClock = cycloneSince(new Date());
		return byClock === undefined ? undefined : Math.min(byClock, here - CYCLONE_AFTER);
	};
	const ranatAsked = query.get("ranat");
	const ranatSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (ranatAsked === "off") return undefined;
		if (ranatAsked !== null) return (Number(ranatAsked) || 0) + here;
		if (alarmSeconds() !== undefined || cycloneSeconds() !== undefined) return undefined;
		const byClock = ranatSince(new Date());
		return byClock === undefined ? undefined : Math.min(byClock, here - RANAT_AFTER);
	};
	const ranatUp = () => {
		const since = ranatSeconds();
		return since === undefined ? 0 : ranatRaised(since);
	};
	// The tired ones (channelled-storm.ts amokStorm): "amok" in storm.json, each visitor seeing it begin AMOK_AFTER
	// after they come; or ?amok for this visit from now, ?amok=105 just before the strongest's storm, ?amok=off
	// without it. It gives way to the cyclone and the alarm.
	const amokAsked = query.get("amok");
	const amokSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (amokAsked === "off") return undefined;
		if (amokAsked !== null) return (Number(amokAsked) || 0) + here;
		const episode = episodeNow();
		if (episode) return episode.kind === "amok" ? episode.since : undefined;
		if (cycloneSeconds() !== undefined || alarmSeconds() !== undefined) return undefined;
		const byClock = amokSince(new Date());
		return byClock === undefined ? undefined : Math.min(byClock, here - AMOK_AFTER);
	};
	// And how far their practice with the pounamu has taken it (ranatPractised).
	const ranatPractice = () => {
		const since = ranatSeconds();
		return since === undefined ? 0 : ranatPractised(since);
	};
	// How far Lantern's calls have brought the rain on over the boat (ranat.ts), for the storm's figures.
	let ranatCalled = 0;
	// The alarm (alarm.ts, alarmStorm): "alarm" in storm.json, everyone turning to it for each visitor
	// ALARM_AFTER after they come; or ?alarm for this visit from now, ?alarm=150 two and a half minutes in,
	// ?alarm=off without it. While it is on, Ranat's storm and the freshening have given way to it.
	const alarmAsked = query.get("alarm");
	const alarmSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (alarmAsked === "off") return undefined;
		if (alarmAsked !== null) return (Number(alarmAsked) || 0) + here;
		if (cycloneSeconds() !== undefined) return undefined;
		const byClock = alarmSince(new Date());
		return byClock === undefined ? undefined : Math.min(byClock, here - ALARM_AFTER);
	};
	// How far Mohabat has raised her storm (alarmRaised).
	const alarmUp = () => {
		const since = alarmSeconds();
		return since === undefined ? 0 : alarmRaised(since);
	};
	const freshAsked = query.get("fresh");
	// The sea-anchors (anchor.ts): whenever the boat has to be held back; or ?anchor for this visit as if
	// it needed holding 60%, ?anchor=0.3 for 30%, ?anchor=off for none.
	const anchorAsked = query.get("anchor");
	const anchorHold = (held: number) => (anchorAsked === "off" ? 0 : anchorAsked === null ? held : anchorAsked === "" ? 0.6 : THREE.MathUtils.clamp(Number(anchorAsked) || 0, 0, 1));
	// Calling the weather (forecast-call.ts): whenever the forecast has a change coming within three hours;
	// or ?coming=rain:1.2 for this visit as if rain were due in 1.2 hours (wind:0.8:250 the wind going round
	// to 250°, front:1:240, clearing:2, thunder:1.5), counting down from now.
	const comingAsked = query.get("coming");
	let comingFor: SeaConditions | undefined;
	let comingPretended: SeaConditions | undefined;
	const withComing = (c: SeaConditions) => {
		if (!comingAsked) return c;
		if (comingFor !== c) {
			comingFor = c;
			comingPretended = { ...c, coming: pretendComing(comingAsked, c, pageOpened) };
		}
		return comingPretended!;
	};
	// The spray-bow (spray-bow.ts): whenever the sun is low and the sky clear; ?bow for this visit as if the
	// sun allowed it, ?bow=off for none.
	const bowAsked = query.get("bow");
	const bowForced = bowAsked === "off" ? false : bowAsked !== null ? true : undefined;
	const freshSeconds = () => {
		const here = (Date.now() - pageOpened) / 1000;
		if (freshAsked === "off") return undefined;
		if (freshAsked !== null) return (Number(freshAsked) || 0) + here;
		if (ranatSeconds() !== undefined || alarmSeconds() !== undefined || cycloneSeconds() !== undefined) return undefined;
		const byClock = freshSince(new Date());
		return byClock === undefined ? undefined : Math.min(byClock, here - FRESH_AFTER);
	};
	const vesalFigures = () => {
		const since = vesalSeconds();
		return since !== undefined && realNow ? vesalStorm(realNow, vesalRaised(since), compelledNow()) : undefined;
	};
	const stormNow = () => (vesalAsked !== null && vesalAsked !== "off" ? true : stillDone || stormAsked === "off" ? false : stormAsked !== null ? true : channelledStormOn(new Date()));
	let stormOn = stormNow();
	// (With the rain cut, the storm's figures say no rain: storm.json "rain": false.)
	const noRain = stormRainCut();
	// Peta's storm (wrath.ts): "wrath" in storm.json, or ?wrath for this visit from now, ?wrath=40
	// forty seconds in, ?wrath=off without it. While it is raised its figures are the storm's.
	const wrathAsked = query.get("wrath");
	// The storm for the five (five.ts): "five" in storm.json, or ?five, ?five=40, ?five=off, the
	// same way; it goes before Peta's.
	const fiveAsked = query.get("five");
	const fiveFigures = fiveAsked !== "off" && (fiveAsked !== null || fiveSet());
	const wrathFigures = wrathAsked !== "off" && (wrathAsked !== null || wrathSet());
	// Both at once (bothSea): Peta's storm and the five's, taking turns in one sea.
	const bothFigures = fiveFigures && wrathFigures;
	// Fifteen times worse, or as storm.json or ?worse= says (worsened).
	const worse = worseTimes(query.get("worse"));
	// The cyclone's weather (cycloneStorm): its swells, then its wind and rain, the rain as its bands' timing
	// has them.
	const cycloneFigures = () => {
		const since = cycloneSeconds();
		if (since === undefined || !realNow) return undefined;
		const swelled = cycloneSwelled(since);
		const raised = cycloneRaised(since);
		if (swelled <= 0 && raised <= 0) return undefined;
		const band = cycloneBandAt(since);
		return cycloneStorm(realNow, swelled, raised, band, (PLACE.bearing + CYCLONE_BEARING + 360) % 360, PLACE.latitude < 0);
	};
	const pretendNow = () => {
		// (Until the day's figures are known there is nothing yet to raise.)
		if (vesalSeconds() !== undefined && !realNow) return asPretended;
		// (The Storm for Pardis's own episodes first: the fights, the lulls, the mirror work, and the stilling after the
		// cyclone, its weather held as it was; its cyclone and its tired ones come through their own below.)
		const episode = episodeNow();
		if (episode && realNow) {
			if (episode.kind === "fight") return { ...fightWeather(realNow, episode), ...asPretended };
			if (episode.kind === "lull") return { ...lullWeather(realNow, episode), ...asPretended };
			if (episode.kind === "mirror") return { ...mirrorWeather(realNow, episode), ...asPretended };
			if (episode.kind === "still" && episode.before === "cyclone")
				return { ...relaxed(cycloneStorm(realNow, 1, 1, cycloneBandAt(episode.beforeLength ?? 0), (PLACE.bearing + CYCLONE_BEARING + 360) % 360, PLACE.latitude < 0), realNow), ...asPretended };
		}
		// (The cyclone's before any other, then the alarm's storm, then Ranat's.)
		const cycloneWeather = cycloneFigures();
		if (cycloneWeather) return { ...relaxed(cycloneWeather, realNow), ...asPretended };
		const alarmRaise = alarmUp();
		if (alarmRaise > 0 && realNow) return { ...relaxed(alarmStorm(realNow, alarmRaise), realNow), ...asPretended };
		// (The tired ones' sea and the strongest's storm: not halved, as it was asked for brutal.)
		const amokAt = amokSeconds();
		const amokWeather = amokAt !== undefined && realNow ? amokStorm(realNow, amokAt) : undefined;
		if (amokWeather) return { ...amokWeather, ...asPretended };
		const ranatRaise = ranatUp();
		const ranatPractising = ranatPractice();
		if ((ranatRaise > 0 || ranatPractising > 0) && realNow) return { ...relaxed(ranatStorm(realNow, ranatRaise, ranatCalled, ranatPractising), realNow), ...asPretended };
		const vesal = vesalFigures();
		vesalRaisedNow.value = !!vesal;
		// (Worsened as any storm is, storm.json "worse": 12.66 since the owner's "worse by 1166%".)
		// (Every storm relaxed by half towards the measured weather: relaxed.)
		if (vesal) return { ...relaxed(worsened(vesal, worse), realNow), ...asPretended };
		const jenna = jennaUp();
		jennaRaisedNow.value = jenna > 0 && !!realNow;
		if (jenna > 0 && realNow) return { ...relaxed(jennaStorm(realNow, jenna), realNow), ...asPretended };
		const siuan = siuanUp();
		siuanRaisedNow.value = siuan > 0;
		if (siuan > 0 && realNow) return { ...relaxed(siuanSea(realNow, siuan), realNow), ...asPretended };
		return stillDone ? {} : stormOn ? { ...relaxed(worsened(bothFigures ? BOTH_STORM : fiveFigures ? FIVE_STORM : wrathFigures ? WRATH_STORM : CHANNELLED_STORM, worse), realNow), ...(noRain ? { precipitation: 0 } : {}), ...asPretended } : asPretended;
	};
	let pretend = pretendNow();
	channelled.value = Object.keys(pretend).length > 0;
	wrathRaised.value = wrathFigures;
	fiveRaised.value = fiveFigures;
	// The whales are real, and none is near: each is given at her true distance and direction from
	// the boat, and the day she was last heard.
	if (fiveFigures)
		$fetch<{ latitude: number; longitude: number; at: string }[]>("/api/whales")
			.then((whales) => {
				if (!whales.length) return;
				const boat = boatAt(new Date());
				const rad = THREE.MathUtils.degToRad;
				const told = whales
					.map((w) => {
						const [a, b, dl] = [rad(boat.latitude), rad(w.latitude), rad(w.longitude - boat.longitude)];
						const km = 6371 * Math.acos(Math.min(1, Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(dl)));
						const towards = THREE.MathUtils.radToDeg(Math.atan2(Math.sin(dl) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dl)));
						return { km, towards, at: new Date(w.at) };
					})
					.sort((x, y) => x.km - y.km)
					.map((w) => `${(Math.round(w.km / 10) * 10).toLocaleString("en-GB")} km ${compassPoint(w.towards)}, ${w.at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`);
				const count = ["", "One tohorā", "Two tohorā", "Three tohorā", "Four tohorā", "Five tohorā"][told.length] ?? `${told.length} tohorā`;
				whalesLine.value = `${count} greet the storm from where last heard: ${told.join("; ")}`;
			})
			.catch(() => {});
	// Its colours, unless the address gives colours of its own.
	const coloursGiven = COLOUR_NAMES.some((name) => query.has(name));
	// The Aes Sedai may stay on after the storm is released (aesSedaiKept).
	const weaversStay = aesSedaiKept();
	if ((stormOn || weaversStay) && !coloursGiven) Object.assign(colours, GRADED_COLOURS);
	// The film look (the owner, 4 November; for everyone): its muted colours, each weave a strand of light
	// across it (filmLook in weave.ts), and the whole picture muted as Fuji's films are (grade.ts).
	// ?film=off shows the site without it.
	const filmOn = query.get("film") !== "off";
	filmLook.value = filmOn ? 1 : 0;
	if (filmOn && !coloursGiven) Object.assign(colours, FILM_COLOURS);
	// The last measured figures, to go back to when a storm ends.
	let measured = conditions.value;
	// The conditions come from the site's own server, which keeps one fresh copy for everyone;
	// failing that (no server, or a pretended day, which means a different place) straight from
	// Open-Meteo. The last real figures are also kept in the visitor's browser for next time.
	const REMEMBERED = "sea-conditions";
	const loadConditions = () =>
		(pretendDate.value ? Promise.reject() : $fetch<SeaConditions>("/api/conditions"))
			.catch(() => fetchSeaConditions(boatAt(pretendDate.value ?? new Date())))
			.then((result) => {
				measured = result;
				realNow = result;
				pretend = pretendNow();
				channelled.value = Object.keys(pretend).length > 0;
				conditions.value = { ...result, ...pretend };
				try {
					localStorage.setItem(REMEMBERED, JSON.stringify({ at: Date.now(), conditions: result }));
				} catch {
					// A browser that will not keep it simply starts from a guess next time.
				}
			})
			.catch(() => {});
	if (conditions.value && Object.keys(pretend).length) conditions.value = { ...conditions.value, ...pretend };
	// Asked for again only if the page did not arrive with them, or they are for another day.
	if (!conditions.value || pretendDate.value) loadConditions();
	const conditionsInterval = setInterval(loadConditions, 15 * 60_000);
	// What the picture is drawn from. It never waits and never jumps. It starts from the best
	// figures to hand: the real ones if the page arrived with them; else the ones this browser
	// saw last, if they are less than six hours old; else what the sea there is usually like.
	// Whenever better figures come, it moves over to them over a few seconds.
	const startingPoint = () => {
		try {
			const kept = JSON.parse(localStorage.getItem(REMEMBERED) ?? "null") as { at: number; conditions: SeaConditions } | null;
			if (kept && Date.now() - kept.at < 6 * 3_600_000 && !pretendDate.value) return kept.conditions;
		} catch {
			// Nothing usable was kept.
		}
		return typicalConditions(boatAt(pretendDate.value ?? new Date()));
	};
	let drawnFrom: SeaConditions = conditions.value ?? startingPoint();
	// The first frames are drawn unseen, and the picture then comes up quickly: not a wait for
	// anything, only so that the very first frame does not snap on.
	let revealed = false;
	let framesDrawn = 0;
	el.style.opacity = "0";
	const reveal = () => {
		if (revealed) return;
		revealed = true;
		el.style.transition = "opacity 0.5s ease";
		el.style.opacity = "1";
		seaShown.value = true;
	};
	const revealAnyway = setTimeout(reveal, 1500);

	const rainfall = createRain(scene, camera, SCREEN_LAYER);
	// Opening the sky (sky-opening.ts): in a channelled storm, every 160 seconds, the channellers
	// lift a weave to the cloud base and part the rain round the boat. ?show=sky begins with it.
	const skyOpening = createSkyOpening(scene, SCREEN_LAYER);
	const skyAhead = new THREE.Vector2(0, -1);
	const skyFoot = new THREE.Vector3();
	const skyCanopy = new THREE.Vector4();
	const skySheath = [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()];
	// The colour names they were last set from: parsing a colour is not free, and they seldom change.
	const sheathSet: string[] = [];
	const NO_SKY = { gather: 0, lift: 0, open: 0, release: 0, canopy: 0 };
	// Every way of opening the sky at once, as one piece (sky-all.ts; the owner's choice, 15
	// October). ?sky=column shows the column alone, as it first was.
	// ?sky=breath: the next version, the sky opened by breath alone, nothing drawn in it (sky-breath.ts).
	const byBreath = query.get("sky") === "breath";
	// ?sky=sacred: the channellers overcommand the weather, hold the sea up round them and weave
	// all six elements together (sacred.ts). It begins at once, storm or no storm.
	const bySacred = query.get("sky") === "sacred";
	const allAtOnce = query.get("sky") !== "column" && !byBreath && !bySacred;
	const skyAll = createSkyAll(scene, SCREEN_LAYER);
	const skyBreath = createSkyBreath(scene, sky, SCREEN_LAYER);
	await breathe();
	const sacred = createSacred(scene, SCREEN_LAYER);
	// The great calming (channelled-storm.ts, embroidery.ts): set in storm.json; ?calm=0.4 shows it
	// that far through.
	await breathe();
	const embroidery = createEmbroidery(scene, SCREEN_LAYER, GIANT_WAVES);
	const calmAsked = query.get("calm") !== null && Number.isFinite(Number(query.get("calm"))) ? Number(query.get("calm")) : undefined;
	// The twelve mourning into the waves (mourning.ts): "mourning" in storm.json, or ?mourn.
	await breathe();
	const mourning = createMourning(scene, SCREEN_LAYER);
	const mournAsked = query.has("mourn");
	const wrath = createWrath(scene, SCREEN_LAYER);
	const wrathFrom = Date.now() - (wrathAsked !== null && wrathAsked !== "" && Number.isFinite(Number(wrathAsked)) ? Number(wrathAsked) * 1000 : 0);
	const five = createFive(scene, SCREEN_LAYER);
	// The fourteen's minds, as the storm meets each (psyche.ts).
	const psyche = createPsyche();
	(window as unknown as { __minds?: () => string[] }).__minds = psyche.describe;
	// Those the strongest try for treason, sent from the boat burning (treason.ts); in the console
	// __accuse(n) brings the n-th of the minds to trial, to look.
	const treason = createTreason(scene, SCREEN_LAYER);
	(window as unknown as { __accuse?: (who: number) => string }).__accuse = psyche.accuse;
	(window as unknown as { __burnNow?: (who: number) => void }).__burnNow = treason.send;
	const fiveFrom = Date.now() - (fiveAsked !== null && fiveAsked !== "" && Number.isFinite(Number(fiveAsked)) ? Number(fiveAsked) * 1000 : 0);
	const embroideryTints = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
	await breathe();
	// (Who stills it: the strongest alone, or linked with Manulani and the four mighty, Siuan leading the link.)
	// (In the tired ones' storm everyone links to still it, Siuan leading.)
	const stillBy = amokSeconds() !== undefined || weekSeconds() !== undefined ? "mighty" : stillingBy(query.get("by"));
	const stillStrength = STILLING_STRENGTH[stillBy];
	const stilling = createStilling(scene, SCREEN_LAYER, stillStrength, stillBy === "mighty");
	// The mirror work of the elements (mirror.ts), for the Storm for Pardis.
	const mirror = createMirror(scene, SCREEN_LAYER);
	// The six's contest of strength (contest.ts), once they have healed the ocean; ?contest=60 to
	// look a minute into it at any time. In the console __contest() tells the bouts.
	const contest = createContest(scene, SCREEN_LAYER);
	// The thirteen compelled into Vesal's storm (compelled.ts).
	const compelled = createCompelled(scene, SCREEN_LAYER);
	// Noon at night (noon.ts): "noon" in storm.json, or ?noon for this visit from now, ?noon=off.
	const noon = createNoon(scene, SCREEN_LAYER);
	// (The serpents, plumes.ts, and the small vortex rings the flow shed, rings.ts, are no longer made: the
	// owner, 8 November, "remove all the circle weaves in the distance from herewith".)
	// Siuan's haul and her mist (swells.ts).
	const swells = createSwells(scene, SCREEN_LAYER);
	// Jenna's storm: the bolts the channellers draw down, their air and water, and the swells they make.
	const jenna = createJenna(scene, SCREEN_LAYER, waveUniforms.strikeRings.value);
	(window as unknown as { __jenna?: () => string[] }).__jenna = jenna.describe;
	// The sixteen come through the waygate and part the sea.
	const parting = createParting(scene, SCREEN_LAYER, waveUniforms);
	// The rogue's tsunami, the others breaking it, and Manulani's light; __tsunami() in the console says who has which part.
	const tsunami = createTsunami(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __tsunami?: () => string[] }).__tsunami = tsunami.describe;
	// The freshening: the strongest's light, the others making the water fresh, the sea breathing; __fresh() in the console.
	const fresh = createFresh(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __fresh?: () => string[] }).__fresh = fresh.describe;
	// The sea-anchors that read the air (anchor.ts): Ballast's new way of holding the boat back, taken up
	// by Reef and Glass; __anchor() in the console.
	const anchor = createAnchor(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __anchor?: () => string[] }).__anchor = anchor.describe;
	// Calling the weather (forecast-call.ts): the six strongest turn to the quarter a coming change in the
	// forecast will come from and call it; __calling() in the console.
	const forecastCall = createCalling(scene, SCREEN_LAYER);
	(window as unknown as { __calling?: () => string[] }).__calling = forecastCall.describe;
	// The spray-bow (spray-bow.ts): Loom, Sail and Lantern throw spray down-sun when the sun is low, and a
	// bow stands in it; __bow() in the console.
	const sprayBow = createBow(scene, SCREEN_LAYER);
	(window as unknown as { __bow?: () => string[] }).__bow = sprayBow.describe;
	// The way out over the sea towards a compass direction (unit, world): the boat's bearing is straight
	// ahead, scene azimuth 180°.
	const towardsCompass = (compass: number) => {
		const a = THREE.MathUtils.degToRad(compass - PLACE.bearing);
		return towardsHeld.set(Math.sin(a), 0, -Math.cos(a));
	};
	const towardsHeld = new THREE.Vector3();
	// Ranat's storm: the six hauling water in from the horizon and bursting it into rain, Lantern calling
	// the rain, Loom and Sail flinging the akasha's water across; __ranat() in the console.
	const ranat = createRanat(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __ranat?: () => string[] }).__ranat = ranat.describe;
	// The alarm: the six's flows of light and their lamps, the sister thrown to the sea and mineralised,
	// the stream into the sky, Mohabat's summons, her blood, the sharks and the punches; __alarm() in the
	// console.
	const alarm = createAlarm(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __alarm?: () => string[] }).__alarm = alarm.describe;
	// The cyclone: everyone ceasing, the link to Laeni and her rope far out into the cloud, the sky and the sea
	// permeated degree by degree; __cyclone() in the console.
	const cyclone = createCyclone(scene, SCREEN_LAYER, waveUniforms);
	(window as unknown as { __cyclone?: () => string[] }).__cyclone = cyclone.describe;
	const island = createIsland(scene, waveUniforms, camera.position, query.has("island") && query.get("island") !== "off");
	const noonAsked = query.get("noon");
	const noonSeconds = () => (noonAsked === "off" || calmMotion ? undefined : noonAsked !== null ? (Number(noonAsked) || 0) + (Date.now() - pageOpened) / 1000 : noonSince(new Date()));
	const contestAsked = query.get("contest");
	(window as unknown as { __contest?: () => string[] }).__contest = contest.describe;
	// Leane cutting the rain off (rain-cut.ts): set in storm.json, or ?raincut for this visit.
	await breathe();
	const rainCut = createRainCut(scene, SCREEN_LAYER);
	const rainCutAsked = query.get("raincut");
	// The measured weather alone, eased as drawnFrom is: what the stilling goes to.
	let drawnMeasured: SeaConditions | undefined;
	// The stilling's gap and hours, worked out once there are measured figures to go to.
	let stillHours = 0;
	let stillGap = 0;
	const holeSeen = { x: 0.5, y: 0.2, across: 0.2, up: 0.2, open: 0 };
	const holeEdge = { x: 0, y: 0 };
	const holeDirection = new THREE.Vector3();
	// When the storm began, in the picture's seconds (-1: at the next frame).
	let stormSince = 0;
	// The shelter one channeller holds against the rain (see rain.ts): the one beside the viewer
	// on the left, about 2.5 m in front of their eyes, a little below the viewer's own. Taken up
	// only in a channelled storm, once the rain is heavy, and let go when it eases.
	let shelterHold = 0;
	const shelterAt = new THREE.Vector3();
	const rainLight = new THREE.Color();
	const rainWind = new THREE.Vector3();
	const rainNight = new THREE.Color(0.2, 0.22, 0.26);
	const rainDay = new THREE.Color(0.9, 0.93, 0.96);
	await breathe();
	const fluid = createFluid(renderer, scene, SCREEN_LAYER);
	const bolts = createLightning(scene);
	const fogTint = new THREE.Color();
	const pointerScreen = { x: 0.5, y: 0.5 };
	const strikeFrom = new THREE.Vector3();
	const strikeTo = new THREE.Vector3();
	const spread = THREE.MathUtils.randFloatSpread;
	let measuredSea = false;
	let holdLevel = 0;
	// 0..1 how far the boat's lamps show on the water (eased).
	let lampLevel = 0;
	// Tomorrow's forecast wind as the scout feels it: across and along the view, scaled by its
	// strength (a 40 km/h wind counts as full).
	const NO_WIND = { across: 0, along: 0 };
	const NOTHING_UNUSUAL = { air: 0, water: 0 };
	const tomorrowsWind = (c: SeaConditions) => {
		const blowsTowards = THREE.MathUtils.degToRad(c.tomorrowWindDirection + 180 - PLACE.bearing);
		const strength = Math.min(1, c.tomorrowWindSpeed / 40);
		return { across: Math.sin(blowsTowards) * strength, along: Math.cos(blowsTowards) * strength };
	};
	// The wind now at five heights, lowest first, as the sky-scanning weave parts into it: each
	// across and along the view and scaled by its speed, in true proportion (the owner's: "widen
	// the speed"), an 80 km/h wind counting as 1. A wind four times as fast carries four times as far.
	const STILL_AIR = [NO_WIND, NO_WIND, NO_WIND, NO_WIND, NO_WIND];
	const windsOverhead = (c: SeaConditions) =>
		windsAloft(c).map((layer) => {
			const blowsTowards = THREE.MathUtils.degToRad(layer.from + 180 - PLACE.bearing);
			const strength = Math.min(1.5, layer.speed / 80);
			return { across: Math.sin(blowsTowards) * strength, along: Math.cos(blowsTowards) * strength };
		});
	// How long air takes to rise through each of the four layers between those heights, against
	// an ordinary sky's 1: from how fast each layer cools with height (see `lapseAloft`). Through
	// a layer that cools as fast as lifted air does (9.8 °C a kilometre) it rises freely, 0.75;
	// under an inversion it all but stops, 2.9, and is carried sideways instead.
	const ORDINARY_SKY = [1, 1, 1, 1];
	const slowToRise = (c: SeaConditions) => lapseAloft(c).map((lapse) => 1 / (0.35 + THREE.MathUtils.clamp(lapse / 9.8, 0, 1)));
	let controlLevel = 0;
	// Metres above the water on a measured sea. September looked down from 18 to 27.
	const EYE_HEIGHT = 5;
	const boltScreen = Array.from({ length: BOLT_POINTS }, () => ({ x: 0, y: 0 }));
	// Where the channellers' flow lies on the screen, for the air it takes with it.
	const flowScreen = Array.from({ length: FLOW_POINTS }, () => ({ x: 0.5, y: 1 }));
	const FLOW_DISTANCES = [8, 20, 45, 100, 220, 500, 1200];
	const flowWorld = new THREE.Vector3();
	// Watches the frame rate and gives the fluid less work if the machine is struggling
	// (0 full, 2 lightest), then more again once it has kept up for a while.
	// Before that, and sooner, the whole picture is drawn with fewer pixels (RATIOS above): a
	// picture a little softer that moves smoothly is better than a sharp one that stutters. Once
	// the machine has kept up for a while the sharper picture is tried again; each time that fails
	// it is left three times as long before the next try, so the picture does not keep changing.
	// And if the fewest pixels are hardly quicker than the most were, it is not the pixels that
	// are slow (some phones saving their battery draw only 30 frames a second whatever is asked):
	// the sharp picture is put back and left.
	let quality = 0;
	let frameAverage = 1 / 60;
	let sinceQualityChange = 0;
	// (The first six seconds are not judged: the machine is still building the picture then.)
	let sinceRatioChange = -3;
	let patience = 12;
	let justRaised = false;
	let adapting = RATIOS.length > 1;
	let slowAtFull = 0;
	const changeRatio = (step: number) => {
		usePixelRatio(step);
		sinceRatioChange = 0;
		// (Judged afresh: the change itself costs a slow frame or two.)
		frameAverage = 1 / 60;
	};
	const watchFrameRate = (delta: number) => {
		// (A gap of a quarter of a second is not slowness: the page was out of sight.)
		if (delta > 0.25) return;
		frameAverage += (Math.min(delta, 0.1) - frameAverage) * 0.05;
		sinceQualityChange += delta;
		sinceRatioChange += delta;
		if (sinceRatioChange > 10) justRaised = false;
		// (A further step down is weighed for longer than the first: just after a change, and in the
		// page's first seconds, a machine is often slow for reasons that pass.)
		if (adapting && sinceRatioChange >= (ratioStep > 0 ? 5 : 3)) {
			const slow = frameAverage > 1 / 48;
			if (slow && ratioStep < RATIOS.length - 1) {
				if (ratioStep === 0) slowAtFull = frameAverage;
				if (justRaised) patience = Math.min(patience * 3, 900);
				justRaised = false;
				changeRatio(ratioStep + 1);
			} else if (slow && frameAverage > 0.85 * slowAtFull) {
				adapting = false;
				changeRatio(0);
			} else if (frameAverage < 1 / 57 && ratioStep > 0 && sinceRatioChange > patience) {
				justRaised = true;
				changeRatio(ratioStep - 1);
			}
		}
		if (sinceQualityChange < 3) return;
		if (frameAverage > 1 / 42 && quality < 2) quality++;
		else if (frameAverage < 1 / 57 && quality > 0 && sinceQualityChange > 12) quality--;
		else return;
		sinceQualityChange = 0;
	};

	// Lightning, as a real storm has it: most flashes stay inside the cloud and only light it
	// from within; one in two or three comes down to the sea as a bolt. They fall near and far,
	// the far ones dimmer and half lost in the rain. The light over the whole scene rises and
	// fades once per flash; the flicker of the strokes is only in the bolt itself, so the
	// picture never strobes. Past hurricane force they come faster, never under about a second apart.
	// Skipped, with the sway and the rain, for visitors who ask for reduced motion.
	// While the picture follows the live conditions there is lightning only if there is thunder there.
	const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	let strikeAt = 4;
	let struck = 0;
	let inCloud = false;
	let nearness = 1;
	// In Jenna's storm the channellers draw some of the bolts down to the sea where they mean them to
	// strike (jenna.ts): whenever one of them is free and the sea is ready for its swell, the next
	// bolt is theirs, called a little before it comes so that their reach can rise to meet it.
	let drawnDown = false;
	const jennaFoot = new THREE.Vector3();
	const jennaTop = new THREE.Vector3();
	const lightning = (time: number, sky: number, fury: number, thunder: number, extreme: number, staged: boolean, channelling = false, cape = 0) => {
		if (calmMotion || !showThunder.value || sky < 0.5 || thunder <= 0) return 0;
		if (time > strikeAt + 1) {
			strikeAt = time + lerp(lerp(14, 5, sky), lerp(1.8, 1.1, extreme), fury) * lerp(0.75, 1.4, Math.random());
			drawnDown = false;
			if (channelling && !staged && jenna.ready(time, cape)) {
				strikeAt = Math.max(strikeAt, time + 2.5);
				// From half a kilometre to a little over two ahead, where its swell can be seen coming.
				const distance = lerp(500, 2200, Math.random() ** 1.2);
				const bearing = spread(1.2);
				jennaFoot.set(camera.position.x + Math.sin(bearing) * distance, 0, camera.position.z - Math.cos(bearing) * distance);
				jennaTop.set(jennaFoot.x + spread(500), 750 + Math.random() * 350, jennaFoot.z + spread(500));
				// (In Ranat's storm, while they practise, by their strength then.)
				drawnDown = jenna.call(jennaTop, jennaFoot, time, strikeAt, ranat.practising() ? ranat.mightNow : undefined);
			}
		}
		if (time < strikeAt) return 0;
		if (struck !== strikeAt) {
			struck = strikeAt;
			if (drawnDown) {
				inCloud = false;
				nearness = lerp(1, 0.55, (jennaFoot.distanceTo(camera.position) - 500) / 1700);
				bolts.strike(jennaTop, jennaFoot, time, false, nearness);
				jenna.struck(jennaFoot, (i) => bolts.pathPoint(i, 4)!);
			} else if (staged) {
				// The story's: down from the knot once it has formed. Until then the weave under the
				// sea breaks out upward: the bolt rises from the water into the cloud.
				inCloud = false;
				nearness = 1;
				if (knotReady) {
					strikeFrom.copy(knotPosition);
					strikeTo.set(knotPosition.x + spread(700), 0, knotPosition.z + spread(700) + 100);
				} else {
					strikeTo.set(spread(1200), 0, -700 + spread(900));
					strikeFrom.set(strikeTo.x + spread(400), 800, strikeTo.z - 200 + spread(300));
				}
				bolts.strike(strikeFrom, strikeTo, time, !knotReady);
			} else {
				inCloud = Math.random() < 0.6;
				// From 400 m to 4 km off, across the view ahead.
				const distance = lerp(400, 4000, Math.random() ** 1.5);
				nearness = lerp(1, 0.3, (distance - 400) / 3600);
				if (!inCloud) {
					const bearing = spread(1.0);
					strikeTo.set(camera.position.x + Math.sin(bearing) * distance, 0, camera.position.z - Math.cos(bearing) * distance);
					// From the cloud base, seldom straight above where it lands.
					strikeFrom.set(strikeTo.x + spread(500), 700 + Math.random() * 400, strikeTo.z + spread(500));
					bolts.strike(strikeFrom, strikeTo, time, false, nearness);
				}
			}
		}
		// The sky lights when the leader has reached the sea and the return stroke fires; a flash
		// in the cloud swells and lingers a little longer, and is less bright.
		const since = time - strikeAt - (inCloud ? 0 : LIGHTNING_LEADER_TIME);
		if (since < 0) return 0;
		if (inCloud) return 0.55 * nearness * (1 - Math.exp(-since / 0.04)) * Math.exp(-since / 0.22);
		return nearness * (Math.exp(-since / 0.07) + (since > 0.2 ? 0.7 * Math.exp(-(since - 0.2) / 0.18) : 0));
	};

	// Colours as they should appear on screen.
	const nightMist = new THREE.Color(0x10161d);
	const dayFog = new THREE.Color(0x2b3844);
	// The air lit by Manulani's sphere, and where the sphere is; how bright its light on the sea.
	const litAir = new THREE.Color(0x5a6f80);
	const manuAt = new THREE.Vector3();
	const MANU_BRIGHT = 0.9;
	const dayVoid = new THREE.Color(0xc4c8cc);
	const white = new THREE.Color(0xffffff);
	const mist = new THREE.Color();
	const voidMist = new THREE.Color();
	// The knot of the weave hangs over the sea straight ahead, about 15° above the horizon.
	const knotPosition = new THREE.Vector3(0, 250, -800);
	await breathe();
	const weave = createWeave(scene, camera, knotPosition);
	await breathe();
	const channellers = createChannellers(scene, camera, waveUniforms);
	applyColours = channellers.setColours;
	channellers.setColours(colours);
	channellers.setChannelledStorm(stormOn || weaversStay);
	// A storm begins or ends while the page is open: the sea and sky move over to the new figures
	// over a few seconds as they always do, and the crew and colours change over gradually.
	const followSwitch = () => {
		// (While the twelve raise Vesal's storm, its figures are worked out again as they go.)
		const raising = vesalSeconds();
		const driving = compelledSeconds();
		const changing = (raising !== undefined && raising < 700) || (driving !== undefined && (driving < COMPEL_BIND + 60 || (driving > COMPEL_HELD - 30 && driving < COMPEL_LENGTH + 60)));
		// (And while Siuan pulls her swells up or lets them down.)
		const pulling = siuanSeconds();
		const swelling = pulling !== undefined && (pulling < 700 || (pulling > siuanHours() * 3600 - 60 && pulling < siuanHours() * 3600 + 1900));
		// (And while Jenna's storm is raised or let down.)
		const thundering = jennaSeconds();
		const gathering = thundering !== undefined && (thundering < 700 || (thundering > jennaHours() * 3600 - 60 && thundering < jennaHours() * 3600 + 1900));
		// (And all through Ranat's storm, which follows Lantern's calls for rain.)
		const ranatGoing = ranatSeconds() !== undefined;
		// (And while Mohabat raises the alarm's storm.)
		const alarmGoing = alarmSeconds() !== undefined;
		// (And all through the cyclone, whose bands come and go.)
		const cycloneGoing = cycloneSeconds() !== undefined;
		const amokGoing = amokSeconds() !== undefined || episodeNow() !== undefined;
		if (((raising !== undefined && changing) || swelling || gathering || ranatGoing || alarmGoing || cycloneGoing || amokGoing) && stormNow() === stormOn && measured) {
			pretend = pretendNow();
			conditions.value = { ...measured, ...pretend };
			return;
		}
		if (stormNow() === stormOn && !(stillDone && channelled.value)) return;
		stormOn = stormNow();
		pretend = pretendNow();
		channelled.value = Object.keys(pretend).length > 0;
		channellers.setChannelledStorm(stormOn || weaversStay);
		stormSince = -1;
		if (!coloursGiven) {
			Object.assign(colours, filmOn ? FILM_COLOURS : stormOn || weaversStay ? GRADED_COLOURS : ELEMENT_COLOURS);
			channellers.setColours(colours, true);
		}
		if (measured) conditions.value = { ...measured, ...pretend };
	};
	const stormInterval = setInterval(followSwitch, 30_000);
	let lastPracticeTick = -1;
	let lastAlarmTick = -1;
	let lastCycloneTick = -1;
	let lastAmokTick = -1;
	let lastWeekTick = -1;
	// The boat thrown about in the tired ones' storm: its deck's roll and pitch, the shudder of a slam, the eye's
	// own pitch under them, and the sea's rise and fall under the boat a frame ago.
	let deckRoll = 0;
	let deckPitch = 0;
	let slam = 0;
	let pitchBase: number | undefined;
	let lastRise = 0;
	let lastSurface: number | undefined;
	await breathe();
	const stars = createStars(scene, camera, PLACE, planetPositions, skyBreath.hole);
	waveUniforms.weaveCentre.value.set(knotPosition.x, knotPosition.z);
	const projected = new THREE.Vector3();
	const knotScreen = { x: 0.5, y: 0.25 };
	const horizonScreen = { x: 0.5, y: 0.5 };
	const horizonAhead = { x: 0.5, y: 0.5 };
	// Writes where a world position falls on screen (0..1) into target.
	const toScreen = (x: number, y: number, z: number, target: { x: number; y: number }) => {
		// (Something behind the viewer has no place on the screen: it is put well off to its side.)
		projected.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
		if (projected.z > -1) {
			target.x = projected.x < 0 ? -3 : 4;
			target.y = 0.5;
			return;
		}
		projected.applyMatrix4(camera.projectionMatrix);
		target.x = (projected.x + 1) / 2;
		target.y = (1 - projected.y) / 2;
	};
	const knotGlow = new THREE.Color(0xbcd6ff);
	let knotReady = false;

	const timer = new THREE.Timer();
	let drawnOnce = false;
	// A visitor who starts paused sees one still frame. When the live figures arrive they are
	// given one more, drawn from them.
	const stopWatching = watch(conditions, () => (drawnOnce = false));
	// How quickly the eye follows the height it should be at. Before the picture is shown, and for
	// a single still frame, it is simply put there.
	const follow = (rate: number) => (revealed && !motionPaused.value ? rate : 1);
	// The sea's shaders are built while the page goes on loading, where the browser can do that
	// alongside (KHR_parallel_shader_compile), and nothing is drawn until they are ready. Drawing
	// at once made the browser build them there and then, holding the whole page still for a
	// second or more on loading. Only what the first picture shows is waited for (about half of
	// them). The rest, the story's weaves that are not out yet, are built one at a time afterwards
	// while the browser has nothing else to do, so that none of them makes the picture catch when
	// it first comes out.
	let compiled = false;
	let compiling = false;
	let warming = true;
	let notYetShown: THREE.Object3D[] = [];
	const whenIdle = (then: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(then, { timeout: 2000 }) : setTimeout(then, 100));
	// The picture is drawn into the glow's own target and only then out to the screen (setEffects),
	// so each shader is built for drawing into a target: built for the screen, with its tone
	// mapping, it was another shader, and the one drawn was built again there and then anyway.
	const drawnInto = new THREE.WebGLRenderTarget(1, 1);
	// What was last written to the page's style, so that it is written again only when it changes.
	const shown = query.get("show");
	// The all-at-once sky at rest, for when it is not being opened.
	const SKY_ALL_RESTING = skyAllAt(0);
	let horizonSet = "";
	let rollSet = "";
	let veilColourSet = "";
	let veilOpacitySet = "";
	const compileFor = (object: THREE.Object3D) => {
		const was = renderer.getRenderTarget();
		renderer.setRenderTarget(drawnInto);
		const done = renderer.compileAsync(object, camera, scene);
		renderer.setRenderTarget(was);
		return done;
	};
	const warmNext = () => {
		const next = notYetShown.shift();
		if (!next || !warming) return;
		whenIdle(() => {
			if (!warming) return;
			compileFor(next).catch(() => {}).finally(warmNext);
		});
	};
	// (Called with the first picture set out, so that what it shows is known.)
	const compileShown = () => {
		compiling = true;
		notYetShown = scene.children.filter((object) => !object.visible);
		Promise.all(scene.children.filter((object) => object.visible).map(compileFor))
			.catch(() => {})
			.finally(() => {
				compiled = true;
				warmNext();
			});
	};
	// The sea's height at a point at this frame's moment, for what falls into it or stands on it.
	let seaTime = 0;
	const seaHeightAt = (x: number, z: number) => measuredSeaHeight(waveUniforms, x, z, seaTime) + giantWaveHeight(x, z, seaTime, waveUniforms.surge.value) + lensWaveHeight(waveUniforms, x, z, seaTime);
	renderer.setAnimationLoop(() => {
		// The timer is still updated while paused, so that motion resumes without a jump in speed.
		timer.update();
		// One frame is always drawn first, so a visitor who starts paused sees a still sea, not a blank.
		// On a reading page the sheet scrolls up over the ocean. Once it covers the whole window
		// there is nothing to draw, and a long read should not cost the reader's battery.
		const covered = window.scrollY > window.innerHeight * 0.38 + 72;
		if ((motionPaused.value || covered) && drawnOnce) return;
		drawnOnce = true;
		const time = timer.getElapsed();
		seaTime = time;
		const delta = timer.getDelta();
		watchFrameRate(delta);
		if (stormSince < 0) stormSince = time;
		const skySeconds = time - stormSince + (shown === "sky" ? 33 : 0);
		const calming = stormOn && !calmMotion ? calmingNow(new Date(), calmAsked) : undefined;
		const mourningOn = stormOn && !calmMotion && (mournAsked || mourningSince(new Date()) !== undefined);
		const wrathSeconds = !wrathFigures ? undefined : bothFigures ? (fiveAsked !== null ? (Date.now() - fiveFrom) / 1000 : wrathAsked !== null ? (Date.now() - wrathFrom) / 1000 : fiveSince(new Date())) : wrathAsked !== null ? (Date.now() - wrathFrom) / 1000 : wrathSince(new Date());
		const wrathOn = stormOn && !calmMotion && wrathSeconds !== undefined;
		// (Both at once keep one clock, the five's.)
		const fiveSeconds = !fiveFigures ? undefined : fiveAsked !== null ? (Date.now() - fiveFrom) / 1000 : bothFigures && wrathAsked !== null ? (Date.now() - wrathFrom) / 1000 : fiveSince(new Date());
		const fiveOn = stormOn && !calmMotion && fiveSeconds !== undefined;
		// (Either act: the twelve's own weaving and the sky openings stand aside for it.)
		const actOn = wrathOn || fiveOn;
		// The rogue's tsunami: everyone drops what they are doing for it.
		const tsunamiAt = calmMotion ? undefined : tsunamiSeconds();
		const tsunamiBusyNow = tsunamiAt === undefined ? 0 : tsunamiBusy(tsunamiAt);
		tsunamiNow.value = tsunamiAt !== undefined && tsunamiAt >= 0 && tsunamiAt < TSUNAMI_LASTS;
		// The freshening: everyone drops what they are doing for it too, and stays at it.
		const freshAt = calmMotion ? undefined : freshSeconds();
		const freshBusyNow = freshAt === undefined ? 0 : freshBusy(freshAt);
		freshNow.value = freshAt !== undefined && freshAt >= 0;
		// Ranat's storm: everyone drops what they are doing for it too.
		const ranatAt = calmMotion ? undefined : ranatSeconds();
		const ranatBusyNow = ranatAt === undefined ? 0 : ranatBusy(ranatAt);
		ranatNow.value = ranatAt !== undefined && ranatAt >= 0;
		// (While their practice raises the storm, its figures are worked out again every ten seconds,
		// not thirty, so that the thunder comes when it should.)
		const practiceTick = ranatAt === undefined || ranatAt < RANAT_PRACTICE || ranatAt > RANAT_PRACTICE + 120 ? -1 : Math.floor((ranatAt - RANAT_PRACTICE) / 10);
		if (practiceTick !== lastPracticeTick) {
			lastPracticeTick = practiceTick;
			if (practiceTick >= 0) followSwitch();
		}
		// The alarm: everyone drops what they are doing for it too.
		const alarmAt = calmMotion ? undefined : alarmSeconds();
		const alarmBusyNow = alarmAt === undefined ? 0 : alarmBusy(alarmAt);
		alarmNow.value = alarmAt !== undefined && alarmAt >= 0;
		// (While Mohabat raises her storm, its figures are worked out again every ten seconds.)
		const alarmTick = alarmAt === undefined || alarmAt < ALARM_STORM || alarmAt > ALARM_STORM + ALARM_RAISE + 20 ? -1 : Math.floor((alarmAt - ALARM_STORM) / 10);
		if (alarmTick !== lastAlarmTick) {
			lastAlarmTick = alarmTick;
			if (alarmTick >= 0) followSwitch();
		}
		// The cyclone: everyone ceases weaving for it.
		const cycloneAt = calmMotion ? undefined : cycloneSeconds();
		const cycloneBusyNow = cycloneAt === undefined ? 0 : cycloneBusy(cycloneAt);
		cycloneWords.value = cycloneAt === undefined || cycloneAt < 0 ? undefined : CYCLONE_WORDS;
		// (While its swells rise and its weather is raised its figures are worked out again every five seconds,
		// and every ten after, for its bands.)
		const cycloneTick = cycloneAt === undefined || cycloneAt < CYCLONE_SWELL ? -1 : cycloneAt < CYCLONE_WEATHER + CYCLONE_WEATHER_RISE + 20 ? Math.floor(cycloneAt / 5) : 10000 + Math.floor(cycloneAt / 10);
		if (cycloneTick !== lastCycloneTick) {
			lastCycloneTick = cycloneTick;
			if (cycloneTick >= 0) followSwitch();
		}
		// The tired ones: their weaving slipping and let go by fits as they tire; their sea run amok, then the
		// strongest's storm, its figures worked out again every two seconds so that the sets come and go; then all of
		// them linked, stilling it (the stilling at the share they have reached).
		const amokAt = calmMotion ? undefined : amokSeconds();
		amokNow.value = amokAt !== undefined && amokAt >= 0 && amokAt <= AMOK_ENDS;
		const amokTiredNow = amokAt === undefined || amokAt < 0 ? 0 : amokTired(amokAt);
		const amokSlipping = amokTiredNow * (0.2 + 0.45 * Math.max(0, Math.sin(time * 0.9) * Math.sin(time * 0.37 + 1.3)));
		const amokThrown = amokAt === undefined || amokAt < 0 ? 0 : Math.max(0.6 * amokRunning(amokAt), amokBrutal(amokAt)) * (amokAt > AMOK_ENDS ? 0 : 1);
		const amokStill = amokAt === undefined || amokAt < 0 ? undefined : amokStilled(amokAt);
		const amokTick = amokAt === undefined || amokAt < AMOK_AMOK || amokAt > AMOK_ENDS + 4 ? -1 : Math.floor(amokAt / 2);
		if (amokTick !== lastAmokTick) {
			lastAmokTick = amokTick;
			if (amokTick >= 0) followSwitch();
		}
		// The Storm for Pardis: the episode now; its figures worked out again every three seconds while they fight, every
		// two while they still the cyclone, every ten otherwise, and at once as each episode begins. Fighting, their
		// weaving is restless and slips by fits; at the mirror work they let their ordinary weaving go.
		const weekEp = calmMotion ? undefined : episodeNow();
		forPardisNow.value = !!(weekEp ?? episodeNow());
		const weekTick = !weekEp ? -1 : weekEp.index * 100_000 + Math.floor(weekEp.since / (weekEp.kind === "fight" ? 3 : weekEp.kind === "still" ? 2 : 10));
		if (weekTick !== lastWeekTick) {
			lastWeekTick = weekTick;
			if (weekTick >= 0) followSwitch();
		}
		const fightingNow = fightUnrest(weekEp);
		const mirrorNow = mirrorLaid(weekEp);
		const fightSlipping = fightingNow * (0.1 + 0.3 * Math.max(0, Math.sin(time * 0.7 + 0.4) * Math.sin(time * 0.29 + 2.1)));
		const weekStill = stillAfter(weekEp);
		const droppedNow = Math.max(tsunamiBusyNow, freshBusyNow, ranatBusyNow, alarmBusyNow, cycloneBusyNow, amokSlipping, fightSlipping, mirrorNow);
		// (Nor is the sky opened while the strongest is stilling it.)
		const stillingNow = amokStill !== undefined ? { share: amokStill } : weekStill !== undefined ? { share: weekStill } : stillingBegun(new Date(), stillAsked, pageOpened, stormAsked !== null);
		const stillingAny = stillingNow !== undefined;
		// The storm is ceased (the owner, 21 October): as the stilling begins, the thirteen let go of
		// raising it, Peta's weaves and the five's giving way over forty seconds, and the God's
		// breathing and the five's surges going out of the sea with them; the stilling does the rest.
		const ceased = !stillingNow ? 0 : stillingNow.share !== undefined ? 1 : THREE.MathUtils.smoothstep(stillingNow.hours! * 3600, 0, 40);
		// (While the twelve are linked, and resting after, the sky is not opened.)
		const together = stormOn && !calmMotion && allAtOnce && !calming && !stillingAny && !mourningOn && !actOn ? skyAllAt(skySeconds) : undefined;
		const breathing = stormOn && !calmMotion && byBreath ? skyBreathAt(skySeconds) : undefined;
		const holding = !calmMotion && bySacred ? sacredAt(skySeconds, drawnFrom) : undefined;
		const opening = together ?? (breathing ? { ...NO_SKY, canopy: breathing.canopy } : holding ? { ...NO_SKY, canopy: holding.command } : stormOn && !calmMotion && !calming && !stillingAny && !mourningOn && !actOn ? skyOpeningAt(skySeconds) : NO_SKY);
		// The figures the picture is drawn from move towards the latest real ones, or towards the
		// usual sea while there are none yet. (At once for a single still frame.)
		drawnFrom = towardsConditions(drawnFrom, conditions.value ?? drawnFrom, motionPaused.value ? 1 : 1 - Math.exp(-delta / 1.5));
		// Once the channellers have overcommanded it (sacred.ts), the weather is theirs.
		const onScreen = holding && holding.command > 0
			? towardsConditions(drawnFrom, { ...drawnFrom, ...STILLED }, holding.command)
			: calming
				? { ...drawnFrom, ...calmedConditions(drawnFrom, calming.progress) }
				: drawnFrom;
		// The strongest's stilling takes whatever is on screen to the measured weather.
		const stillBegun = stillingNow;
		const measuredNow = measured ?? drawnMeasured ?? drawnFrom;
		drawnMeasured = drawnMeasured ? towardsConditions(drawnMeasured, measuredNow, motionPaused.value ? 1 : 1 - Math.exp(-delta / 1.5)) : measuredNow;
		let stillShare = stillDone ? 1 : -1;
		// What they still: the weather on screen as they began (the twelve let go of the calming then).
		let stillFrom = onScreen;
		if (stillBegun && !stillDone) {
			// How far it has to go is measured from the weather as it was when they began (the
			// calming as far as it had got then), so that every visitor sees the same moment.
			const begunAt = stillBegun.hours !== undefined ? new Date(Date.now() - stillBegun.hours * 3_600_000) : new Date();
			const calmThen = stormOn ? calmingNow(begunAt, calmAsked) : undefined;
			if (calmThen && !calmMotion && !(holding && holding.command > 0)) stillFrom = { ...drawnFrom, ...calmedConditions(drawnFrom, calmThen.progress) };
			stillGap = stillingGap(stillFrom, drawnMeasured);
			stillHours = stillingHours(stillGap, stillStrength);
			stillShare = stillBegun.share ?? Math.min(1, stillBegun.hours! / stillHours);
			// Done: they let go, and the site follows the measured weather again.
			if (stillShare >= 1 && stillBegun.share === undefined && !stillDone) {
				stillDone = true;
				followSwitch();
			}
		}
		const standBack = stillShare < 0 ? 1 : stillDone ? THREE.MathUtils.smoothstep((stillBegun?.hours ?? 0) - stillHours, 0.05, 0.5) : 0;
		const uncut = !followLive.value
			? undefined
			: stillDone
				? drawnMeasured
				: stillShare >= 0
					? stilledConditions(stillFrom, drawnMeasured, stillShare, stillHours)
					: onScreen;
		// Under Leane's canopy the rain no longer reaches the sea, though the cloud still rains.
		const cutSince = rainCutSince(new Date(), rainCutAsked, pageOpened, stormAsked !== null);
		const rainAloft = uncut?.precipitation ?? 0;
		const leane = cutSince !== undefined ? leaneAct(cutSince) : undefined;
		const cutCover = leane?.rain ?? 0;
		// And then she begins to stop the waves: the wind's sea and the swell sink round the boat.
		const pressing = stillShare >= 0 && !stillDone ? 0 : (leane?.sea ?? 0);
		const unguarded = uncut && leane ? leaneConditions(uncut, cutCover, pressing) : uncut;
		// Vesal's guard: within it the six hold the sea as it really is today, while the storm's air
		// rages over it and its sea breaks at their edge.
		const vesalNow = calmMotion ? undefined : vesalSeconds();
		const guard = vesalNow !== undefined && measured ? vesalGuard(vesalNow) : 0;
		const drawn = unguarded && guard > 0 && measured ? guardedConditions(unguarded, measured, guard) : unguarded;
		const air = ambientAir(drawn);
		// By hand, the story stands still and its white-out and stillness are left out.
		let moment: StormMoment;
		if (followStory.value) {
			cycle.value = (cycle.value + delta) % STORM_CYCLE_LENGTH;
			moment = stormMoment(cycle.value);
			weaveLevel.value = moment.weave;
			stormLevel.value = moment.fury;
		} else {
			if (drawn) stormLevel.value = stormFury(drawn);
			moment = { weave: weaveLevel.value, fury: stormLevel.value, stillness: 0, veil: 0, white: 0 };
		}
		// The story and the sliders make their own weather; only the live picture waits for real thunder.
		const liveOnly = followStory.value ? undefined : drawn;
		const { fury } = moment;
		const alive = 1 - moment.stillness;
		// The weaving moves the sea before the weather does: the waves rise with the weave, and the storm takes them further.
		const sea = lerp(drawn ? seaState(drawn) : weather.value, 1, Math.max(fury, 0.7 * THREE.MathUtils.smoothstep(moment.weave, 0.1, 0.9)));
		const sky = lerp(drawn ? skyState(drawn) : weather.value, 1, fury);
		updateEnvironment([hour.value, sea, sky]);

		// The live sea is drawn to measure: each swell and the wind's waves at their real height,
		// length and direction, and foam and fine roughness from the real wind. The dial and the
		// story keep September's sea, which only ever ran away from the viewer.
		let crosswind = 0;
		let gustiness = 0;
		const siuanAt = calmMotion ? undefined : siuanSeconds();
		const siuanNow = siuanAt === undefined ? 0 : siuanRaised(siuanAt);
		const secondFrom = !liveOnly
			? 0
			: wrathOn
				? turnedTowards(liveOnly.secondSwellDirection, (liveOnly.swellDirection + 40) % 360, stillShare >= 0 ? leftOf(stillShare, STILLING_STAGES.swell) : 1)
				: siuanNow > 0
					? turnedTowards(liveOnly.secondSwellDirection, (liveOnly.swellDirection + siuanCrossing(siuanAt!)) % 360, THREE.MathUtils.smoothstep(siuanNow, 0, 1))
					: liveOnly.secondSwellDirection;
		if (liveOnly) {
			const windSpeed = liveOnly.windSpeed / 3.6;
			useMeasuredSea(waveUniforms, {
				swell: { height: liveOnly.swellHeight, period: liveOnly.swellPeriod, from: liveOnly.swellDirection },
				// (In Peta's storm Moiraine's four hold the second swell turned 40 degrees across the
				// first: a crossing sea, whose meeting crests heap into peaks.)
				// (Stilled, it turns back to the measured second swell with the rest of the swell.)
				// (Siuan sweeps hers slowly across the first, so that the peaked crests twist.)
				secondSwell: { height: liveOnly.secondSwellHeight, period: liveOnly.secondSwellPeriod, from: secondFrom },
				windSea: { height: liveOnly.windWaveHeight, period: liveOnly.windWavePeriod, from: liveOnly.windWaveDirection },
				wind: { speed: windSpeed, from: liveOnly.windDirection },
				facing: PLACE.bearing,
			}, time);
			waveUniforms.foam.value = whitecaps(windSpeed);
			waveUniforms.seaSlope.value = 0.003 + 0.00512 * windSpeed;
			steepness = 1;
			crosswind = Math.sin(THREE.MathUtils.degToRad(liveOnly.windDirection + 180 - PLACE.bearing)) * Math.min(1, windSpeed / 15);
			gustiness = THREE.MathUtils.clamp((liveOnly.windGusts / Math.max(liveOnly.windSpeed, 1) - 1) * 2, 0, 1);
		} else if (measuredSea) useDialSea(waveUniforms);
		measuredSea = !!liveOnly;

		// At the height of the storm giant swells rise under the ordinary waves, which give up
		// some steepness so the crests don't fold over themselves. They belong to the story: a
		// measured sea already has its real height.
		// Past hurricane force (gusts over 120 km/h) they rise under the measured sea as well.
		const extreme = liveOnly ? beyondHurricane(liveOnly) : 0;
		// (Leane, pressing the waves, holds these down round the boat too.)
		// In Peta's storm the swell is a dying God's breathing (godsBreath): each swell a breath, the
		// runs of them deepening and fading, and between them the sea lies down.
		// In the storm for the five the swell speaks the five instead, by intensity alone (namesSea).
		const bothNow = fiveOn && wrathOn && liveOnly ? bothSea(fiveSeconds!, liveOnly.swellPeriod) : undefined;
		const namesNow = bothNow ?? (fiveOn && liveOnly ? namesSea(fiveSeconds!, liveOnly.swellPeriod) : undefined);
		const godBreath = bothNow ?? (wrathOn && liveOnly ? godsBreath(wrathSeconds!, liveOnly.swellPeriod) : namesNow);
		const breathed = lerp(godBreath?.sea ?? 1, 1, ceased);
		const surge = (liveOnly ? 0.35 * extreme * (1 - 0.6 * pressing) : 0.55 * fury) * breathed;
		// The wind never holds steady: the whole sea swells and eases over a minute or two.
		const lull = 0.5 * Math.sin(time * 0.11) + 0.5 * Math.sin(time * 0.047 + 1.3);
		waveUniforms.surge.value = surge;
		waveUniforms.waveSteepness.value = liveOnly ? alive * breathed : steepness * (1 + 0.2 * lull) * (1 - 0.3 * fury) * alive;
		waveUniforms.gustiness.value = 0.8 * alive;
		waveUniforms.foam.value *= alive * (godBreath ? lerp(0.45 + 0.55 * godBreath.depth, 1, ceased) : 1);
		// Peta's wave, raised at the deepest breath of each run (wrath.ts).
		layPetasWave(waveUniforms, ceased < 1 ? godBreath : undefined, (fiveOn ? fiveSeconds : wrathSeconds) ?? 0, time, camera.position, skyAhead, seaWorsened(WRATH_STORM, worse));
		waveUniforms.lensAmount.value *= 1 - ceased;
		waveUniforms.lensCurrent.value.w *= 1 - ceased;
		waterUniforms.distortionScale.value *= lerp(0.15, 1, alive);

		// In heavy seas the view heaves, pitches and rolls like a ship's deck, and rides the giant swells.
		const sway = calmMotion ? 0 : THREE.MathUtils.smoothstep(sea, 0.3, 1) * (1 + 0.6 * fury + 0.8 * extreme) * alive;
		const heave = sway * (2 * Math.sin(time * 0.45) + Math.sin(time * 0.71 + 2));
		const pitch = sway * 0.035 * Math.sin(time * 0.52 + 1);
		if (liveOnly) {
			// On a measured sea the viewer is on a small boat: eyes EYE_HEIGHT above the water, and
			// carried up and down by the very waves that are drawn.
			waveUniforms.crestLimit.value = crestLimitFor(waveUniforms);
			const surface = seaSurfaceAt(waveUniforms, camera.position.x, camera.position.z, time);
			seaAtBoat = surface;
			camera.position.y += (EYE_HEIGHT + surface - camera.position.y) * follow(0.2);
			// (Never under the water: in a great sea the eye's easing behind the rising face put it there.)
			camera.position.y = Math.max(camera.position.y, surface + 0.6 * EYE_HEIGHT);
		} else {
			waveUniforms.crestLimit.value = crestLimitFor(waveUniforms);
			const swell = giantWaveHeight(camera.position.x, camera.position.z, time, surge);
			camera.position.y += (cameraHeight + swell + heave - camera.position.y) * follow(0.05);
		}
		camera.rotation.z = sway * (0.06 * Math.sin(time * 0.33) + 0.025 * Math.sin(time * 0.83 + 0.7));
		// In the tired ones' storm the boat is thrown about by the very waves under it: its deck rolls and pitches with
		// the slope of the sea across its beam and along its length, more than the slope itself as a small boat does,
		// and when it falls off a crest into the trough it slams and shudders. (None of it where motion is to be kept
		// down.)
		if (amokThrown > 0 && liveOnly && !calmMotion) {
			const x = camera.position.x;
			const z = camera.position.z;
			const half = 5;
			const aheadX = skyAhead.x;
			const aheadZ = skyAhead.y;
			const across = (seaSurfaceAt(waveUniforms, x - aheadZ * half, z + aheadX * half, time) - seaSurfaceAt(waveUniforms, x + aheadZ * half, z - aheadX * half, time)) / (2 * half);
			const along = (seaSurfaceAt(waveUniforms, x + aheadX * half, z + aheadZ * half, time) - seaSurfaceAt(waveUniforms, x - aheadX * half, z - aheadZ * half, time)) / (2 * half);
			deckRoll += (1.4 * Math.atan(across) - deckRoll) * Math.min(1, delta / 0.35);
			deckPitch += (1.2 * Math.atan(along) - deckPitch) * Math.min(1, delta / 0.35);
			// (A slam: the boat's fall stopped short in the trough.)
			if (lastSurface !== undefined && delta > 0) {
				const rise = (seaAtBoat - lastSurface) / delta;
				const stopped = (rise - lastRise) / delta;
				if (lastRise < -2 && stopped > 8) slam = Math.max(slam, Math.min(1, stopped / 16));
				lastRise = rise;
			}
			lastSurface = seaAtBoat;
			slam *= Math.exp(-delta / 0.35);
			const shudder = slam * (0.035 * Math.sin(time * 31) + 0.02 * Math.sin(time * 47 + 1));
			camera.rotation.z += amokThrown * (deckRoll + shudder);
		} else {
			deckRoll *= 0.9;
			deckPitch *= 0.9;
			slam = 0;
			lastSurface = undefined;
		}
		// The speed rises at once with a quick movement and falls away slowly, so the slowing down
		// at the end of a reach still counts as reaching.
		if (delta > 0) {
			const speedNow = pointer.distanceTo(lastPointer) / delta;
			pointerSpeed += (speedNow - pointerSpeed) * Math.min(1, delta / (speedNow > pointerSpeed ? 0.05 : 0.4));
		}
		lastPointer.copy(pointer);
		if (!dragged && !onControl && !menuOpen.value) {
			const wandering = 1 / (1 + (pointerSpeed / REACH) ** 4);
			aim.lerp(pointer, follow((1 - Math.exp(-delta / 0.08)) * wandering));
		}
		camera.rotation.y += (-lookAcross(aim.x) - camera.rotation.y) * 0.03;
		// (The eye's own pitch eased as before; the deck's added on top, unhurried by it.)
		pitchBase ??= camera.rotation.x;
		pitchBase += (-lookUp(aim.y) + pitch - pitchBase) * 0.03;
		camera.rotation.x = pitchBase + amokThrown * (deckPitch + slam * 0.025 * Math.sin(time * 37 + 2));

		const jennaNow = calmMotion ? 0 : jennaUp();
		// (They draw the bolts down in Jenna's storm, and in Ranat's while they practise.)
		const flash = alive > 0.5 ? lightning(time, sky, fury, liveOnly ? thunderAmount(liveOnly) : 1, extreme, !liveOnly, jennaNow > 0.3 || ranat.practising(), liveOnly?.cape) : 0;
		// The storm darkens the day. At night it is lifted instead, or the sea would be lost in black.
		const steadyExposure = exposure * lerp(1, lerp(2.5, 0.6, daylight), fury);
		// (AgX is flatter than ACES was: a third of a stop more by day, none by night.)
		renderer.toneMappingExposure = steadyExposure * (1 + 5 * flash) * (1 + 4 * moment.white * moment.veil) * lerp(1.32, 1, nightfall);
		// The mirror work of the elements (mirror.ts), in the Storm for Pardis's quiet hours.
		mirror.update(
			mirrorNow > 0
				? { laid: mirrorNow, time, boat: camera.position, ahead: skyAhead, light: waterUniforms.sunDirection.value, lightPower: lerp(0.55, 1, daylight), day: daylight, gain: 1.5 / steadyExposure, flash: Math.min(1.5, flash) }
				: undefined,
		);
		grade.update({ day: daylight, night: nightfall * (1 - noonHeld), sunElevation: lerp(sunHeightNow, NOON_ELEVATION, noonHeld), storm: stormLevel.value, exposure: renderer.toneMappingExposure, film: filmLook.value, lit: freshAt !== undefined && liveOnly ? freshLight(freshAt) : 0 });
		twilightUniforms.uTwilightLevel.value = twilightGlow / steadyExposure;
		// The air it is worked out from is the air at the boat (not during the storm's story, which is staged).
		const skyAir = twilightAir(liveOnly);
		twilightUniforms.uTwilightAir.value.set(skyAir.density, skyAir.height, skyAir.haze, skyAir.hazeHeight);

		// Fog thickens with the storm and fills the stillness. The fog colour is set before tone
		// mapping, so it is divided by the exposure to land on the intended screen colour.
		// And it is there whenever the air at the islands is thick, storm or no storm.
		const liveMist = liveOnly ? mistAmount(liveOnly) : 0;
		// (Under the opened sky the air clears, as the rain is held off it.)
		const stormFog = showFog.value ? 0.8 * Math.max(THREE.MathUtils.smoothstep(fury, 0.2, 1) * air.fogginess, liveMist) * (1 - 0.6 * opening.canopy) : 0;
		const fogAmount = Math.max(stormFog, moment.stillness);
		mist.lerpColors(nightMist, dayFog, daylight);
		// Manulani's light (wrath.ts) lights the air about the boat, and the sea.
		// (For the five she holds it steady over the place, lowered a little in the silence.)
		const night = 1 - THREE.MathUtils.smoothstep(daylight, 0.15, 0.5);
		const manu = (1 - ceased) * (namesNow ? night * THREE.MathUtils.smoothstep(fiveSeconds!, 6, 30) * (0.85 - 0.25 * (namesNow.silent ? namesNow.held : 0)) : godBreath ? manulaniLevel(godBreath, wrathSeconds!, night) : 0);
		mist.lerp(litAir, 0.3 * manu);
		manulaniSphere(camera.position, skyAhead, manuAt);
		waveUniforms.manuLight.value.set(manuAt.x, manuAt.y, manuAt.z, (MANU_BRIGHT * manu) / steadyExposure);
		fog.density = 0.0025 * fogAmount;
		fog.color.copy(mist).multiplyScalar(1 / steadyExposure);
		island.update({
			time,
			eye: camera.position,
			sunDirection: waterUniforms.sunDirection.value,
			sunColor: waterUniforms.sunColor.value,
			daylight,
			sky,
			visibility: liveOnly?.visibility ?? 24000,
			fog,
			waveHeight: liveOnly?.waveHeight ?? 1.5,
			sunElevation: sunHeightNow,
			bearing: PLACE.bearing,
		});
		fogTint.copy(mist);
		mist.lerp(voidMist.lerpColors(nightMist, dayVoid, daylight), moment.stillness);
		mist.lerp(white, Math.max(moment.white, Math.min(1, 0.4 * flash)));
		const veilColour = mist.getStyle();
		const veilOpacity = String(Math.max(0.15 * fogAmount, moment.veil));
		if (veilColour !== veilColourSet) veil.value!.style.backgroundColor = veilColourSet = veilColour;
		if (veilOpacity !== veilOpacitySet) veil.value!.style.opacity = veilOpacitySet = veilOpacity;

		// (The rain drawn is the rain falling out of the cloud: under Leane's canopy it is cut off on
		// its way down, in rain.ts.)
		const liveRain = liveOnly ? rainAmount(cutSince !== undefined ? { ...liveOnly, precipitation: rainAloft } : liveOnly) : 0;
		const rain = calmMotion || (stormOn && noRain) ? 0 : Math.max(THREE.MathUtils.smoothstep(fury, 0.15, 0.6), liveRain) * alive;
		// The weave, and what its knot does to the sea and the clouds around it.
		const oldWeave = stagedLight.value || followStory.value || weaveByHand.value ? moment.weave * (1 - Math.max(darkness, controlLevel, gathering)) : 0;
		const formed = knotFormed(oldWeave);
		knotReady = formed > 0.8;
		// The bond: how far the channelling has taken hold of the storm's wind, air and fog.
		const bond = bondLevel.value * formed * alive;
		// While the four are at work the weave to the knot is put away: nothing bright is to
		// hang in the sky.
		weave.update({
			time,
			delta,
			amount: oldWeave,
			spread: fury + 2 * moment.white * moment.veil,
			gain: 0.5 / steadyExposure,
		});
		// (The stars go faint behind the six's stream into the sky, alarm.ts.)
		const starsFaint = 1 - 0.85 * alarm.streaming();
		stars.update({ date: shownMoment, shown: starsOut * (1 - fogAmount) * alive * starsFaint, faintest: faintestStar, glow: milkyWayOut * (1 - fogAmount) * alive * starsFaint, gain: 2.2 / steadyExposure, throughHole: breathing ? alive : 0 });
		// In the dark the four channellers weave along the water, and their braids light it.
		waveUniforms.channelWind.value.set(crosswind, gustiness);
		// By the dial and the story there is no forecast to read, so the need goes with the weather set.
		const need = liveOnly ? calling(liveOnly) : sea;
		// When the sea and wind would carry the boat faster than the pilgrimage's pace, they hold it
		// back, by day or night. It comes on and goes off gently.
		// In a storm they link and work on the waves instead, whatever the hour; that comes first.
		const storm = liveOnly ? stormy(liveOnly) : 0;
		controlLevel += (storm - controlLevel) * Math.min(1, delta / 3);
		const held = liveOnly ? holdingBack(liveOnly, PLACE.bearing) * (1 - controlLevel) : 0;
		holdLevel += (held - holdLevel) * Math.min(1, delta / 3);
		// (Eased over half a minute; as the page opens they are simply what the hour makes them.)
		if (gathering < 0) [gathering, skyLight] = [gatheringNow, skyLightNow];
		gathering += (gatheringNow - gathering) * Math.min(1, delta / 25);
		skyLight += (skyLightNow - skyLight) * Math.min(1, delta / 25);
		// (Not while September's weave is out: that is another telling.)
		const tendingWanted = oldWeave > 0 || followStory.value ? 0 : tendingNow;
		if (tending < 0) tending = tendingWanted;
		tending += (tendingWanted - tending) * Math.min(1, delta / 25);
		if (day < 0) day = dayNow;
		day += (dayNow - day) * Math.min(1, delta / 25);
		const gustNow = 0.5 * Math.sin(time * 0.37) + 0.3 * Math.sin(time * 0.13 + 1.3) + 0.2 * Math.sin(time * 0.83 + 4);
		const channelling = channellers.update({
			time,
			delta,
			energy: sea,
			need,
			waveHeight: liveOnly ? liveOnly.waveHeight : lerp(0.5, 6, sea),
			hold: holdLevel,
			control: controlLevel,
			showMasters: shown === "masters",
			showSoundings: shown === "soundings",
			showOnly: shown ?? undefined,
			// Each channeller's own hand, from their temperament (the plan's first part): try it with ?hands.
			hands: query.has("hands"),
			// (Nobody links at dawn while the rogue's wave comes, though Manulani's light passes through one.)
			gathering: gathering * (1 - droppedNow),
			// Soft against a light sky, fine against a dark one.
			soften: skyLight,
			tending: tending * alive * (1 - droppedNow),
			day,
			// What is really there for them to read (a barometer moving 1.5 hPa in three hours is "fast").
			pressure: liveOnly ? THREE.MathUtils.clamp(liveOnly.pressureTrend / 1.5, -1, 1) : 0,
			// (The wind's force, direction and gustiness are the forecast's. When each gust comes is
			// not in any forecast: that is made here, and its size is the real gust factor.)
			wind: liveOnly
				? {
						across: Math.sin(THREE.MathUtils.degToRad(liveOnly.windDirection + 180 - PLACE.bearing)),
						away: Math.cos(THREE.MathUtils.degToRad(liveOnly.windDirection + 180 - PLACE.bearing)),
						force: THREE.MathUtils.clamp((liveOnly.windSpeed / 3.6 / 15) * (1 + 0.6 * gustiness * gustNow), 0, 1),
						gusty: gustiness,
						// How much of a gust is blowing at this moment, 0 between gusts.
						gust: gustiness * Math.max(0, gustNow),
					}
				: { across: 1, away: 0, force: sea, gusty: 0, gust: 0 },
			heave: liveOnly ? seaAtBoat : 0,
			swellFrom: liveOnly ? THREE.MathUtils.degToRad(((liveOnly.swellDirection - PLACE.bearing + 540) % 360) - 180) : 0,
			// Enough to stand whiter than a day sky; less at night, where little is needed to read as white.
			white: lerp(0.5, 3.5, daylight) / steadyExposure,
			// (While the strongest stills it, their looking into it is the stilling's own reading.)
			unusual: liveOnly && standBack > 0.5 ? unusual(liveOnly) : NOTHING_UNUSUAL,
			below: liveOnly ? strengthBelow(liveOnly, PLACE.bearing) : 0,
			// On a quiet night of theirs one of them scouts: not in a storm, nor while the boat is
			// being held back, nor when the sea calls for nearly all four.
			scout: liveOnly ? darkness * quietEnoughToScout(liveOnly) * (1 - controlLevel) * (1 - THREE.MathUtils.smoothstep(need, 0.45, 0.6)) * alive * standBack : 0,
			tomorrow: liveOnly ? tomorrowsWind(liveOnly) : NO_WIND,
			aloft: liveOnly ? windsOverhead(liveOnly) : STILL_AIR,
			slowToRise: liveOnly ? slowToRise(liveOnly) : ORDINARY_SKY,
			thermal: liveOnly ? thermal(liveOnly) : 0,
			current: liveOnly ? Math.sin(THREE.MathUtils.degToRad(liveOnly.currentDirection - PLACE.bearing)) * Math.min(1, liveOnly.currentSpeed / 3) : 0,
			// (All twelve are in the calming while it lasts, and rest for hours after it.)
			// (And while the strongest stills the weather the twelve stand back, coming back over the
			// half hour after it is done.)
			strength: Math.max(darkness, controlLevel, gathering) * alive * (1 - (holding?.quiet ?? 0)) * (calming ? THREE.MathUtils.smoothstep(calming.after, 2, 10) : 1) * standBack * (1 - (leane?.watching ?? 0)) * (mourningOn || actOn ? 0 : 1) * (1 - droppedNow),
			// More light by day, when it has a bright sea to show against.
			// (And more under a moon, whose light on the sea would otherwise drown it.)
			gain: (0.3 + 0.6 * daylight + 0.6 * nightfall * (1 - darkness)) / steadyExposure,
			// (Everything dropped at once for the rogue's wave: let go, not left to linger.)
			dropped: droppedNow,
			unrest: Math.max(amokTiredNow, fightingNow),
		});
		if (showControls.value && Math.floor(time) !== toldAt) {
			toldAt = Math.floor(time);
			crewNow.value = channelling.told();
			drawingNow.value = `${Math.round(1 / frameAverage)} frames a second · ${RATIOS[ratioStep]} pixels of the picture to one of the page (${RATIOS[0]} at most) · fluid at ${["full", "less", "least"][quality]} work`;
		}
		FLOW_DISTANCES.forEach((ahead, i) => {
			channelling.flowPoint(ahead, flowWorld);
			toScreen(flowWorld.x, flowWorld.y, flowWorld.z, flowScreen[i]!);
		});
		// The weaker channellers' deep weaves round the boat, slowing it: by day or night, as much as it needs.
		// (More of it, and more of the sea round the boat, when the strongest have taken it over.)
		// (The weaker ones' hidden plaits give way to the sea-anchors as those are cast, anchor.ts.)
		waveUniforms.deepWeave.value = (0.3 * Math.max(holdLevel * (1 - 0.8 * anchor.level()), 0.6 * channelling.masters) * alive * (1 - Math.max(freshBusyNow, ranatBusyNow, alarmBusyNow, cycloneBusyNow))) / steadyExposure;
		waveUniforms.deepMaster.value = channelling.masters;
		waveUniforms.channelLoss.value = lightIsLoss;
		waveUniforms.channelBalm.value = 0.9 * channelling.working * tending * lerp(0.5, 1, day) * alive;
		waveUniforms.channelBalmGlow.value = (lerp(0.012, 0.05, day) * channelling.working * tending * alive) / steadyExposure;
		waveUniforms.channelFeed.value = channelling.working * (0.6 + 0.4 * channelling.surge) * need * darkness * (1 - controlLevel) * alive;
		// Driven hard, the flow lights the sea more.
		// (In the trial the flow sheds far less light on the sea.)
		waveUniforms.channelLight.value = (1 - 0.7 * lightIsLoss) * (0.06 * (1 + 0.5 * channelling.surge) * (0.45 + 0.55 * need) * Math.max(darkness, controlLevel * nightfall, 0.6 * tending * nightfall) * alive) / steadyExposure;
		// Whenever there is no channelling at night, the boat's electric lamps are all the light there is near by.
		// (Twelve per cent brighter than it first was, at the owner's request.)
		// (The lamps do not snap on and off with the weaving, which made the water at the bottom of
		// the page turn brown and back in an instant. Their light is lost in the weaving's over two
		// or three seconds as it runs out, and comes back over six once the weaving has gone.)
		// (Not under the strongest's light.)
		const lampWanted = nightfall * (1 - channelling.anything) * (1 - freshBusyNow);
		lampLevel += (lampWanted - lampLevel) * Math.min(1, delta / (lampWanted > lampLevel ? 6 : 2.5));
		waveUniforms.boatLamp.value = (0.01344 * lampLevel * alive) / steadyExposure;
		waveUniforms.weavePull.value = formed * (0.6 + 0.8 * fury);
		vortexUniforms.knotDirection.value.subVectors(knotPosition, camera.position).normalize();
		vortexUniforms.vortex.value = formed;
		vortexUniforms.vortexTwist.value = formed > 0 ? vortexUniforms.vortexTwist.value + delta * 0.1 * (0.3 + fury) * bond : 0;
		waveUniforms.gustSwirl.value = bond;
		// The weave under the sea is always there, breathing slowly, and brightens as the weave is worked.
		waveUniforms.weaveGlow.value = ((0.3 + 0.9 * moment.weave) * (0.75 + 0.25 * Math.sin(time * 0.9)) * alive * 1.3) / steadyExposure;

		// (Peta's storm mixes the fresh water into the salt: no stream lies apart in such a sea, and
		// under Manulani's light the foam along its edges showed as rows of blots.)
		waveUniforms.freshFlow.value = alive * (actOn ? 0 : 1);
		waveUniforms.internalWaves.value = (0.5 + 0.5 * moment.weave) * alive;
		vortexUniforms.vortexSpin.value = time * 0.8;
		vortexUniforms.vortexGlow.value.copy(knotGlow).multiplyScalar((0.06 * formed) / steadyExposure);
		// The cyclone's sky (cyclone.ts): the shader's cloud wound about the place over its centre, turning
		// slowly the way it turns; no rings and no eye (nothing round in the sky).
		const cycloneSky = cyclone.sky();
		if (cycloneSky && cycloneSky.formed > 0 && formed <= 0) {
			vortexUniforms.knotDirection.value.set(cycloneSky.centre.x - camera.position.x, 7000, cycloneSky.centre.y - camera.position.z).normalize();
			vortexUniforms.vortex.value = 0;
			const wound = THREE.MathUtils.smoothstep(cycloneSky.formed, 0.2, 1);
			vortexUniforms.vortexTwist.value = -cycloneSky.turn * 2.6 * wound;
			vortexUniforms.vortexTurn.value += (-cycloneSky.turn * delta * wound * 2 * Math.PI) / 1200;
			vortexUniforms.vortexGlow.value.setRGB(0, 0, 0);
		} else vortexUniforms.vortexTurn.value = 0;
		toScreen(knotPosition.x, knotPosition.y, knotPosition.z, knotScreen);
		toScreen(camera.position.x, 0, camera.position.z - 8000, horizonScreen);
		// Where the horizon crosses the middle of the screen, and its tilt, for the navigation to stand on.
		toScreen(camera.position.x - Math.sin(camera.rotation.y) * 8000, 0, camera.position.z - Math.cos(camera.rotation.y) * 8000, horizonAhead);
		// (Turned far round, the point ahead of the boat is behind the viewer; the horizon is still where it is.)
		horizonScreen.y = horizonAhead.y;
		// (Set on the whole page they make the browser look again at the style of everything on it,
		// so only while that navigation is there to read them, and only when they change.)
		if (route.query.type === "6500") {
			const horizonNow = `${(horizonAhead.y * 100).toFixed(2)}vh`;
			const rollNow = `${camera.rotation.z.toFixed(4)}rad`;
			if (horizonNow !== horizonSet) document.documentElement.style.setProperty("--horizon", (horizonSet = horizonNow));
			if (rollNow !== rollSet) document.documentElement.style.setProperty("--roll", (rollSet = rollNow));
		}
		// The rain is driven by the real wind, at its own speed and the way it blows.
		if (liveOnly) {
			const blowsTowards = THREE.MathUtils.degToRad(liveOnly.windDirection + 180 - PLACE.bearing);
			rainWind.set(Math.sin(blowsTowards), 0, -Math.cos(blowsTowards)).multiplyScalar((liveOnly.windSpeed / 3.6) * alive);
		} else rainWind.set(crosswind * 20 * fury, 0, 0);
		const gustFactor = liveOnly ? THREE.MathUtils.clamp(liveOnly.windGusts / Math.max(liveOnly.windSpeed, 1) - 1, 0, 1) : 0.3;
		const gustNowRain = gustFactor * (0.5 + 0.5 * Math.sin(time * 0.9) * Math.sin(time * 0.37 + 1.1));
		// (Not needed once the sky is open over them.)
		// (Nor once Leane has cut the rain off before it reaches them.)
		shelterHold += ((stormOn && rain > 0.3 && opening.canopy < 0.5 && cutCover < 0.5 ? 1 : 0) - shelterHold) * Math.min(1, delta / 4);
		skyFoot.set(camera.position.x + skyAhead.x * SKY_OPENING.ahead, 0, camera.position.z + skyAhead.y * SKY_OPENING.ahead);
		// (The dry circle is the reach of its arms: the edge of the rain sweeps out over the boat and away.)
		skyCanopy.set(skyFoot.x, skyFoot.z, 0.9 * SKY_OPENING.spread * opening.canopy, SKY_OPENING.height);
		// All at once, the parting is the ring of calm rolling out from the boat itself.
		if (together) skyCanopy.set(camera.position.x, camera.position.z, 1300 * together.ring, 260);
		// By breath alone nothing is held over the boat: the rain itself goes.
		if (breathing) skyCanopy.setZ(0);
		skySheath.forEach((colour, i) => {
			const named = colours[COLOUR_NAMES[i]!];
			if (named !== sheathSet[i]) colour.set((sheathSet[i] = named));
		});
		skyOpening.update({ time, boat: camera.position, ahead: skyAhead, gather: opening.gather, lift: opening.lift, open: opening.open, release: opening.release, day: daylight, gain: 1.5 / steadyExposure, sheath: skySheath, wind: rainWind });
		shelterAt.set(-0.75, -0.3, -2.5).applyEuler(camera.rotation).add(camera.position);
		rainLight.copy(rainNight).lerp(rainDay, daylight).multiplyScalar(1 / steadyExposure);
		const cutLayer = rainCut.update(
			cutSince !== undefined && !calmMotion
				? { time, delta, seconds: cutSince, aloft: rainAloft, boat: camera.position, ahead: skyAhead, wind: rainWind, day: daylight, gain: 1.5 / steadyExposure, tint: skySheath[0]! }
				: undefined,
		);
		rainfall.update({ cut: cutLayer, time, delta, rain, wind: rainWind, gust: gustNowRain, light: rainLight, flash, shelter: shelterAt, shelterRadius: 0.9, hold: shelterHold, canopy: skyCanopy, hang: together?.hang ?? breathing?.hang ?? 0, rise: together?.rise ?? 0, murmur: together?.murmur ?? 0, curtain: together && together.curtain > 0 ? -10 + 320 * together.curtain : (breathing?.curtain ?? -1000), breath: breathing?.breath ?? 0, front: breathing?.front ?? holding?.rainFront ?? -1 });
		skyBreath.update(breathing && { boat: camera.position, ahead: skyAhead, day: daylight, gain: 1.5 / steadyExposure, at: breathing });
		// Where the hole is seen, for the fog to thin under it: its middle, and how far its edge
		// reaches across and up the screen.
		holeSeen.open = breathing ? Math.min(1, breathing.hole) : 0;
		if (holeSeen.open > 0) {
			const reach = skyBreath.reach();
			const [hx, hz] = [skyAhead.x * HOLE_AHEAD, skyAhead.y * HOLE_AHEAD];
			const seenAt = (dx: number, dz: number, target: { x: number; y: number }) => {
				holeDirection.set(hx + dx, 1, hz + dz).normalize().multiplyScalar(5000).add(camera.position);
				toScreen(holeDirection.x, holeDirection.y, holeDirection.z, target);
			};
			seenAt(0, 0, holeSeen);
			seenAt(reach / 0.75, 0, holeEdge);
			holeSeen.across = Math.max(0.02, Math.abs(holeEdge.x - holeSeen.x));
			seenAt(0, reach, holeEdge);
			holeSeen.up = Math.max(0.02, Math.abs(holeEdge.y - holeSeen.y));
		}
		sacred.update(holding && { time, delta, boat: camera.position, ahead: skyAhead, wind: rainWind, day: daylight, gain: 1.5 / steadyExposure, at: holding, bg: mist });
		embroideryTints[0]!.copy(skySheath[1]!);
		embroideryTints[1]!.copy(skySheath[0]!);
		embroideryTints[2]!.copy(skySheath[2]!);
		mourning.update(
			mourningOn && liveOnly
				? {
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						trains: waveUniforms.waves.value,
						steepness: waveUniforms.waveSteepness.value,
						surge: waveUniforms.surge.value,
						force: Math.min(1, (rainWind.length() / 40) * (1 + 0.4 * gustNowRain)),
						aloft: windsOverhead(liveOnly),
						deficit: THREE.MathUtils.clamp((1013 - liveOnly.pressure) / 100, 0, 1),
						free: THREE.MathUtils.clamp((2 - slowToRise(liveOnly).reduce((sum, one) => sum + one, 0) / 4) / 1.5, 0, 1),
						swellFrom: THREE.MathUtils.degToRad(((liveOnly.swellDirection - PLACE.bearing + 540) % 360) - 180),
						day: daylight,
						gain: 1.5 / steadyExposure,
						tints: embroideryTints,
						bg: mist,
					}
				: undefined,
		);
		// What the storm is doing to each of the fourteen.
		if ((wrathOn || fiveOn) && liveOnly) psyche.update({ delta, weather: liveOnly, grief: 1 });
		for (const who of psyche.sentenced.splice(0)) treason.send(who);
		treason.update({ time, delta, boat: camera.position, ahead: skyAhead, wind: rainWind, camera, seaAt: seaHeightAt, day: daylight, gain: 1.5 / steadyExposure, tints: embroideryTints });
		// Peta's storm: the thirteen, each linked to three ancestors, raising it.
		wrath.update(
			wrathOn && liveOnly && ceased < 1
				? {
						time,
						delta,
						since: wrathSeconds!,
						breath: godBreath!,
						presence: (bothNow ? 1 - bothNow.five : 1) * (1 - ceased),
						minds: psyche,
						camera,
						manu,
						glowGain: 1.2 / steadyExposure,
						boat: camera.position,
						ahead: skyAhead,
						wind: rainWind,
						force: Math.min(1, (rainWind.length() / 40) * (1 + 0.4 * gustNowRain)),
						gust: gustNowRain,
						seaAt: seaHeightAt,
						day: daylight,
						gain: 1.5 / steadyExposure,
						white: lerp(0.5, 3.5, daylight) / steadyExposure,
						tints: embroideryTints,
						bg: mist,
					}
				: undefined,
		);
		// The storm for the five: the fourteen holding it, and the sea speaking their names.
		five.update(
			fiveOn && liveOnly && namesNow && ceased < 1
				? {
						time,
						delta,
						since: fiveSeconds!,
						breath: namesNow,
						silent: namesNow.silent,
						presence: (bothNow?.five ?? 1) * (1 - ceased),
						minds: psyche,
						camera,
						boat: camera.position,
						ahead: skyAhead,
						wind: rainWind,
						gust: gustNowRain,
						seaAt: seaHeightAt,
						cloud: 900,
						day: daylight,
						gain: 1.5 / steadyExposure,
						white: lerp(0.5, 3.5, daylight) / steadyExposure,
						tints: embroideryTints,
						bg: mist,
					}
				: undefined,
		);
		embroidery.update(
			calming && {
				time,
				delta,
				force: Math.min(1, (rainWind.length() / 40) * (1 + 0.4 * gustNowRain)),
				gust: gustNowRain,
				boat: camera.position,
				ahead: skyAhead,
				wind: rainWind,
				trains: waveUniforms.waves.value,
				steepness: waveUniforms.waveSteepness.value,
				surge: waveUniforms.surge.value,
				progress: calming.progress,
				after: calming.after,
				day: daylight,
				gain: 1.5 / steadyExposure,
				tints: embroideryTints,
				bg: mist,
				pressed: waveUniforms.pressed.value,
				pressGlow: waveUniforms.pressGlow,
				// The twelve let go of it as the strongest takes the weather in hand.
				// The twelve stop their flows about the water to watch Leane.
				watching: leane?.watching ?? 0,
				// (First, while the strongest reads it: the strongest goes in alone.)
				letGo: stillShare >= 0 ? THREE.MathUtils.smoothstep(stillShare, 0, 0.035) : stillDone ? 1 : 0,
			},
		);
		waveUniforms.pressedAny.value = waveUniforms.pressed.value.some((place) => place.w > 0) ? 1 : 0;
		// The strongest's stilling, and the water they have stilled with the weather still beyond it.
		const stillingSeen = stillShare >= 0 && !stillDone && !calmMotion && !!drawn;
		const guardReach = vesalGuardReach(compelledNow());
		stilling.update(
			!stillingSeen && guard > 0.001 && drawn
				? {
						time,
						delta,
						share: 0.5,
						presence: guard,
						force: Math.min(1, (rainWind.length() / 40) * (1 + 0.4 * gustNowRain)),
						gust: gustNowRain,
						boat: camera.position,
						ahead: skyAhead,
						wind: rainWind,
						day: daylight,
						gain: 1.5 / steadyExposure,
						white: lerp(0.5, 3.5, daylight) / steadyExposure,
						siuan: liveOnly ? { tint: skySheath[1]!, heave: seaAtBoat, swellHeight: liveOnly.swellHeight, swellPeriod: liveOnly.swellPeriod } : undefined,
						guard: { reach: 1.5 * guardReach, width: 0.85 * guardReach, back: 0.5 * guardReach, cast: guard },
					}
				: stillingSeen
				? {
						time,
						delta,
						share: stillShare,
						presence: THREE.MathUtils.smoothstep(stillGap, 0.004, 0.03),
						force: Math.min(1, (rainWind.length() / 40) * (1 + 0.4 * gustNowRain)),
						gust: gustNowRain,
						boat: camera.position,
						ahead: skyAhead,
						wind: rainWind,
						day: daylight,
						gain: 1.5 / steadyExposure,
						white: lerp(0.5, 3.5, daylight) / steadyExposure,
						siuan: stillBy === "mighty" && liveOnly ? { tint: skySheath[1]!, heave: seaAtBoat, swellHeight: liveOnly.swellHeight, swellPeriod: liveOnly.swellPeriod } : undefined,
					}
				: undefined,
		);
		// Siuan's swells: her haul with the sea, and the mist she lays over it.
		const offAhead = (from: number) => THREE.MathUtils.degToRad(((from - PLACE.bearing + 540) % 360) - 180);
		swells.update(
			siuanNow > 0 && liveOnly
				? {
						raised: siuanNow,
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						wind: rainWind,
						swells: [
							{ from: offAhead(liveOnly.swellDirection), height: liveOnly.swellHeight, period: liveOnly.swellPeriod },
							{ from: offAhead(secondFrom), height: liveOnly.secondSwellHeight, period: liveOnly.secondSwellPeriod },
						],
						heave: seaAtBoat,
						day: daylight,
						gain: 1.5 / steadyExposure,
						tint: skySheath[1]!,
						mist,
						tints: embroideryTints,
					}
				: undefined,
		);
		// Jenna's storm: the bolts they draw down, and the air and water that go with them.
		jenna.update(liveOnly ? { time, boat: camera.position, ahead: skyAhead, wind: rainWind, day: daylight, gain: 1.5 / steadyExposure, air: skySheath[0]!, water: skySheath[1]! } : undefined);
		// The sixteen, through the waygate, parting the sea.
		const partAt = calmMotion ? undefined : partingSeconds();
		parting.update(
			partAt !== undefined && liveOnly && (jennaSeconds() === undefined || jennaNow > 0)
				? { since: partAt, share: partShare(partAt) * (jennaSeconds() === undefined ? 1 : jennaNow), time, boat: camera.position, ahead: skyAhead, day: daylight, gain: 1.5 / steadyExposure, water: skySheath[1]!, weather: partingWeather(measured, PLACE.bearing) }
				: undefined,
		);
		// The rogue's tsunami: the others breaking it, and Manulani's light, which holds the sky as the six's noon does.
		lightByHer = tsunamiAt === undefined || !liveOnly ? 0 : tsunamiLight(tsunamiAt);
		tsunami.update(
			tsunamiAt !== undefined && liveOnly
				? {
						since: tsunamiAt,
						time,
						boat: camera.position,
						ahead: skyAhead,
						swellFrom: offAhead(liveOnly.swellDirection),
						swellPeriod: liveOnly.swellPeriod,
						wind: rainWind,
						light: theirSun,
						day: daylight,
						gain: 1.5 / steadyExposure,
						tints: embroideryTints,
						air: skySheath[0]!,
						gold: skySheath[2]!,
						water: skySheath[1]!,
					}
				: undefined,
		);
		// Ranat's storm.
		ranat.update(
			ranatAt !== undefined && liveOnly
				? {
						since: ranatAt,
						time,
						boat: camera.position,
						ahead: skyAhead,
						swellPeriod: liveOnly.swellPeriod,
						waveHeight: liveOnly.waveHeight,
						wind: rainWind,
						visibility: liveOnly.visibility,
						day: daylight,
						gain: 1.5 / steadyExposure,
						exposure: steadyExposure,
						mist,
						air: skySheath[0]!,
						water: skySheath[1]!,
						gold: skySheath[2]!,
					}
				: undefined,
		);
		ranatCalled = ranat.rainCalled();
		// The sea-anchors that read the air: Ballast, Reef and Glass hold the boat back with ropes into the
		// water that open as cups, and read the wind with telltales at their crests.
		// How far their hands are free for the weaves of their own devising: not in the dawn and dusk link, in a
		// storm, or when everyone has dropped everything for something else.
		const handsFree = (1 - THREE.MathUtils.smoothstep(gathering, 0.05, 0.3)) * (1 - THREE.MathUtils.smoothstep(controlLevel, 0.05, 0.3)) * (1 - droppedNow) * alive;
		anchor.update(
			liveOnly && !calmMotion
				? {
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						hold: anchorHold(holdLevel),
						front: channelling.front,
						free: handsFree,
						wind: rainWind,
						gusty: gustiness,
						gust: gustiness * Math.max(0, gustNow),
						pressure: THREE.MathUtils.clamp(liveOnly.pressureTrend / 1.5, -1, 1),
						thermal: thermal(liveOnly),
						day: daylight,
						gain: 1.5 / steadyExposure,
						exposure: steadyExposure,
						air: skySheath[0]!,
						water: skySheath[1]!,
					}
				: undefined,
		);
		anchorNow.value = anchor.level() > 0.3;
		// Calling the weather: the six turn to the quarter the forecast's coming change will come from.
		const comingNow = liveOnly ? comingChange(withComing(liveOnly)) : undefined;
		forecastCall.update(
			liveOnly && !calmMotion
				? {
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						coming: comingNow,
						present: liveOnly,
						towards: towardsCompass,
						free: handsFree,
						visibility: liveOnly.visibility,
						seaHigh: liveOnly.waveHeight,
						day: daylight,
						gain: 1.5 / steadyExposure,
						air: skySheath[0]!,
						water: skySheath[1]!,
						akasha: skySheath[2]!,
						white: skySheath[3]!,
					}
				: undefined,
		);
		callingNow.value = forecastCall.words();
		// The spray-bow: with the sun low and the sky clear, Loom, Sail and Lantern throw spray down-sun on
		// each swell, and a bow stands in it.
		sprayBow.update(
			liveOnly && !calmMotion
				? {
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						sun: sunFrom,
						sunlight: 1 - THREE.MathUtils.smoothstep(liveOnly.cloudCover, 45, 85),
						windSpeed: liveOnly.windSpeed,
						wind: rainWind,
						heave: seaAtBoat,
						free: handsFree,
						force: bowForced,
						day: daylight,
						gain: 1.5 / steadyExposure,
						water: skySheath[1]!,
					}
				: undefined,
		);
		bowNow.value = sprayBow.level() > 0.3;
		// The freshening: the strongest's light, the others' ropes into the water, the sea breathing.
		fresh.update(
			freshAt !== undefined && liveOnly
				? {
						since: freshAt,
						time,
						boat: camera.position,
						ahead: skyAhead,
						swellPeriod: liveOnly.swellPeriod,
						wind: rainWind,
						visibility: liveOnly.visibility,
						day: daylight,
						gain: 1.5 / steadyExposure,
						exposure: steadyExposure,
						air: skySheath[0]!,
						water: skySheath[1]!,
						gold: skySheath[2]!,
					}
				: undefined,
		);
		// The alarm (after the freshening, whose torch in the sea it borrows for Laeni's light).
		alarm.update(
			alarmAt !== undefined && liveOnly
				? {
						since: alarmAt,
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						camera,
						wind: rainWind,
						waveHeight: liveOnly.waveHeight,
						visibility: liveOnly.visibility,
						seaAt: seaHeightAt,
						day: daylight,
						gain: 1.5 / steadyExposure,
						exposure: steadyExposure,
						air: skySheath[0]!,
						water: skySheath[1]!,
						gold: skySheath[2]!,
						tints: embroideryTints,
					}
				: undefined,
		);
		// The cyclone: the link, Laeni's rope far out into the cloud, the sky and the sea permeated.
		cyclone.update(
			cycloneAt !== undefined && liveOnly
				? {
						since: cycloneAt,
						time,
						delta,
						boat: camera.position,
						ahead: skyAhead,
						south: PLACE.latitude < 0 ? 1 : -1,
						cloudBase: condensationLevel(liveOnly) * (1 - 0.25 * rainAmount(liveOnly)),
						wind: rainWind,
						visibility: liveOnly.visibility,
						day: daylight,
						gain: 1.5 / steadyExposure,
						exposure: steadyExposure,
						air: skySheath[0]!,
						water: skySheath[1]!,
						gold: skySheath[2]!,
					}
				: undefined,
		);
		// The six's noon: their sun, and their ropes up into it.
		const noonAt = noonSeconds();
		noonByThem = noonAt === undefined ? 0 : noonShare(noonAt, noonAsked !== null ? undefined : noonLetGo(new Date()));
		noon.update(noonTheirs > 0.001 ? { share: noonTheirs, time, boat: camera.position, ahead: skyAhead, light: theirSun, day: daylight, gain: 1.5 / steadyExposure, tints: embroideryTints } : undefined);
		// The strongest's compulsion: the thirteen at the brink, pouring all they have into the storm.
		const compelledAt = compelledSeconds();
		compelled.update(
			drawn && !calmMotion && compelledAt !== undefined && vesalNow !== undefined
				? { since: compelledAt, time, delta, boat: camera.position, ahead: skyAhead, wind: rainWind, day: daylight, gain: 1.5 / steadyExposure, white: lerp(0.5, 3.5, daylight) / steadyExposure, tints: embroideryTints }
				: undefined,
		);
		// Five minutes after the mighty have healed the ocean, the six fight to declare their strength.
		const contestSince =
			contestAsked !== null
				? (Number(contestAsked) || 0) + (Date.now() - pageOpened) / 1000
				: stillBy === "mighty" && stillDone && stillBegun?.hours !== undefined
					? (stillBegun.hours - stillHours) * 3600 - CONTEST_AFTER
					: -1;
		contest.update(
			drawn && !calmMotion
				? {
						since: contestSince,
						time,
						boat: camera.position,
						ahead: skyAhead,
						day: daylight,
						gain: 1.5 / steadyExposure,
						white: lerp(0.5, 3.5, daylight) / steadyExposure,
						tints: embroideryTints,
					}
				: undefined,
		);
		// The ocean they have healed, as far as the eye goes, when the mighty still it.
		const healedOcean = stillBy === "mighty" && stillShare >= 0 && !calmMotion ? oceanHealed(stillShare, (stillBegun?.hours ?? 0) - stillHours) : 0;
		// (Siuan commanding harder, the 21st: the water healed deeper.)
		waveUniforms.seaHealed.value.set(healedOcean * alive, (lerp(0.03, 0.09, daylight) * healedOcean * alive) / steadyExposure);
		const seaEdge = stillingSeen ? stilledSeaEdge(stillShare) : { reach: 0, width: 0 };
		waveUniforms.stillFront.value.set(camera.position.x, camera.position.z, seaEdge.reach * stilling.breath(), seaEdge.width * stilling.breath());
		waveUniforms.stillAhead.value.copy(skyAhead);
		waveUniforms.stillGlow.value = 0;
		if (seaEdge.reach > 0 && drawn) {
			const lift = THREE.MathUtils.clamp(stillFrom.waveHeight / Math.max(drawn.waveHeight, 0.1), 0.3, 3);
			const breaking = THREE.MathUtils.smoothstep(stillShare, 0.2, 0.26) * (1 - THREE.MathUtils.smoothstep(stillShare, 0.93, 0.99));
			waveUniforms.stillSea.value.set(lift, 0.9 * Math.min(1, Math.abs(lift - 1) * 1.5) * breaking * alive, whitecaps(stillFrom.windSpeed / 3.6) * alive, stilling.edgePhase());
		} else if (guard > 0.001 && unguarded && drawn) {
			// Vesal's guard: a broad lobe round the boat (as Leane's is, never out from it, or the
			// storm's sea stands up close beside the boat like a wall), the storm's sea breaking white
			// against the six's roller, the real sea within.
			const reach = guardReach * stilling.breath();
			waveUniforms.stillFront.value.set(camera.position.x - skyAhead.x * 0.5 * reach, camera.position.z - skyAhead.y * 0.5 * reach, 1.5 * reach, 0.85 * reach);
			// (The worst storm's sea stands higher against the guard than any stilled edge's: up to five
			// times the real sea within, where it breaks.)
			const lift = THREE.MathUtils.clamp(unguarded.waveHeight / Math.max(drawn.waveHeight, 0.1), 0.3, 5);
			waveUniforms.stillSea.value.set(lift, 0.9 * Math.min(1, Math.abs(lift - 1) * 1.5) * guard * alive, whitecaps(unguarded.windSpeed / 3.6) * alive, stilling.edgePhase());
			waveUniforms.foam.value *= 1 - 0.7 * guard;
		} else if (leane && pressing > 0.001 && uncut && drawn) {
			// The water Leane is stilling: a broad lobe round the boat, the storm's sea breaking at
			// its edge, and her moonlight lying on it.
			// (Round the boat, not out from it: begun at the boat, the storm's whole sea stood up
			// close on either side of it like a wall.)
			waveUniforms.stillFront.value.set(camera.position.x - skyAhead.x * 0.5 * leane.reach, camera.position.z - skyAhead.y * 0.5 * leane.reach, 1.5 * leane.reach, 0.85 * leane.reach);
			const lift = THREE.MathUtils.clamp(uncut.waveHeight / Math.max(drawn.waveHeight, 0.1), 0.3, 3);
			waveUniforms.stillSea.value.set(lift, 0.9 * Math.min(1, Math.abs(lift - 1) * 1.5) * pressing * alive, whitecaps(uncut.windSpeed / 3.6) * alive, time * 0.004);
			waveUniforms.foam.value *= 1 - 0.7 * pressing;
			waveUniforms.stillGlow.value = ((0.006 + 0.012 * (1 - leane.spent)) * pressing * alive) / steadyExposure;
		}
		skyAll.update({ time, boat: camera.position, ahead: skyAhead, wind: rainWind, day: daylight, gain: 1.5 / steadyExposure, sheath: skySheath, at: together ?? SKY_ALL_RESTING });
		const strike = bolts.update(time, 4 / steadyExposure, air.vapour, stormFog);
		if (strike > 0) {
			for (let i = 0; i < BOLT_POINTS; i++) {
				const point = bolts.pathPoint(i, BOLT_POINTS)!;
				toScreen(point.x, point.y, point.z, boltScreen[i]!);
			}
		}
		pointerScreen.x = (pointer.x + 1) / 2;
		pointerScreen.y = (pointer.y + 1) / 2;
		fluid.step({
			delta,
			time,
			// The fog banks stay out of the stillness, which has its own even veil.
			fog: stormFog * alive,
			air: showAir.value && !calmMotion ? lerp(0.25, 1, fury) * sea * alive : 0,
			wind: sea * alive,
			crosswind: crosswind * alive,
			strike,
			bolt: boltScreen,
			vapour: air.vapour,
			instability: air.instability,
			quality,
			bond,
			// The threads drag the air after them while they race for the knot, and a little once they are laid.
			// (Not while the channellers are at work: the old weave is put away then, and its draught
			// would carry the air they have gathered up into the sky.)
			charge: oldWeave > 0 ? (Math.sin(Math.PI * Math.min(1, moment.weave / 0.5)) + 0.25 * formed) * (1 - Math.max(darkness, controlLevel, gathering)) * alive : 0,
			flow: flowScreen,
			flowPull: calmMotion ? 0 : channelling.pull,
			knot: knotScreen,
			horizon: horizonScreen,
			pointer: pointerScreen,
			fogColour: fogTint,
			gain: 1 / steadyExposure,
			hole: holeSeen,
		});

		waterUniforms.time.value += delta * lerp(0.6, 2, sea) * alive;
		waveUniforms.waveTime.value = time;
		workOutTrains(waveUniforms);
		twilightUniforms.draw(renderer);
		skyUniforms.time.value += delta * lerp(1, 4, sky) * (1 + 2 * fury);
		if (!compiled) {
			if (!compiling) compileShown();
			// (Not drawn yet, so a visitor who starts paused is still owed their one still frame.)
			drawnOnce = false;
			return;
		}
		renderer.render(scene, camera);
		// Shown once it has been drawn a few times in the form it will keep.
		if (!revealed && ++framesDrawn > 2) reveal();
	});

	const onResize = () => {
		camera.aspect = window.innerWidth / window.innerHeight;
		camera.updateProjectionMatrix();
		renderer.setSize(window.innerWidth, window.innerHeight);
	};
	window.addEventListener("resize", onResize);

	dispose = () => {
		warming = false;
		drawnInto.dispose();
		window.removeEventListener("resize", onResize);
		window.removeEventListener("pointermove", onPointerMove);
		window.removeEventListener("touchstart", onTouchStart);
		window.removeEventListener("touchmove", onTouchMove);
		window.removeEventListener("touchend", onTouchEnd);
		window.removeEventListener("touchcancel", onTouchEnd);
		clearInterval(clockInterval);
		clearInterval(conditionsInterval);
		clearInterval(stormInterval);
		clearTimeout(revealAnyway);
		island.dispose();
		rainfall.dispose();
		skyOpening.dispose();
		skyAll.dispose();
		skyBreath.dispose();
		sacred.dispose();
		embroidery.dispose();
		mourning.dispose();
		wrath.dispose();
		five.dispose();
		treason.dispose();
		contest.dispose();
		compelled.dispose();
		noon.dispose();
		swells.dispose();
		jenna.dispose();
		parting.dispose();
		tsunami.dispose();
		fresh.dispose();
		anchor.dispose();
		forecastCall.dispose();
		sprayBow.dispose();
		ranat.dispose();
		alarm.dispose();
		cyclone.dispose();
		mirror.dispose();
		stilling.dispose();
		rainCut.dispose();
		stopWatching();
		fluid.dispose();
		renderer.setAnimationLoop(null);
		renderer.dispose();
		renderer.domElement.remove();
	};
	if (unmounted) dispose();
});

// (Left part-way through setting up, it finishes and then puts everything away at once.)
let unmounted = false;
onBeforeUnmount(() => {
	unmounted = true;
	dispose?.();
});
</script>

<template>
	<div ref="container" class="fixed inset-0 -z-10" aria-hidden="true">
		<div ref="veil" class="pointer-events-none absolute inset-0 z-10 opacity-0" />
	</div>
	<!-- Client only: the server's clock and time zone differ from the visitor's. -->
	<ClientOnly>
		<div v-if="showColours" class="fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-black/80 px-3 py-2 font-mono text-sm text-white">
			<label v-for="name in COLOUR_NAMES" :key="name" class="flex items-center gap-2">
				<input v-model="colours[name]" type="color" class="h-7 w-9 cursor-pointer border-0 bg-transparent p-0" @input="pickColour" />
				<span>{{ name === "strongest" ? "the strongest's edge" : name }} {{ colours[name] }}</span>
			</label>
		</div>
		<div
			v-if="showControls"
			class="fixed top-4 right-4 z-30 grid grid-cols-[auto_12rem_auto] items-center gap-x-3 gap-y-2 rounded bg-black/50 px-3 py-2 font-mono text-sm text-white"
		>
			<label for="ocean-hour">time</label>
			<input
				id="ocean-hour"
				v-model.number="hour"
				type="range"
				min="0"
				max="24"
				:step="1 / 60"
				@input="followClock = false"
			/>
			<span>
				{{ hourLabel }}
				<button v-if="!followClock" type="button" class="underline" @click="resetToClock">now</button>
			</span>

			<label for="ocean-weather">weather</label>
			<input
				id="ocean-weather"
				v-model.number="weather"
				type="range"
				min="0"
				max="1"
				step="0.001"
				@input="followLive = false"
			/>
			<span>
				{{ Math.round(seaAmount * 100) }}%
				<button v-if="!followLive" type="button" class="underline" @click="followLive = true">live</button>
			</span>

			<label for="ocean-cycle">story</label>
			<input
				id="ocean-cycle"
				v-model.number="cycle"
				type="range"
				min="0"
				:max="STORM_CYCLE_LENGTH"
				step="0.1"
				@input="followStory = true"
			/>
			<span>
				{{ Math.round(cycle) }} s
				<button v-if="!followStory" type="button" class="underline" @click="followStory = true">play</button>
			</span>

			<label for="ocean-weave">weave</label>
			<input
				id="ocean-weave"
				v-model.number="weaveLevel"
				type="range"
				min="0"
				max="1"
				step="0.001"
				@input="followStory = false; weaveByHand = true"
			/>
			<span>{{ Math.round(weaveLevel * 100) }}%</span>

			<label for="ocean-storm">storm</label>
			<input
				id="ocean-storm"
				v-model.number="stormLevel"
				type="range"
				min="0"
				max="1"
				step="0.001"
				@input="followStory = followLive = false"
			/>
			<span>{{ Math.round(stormLevel * 100) }}%</span>

			<label for="ocean-bond">bond</label>
			<input id="ocean-bond" v-model.number="bondLevel" type="range" min="0" max="1" step="0.001" />
			<span>{{ Math.round(bondLevel * 100) }}%</span>

			<div class="col-span-3 flex gap-4">
				<label><input v-model="showFog" type="checkbox" /> fog</label>
				<label><input v-model="showAir" type="checkbox" /> air</label>
				<label><input v-model="showThunder" type="checkbox" /> thunder</label>
			</div>
			<dl v-if="liveFigures.length" class="col-span-3 grid grid-cols-[auto_1fr] gap-x-3 border-t border-white/30 pt-2 text-xs">
				<template v-for="[name, figure] in liveFigures" :key="name">
					<dt>{{ name }}</dt>
					<dd>{{ figure }}</dd>
				</template>
			</dl>
		</div>
		<!-- On an opaque ground, so the text keeps its contrast whatever the sky is doing. -->
		<p v-if="!captionInNavigation" data-nosnippet class="fixed top-0 right-0 z-10 max-w-[60vw] bg-[#041318] px-3 py-2 text-right text-sm text-[#c9f6f3]">
			{{ placeLabel }} · human time {{ timeLabel }}
			<template v-if="live">· waves {{ wavesLabel }} · wind {{ windLabel }}</template>
			<br />
			<a href="https://open-meteo.com/" class="underline">Weather data by Open-Meteo</a><template v-if="route.query.island !== undefined && route.query.island !== 'off'"> · <a href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM" class="underline">Elevation: Copernicus DEM (© DLR, Airbus)</a> · <a href="https://www.gebco.net/" class="underline">Seabed: GEBCO</a></template>
			· Milky Way: NASA/Goddard Space Flight Center Scientific Visualization Studio, ESA/Gaia/DPAC
		</p>
	</ClientOnly>
</template>
