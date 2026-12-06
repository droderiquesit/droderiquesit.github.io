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
    const fallback = (this.p().articles?.fallback ?? []).filter((a) => a.title && /^https?:/.test(a.url)).map((a) => this.withCover(a));
    this.items.set(fallback);
    if (!this.handle()) { this.state.set(fallback.length ? 'fallback' : 'none'); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 7000);
    try {
      const feed = `https://medium.com/feed/@${this.handle()}`;
      const r = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`, { signal: ctl.signal });
      const d = await r.json();
      if (d?.status !== 'ok' || !Array.isArray(d.items) || !d.items.length) throw new Error('feed empty');
      this.items.set(d.items.map((i: Record<string, unknown>) => this.withCover(toArticle(i))).filter((a: Article) => a.title && /^https?:/.test(a.url)));
      this.state.set('live');
    } catch {
      this.state.set(fallback.length ? 'fallback' : 'none');
    } finally { clearTimeout(t); }
  }
  /** A picture set in profile.json's articles.covers, keyed by the article's
   *  URL, wins over whatever Medium carries; it is how a cover is added
   *  without editing the post on Medium. */
  private withCover(a: Article): Article {
    const own = this.p().articles?.covers?.[a.url];
    return own ? { ...a, image: own } : a;
  }

  /** The topic shown on a generated cover: Medium's own tags first, then the
   *  title, so a post tagged nothing useful still gets a sensible label. */
  topic(a: Article): Topic {
    const t = `${(a.tags ?? []).join(' ')} ${a.title}`.toLowerCase();
    if (/\b(ai|llm|claude|copilot|agents?)\b|machine-learning|artificial/.test(t)) return { label: 'AI', tone: 'ai' };
    if (/platform|kubernetes|cloud|devops|gitops|infrastructure/.test(t)) return { label: 'Platform', tone: 'platform' };
    if (/observab|monitor|reliab|sre|incident/.test(t)) return { label: 'Observability', tone: 'obs' };
    if (/leader|team|hiring|manag|culture/.test(t)) return { label: 'Leadership', tone: 'lead' };
    return { label: 'Engineering', tone: 'eng' };
  }

  /** A signal trace unique to the article, derived from its title, so two
   *  covers on the same topic still differ while each stays the same on
   *  every visit. */
  trace(a: Article): string {
    let h = 2166136261;
    for (const ch of a.title) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0) % 1000) / 1000;
    const pts: string[] = ['0,124'];
    let x = 0;
    while (x < 300) {
      x += 18 + Math.round(rnd() * 26);
      const spike = rnd() < 0.45;
      pts.push(`${x},${spike ? Math.round(52 + rnd() * 60) : 124}`);
      if (spike) { x += 10 + Math.round(rnd() * 10); pts.push(`${x},${Math.round(132 + rnd() * 26)}`); x += 10; pts.push(`${x},124`); }
    }
    pts.push('320,124');
    return pts.join(' ');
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
export interface Topic { label: string; tone: 'ai' | 'platform' | 'obs' | 'lead' | 'eng' }

function toArticle(i: Record<string, unknown>): Article {
  const title = String(i['title'] ?? '').trim();
  const body = String(i['description'] ?? i['content'] ?? '');
  const image = String(i['thumbnail'] ?? '') ||
    ([...body.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]).find((u) => !u.includes('/_/stat')) ?? '');
  let text = body.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '\u2019').replace(/\s+/g, ' ').trim();
  if (title && text.startsWith(title)) text = text.slice(title.length).trim();
  const summary = text.length > 190 ? text.slice(0, 190).replace(/\s+\S*$/, '') + '\u2026' : text;
  const tags = Array.isArray(i['categories']) ? (i['categories'] as unknown[]).map(String) : [];
  return { title, url: String(i['link'] ?? '').replace(/\?source=.*$/, ''), date: String(i['pubDate'] ?? '').slice(0, 10), image, summary, tags };
}
