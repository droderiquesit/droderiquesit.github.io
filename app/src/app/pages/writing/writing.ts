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
      this.items.set(d.items.map((i: Record<string, string>) => ({
        title: String(i['title'] ?? ''), url: String(i['link'] ?? ''), date: String(i['pubDate'] ?? '').slice(0, 10),
        image: String(i['thumbnail'] ?? '') || (String(i['description'] ?? '').match(/<img[^>]+src="([^"]+)"/)?.[1] ?? ''),
        summary: String(i['description'] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200),
      })).filter((a: Article) => a.title && /^https?:/.test(a.url)));
      this.state.set('live');
    } catch {
      this.state.set(fallback.length ? 'fallback' : 'none');
    } finally { clearTimeout(t); }
  }
  scroll(dir: number): void {
    const el = document.querySelector<HTMLElement>('.slider');
    el?.scrollBy({ left: dir * (el.clientWidth * 0.85), behavior: 'smooth' });
  }
}
