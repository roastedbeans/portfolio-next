import { footerColumns, profile } from '@/content/portfolio';
import { FooterGuides } from './FooterGuides';
import { LandscapeEcho } from './Landscape';
import { ScrollReveal } from './ScrollReveal';

export function Footer() {
	return (
		<footer className='bg-dark p-2 sm:p-3'>
			<div className='footer-card relative isolate overflow-hidden rounded-2xl'>
				<FooterGuides />

				<LandscapeEcho className='absolute inset-x-0 bottom-0 h-[clamp(14rem,37.5vw,36rem)] overflow-hidden' />

				<div className='footer-grid relative gap-y-12 pt-20 pb-[clamp(12rem,30vw,28rem)] sm:pt-24'>
					<ScrollReveal
						variant='heading'
						className='col-start-2 flex flex-col items-center px-4 text-center'>
						<a
							href='#top'
							className='focus-ring flex items-center gap-3 text-foreground transition-opacity hover:opacity-70'>
							<svg viewBox='0 0 44 22' className='h-6 w-auto' fill='currentColor' aria-hidden>
								<path d='M0 0h21L10.5 22z' />
								<path d='M23 22 33.5 0 44 22z' />
							</svg>
							<span className='text-[1.75rem] leading-none font-bold tracking-tight'>
								{profile.shortName}
							</span>
						</a>
						<p className='caption mt-4 max-w-68 text-balance text-muted-foreground'>
							{profile.tagline}
						</p>
						<p className='caption mt-6 text-muted-foreground'>
							© 2026 {profile.shortName}
						</p>
					</ScrollReveal>

					<div className='col-start-2 grid grid-cols-3 md:contents'>
						{footerColumns.map((column, i) => (
							<ScrollReveal key={column.title} delay={180 + i * 130}>
								<nav
									aria-label={column.title}
									className='flex flex-col items-center px-2 text-center'>
									<h2 className='text-base font-medium text-foreground'>
										{column.title}
									</h2>
									<ul className='mt-3 flex flex-col items-center gap-1.5'>
										{column.links.map((link) => (
											<li key={link.label}>
												<a
													href={link.href}
													target={link.external ? '_blank' : undefined}
													rel={link.external ? 'noreferrer' : undefined}
													className='footer-link caption'>
													{link.label}
												</a>
											</li>
										))}
									</ul>
								</nav>
							</ScrollReveal>
						))}
					</div>
				</div>

				<div className='footer-grain pointer-events-none absolute inset-0' aria-hidden />
			</div>
		</footer>
	);
}
