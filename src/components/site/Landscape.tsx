const W = 1600;
const H = 600;
const PAPER = 'var(--scape-paper)';
const INK = '#2f2f2f';

type Rand = () => number;
type Point = [number, number];

interface MountainConfig {
	cx: number;
	peakY: number;
	baseY: number;
	left: number;
	right: number;
	ink: string;
	density: number;
}

interface TreelineConfig {
	valley: number;
	rise: number;
	center: number;
	tooth: number;
	fill: string;
}

function mulberry32(seed: number): Rand {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const n1 = (value: number) => Math.round(value * 10) / 10;

const toPath = (points: Point[]) =>
	points.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('');

function stroke(x: number, y: number, ux: number, uy: number, turn: number, length: number) {
	const cos = Math.cos(turn);
	const sin = Math.sin(turn);
	const dx = (ux * cos - uy * sin) * length;
	const dy = (ux * sin + uy * cos) * length;
	return `M${n1(x)} ${n1(y)}l${n1(dx)} ${n1(dy)}`;
}

function Mountain({ rand, id, config }: { rand: Rand; id: string; config: MountainConfig }) {
	const { cx, peakY, baseY, left, right, ink, density } = config;
	const height = baseY - peakY;
	const scale = height / 260;
	const steps = Math.max(8, Math.round(height / 13));

	const edge = (half: number, dir: -1 | 1) => {
		const points: Point[] = [];
		const phase = rand() * Math.PI * 2;
		const waves = 2 + rand() * 2.5;
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const shoulder = Math.sin(t * Math.PI * waves + phase) * 0.07 * t;
			const reach = half * (Math.pow(t, 1.3) + shoulder);
			const jitterX = (rand() - 0.5) * half * 0.07 * Math.sqrt(t);
			const jitterY = i === 0 ? 0 : (rand() - 0.5) * 5;
			points.push([cx + dir * (reach + jitterX), peakY + height * t + jitterY]);
		}
		return points;
	};

	const leftEdge = edge(left, -1);
	const rightEdge = edge(right, 1);
	const outline = [...leftEdge].reverse().concat(rightEdge.slice(1));

	const lean = (rand() - 0.35) * right * 0.35;
	const spine: Point[] = [];
	let wander = 0;
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		wander += i === 0 ? 0 : (rand() - 0.5) * 16 * scale;
		spine.push([cx + lean * t + wander, peakY + height * t]);
	}

	const shadeLength = Math.hypot(right, height);
	const shadeX = right / shadeLength;
	const shadeY = height / shadeLength;
	const litLength = Math.hypot(left, height);
	const litX = -left / litLength;
	const litY = height / litLength;

	let shade = '';
	let lit = '';
	let ridges = toPath(spine);

	for (let i = 1; i <= steps; i++) {
		const [sx, sy] = spine[i];
		for (let k = 0; k < 4; k++) {
			shade += stroke(
				sx + rand() * 6,
				sy - rand() * 10,
				shadeX,
				shadeY,
				(rand() - 0.5) * 0.4,
				scale * (16 + rand() * 70),
			);
		}
		if (rand() < 0.5) {
			lit += stroke(sx - rand() * 4, sy, litX, litY, (rand() - 0.5) * 0.5, scale * (8 + rand() * 30));
		}
	}

	const fill = Math.round(height * 1.7 * density);
	for (let k = 0; k < fill; k++) {
		const t = 0.08 + rand() * 0.92;
		const index = Math.min(steps, Math.round(t * steps));
		const y = peakY + height * t;
		const from = spine[index][0];
		const to = rightEdge[index][0];
		shade += stroke(
			from + rand() * (to - from),
			y,
			shadeX,
			shadeY,
			(rand() - 0.5) * 0.5,
			scale * (8 + rand() * 34),
		);
		if (k % 3 === 0) {
			const litFrom = leftEdge[index][0];
			lit += stroke(
				litFrom + rand() * (from - litFrom),
				y,
				litX,
				litY,
				(rand() - 0.5) * 0.6,
				scale * (6 + rand() * 22),
			);
		}
	}

	const branches = Math.round(5 + rand() * 3);
	for (let b = 0; b < branches; b++) {
		const start = spine[1 + Math.floor(rand() * steps * 0.7)];
		const side = rand() < 0.6 ? -1 : 1;
		const half = side < 0 ? left : right;
		const bx = side * half * (0.55 + rand() * 0.5);
		const by = height * (0.5 + rand() * 0.35);
		const norm = Math.hypot(bx, by);
		const length = height * (0.22 + rand() * 0.36);
		const segments = 7;
		const ridge: Point[] = [];
		for (let s = 0; s <= segments; s++) {
			const t = s / segments;
			ridge.push([
				start[0] + (bx / norm) * length * t + (s ? (rand() - 0.5) * 7 * scale : 0),
				start[1] + (by / norm) * length * t + (s ? (rand() - 0.5) * 5 * scale : 0),
			]);
		}
		ridges += toPath(ridge);
		for (let s = 1; s <= segments; s++) {
			for (let k = 0; k < 4; k++) {
				shade += stroke(
					ridge[s][0] + rand() * 4,
					ridge[s][1] - rand() * 6,
					0.42,
					0.9,
					(rand() - 0.5) * 0.5,
					scale * (8 + rand() * 30),
				);
			}
		}
	}

	const silhouette = `${toPath(outline)}Z`;
	const shadeFace = `${toPath(spine.concat([...rightEdge].reverse()))}Z`;

	return (
		<g>
			<clipPath id={id}>
				<path d={silhouette} />
			</clipPath>
			<path d={silhouette} fill={PAPER} />
			<g clipPath={`url(#${id})`} fill='none' stroke={ink} strokeLinecap='round'>
				<path d={shadeFace} fill={ink} stroke='none' opacity={0.07} />
				<path d={lit} strokeWidth={0.7} opacity={0.4} />
				<path d={shade} strokeWidth={0.8} opacity={0.62} />
				<path d={ridges} strokeWidth={1} opacity={0.85} strokeLinejoin='round' />
			</g>
			<path
				d={toPath(outline)}
				fill='none'
				stroke={ink}
				strokeWidth={1.2}
				strokeLinejoin='round'
				strokeLinecap='round'
			/>
		</g>
	);
}

