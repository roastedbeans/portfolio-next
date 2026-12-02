import { HeroFade, HeroFog, HeroLayer, HeroScroll } from '@/components/site/HeroScroll';
import { ScapeArt, scapeLayers } from '@/components/site/Landscape';
import { profile } from '@/content/portfolio';
import { HeroIntro } from './HeroIntro';

export function Hero() {
	return (
		<HeroScroll>
			<HeroFade exit={[0.62, 0.96]} shift={0} className='pointer-events-none absolute inset-0'>
				<div className='hero-scene absolute inset-0' aria-hidden>
					{scapeLayers.map((layer) => (
						<HeroLayer key={layer.id} depth={layer.depth}>
							<ScapeArt layer={layer} />
						</HeroLayer>
					))}
				</div>
				<HeroFog
					range={[0.4, 0.78]}
					className='top-auto h-[45%] bg-transparent bg-linear-to-t from-background from-35% to-transparent'
				/>
			</HeroFade>

			<HeroFade
				enter={[0.36, 0.52]}
				shift={36}
				className='absolute inset-x-0 top-0 flex h-[60%] items-center justify-center px-6 pt-20'>
				<div className='w-full max-w-4xl text-center'>
					<p className='label text-muted-foreground'>
						{profile.locations.join('  /  ')}
					</p>
					<dl className='mt-8 grid grid-cols-2 gap-y-10 sm:grid-cols-4'>
						{profile.stats.map((stat) => (
							<div
								key={stat.label}
								className='flex flex-col-reverse items-center border-l border-dashed border-foreground/25 px-4 first:border-l-0 max-sm:odd:border-l-0'>
								<dt className='caption mt-2 text-muted-foreground'>{stat.label}</dt>
								<dd className='mono text-5xl font-medium tracking-tight text-foreground sm:text-6xl'>
									{stat.value}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</HeroFade>

			<HeroFade
				exit={[0.06, 0.26]}
				shift={56}
				className='absolute inset-x-0 top-0 flex h-[60%] items-center justify-center px-6 pt-20'>
				<HeroIntro />
			</HeroFade>

			<HeroFade exit={[0, 0.1]} shift={0} className='absolute inset-0 pointer-events-none'>
				<span className='label absolute top-[16%] left-6 hidden rotate-180 text-muted-foreground [writing-mode:vertical-rl] lg:block'>
					Portfolio / 2026
				</span>
				<span className='label absolute top-[16%] right-6 hidden text-muted-foreground [writing-mode:vertical-rl] lg:block'>
					10.32° N Cebu — 37.57° N Seoul
				</span>
				<div className='absolute inset-x-0 bottom-6 flex justify-center'>
					<div className='label flex items-center gap-3 rounded-full bg-background/85 py-2 pr-5 pl-4 text-foreground backdrop-blur-sm'>
						<span className='relative block h-5 w-px overflow-hidden bg-foreground/15'>
							<span className='hero-cue-line absolute inset-0 bg-foreground' />
						</span>
						Scroll to travel
					</div>
				</div>
			</HeroFade>
		</HeroScroll>
	);
}
