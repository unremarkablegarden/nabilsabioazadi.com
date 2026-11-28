// Mirror work of the elements, āyeneh-kāri (the owner, 29 November 2026: "new forms of channelling we haven't seen
// before that are delicate and beautiful like mirror work in Iran, but still flows and threads of the elements"):
// in the Storm for Pardis's quiet hours (storm-for-pardis.ts) every channeller lays two fine threads of her element
// from her palms, out low over the sea and up over a vault that stands on the water ahead of the boat, its axis across
// the view, and down into the sea beyond it. Each thread winds over the vault as a helix, one of each channeller's
// one way and one the other, so that where they cross the threads make a lattice of long diamonds over the whole
// vault, as the ribs of a mirrored iwan do; but each is a thread, a flow, not a drawn figure.
// Along every thread its element is set, as hand-cut glass is set in plaster, in small mirrors: each a little flat
// tile a hand's breadth to a metre long (never under three pixels, so none of them flickers), two to the thread's
// breadth, each tilted a little on its own as hand-set glass is, with a thin seam of plaster between. Each shows what a
// mirror there would: the sky (dark by night, the sky's blue by day, the sea below the horizon), the moon or the sun as
// a hard glint, the stars as fine ones, and the boat's own lamps behind the eye; so as the vault breathes and the
// tilts turn a little, the glints run over it like light over a mirrored ceiling. The silvering is tinted by the
// element: water a cold silver, air white, fire a warm one, akasha a pale gold, earth a bronze. A soft light of its own
// runs along each thread from her palms, as every flow's does, and the vault itself breathes, slowly.
// Laid over fifty seconds from the palms outward, let go over a minute. Nothing jagged: every thread one curve.
import * as THREE from "three";
import { standOf } from "./alarm";
import { lines } from "./embroidery";
import { TEMPERS } from "./psyche";
import { pixelRatio, WEAVE_RENDER_ORDER } from "./weave";

// The minds at the work (all but Leane · Ember, who is dead), two threads each.
const HANDS = Array.from({ length: 15 }, (_, i) => i).filter((i) => i !== 3);
const THREADS = HANDS.length * 2;
// The vault: how far ahead its axis stands (m), its radius (m), how steeply the threads wind over it (the tangent of
// their angle to its arches), and how far across the view the threads' crossings of its crown are spread (m).
const VAULT_AHEAD = 240;
const VAULT_R = 105;
const WIND = 0.85;
const SPREAD = 300;
// Of each thread, the share of its way spent out from her palms to the vault's foot.
const RUN = 0.28;
// The elements: 0 water, 1 air, 2 fire, 3 akasha, 4 earth; by her temper (psyche.ts) and by whose she is.
const ELEMENT_OF = (who: number) => {
	const t = TEMPERS[who]!;
	if (who === 6 || who === 9) return 2;
	if (who === 0 || who === 10) return 4;
	if (who === 8 || who === 12 || who === 13) return 3;
	return t.air > t.water ? 1 : 0;
};

