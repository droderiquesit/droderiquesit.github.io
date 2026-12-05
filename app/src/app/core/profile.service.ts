import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import type { Profile } from './profile.model';

const EMPTY: Profile = { name: 'David Roderiques' };

/** Loads profile.json once and exposes it as signals. The JSON lives beside the
 *  built site, not inside the bundle, so editing it never needs a rebuild. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  readonly profile = signal<Profile>(EMPTY);
  readonly loaded = signal(false);
  readonly error = signal<string | null>(null);

  /** Action buttons whose link resolves to something clickable. */
  readonly actions = computed<{ label: string; href: string; primary: boolean }[]>(() => {
    const p = this.profile();
    const links = p.links ?? {};
    return (p.actions ?? [])
      .map((a) => ({ label: a.label, href: (a.href ?? (a.requires ? links[a.requires] : '') ?? '').trim(), primary: !!a.primary }))
      .filter((a) => a.label && /^(https?:|mailto:)/i.test(a.href));
  });

  async load(): Promise<void> {
    if (this.loaded()) return;
    try {
      const p = await firstValueFrom(this.http.get<Profile>('profile.json', { headers: { 'Cache-Control': 'no-cache' } }).pipe(timeout(8000)));
      if (!p || typeof p !== 'object' || typeof p.name !== 'string') throw new Error('profile.json is not a profile');
      this.profile.set(p);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
    } finally {
      this.loaded.set(true);
    }
  }
}
