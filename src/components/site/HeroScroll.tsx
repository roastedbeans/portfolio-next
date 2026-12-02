'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
	motion,
	useReducedMotion,
	useScroll,
	useSpring,
	useTransform,
	type MotionValue,
} from 'motion/react';
import { cn } from '@/lib/utils';

const TRAVEL = 4.2;
const FADE_FROM = 2.4;
const FADE_TO = 4.6;

type Range = [number, number];

interface HeroState {
	progress: MotionValue<number>;
	still: boolean;
}

const HeroContext = createContext<HeroState | null>(null);

function useHero() {
	const state = useContext(HeroContext);
	if (!state) throw new Error('Hero parts must be rendered inside HeroScroll');
	return state;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_BITMAP_WIDTH = 4096;

// Draws a layer's SVG into a canvas cropped to the art, so zooming it never re-rasterises vectors.
async function bake(source: HTMLElement, canvas: HTMLCanvasElement) {
	const svg = source.querySelector('svg');
	const art = svg?.firstElementChild;
	if (!svg || !(art instanceof SVGGraphicsElement)) return false;

	const width = source.offsetWidth;
	const height = source.offsetHeight;
	const view = svg.viewBox.baseVal;
	const unit = Math.max(width / view.width, height / view.height);
	const box = art.getBBox();
	const toPx = (y: number) => height - (view.y + view.height - y) * unit;
	const top = Math.max(0, Math.floor(toPx(box.y - 4)));
	const bottom = Math.min(height, Math.ceil(toPx(box.y + box.height + 4)));
	if (!width || bottom <= top) return false;

	const ratio = Math.min(window.devicePixelRatio || 1, 2, MAX_BITMAP_WIDTH / width);
	const clone = svg.cloneNode(true) as SVGSVGElement;
	clone.setAttribute('xmlns', SVG_NS);
	clone.setAttribute('width', String(width * ratio));
	clone.setAttribute('height', String(height * ratio));
	clone.removeAttribute('class');
	for (const [, id] of clone.outerHTML.matchAll(/url\(#([\w-]+)\)/g)) {
		const shared = clone.querySelector(`#${id}`) ? null : document.getElementById(id);
		if (shared) clone.append(shared.cloneNode(true));
	}
	const paper = getComputedStyle(svg).getPropertyValue('--scape-paper').trim();
	const markup = new XMLSerializer()
		.serializeToString(clone)
		.replaceAll('var(--scape-paper)', paper);

	const image = new Image();
	image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
	await image.decode();

	const [originX, originY] = getComputedStyle(source).transformOrigin.split(' ').map(parseFloat);
	canvas.width = Math.round(width * ratio);
	canvas.height = Math.round((bottom - top) * ratio);
	canvas.style.top = `${top}px`;
	canvas.style.height = `${bottom - top}px`;
	canvas.style.transformOrigin = `${originX}px ${originY - top}px`;
	canvas.getContext('2d')?.drawImage(image, 0, -top * ratio, width * ratio, height * ratio);
	return true;
}

const ramp = (value: number, [from, to]: Range) =>
	Math.min(1, Math.max(0, (value - from) / (to - from)));

// Pins the hero for a long scroll and shares that scroll progress with its layers.
export function HeroScroll({ children }: { children: React.ReactNode }) {
	const ref = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ['start start', 'end end'],
	});
	const smooth = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35 });
	const progress = reduce ? scrollYProgress : smooth;

	return (
		<section ref={ref} id='top' className='hero-scroll relative h-[260svh]'>
			<div className='sticky top-0 h-svh overflow-hidden'>
				<HeroContext.Provider value={{ progress, still: Boolean(reduce) }}>
					{children}
				</HeroContext.Provider>
			</div>
		</section>
	);
}

// Scales a scene layer as if the camera were moving toward it, then fades it once it passes.
export function HeroLayer({ depth, children }: { depth: number; children: React.ReactNode }) {
	const { progress, still } = useHero();
	const scale = useTransform(progress, (p) =>
		still ? 1 : Math.min(FADE_TO, depth / Math.max(depth - p * TRAVEL, depth / FADE_TO)),
	);
	const opacity = useTransform(scale, [FADE_FROM, FADE_TO], [1, 0]);
	const visibility = useTransform(scale, (s) => (s >= FADE_TO ? 'hidden' : 'visible'));
	const source = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [baked, setBaked] = useState(false);

	useEffect(() => {
		let run = 0;
		let timer = 0;
		const render = async () => {
			const current = ++run;
			if (!source.current || !canvas.current) return;
			const done = await bake(source.current, canvas.current).catch(() => false);
			if (current === run) setBaked(done);
		};
		const onResize = () => {
			run++;
			setBaked(false);
			window.clearTimeout(timer);
			timer = window.setTimeout(render, 200);
		};
		render();
		window.addEventListener('resize', onResize);
		return () => {
			run++;
			window.clearTimeout(timer);
			window.removeEventListener('resize', onResize);
		};
	}, []);

	return (
		<>
			<motion.div
				ref={source}
				className='hero-layer'
				data-baked={baked || undefined}
				style={{ scale, opacity, visibility }}>
				{children}
			</motion.div>
			<motion.canvas
				ref={canvas}
				className='hero-layer-bitmap'
				style={{ scale, opacity, visibility }}
			/>
		</>
	);
}

export function HeroFade({
	enter,
	exit,
	shift = 40,
	className,
	children,
}: {
	enter?: Range;
	exit?: Range;
	shift?: number;
	className?: string;
	children: React.ReactNode;
}) {
	const { progress, still } = useHero();
	const opacity = useTransform(progress, (p) =>
		Math.min(enter ? ramp(p, enter) : 1, exit ? 1 - ramp(p, exit) : 1),
	);
	const y = useTransform(progress, (p) => {
		if (still) return 0;
		const entering = enter ? (1 - ramp(p, enter)) * shift : 0;
		const exiting = exit ? -ramp(p, exit) * shift : 0;
		return entering + exiting;
	});
	const pointerEvents = useTransform(opacity, (o) => (o < 0.4 ? 'none' : 'auto'));
	const visibility = useTransform(opacity, (o) => (o === 0 ? 'hidden' : 'visible'));

	return (
		<motion.div className={className} style={{ opacity, y, pointerEvents, visibility }}>
			{children}
		</motion.div>
	);
}

export function HeroFog({ range, className }: { range: Range; className?: string }) {
	const { progress } = useHero();
	const opacity = useTransform(progress, range, [0, 1]);

	return (
		<motion.div
			aria-hidden
			className={cn('pointer-events-none absolute inset-0 bg-background', className)}
			style={{ opacity }}
		/>
	);
}