const vertexShader = /* glsl */ `
attribute float aT;
attribute float aSide;
attribute vec2 aCell;
attribute vec4 aSeed;
uniform vec3 uBoat;
uniform vec3 uAhead;
uniform vec3 uAcross;
uniform float uTime;
uniform vec2 uResolution;
// Each thread: her palms; where it crosses the vault's crown (m across), the way it winds (±1), its element, its seed.
uniform vec3 uPalm[ ${THREADS} ];
uniform vec4 uThread[ ${THREADS} ];
// How far the threads are laid out from the palms (0..1), and how strong (0..1).
uniform vec2 uLaid;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vAlong;
varying float vAcross;
varying float vS;
varying float vFacet;
varying float vElement;
varying float vSeed;
varying float vAlpha;
const float PI = 3.14159265;
// A point on the vault, and the way its inner face looks there (towards its axis).
vec3 vaultAt( float u, float phi, out vec3 n ) {
	vec3 c = uBoat + uAhead * ${VAULT_AHEAD.toFixed(1)};
	c.y = 0.0;
	float r = ${VAULT_R.toFixed(1)} * ( 1.0 + 0.018 * sin( uTime * 0.21 ) );
	vec3 radial = - uAhead * cos( phi ) + vec3( 0.0, 1.0, 0.0 ) * sin( phi );
	n = - radial;
	return c + uAcross * u + radial * r;
}
// The thread's helix over the vault, from its near foot (phi near 0) over the crown to its far foot (phi = PI).
vec3 helixAt( vec4 th, float phi, out vec3 n ) {
	float u = th.x + th.y * ${WIND.toFixed(3)} * ${VAULT_R.toFixed(1)} * ( phi - 0.5 * PI );
	return vaultAt( u, phi, n );
}
const float PHI0 = 0.12;
// The thread at s (0..1): out low over the sea from her palms to the vault's near foot, then over the vault.
vec3 threadAt( int k, float s, out vec3 n ) {
	vec4 th = uThread[ k ];
	if ( s < ${RUN.toFixed(3)} ) {
		vec3 nf;
		vec3 a = uPalm[ k ];
		vec3 d = helixAt( th, PHI0, nf );
		vec3 nd;
		vec3 tangent = normalize( helixAt( th, PHI0 + 0.01, nd ) - d );
		float reach = length( d - a );
		vec3 b = a + normalize( vec3( d.x - a.x, 0.0, d.z - a.z ) ) * reach * 0.35;
		b.y = min( a.y, 2.5 );
		vec3 c = d - tangent * reach * 0.35;
		float t = s / ${RUN.toFixed(3)};
		float v = 1.0 - t;
		n = normalize( mix( vec3( 0.0, 1.0, 0.0 ), nf, t * t ) );
		return v * v * v * a + 3.0 * v * v * t * b + 3.0 * v * t * t * c + t * t * t * d;
	}
	float phi = PHI0 + ( PI - PHI0 ) * ( s - ${RUN.toFixed(3)} ) / ${(1 - RUN).toFixed(3)};
	return helixAt( th, phi, n );
}
void main() {
	int k = int( aCell.x + 0.5 );
	float s = aT * uLaid.x;
	vec3 n;
	vec3 here = threadAt( k, s, n );
	vec3 n2;
	vec3 next = threadAt( k, min( s + 0.002, 1.0 ), n2 ) + ( s >= 0.998 ? here - threadAt( k, s - 0.002, n2 ) : vec3( 0.0 ) );
	vec3 along = normalize( next - here + vec3( 1e-4 ) );
	vec3 view = normalize( here - cameraPosition );
	vec3 across_ = normalize( cross( along, view ) + vec3( 1e-5 ) );
	float far = length( here - cameraPosition );
	float pixel = 2.0 * far / ( projectionMatrix[ 1 ][ 1 ] * uResolution.y );
	// A fine thread: hair-fine out of her palms, some seventy centimetres across by the vault, never under two pixels.
	float grow = s < ${RUN.toFixed(3)} ? smoothstep( 0.0, 0.7, s / ${RUN.toFixed(3)} ) : 1.0;
	float w = max( mix( 0.04, 0.7, grow ), 2.0 * pixel );
	vec3 p = here + across_ * aSide * 0.5 * w;
	vWorld = p;
	vNormal = n;
	vAlong = along;
	vAcross = aSide;
	// (Its length so far, in metres, for the mirrors along it: the run and the helix measured as they lie.)
	vS = s * ( 230.0 + ${(Math.PI * VAULT_R * Math.sqrt(1 + WIND * WIND)).toFixed(1)} );
	// Each mirror a hand's breadth to a metre long, and never under three pixels.
	vFacet = max( mix( 0.1, 0.55, grow ), 3.0 * pixel );
	vElement = uThread[ k ].z;
	vSeed = uThread[ k ].w;
	vAlpha = uLaid.y * smoothstep( 0.0, 0.02, aT ) * smoothstep( 1.0, 0.985, aT ) * smoothstep( 4.0, 30.0, far );
	gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
}
`;