function treeline(rand: Rand, { valley, rise, center, tooth }: TreelineConfig) {
	const phaseA = rand() * Math.PI * 2;
	const phaseB = rand() * Math.PI * 2;
	let d = `M-80 ${H + 60}`;
	let hatch = '';
	let x = -80;
	while (x < W + 80) {
		const spread = Math.abs(x - center) / (W / 2);
		const y =
			valley -
			rise * Math.pow(spread, 1.25) +
			Math.sin(x * 0.011 + phaseA) * rise * 0.09 +
			Math.sin(x * 0.033 + phaseB) * rise * 0.04;
		const width = tooth * (0.5 + rand() * 0.5);
		const tall = tooth * (0.9 + rand() * 1.4);
		d += `L${n1(x)} ${n1(y)}L${n1(x + width / 2)} ${n1(y - tall)}`;
		hatch += `M${n1(x + width / 2)} ${n1(y - tall * 0.6)}v${n1(tall * (1.2 + rand() * 2.4))}`;
		x += width;
	}
	return { d: `${d}L${W + 80} ${H + 60}Z`, hatch };
}

function pine(rand: Rand, x: number, base: number, height: number) {
	const tiers = Math.max(5, Math.min(18, Math.round(height / 13)));
	const top = base - height;
	const half = height * (0.15 + rand() * 0.05);
	const gap = (height * 0.9) / tiers;
	const rightSide: Point[] = [];
	const leftSide: Point[] = [];
	let boughs = '';

	for (let i = 1; i <= tiers; i++) {
		const t = i / tiers;
		const y = top + height * 0.9 * Math.pow(t, 0.92);
		const reach = half * Math.pow(t, 0.8);
		const reachRight = reach * (0.8 + rand() * 0.4);
		const reachLeft = reach * (0.8 + rand() * 0.4);
		rightSide.push([x + reachRight, y + gap * 0.15], [x + reachRight * 0.36, y - gap * 0.3]);
		leftSide.push([x - reachLeft, y + gap * 0.15], [x - reachLeft * 0.36, y - gap * 0.3]);
		boughs += `M${n1(x)} ${n1(y - gap * 0.55)}l${n1(reachRight * 0.7)} ${n1(gap * 0.45)}`;
		boughs += `M${n1(x)} ${n1(y - gap * 0.55)}l${n1(-reachLeft * 0.7)} ${n1(gap * 0.45)}`;
	}

	const trunk = Math.max(1, height * 0.012);
	const silhouette = toPath([
		[x, top],
		...rightSide,
		[x + trunk, top + height * 0.9],
		[x + trunk, base],
		[x - trunk, base],
		[x - trunk, top + height * 0.9],
		...leftSide.reverse(),
	]);

	return { silhouette: `${silhouette}Z`, boughs };
}

