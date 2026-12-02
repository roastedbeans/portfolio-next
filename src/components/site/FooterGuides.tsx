'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import { EASE } from '@/lib/motion';

const columns = ['', '', 'hidden md:block', 'hidden md:block', 'hidden md:block', ''];

const horizontal: Variants = {
	hidden: { clipPath: 'inset(0 100% 0 0)' },
	show: {
		clipPath: 'inset(0 0% 0 0)',
		transition: { duration: 1.4, ease: EASE },
	},
};

const vertical: Variants = {
	hidden: { clipPath: 'inset(0 0 100% 0)' },
	show: (i: number) => ({
		clipPath: 'inset(0 0 0% 0)',
		transition: { duration: 1.3, ease: EASE, delay: 0.1 + i * 0.14 },
	}),
};

export function FooterGuides() {
	const reduce = useReducedMotion();

	return (
		<motion.div
			className='pointer-events-none absolute inset-0'
			aria-hidden
			initial={reduce ? false : 'hidden'}
			whileInView='show'
			viewport={{ once: true, amount: 0.15 }}>
			<motion.div
				variants={horizontal}
				className='absolute inset-x-0 top-8 border-t border-dashed border-foreground/30 sm:top-10'
			/>
			<div className='footer-grid absolute inset-0'>
				{columns.map((visibility, i) => (
					<div key={i} className={visibility}>
						{i > 0 && (
							<motion.div
								variants={vertical}
								custom={i}
								className='h-full border-l border-dashed border-foreground/30'
							/>
						)}
					</div>
				))}
			</div>
		</motion.div>
	);
}
