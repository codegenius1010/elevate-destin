// ARCHIVED 2026-12-24. Rendered in PackagePage (src/pages/DateNights.jsx), after the "evening" section.
// `partner` was dn.settings.photographyPartner. Not runnable on its own.

				{pkg.collections && (
					<section className="dn-section dn-section--deep" aria-labelledby="collections-title">
						<div className="wrap">
							<p className="dn-eyebrow">Collections</p>
							<h2 id="collections-title">Choose <em>your collection.</em></h2>
							<div className="dn-packages">
								{pkg.collections.map((c) => (
									<article key={c.id} className={`dn-package${c.recommended ? ' dn-package--featured' : ''}`}>
										{c.recommended && <p className="dn-package__flag">Recommended</p>}
										<h3 className="dn-package__name">{c.name}</h3>
										<p className="dn-package__price"><strong>{money(c.price)}</strong> <span>per couple</span></p>
										<ul className="dn-list">{c.items.map((i) => <li key={i}><Check size={15} aria-hidden="true" />{i}</li>)}</ul>
										<div className="dn-package__actions"><DnButton href={`/date-nights/book/?package=${pkg.id}#priority`} variant={c.recommended ? 'gold' : 'outline'} track="date_night_priority_click" trackPackage={`${pkg.id}:${c.id}`}>Join the Priority List</DnButton></div>
									</article>
								))}
							</div>
							<div className="dn-note">
								<p><strong>How the evening flows.</strong> Your photography session comes first, then the evening slows down for the rest of your Signature Evening. We are finalizing the exact itinerary and timing, and we'll share it before reservations open.</p>
								<p><strong>Consent and privacy.</strong> {pkg.consent} Your images are delivered privately by Second Skin Boudoir and are never shown on this website.</p>
								{partner.url && <p><a className="dn-link" href={partner.couplesUrl ?? partner.url} target="_blank" rel="noopener noreferrer" data-track={EVENTS.SECOND_SKIN_REFERRAL} data-track-location={pkg.id}>Learn about couples boudoir photography with {partner.name}<span className="sr-only"> (opens in a new tab)</span></a></p>}
							</div>
						</div>
					</section>
				)}
