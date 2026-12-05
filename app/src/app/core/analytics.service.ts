import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

declare global { interface Window { goatcounter?: { count: (o: { path: string; title?: string; event?: boolean }) => void } } }

/** GoatCounter, loaded only when profile.json names a site code. Counts each
 *  route change as a page view, and named events such as chat questions.
 *  It records referrer, country, browser and screen size. It cannot and does
 *  not identify a visitor. */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly router = inject(Router);
  private ready = false;

  init(code: string | undefined): void {
    const clean = (code ?? '').replace(/[^a-z0-9-]/gi, '');
    if (!clean || this.ready || location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname)) return;
    this.ready = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', `https://${clean}.goatcounter.com/count`);
    s.setAttribute('data-goatcounter-settings', JSON.stringify({ no_onload: true }));
    document.head.append(s);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      window.goatcounter?.count({ path: (e as NavigationEnd).urlAfterRedirects, title: document.title });
    });
    s.addEventListener('load', () => window.goatcounter?.count({ path: location.pathname, title: document.title }));
    // Count clicks on links that leave the site, so the dashboard shows which
    // calls to action people use: "out-linkedin.com", "out-github.com", "mailto".
    document.addEventListener('click', (ev) => {
      const a = (ev.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      if (a.protocol === 'mailto:') { this.event('mailto'); return; }
      if (a.host && a.host !== location.host) this.event(`out-${a.hostname.replace(/^www\./, '')}`);
    }, { capture: true });
  }

  event(name: string): void {
    window.goatcounter?.count({ path: name, title: name, event: true });
  }
}
