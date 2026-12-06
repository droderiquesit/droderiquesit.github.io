import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';
import type { Article } from '../../core/profile.model';

/** Medium articles. Medium sends no CORS headers, so the feed is read through
 *  rss2json with a timeout; the saved fallback list is shown if that fails. */
@Component({ selector: 'page-writing', imports: [Reveal], templateUrl: './writing.html', styleUrl: './writing.scss' })
export class Writing implements OnInit {
  readonly p = inject(ProfileService).profile;
  readonly items = signal<Article[]>([]);
  readonly state = signal<'loading' | 'live' | 'fallback' | 'none'>('loading');
  readonly handle = computed(() => (this.p().articles?.mediumHandle ?? '').replace(/^@/, ''));
  readonly mediumUrl = computed(() => this.p().links?.medium || (this.handle() ? `https://medium.com/@${this.handle()}` : ''));

  async ngOnInit(): Promise<void> {
    const fallback = (this.p().articles?.fallback ?? []).filter((a) => a.title && /^https?:/.test(a.url));
    this.items.set(fallback);
    if (!this.handle()) { this.state.set(fallback.length ? 'fallback' : 'none'); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 7000);
    try {
      const feed = `https://medium.com/feed/@${this.handle()}`;
      const r = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`, { signal: ctl.signal });
      const d = await r.json();
      if (d?.status !== 'ok' || !Array.isArray(d.items) || !d.items.length) throw new Error('feed empty');
      this.items.set(d.items.map((i: Record<string, string>) => toArticle(i)).filter((a: Article) => a.title && /^https?:/.test(a.url)));
      this.state.set('live');
    } catch {
      this.state.set(fallback.length ? 'fallback' : 'none');
    } finally { clearTimeout(t); }
  }
  /** "2026-09-20" as "Sep 20, 2026"; anything unparseable is shown as given. */
  when(d?: string): string {
    const t = d ? new Date(`${d}T12:00:00Z`) : null;
    return t && !isNaN(t.getTime()) ? t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : d ?? '';
  }
  scroll(dir: number): void {
    const el = document.querySelector<HTMLElement>('.slider');
    el?.scrollBy({ left: dir * (el.clientWidth * 0.85), behavior: 'smooth' });
  }
}

/** One feed item as an Article. Medium's feed carries no thumbnail and puts a
 *  1x1 tracking pixel (medium.com/_/stat) first in the body, so the first
 *  real image is taken and the pixel skipped; without this an article with
 *  no picture rendered a blank frame. The body also opens by repeating the
 *  title, which is cut so the excerpt starts with the article's first line. */
function toArticle(i: Record<string, string>): Article {
  const title = String(i['title'] ?? '').trim();
  const body = String(i['description'] ?? i['content'] ?? '');
  const image = String(i['thumbnail'] ?? '') ||
    ([...body.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]).find((u) => !u.includes('/_/stat')) ?? '');
  let text = body.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '\u2019').replace(/\s+/g, ' ').trim();
  if (title && text.startsWith(title)) text = text.slice(title.length).trim();
  const summary = text.length > 190 ? text.slice(0, 190).replace(/\s+\S*$/, '') + '\u2026' : text;
  return { title, url: String(i['link'] ?? '').replace(/\?source=.*$/, ''), date: String(i['pubDate'] ?? '').slice(0, 10), image, summary };
}