function rock(rand: Rand, cx: number, base: number, rx: number, ry: number) {
	const points: Point[] = [];
	const count = 9;
	for (let i = 0; i <= count; i++) {
		const angle = Math.PI * (1 - i / count);
		const wobble = 0.82 + rand() * 0.3;
		points.push([cx + Math.cos(angle) * rx * wobble, base - Math.sin(angle) * ry * wobble]);
	}
	let shade = toPath([
		[cx - rx * 0.2, base - ry * 0.8],
		[cx - rx * 0.02 + rand() * 6, base - ry * 0.42],
		[cx + rx * 0.12, base],
	]);
	for (let k = 0; k < rx * 0.5; k++) {
		const angle = rand() * Math.PI * 0.45;
		const reach = 0.3 + rand() * 0.55;
		shade += stroke(
			cx + Math.cos(angle) * rx * reach,
			base - Math.sin(angle) * ry * reach,
			0.5,
			0.87,
			(rand() - 0.5) * 0.4,
			5 + rand() * 14,
		);
	}
	const outline = `${toPath(points)}L${n1(cx + rx)} ${base + 40}L${n1(cx - rx)} ${base + 40}Z`;
	return { outline, shade };
}

function sun(rand: Rand, cx: number, cy: number, radius: number) {
	let hatch = '';
	let y = cy - radius * 0.55;
	while (y < cy + radius) {
		const dy = y - cy;
		const half = Math.sqrt(radius * radius - dy * dy);
		let x = cx - half + rand() * 8;
		while (x < cx + half - 6) {
			const length = Math.min(cx + half - x, 14 + rand() * 60);
			hatch += `M${n1(x)} ${n1(y)}h${n1(length)}`;
			x += length + 4 + rand() * 12;
		}
		y += 3 + ((cy + radius - y) / radius) * 3.5;
	}
	return hatch;
}

function clouds(rand: Rand) {
	const groups: [number, number, number][] = [
		[250, 96, 210],
		[1330, 64, 250],
		[1020, 196, 120],
		[520, 158, 130],
	];
	let d = '';
	for (const [cx, cy, span] of groups) {
		for (let row = 0; row < 4; row++) {
			const width = span * (0.45 + rand() * 0.55);
			const x = cx - width / 2 + (rand() - 0.5) * span * 0.3;
			d += `M${n1(x)} ${n1(cy + row * 5)}h${n1(width * 0.6)}m${n1(6 + rand() * 10)} 0h${n1(width * 0.3)}`;
		}
	}
	return d;
}

const birds = [
	[575, 212, 1],
	[604, 196, 0.8],
	[636, 220, 0.7],
	[1004, 150, 0.9],
	[1036, 166, 0.7],
]
	.map(([x, y, s]) => `M${x} ${y}q${5 * s} ${-6 * s} ${10 * s} 0q${5 * s} ${-6 * s} ${10 * s} 0`)
	.join('');

const range = (
	peaks: number[][],
	baseY: number,
	ink: string,
	density: number,
): MountainConfig[] =>
	peaks.map(([cx, peakY, left, right]) => ({ cx, peakY, left, right, baseY, ink, density }));

const farRange = range(
	[
		[60, 350, 150, 170],
		[240, 322, 160, 170],
		[470, 338, 150, 150],
		[690, 330, 140, 150],
		[905, 326, 150, 150],
		[1120, 334, 150, 160],
		[1340, 316, 170, 170],
		[1540, 330, 160, 160],
	],
	475,
	'#9a9a97',
	0.4,
);

