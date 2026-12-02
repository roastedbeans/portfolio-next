'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

const DRIFT = 0.22;

// Fixed topographic backdrop that takes over once the hero scene dissolves.
export function Backdrop() {
	const frame = useRef<HTMLDivElement>(null);
	const tile = useRef(0);
	const { scrollY, scrollYProgress } = useScroll();
	const opacity = useTransform(scrollY, (y) => {
		const view = typeof window === 'undefined' ? 1 : window.innerHeight;
		return Math.min(1, Math.max(0, (y - view * 0.95) / (view * 0.55)));
	});
	const visibility = useTransform(opacity, (o) => (o === 0 ? 'hidden' : 'visible'));
	const drift = useTransform(scrollY, (y) => (tile.current ? -((y * DRIFT) % tile.current) : 0));
	const marker = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35 });
	const markerY = useTransform(marker, (p) => `${p * 100}%`);

	useEffect(() => {
		const measure = () => {
			const el = frame.current;
			const sheet = el?.firstElementChild;
			if (el && sheet) tile.current = sheet.clientHeight - el.clientHeight;
		};
		measure();
		window.addEventListener('resize', measure);
		return () => window.removeEventListener('resize', measure);
	}, []);

	return (
		<motion.div
			aria-hidden
			className='pointer-events-none fixed inset-0 z-0'
			style={{ opacity, visibility }}>
			<div ref={frame} className='backdrop-contours absolute inset-0 overflow-hidden'>
				<motion.div className='backdrop-contours-sheet' style={{ y: drift }} />
			</div>
			<div className='backdrop-guide left-[max(0.75rem,calc(50%-36rem))]'>
				<motion.div
					className='absolute inset-x-0 top-28 bottom-16 hidden lg:block'
					style={{ y: markerY }}>
					<svg
						viewBox='0 0 12 10'
						className='absolute top-0 -left-1.5 h-2.5 w-3 -translate-y-1/2 text-foreground'
						fill='currentColor'>
						<path d='M6 0 12 10H0z' />
					</svg>
				</motion.div>
			</div>
			<div className='backdrop-guide right-[max(0.75rem,calc(50%-36rem))]' />
		</motion.div>
	);
}