const fragmentShader = /* glsl */ `
uniform float uTime;
uniform float uDay;
uniform float uGain;
// The moon's or the sun's way, and how bright it is (0..1); the boat's lamps behind the eye.
uniform vec3 uLight;
uniform float uLightPower;
uniform vec3 uBoat;
uniform float uFlash;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vAlong;
varying float vAcross;
varying float vS;
varying float vFacet;
varying float vElement;
varying float vSeed;
varying float vAlpha;
float mirrorHash( vec2 p ) {
	return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
}
vec3 silvering( float e ) {
	return e < 0.5 ? vec3( 0.82, 0.9, 1.0 ) : e < 1.5 ? vec3( 0.95, 0.96, 1.0 ) : e < 2.5 ? vec3( 1.0, 0.86, 0.68 ) : e < 3.5 ? vec3( 1.0, 0.91, 0.66 ) : vec3( 0.86, 0.76, 0.62 );
}
void main() {
	// Which mirror this is: along the thread and in which of its two rows; and the plaster seams between them.
	float a = vS / vFacet;
	float ia = floor( a );
	float fa = fract( a );
	float row = vAcross > 0.0 ? 1.0 : 0.0;
	float acrossIn = abs( vAcross );
	float seam = smoothstep( 0.0, 0.1, fa ) * smoothstep( 1.0, 0.9, fa ) * smoothstep( 0.02, 0.14, acrossIn ) * ( 1.0 - smoothstep( 0.82, 1.0, acrossIn ) );
	// Each mirror tilted a little on its own, as hand-set glass is, and turning a little as the vault breathes.
	vec2 id = vec2( ia, row + vSeed * 31.0 );
	float h1 = mirrorHash( id );
	float h2 = mirrorHash( id + 17.3 );
	float h3 = mirrorHash( id + 41.9 );
	vec3 side = normalize( cross( vAlong, vNormal ) + vec3( 1e-5 ) );
	vec3 n = normalize( vNormal + side * ( ( h1 - 0.5 ) * 0.7 + 0.04 * sin( uTime * 0.6 + h3 * 6.283 ) ) + vAlong * ( ( h2 - 0.5 ) * 0.7 ) );
	vec3 v = normalize( vWorld - cameraPosition );
	vec3 r = reflect( v, n );
	// What a mirror there sees: the sky (or the sea, below the horizon), the moon or the sun, the stars, the boat's lamps.
	vec3 skyHigh = mix( vec3( 0.002, 0.003, 0.008 ), vec3( 0.22, 0.38, 0.66 ), uDay );
	vec3 skyLow = mix( vec3( 0.01, 0.014, 0.024 ), vec3( 0.62, 0.68, 0.76 ), uDay );
	vec3 seaSeen = mix( vec3( 0.003, 0.005, 0.008 ), vec3( 0.08, 0.12, 0.15 ), uDay );
	vec3 seen = r.y > 0.0 ? mix( skyLow, skyHigh, sqrt( r.y ) ) : seaSeen;
	float toLight = max( dot( r, uLight ), 0.0 );
	seen += vec3( 1.0, 0.97, 0.9 ) * uLightPower * ( 60.0 * pow( toLight, 1400.0 ) + 0.5 * pow( toLight, 40.0 ) );
	vec3 toLamp = normalize( uBoat + vec3( 0.0, -1.0, 0.0 ) - vWorld );
	seen += vec3( 1.0, 0.82, 0.55 ) * ( 1.0 - uDay ) * 6.0 * pow( max( dot( r, toLamp ), 0.0 ), 900.0 );
	if ( r.y > 0.05 ) seen += vec3( 0.85, 0.9, 1.0 ) * ( 1.0 - uDay ) * 1.4 * step( 0.993, mirrorHash( floor( r.xz / ( r.y + 0.3 ) * 160.0 ) ) );
	seen += vec3( 0.8, 0.85, 1.0 ) * uFlash * 2.0;
	vec3 tint = silvering( vElement );
	// The flow's own light, running out along the thread from her palms.
	float flow = 0.5 + 0.5 * sin( vS * 0.045 - uTime * 1.3 + vSeed * 6.283 );
	vec3 own = tint * mix( 0.035, 0.12, uDay ) * ( 0.4 + 0.6 * flow * flow );
	vec3 colour = ( seen * tint * 0.92 ) * seam + own;
	gl_FragColor = vec4( colour * uGain, clamp( vAlpha * mix( 0.35, 1.0, seam ), 0.0, 1.0 ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}
`;

