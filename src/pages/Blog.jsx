import React from 'react'
import { Layout } from '../components/Layout.jsx'
import { ButtonLink, Eyebrow, PageHero, Picture, SectionHead, useSite } from '../components/ui.jsx'
import { formatDate, getCluster } from '../content/queries.js'

const BODY_ID = 'article-body'

/**
 * Article HTML. The prerenderer passes `body`; the browser bundle never includes article text,
 * so during hydration the component reuses the HTML already in the page (identical markup, no refetch).
 */
function useArticleHtml(body) {
	if (body != null) return body
	if (typeof document !== 'undefined') return document.getElementById(BODY_ID)?.innerHTML ?? ''
	return ''
}

function PostMeta({ post }) {
	return (
		<p className="post-meta">
			<time dateTime={post.date}>{formatDate(post.date, 'short')}</time>
			{post.updated && post.updated !== post.date && <> · Updated <time dateTime={post.updated}>{formatDate(post.updated, 'short')}</time></>}
			{' · '}{post.readingMinutes} min read
		</p>
	)
}

export function PostCard({ post, headingLevel: H = 'h3' }) {
	const { content } = useSite()
	return (
		<li className="post-card">
			<a className="post-card__link" href={`/blog/${post.slug}/`}>
				{post.image && <div className="post-card__media"><Picture id={post.image} sizes="(max-width: 700px) 100vw, 400px" /></div>}
				<div className="post-card__body">
					<p className="post-card__kicker">{getCluster(content, post.cluster)?.label}</p>
					<H>{post.title}</H>
					<p>{post.description}</p>
					<PostMeta post={post} />
				</div>
			</a>
		</li>
	)
}

export function BlogIndex({ posts, clusters, crumbs }) {
	const active = clusters.filter((c) => posts.some((p) => p.cluster === c.id))
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow="The Elevate Blog" title={<>Local ideas, <em>local know-how.</em></>} intro="Date night ideas, things to do in Destin and on 30A, and practical growth advice for Emerald Coast businesses, written by people who live here." />
			{posts.length === 0 ? (
				<section className="section section--paper"><div className="wrap prose"><p>New articles are on the way. In the meantime, see what is happening at our <a href="/events/">upcoming events</a>.</p></div></section>
			) : (
				<>
					{active.length > 1 && (
						<nav className="blog-topics wrap" aria-label="Blog topics">
							<ul>{active.map((c) => <li key={c.id}><a href={`#${c.id}`}>{c.label}</a></li>)}</ul>
						</nav>
					)}
					{active.map((c, i) => (
						<section key={c.id} id={c.id} className={`section ${i % 2 ? 'section--stone' : 'section--paper'}`} aria-labelledby={`${c.id}-title`}>
							<div className="wrap">
								<SectionHead id={`${c.id}-title`} eyebrow="Topic" title={c.label} intro={c.intro} />
								<ul className="card-grid post-grid">{posts.filter((p) => p.cluster === c.id).map((p) => <PostCard key={p.slug} post={p} />)}</ul>
							</div>
						</section>
					))}
				</>
			)}
		</Layout>
	)
}

export function BlogPost({ post, body, cluster, cta, related, crumbs }) {
	const html = useArticleHtml(body)
	return (
		<Layout>
			<PageHero crumbs={crumbs} eyebrow={cluster?.label ?? 'Blog'} title={post.title} intro={post.description}>
				<PostMeta post={post} />
			</PageHero>
			<article className="section section--paper post" aria-labelledby="page-title">
				<div className="wrap post__layout">
					{post.toc.length > 2 && (
						<nav className="post__toc" aria-label="In this article">
							<p className="post__toc-title">In this article</p>
							<ol>{post.toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ol>
						</nav>
					)}
					<div className="post__main">
						{post.image && <figure className="post__cover"><Picture id={post.image} sizes="(max-width: 900px) 100vw, 760px" priority alt={post.imageAlt ?? undefined} /></figure>}
						<div id={BODY_ID} className="prose post__body" dangerouslySetInnerHTML={{ __html: html }} />
						{cta && (
							<aside className="post-cta" aria-label="Next step">
								<Eyebrow>Elevate Destin</Eyebrow>
								<h2>{cta.title}</h2>
								<p>{cta.text}</p>
								<ButtonLink href={cta.href} data-track={cta.track} data-track-location={`blog_${post.slug}`}>{cta.label}</ButtonLink>
							</aside>
						)}
						{post.sources.length > 0 && (
							<details className="post__sources">
								<summary>Sources{post.factCheckedAt ? `, checked ${formatDate(post.factCheckedAt, 'short')}` : ''}</summary>
								<ul>{post.sources.map((s) => <li key={s}><a href={s} target="_blank" rel="noopener">{s.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></li>)}</ul>
								<p>Hours, prices, and events change. Confirm details with each business before you go.</p>
							</details>
						)}
					</div>
				</div>
			</article>
			{related.length > 0 && (
				<section className="section section--stone" aria-labelledby="related-title">
					<div className="wrap">
						<SectionHead id="related-title" eyebrow="Keep reading" title="More from the blog" />
						<ul className="card-grid post-grid">{related.map((p) => <PostCard key={p.slug} post={p} />)}</ul>
					</div>
				</section>
			)}
		</Layout>
	)
}