const backRange = range(
	[
		[590, 292, 160, 170],
		[1010, 296, 160, 170],
		[330, 258, 200, 220],
		[1270, 250, 210, 220],
	],
	492,
	'#5c5c5a',
	0.75,
);

const frontRange = range(
	[
		[500, 232, 190, 220],
		[1105, 238, 200, 190],
		[215, 150, 280, 330],
		[1395, 128, 330, 290],
	],
	505,
	INK,
	1,
);

const forestRows: TreelineConfig[] = [
	{ valley: 482, rise: 44, center: 820, tooth: 5, fill: '#c6c6c3' },
	{ valley: 502, rise: 66, center: 780, tooth: 7, fill: '#a9a9a6' },
	{ valley: 528, rise: 92, center: 810, tooth: 10, fill: '#8b8b88' },
	{ valley: 562, rise: 118, center: 790, tooth: 14, fill: '#6d6d6a' },
];

const treeRows = [
	{ count: 46, base: 604, lift: 40, min: 50, grow: 76, fill: '#555553' },
	{ count: 34, base: 626, lift: 28, min: 66, grow: 110, fill: '#343433' },
];

function treeRow(rand: Rand, row: (typeof treeRows)[number]) {
	let d = '';
	for (let i = 0; i < row.count; i++) {
		const x = -30 + ((i + rand() * 0.9) / row.count) * (W + 60);
		const spread = Math.abs(x - W / 2) / (W / 2);
		const height = (row.min + row.grow * spread) * (0.75 + rand() * 0.5);
		d += pine(rand, x, row.base - row.lift * spread, height).silhouette;
	}
	return d;
}

function foregroundTrees(rand: Rand) {
	const trees: [number, number][] = [
		[-10, 380],
		[92, 330],
		[176, 250],
		[262, 190],
		[1612, 360],
		[1524, 300],
		[1436, 236],
		[1352, 176],
	];
	let silhouettes = '';
	let boughs = '';
	for (const [x, height] of trees) {
		const tree = pine(rand, x + (rand() - 0.5) * 20, 640, height * (0.92 + rand() * 0.16));
		silhouettes += tree.silhouette;
		boughs += tree.boughs;
	}
	return { silhouettes, boughs };
}

function Haze() {
	return <rect x={-80} y={390} width={W + 160} height={130} fill='url(#scape-haze)' />;
}

function Forest({ rows }: { rows: { d: string; hatch: string; fill: string }[] }) {
	return rows.map((row, i) => (
		<g key={i}>
			<path d={row.d} fill={row.fill} />
			<path d={row.hatch} fill='none' stroke={INK} strokeWidth={0.7} opacity={0.3} />
		</g>
	));
}

export interface ScapeLayer {
	id: string;
	depth: number;
	zoom: number;
	rise: number;
	art: React.ReactNode;
}

