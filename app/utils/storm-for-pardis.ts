// The Storm for Pardis (the owner, 29 November 2026, the last work of that night): "Have the channellers fight over
// how to weave over the next 48 hours. I want catastrophic storms and lulls and new forms of channelling we haven't
// seen before that are delicate and beautiful like mirror work in Iran, but still flows and threads of the elements.
// They will continue this for a week so better get it right! ... Use the other storms at the same time. Dedicate this
// in the Menu as 'Storm for Pardis'."
//
// A week of it, laid out once from its start as a calendar of episodes, the same for every visitor at the same moment
// (as the real weather is: whoever comes sees what is happening then). Fiercest in its first 48 hours, then more lulls
// and more mirror work, the fighting flaring less often:
//   fight    twelve to thirty minutes: the channellers fight over how to weave. Three of them pull the weather three
//            ways (Siuan's will from the real wind's quarter, Leane's a third of the compass round, Moiraine's a third
//            the other way), each winning for a while in a slow uneven contest: the wind swinging round to whoever is
//            winning and hardening as they pull against each other, squalls passing, a cross swell from the winner's
//            quarter on the sea's own; their weaving restless (OceanBackground.vue).
//   lull     a quarter of an hour to over an hour: the weather as it is, gentled; nobody fighting.
//   mirror   twenty to fifty minutes: the new form, mirror work of the elements (mirror.ts), the weather calmed and
//            cleared so the moon and the sky can be seen in it.
//   amok     the tired ones (channelled-storm.ts amokStorm): their sea run amok, the strongest's brutal storm
//            throwing the boat about, and all of them linked, stilling it.
//   cyclone  twenty-five to forty minutes of the cyclone (cyclone.ts), Laeni's rope out twelve kilometres and every
//            degree permeated, the swells and the wind round the eye;
//   still    and after it two and a half minutes of everyone linked, Siuan leading, stilling it back to the day.
// Every episode's own weather is eased in over its first ninety seconds and out over its last, so that one episode's
// sea becomes the next's without a jump; the cyclone's is held as it was while they still it.
// storm.json "forPardis": { "from": ISO time, "days": 7 }; or ?fight for this visit from now, ?fight=3600 an hour
// in, ?fight=mirror (or fight, lull, amok, cyclone, still) at the start of the first of that kind, ?fight=mirror:600
// ten minutes into it, ?fight=off without it.
import stormSwitch from "~~/storm.json";
import type { SeaConditions } from "./manawatawhi";

export const FOR_PARDIS_WORDS = "Storm for Pardis";
export type Episode = "fight" | "lull" | "mirror" | "amok" | "cyclone" | "still";
export const EPISODES: Episode[] = ["fight", "lull", "mirror", "amok", "cyclone", "still"];
export interface EpisodeNow {
	kind: Episode;
	// Seconds into it, its length, its place in the calendar, its own seed (0..1).
	since: number;
	length: number;
	index: number;
	seed: number;
	// The one before it, and how long that lasted (the stilling holds the cyclone's weather as it ended).
	before?: Episode;
	beforeLength?: number;
	// Whether it falls in the first 48 hours, when they fight hardest.
	fierce: boolean;
}
interface Entry {
	kind: Episode;
	from: number;
	length: number;
	seed: number;
}

const DAY = 86_400;
const AMOK_LENGTH = 250;
const STILL_LENGTH = 150;