export interface MirrorFrame {
	// 0..1 how far the threads are laid (and held).
	laid: number;
	time: number;
	boat: THREE.Vector3;
	ahead: THREE.Vector2;
	// The moon's or the sun's way, and how bright (0..1).
	light: THREE.Vector3;
	lightPower: number;
	day: number;
	gain: number;
	flash: number;
}

export function createMirror(scene: THREE.Scene, layer: number) {
	const resolution = { value: new THREE.Vector2(1, 1) };
	const uniforms = {
		uBoat: { value: new THREE.Vector3() },
		uAhead: { value: new THREE.Vector3(0, 0, -1) },
		uAcross: { value: new THREE.Vector3(1, 0, 0) },
		uTime: { value: 0 },
		uResolution: resolution,
		uPixelRatio: pixelRatio,
		uPalm: { value: Array.from({ length: THREADS }, () => new THREE.Vector3()) },
		uThread: {
			value: Array.from({ length: THREADS }, (_, k) => {
				const who = HANDS[k >> 1]!;
				const way = k % 2 === 0 ? 1 : -1;
				// (Each channeller's crossings of the crown spread across the view, hers either side of the middle.)
				const slot = (k >> 1) + (way > 0 ? 0 : 0.5);
				const u = -SPREAD + ((slot + 0.5) / HANDS.length) * 2 * SPREAD;
				return new THREE.Vector4(u, way, ELEMENT_OF(who), Math.random());
			}),
		},
		uLaid: { value: new THREE.Vector2(0, 0) },
		uDay: { value: 0 },
		uGain: { value: 1 },
		uLight: { value: new THREE.Vector3(0, 1, 0) },
		uLightPower: { value: 0 },
		uFlash: { value: 0 },
	};
	const mesh = new THREE.Mesh(
		lines(THREADS, 720, (i) => [i, 0]),
		new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
	);
	mesh.frustumCulled = false;
	mesh.renderOrder = WEAVE_RENDER_ORDER + 1;
	mesh.layers.set(layer);
	mesh.visible = false;
	scene.add(mesh);
	const ahead = new THREE.Vector3();
	const across = new THREE.Vector3();

	const update = (frame: MirrorFrame | undefined) => {
		if (!frame || frame.laid <= 0.001) {
			mesh.visible = false;
			return;
		}
		mesh.visible = true;
		ahead.set(frame.ahead.x, 0, frame.ahead.y).normalize();
		across.set(-ahead.z, 0, ahead.x);
		uniforms.uBoat.value.copy(frame.boat);
		uniforms.uAhead.value.copy(ahead);
		uniforms.uAcross.value.copy(across);
		uniforms.uTime.value = frame.time;
		resolution.value.set(window.innerWidth, window.innerHeight);
		HANDS.forEach((who, h) => {
			const palms = standOf(who, frame.boat, ahead, across);
			uniforms.uPalm.value[2 * h]!.copy(palms);
			uniforms.uPalm.value[2 * h + 1]!.copy(palms);
		});
		// (Laid out from the palms over the first of it; at full strength once laid.)
		uniforms.uLaid.value.set(Math.min(1, frame.laid * 1.25), Math.min(1, frame.laid * 1.6));
		uniforms.uDay.value = frame.day;
		uniforms.uGain.value = frame.gain;
		uniforms.uLight.value.copy(frame.light).normalize();
		uniforms.uLightPower.value = frame.lightPower;
		uniforms.uFlash.value = frame.flash;
	};
	const dispose = () => {
		scene.remove(mesh);
		mesh.geometry.dispose();
		(mesh.material as THREE.Material).dispose();
	};
	return { update, dispose, mesh };
}
