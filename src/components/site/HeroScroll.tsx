'use client';

import { createContext, useContext, useRef } from 'react';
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
		still ? 1 : depth / Math.max(depth - p * TRAVEL, 0.05),
	);
	const opacity = useTransform(scale, [FADE_FROM, FADE_TO], [1, 0]);
	const visibility = useTransform(scale, (s) => (s >= FADE_TO ? 'hidden' : 'visible'));

	return (
		<motion.div className='hero-layer' style={{ scale, opacity, visibility }}>
			{children}
		</motion.div>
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

	return (
		<motion.div className={className} style={{ opacity, y, pointerEvents }}>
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