// (A small seeded generator, so that the calendar is the same wherever it is worked out.)
function seeded(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// The week laid out from its start: episodes one after another, each leading to the next as a fight does.
export function weekCalendar(seed: number, days = 7): Entry[] {
	const rand = seeded(seed);
	const between = (a: number, b: number) => a + (b - a) * rand();
	const out: Entry[] = [];
	let t = 0;
	let kind: Episode = "fight";
	while (t < days * DAY) {
		const fierce = t < 2 * DAY;
		const minutes =
			kind === "fight" ? between(12, fierce ? 30 : 20) : kind === "lull" ? between(fierce ? 15 : 30, fierce ? 40 : 75) : kind === "mirror" ? between(20, 50) : kind === "cyclone" ? between(25, 40) : 0;
		const length = kind === "amok" ? AMOK_LENGTH : kind === "still" ? STILL_LENGTH : minutes * 60;
		out.push({ kind, from: t, length, seed: rand() });
		t += length;
		const r = rand();
		const was: Episode = kind;
		if (was === "cyclone") kind = "still";
		else if (was === "still" || was === "amok") kind = "lull";
		else if (was === "fight") kind = r < (fierce ? 0.22 : 0.1) ? "amok" : r < (fierce ? 0.36 : 0.16) ? "cyclone" : r < 0.72 ? "lull" : "mirror";
		else if (was === "lull") kind = r < (fierce ? 0.62 : 0.35) ? "fight" : "mirror";
		else kind = r < (fierce ? 0.55 : 0.3) ? "fight" : "lull";
	}
	return out;
}

// The episode at a moment (seconds into the week), or undefined once the week is over.
export function episodeAt(calendar: Entry[], since: number): EpisodeNow | undefined {
	if (since < 0 || calendar.length === 0) return undefined;
	let lo = 0;
	let hi = calendar.length - 1;
	while (lo < hi) {
		const mid = (lo + hi + 1) >> 1;
		if (calendar[mid]!.from <= since) lo = mid;
		else hi = mid - 1;
	}
	const e = calendar[lo]!;
	if (since >= e.from + e.length) return undefined;
	const before = lo > 0 ? calendar[lo - 1] : undefined;
	return { kind: e.kind, since: since - e.from, length: e.length, index: lo, seed: e.seed, before: before?.kind, beforeLength: before?.length, fierce: e.from < 2 * DAY };
}
// Where the first episode of a kind begins (seconds into the week).
export function firstOf(calendar: Entry[], kind: Episode) {
	return calendar.find((e) => e.kind === kind)?.from;
}

// storm.json "forPardis": seconds since it began, while its days last; and its seed.
export function forPardisSince(now: Date) {
	const week = (stormSwitch as { forPardis?: { from: string | null; days?: number } }).forPardis;
	if (!week?.from) return undefined;
	const since = (now.getTime() - new Date(week.from).getTime()) / 1000;
	return since >= 0 && since < (week.days ?? 7) * DAY ? since : undefined;
}
export function forPardisSeed() {
	const week = (stormSwitch as { forPardis?: { from: string | null } }).forPardis;
	return week?.from ? Math.floor(new Date(week.from).getTime() / 60_000) : 112_900;
}
export const forPardisDays = () => (stormSwitch as { forPardis?: { days?: number } }).forPardis?.days ?? 7;

const ease = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
// How far an episode's own weather is in (0..1): eased in over its first ninety seconds and out over its last.
export const episodeIn = (ep: EpisodeNow) => ease(clamp01(ep.since / 90)) * ease(clamp01((ep.length - ep.since) / 90));
const towards = (from: number, to: number, k: number) => from + (to - from) * k;
// The short way round from one direction to another.
const turn = (from: number, to: number, k: number) => (((from + ((((to - from) % 360) + 540) % 360 - 180) * k) % 360) + 360) % 360;

// A lull: the weather as it is, gentled.
export function lullWeather(real: SeaConditions, ep: EpisodeNow): Partial<SeaConditions> {
	const k = episodeIn(ep);
	return {
		windSpeed: towards(real.windSpeed, real.windSpeed * 0.6, k),
		windGusts: towards(real.windGusts, real.windGusts * 0.55, k),
		windWaveHeight: towards(real.windWaveHeight, real.windWaveHeight * 0.6, k),
		precipitation: towards(real.precipitation, real.precipitation * 0.3, k),
	};
}

// Their mirror work: calm and clear, so that the moon and the sky are seen in it.
export function mirrorWeather(real: SeaConditions, ep: EpisodeNow): Partial<SeaConditions> {
	const k = episodeIn(ep);
	return {
		windSpeed: towards(real.windSpeed, Math.min(real.windSpeed, 12), k),
		windGusts: towards(real.windGusts, Math.min(real.windGusts, 18), k),
		windWaveHeight: towards(real.windWaveHeight, Math.min(real.windWaveHeight, 0.3), k),
		swellHeight: towards(real.swellHeight, real.swellHeight * 0.6, k),
		secondSwellHeight: towards(real.secondSwellHeight, real.secondSwellHeight * 0.4, k),
		precipitation: towards(real.precipitation, 0, k),
		cloudLow: towards(real.cloudLow, real.cloudLow * 0.3, k),
		cloudMid: towards(real.cloudMid, real.cloudMid * 0.4, k),
		cloudCover: towards(real.cloudCover, real.cloudCover * 0.45, k),
		visibility: Math.exp(towards(Math.log(Math.max(real.visibility, 1)), Math.log(Math.max(real.visibility, 30_000)), k)),
		humidity: towards(real.humidity, Math.min(real.humidity, 80), k),
	};
}

// A fight: three of them pulling the weather three ways, each winning for a while.
export function fightWeather(real: SeaConditions, ep: EpisodeNow): Partial<SeaConditions> {
	const k = episodeIn(ep);
	const t = ep.since;
	const s = ep.seed * 97;
	// How hard each pulls now (slow, uneven, out of step), and who is winning.
	const pull = [0.5 + 0.5 * Math.sin(t * 0.011 + s), 0.5 + 0.5 * Math.sin(t * 0.017 + 1.7 * s + 2), 0.5 + 0.5 * Math.sin(t * 0.0137 + 2.3 * s + 4)];
	const quarters = [real.windDirection, (real.windDirection + 120) % 360, (real.windDirection + 240) % 360];
	let x = 0;
	let y = 0;
	pull.forEach((p, i) => {
		const w = p ** 4;
		x += w * Math.sin((quarters[i]! * Math.PI) / 180);
		y += w * Math.cos((quarters[i]! * Math.PI) / 180);
	});
	const from = ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360;
	const sorted = [...pull].sort((a, b) => b - a);
	const winner = pull.indexOf(sorted[0]!);
	// (The harder two of them pull against each other, the harder it blows.)
	const against = 1 - (sorted[0]! - sorted[1]!);
	const fierce = ep.fierce ? 1 : 0.65;
	const wind = Math.max(real.windSpeed, (35 + 45 * against) * fierce + 10);
	const squall = Math.max(0, Math.sin(t * 0.045 + s)) ** 3;
	const windSea = 0.045 * wind * (1 + 0.3 * squall);
	return {
		windSpeed: towards(real.windSpeed, wind * (1 + 0.25 * squall), k),
		windGusts: towards(real.windGusts, wind * (1.45 + 0.35 * squall), k),
		windDirection: turn(real.windDirection, from, k),
		windTrend: towards(real.windTrend, 12 * (against - 0.5), k),
		windWaveHeight: towards(real.windWaveHeight, windSea, k),
		windWavePeriod: towards(real.windWavePeriod, 3.3 * Math.sqrt(windSea), k),
		windWaveDirection: turn(real.windWaveDirection, from, k),
		secondSwellHeight: towards(real.secondSwellHeight, Math.max(real.secondSwellHeight, (1.4 + 1.8 * pull[winner]!) * fierce), k),
		secondSwellPeriod: towards(real.secondSwellPeriod, 9.5, k),
		secondSwellDirection: turn(real.secondSwellDirection, quarters[winner]!, k),
		precipitation: towards(real.precipitation, Math.max(real.precipitation, 9 * squall * fierce), k),
		cloudLow: towards(real.cloudLow, Math.max(real.cloudLow, 50 + 45 * squall), k),
		cloudCover: towards(real.cloudCover, Math.max(real.cloudCover, 70 + 25 * squall), k),
		cape: real.cape + (Math.max(real.cape, ep.fierce ? 1600 : 600) - real.cape) * k * squall,
		weatherCode: k > 0.5 && squall > 0.6 ? (ep.fierce ? 95 : 63) : real.weatherCode,
		pressure: towards(real.pressure, real.pressure - 6 - 4 * Math.sin(t * 0.008 + s), k),
		pressureTrend: towards(real.pressureTrend, -2 + 4 * Math.sin(t * 0.008 + s + 1.5), k),
		visibility: Math.exp(towards(Math.log(Math.max(real.visibility, 1)), Math.log(Math.min(real.visibility, 9000 - 5000 * squall)), k)),
	};
}

// 0..1 how restless their weaving is, fighting; and how far they have let their ordinary weaving go for the mirror work.
export const fightUnrest = (ep: EpisodeNow | undefined) => (ep && ep.kind === "fight" ? 0.9 * episodeIn(ep) : 0);
export const mirrorLaid = (ep: EpisodeNow | undefined) => (ep && ep.kind === "mirror" ? ease(clamp01(ep.since / 50)) * ease(clamp01((ep.length - ep.since) / 60)) : 0);
// How far the stilling after the cyclone has gone (0..1).
export const stillAfter = (ep: EpisodeNow | undefined) => (ep && ep.kind === "still" ? ease(clamp01(ep.since / (ep.length - 10))) : undefined);