function buildLayers(): ScapeLayer[] {
	const rand = mulberry32(20261202);
	const mountains = (configs: MountainConfig[], prefix: string) =>
		configs.map((config, i) => (
			<Mountain key={i} rand={rand} id={`scape-${prefix}-${i}`} config={config} />
		));

	const far = mountains(farRange, 'far');
	const back = mountains(backRange, 'back');
	const front = mountains(frontRange, 'front');
	const forest = forestRows.map((row) => ({ ...treeline(rand, row), fill: row.fill }));
	const trees = treeRows.map((row) => treeRow(rand, row));
	const foreground = foregroundTrees(rand);
	const rocks = [
		[250, 606, 62, 40],
		[340, 598, 92, 54],
		[462, 606, 58, 32],
		[1148, 606, 56, 30],
		[1268, 598, 96, 56],
		[1372, 606, 60, 38],
	].map(([cx, base, rx, ry]) => rock(rand, cx, base, rx, ry));
	const sunHatch = sun(rand, 800, 338, 96);
	const cloudLines = clouds(rand);

	return [
		{
			id: 'sky',
			depth: 60,
			zoom: 1,
			rise: 0,
			art: (
				<g fill='none' stroke='#a2a29f' strokeLinecap='round'>
					<circle cx={800} cy={338} r={96} strokeWidth={1} />
					<path d={sunHatch} strokeWidth={0.8} opacity={0.75} />
					<path d={cloudLines} strokeWidth={0.8} opacity={0.6} />
					<path d={birds} stroke='#5c5c5a' strokeWidth={1.2} strokeLinejoin='round' />
				</g>
			),
		},
		{ id: 'far', depth: 16, zoom: 1.05, rise: -1, art: far },
		{
			id: 'back',
			depth: 9,
			zoom: 1.09,
			rise: -1.5,
			art: (
				<>
					<defs>
						<linearGradient id='scape-haze' x1='0' y1='0' x2='0' y2='1'>
							<stop offset='0' style={{ stopColor: PAPER, stopOpacity: 0 }} />
							<stop offset='0.9' style={{ stopColor: PAPER, stopOpacity: 1 }} />
						</linearGradient>
					</defs>
					{back}
					<Haze />
				</>
			),
		},
		{
			id: 'front',
			depth: 6,
			zoom: 1.14,
			rise: -2,
			art: (
				<>
					{front}
					<Haze />
				</>
			),
		},
		{
			id: 'forest-far',
			depth: 4.4,
			zoom: 1.2,
			rise: 0,
			art: (
				<>
					<Forest rows={forest.slice(0, 2)} />
					<path
						d='M668 504Q800 494 944 504Q800 515 668 504Z'
						fill={PAPER}
						stroke='#8b8b88'
						strokeWidth={0.7}
					/>
					<path
						d='M720 502h70m14 0h60M700 505h44m10 0h96m12 0h40M740 508h80m10 0h50'
						fill='none'
						stroke='#8b8b88'
						strokeWidth={0.6}
					/>
				</>
			),
		},
		{
			id: 'forest-near',
			depth: 3.3,
			zoom: 1.27,
			rise: 1,
			art: <Forest rows={forest.slice(2)} />,
		},
		{
			id: 'trees-back',
			depth: 2.6,
			zoom: 1.38,
			rise: 3,
			art: <path d={trees[0]} fill={treeRows[0].fill} />,
		},
		{
			id: 'trees-front',
			depth: 1.9,
			zoom: 1.55,
			rise: 6,
			art: <path d={trees[1]} fill={treeRows[1].fill} />,
		},
		{
			id: 'foreground',
			depth: 1.25,
			zoom: 2.3,
			rise: 22,
			art: (
				<>
					<path d={foreground.silhouettes} fill='#262626' />
					<path
						d={foreground.boughs}
						fill='none'
						stroke={PAPER}
						strokeWidth={1.1}
						strokeLinecap='round'
						opacity={0.2}
					/>
					{rocks.map((item, i) => (
						<g key={i}>
							<path d={item.outline} fill={PAPER} stroke={INK} strokeWidth={1.2} strokeLinejoin='round' />
							<path d={item.shade} fill='none' stroke={INK} strokeWidth={0.8} strokeLinecap='round' opacity={0.6} />
						</g>
					))}
				</>
			),
		},
	];
}

export const scapeLayers = buildLayers();

// Draws one layer of the scene; the hero owns the source art that LandscapeEcho reuses.
export function ScapeArt({ layer }: { layer: ScapeLayer }) {
	return (
		<svg
			viewBox={`0 ${H - 1000} ${W} 1000`}
			preserveAspectRatio='xMidYMax slice'
			className='size-full'>
			<g id={`scape-${layer.id}`}>{layer.art}</g>
		</svg>
	);
}

export function LandscapeEcho({ className }: { className?: string }) {
	return (
		<div className={className} aria-hidden>
			{scapeLayers
				.filter((layer) => layer.id !== 'sky')
				.map((layer) => (
					<svg
						key={layer.id}
						viewBox={`0 0 ${W} ${H}`}
						preserveAspectRatio='xMidYMax slice'
						className='footer-scape-layer'
						style={{ '--zoom': layer.zoom, '--rise': `${layer.rise}%` } as React.CSSProperties}>
						<use href={`#scape-${layer.id}`} />
					</svg>
				))}
		</div>
	);
}
