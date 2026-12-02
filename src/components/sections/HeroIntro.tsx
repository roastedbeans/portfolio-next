'use client';

import { ArrowDownToLine, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { profile } from '@/content/portfolio';
import { blurRise, fadeRise, staggerContainer } from '@/lib/motion';

export function HeroIntro() {
	const reduce = useReducedMotion();

	return (
		<motion.div
			className='flex max-w-4xl flex-col items-center text-center'
			variants={staggerContainer(0.09, 0.15)}
			initial={reduce ? 'show' : 'hidden'}
			animate='show'>
			<motion.div variants={fadeRise} className='flex items-center gap-3'>
				{profile.available && (
					<span className='relative flex size-2'>
						<span className='absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70' />
						<span className='relative inline-flex size-2 rounded-full bg-primary' />
					</span>
				)}
				<span className='label text-muted-foreground'>{profile.role}</span>
			</motion.div>

			<motion.h1
				variants={blurRise}
				className='mt-6 font-sans text-[clamp(2.75rem,min(10vw,13svh),7rem)] font-light leading-[0.9] tracking-[-0.045em] text-foreground'>
				{profile.shortName}
				<span className='text-muted-foreground'>.</span>
			</motion.h1>

			<motion.p
				variants={fadeRise}
				className='lead mt-6 max-w-xl text-balance text-muted-foreground'>
				{profile.tagline}
			</motion.p>

			<motion.div
				variants={fadeRise}
				className='mt-8 flex flex-wrap items-center justify-center gap-3'>
				<a
					href={profile.linkedin}
					target='_blank'
					rel='noreferrer'
					className='group label inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-background transition hover:opacity-90'>
					Get in touch
					<ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
				</a>
				<a
					href={profile.cv}
					target='_blank'
					rel='noreferrer'
					className='group label inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-background/70 px-6 py-3.5 text-foreground backdrop-blur-sm transition-colors hover:border-foreground/40'>
					Download CV
					<ArrowDownToLine className='size-4 transition-transform group-hover:translate-y-0.5' />
				</a>
			</motion.div>
		</motion.div>
	);
}
