'use client';

import { motion, useScroll, useSpring, useTransform } from 'motion/react';

// Fixed topographic backdrop that takes over once the hero scene dissolves.
export function Backdrop() {
	const { scrollY, scrollYProgress } = useScroll();
	const opacity = useTransform(scrollY, (y) => {
		const view = typeof window === 'undefined' ? 1 : window.innerHeight;
		return Math.min(1, Math.max(0, (y - view * 0.95) / (view * 0.55)));
	});
	const drift = useTransform(scrollY, (y) => `50% ${-y * 0.22}px`);
	const marker = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35 });
	const markerTop = useTransform(marker, (p) => `${p * 100}%`);

	return (
		<motion.div
			aria-hidden
			className='pointer-events-none fixed inset-0 z-0'
			style={{ opacity }}>
			<motion.div className='backdrop-contours absolute inset-0' style={{ backgroundPosition: drift }} />
			<div className='backdrop-guide left-[max(0.75rem,calc(50%-36rem))]'>
				<div className='absolute inset-x-0 top-28 bottom-16 hidden lg:block'>
					<motion.svg
						viewBox='0 0 12 10'
						className='absolute -left-1.5 h-2.5 w-3 -translate-y-1/2 text-foreground'
						fill='currentColor'
						style={{ top: markerTop }}>
						<path d='M6 0 12 10H0z' />
					</motion.svg>
				</div>
			</div>
			<div className='backdrop-guide right-[max(0.75rem,calc(50%-36rem))]' />
		</motion.div>
	);
}
