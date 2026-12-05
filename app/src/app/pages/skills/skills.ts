import { Component, computed, inject, signal } from '@angular/core';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';

@Component({ selector: 'page-skills', imports: [Reveal], templateUrl: './skills.html', styleUrl: './skills.scss' })
export class Skills {
  readonly p = inject(ProfileService).profile;
  readonly q = signal('');
  readonly ai = computed(() => [...(this.p().aiSkills ?? [])].sort((a, b) => b.level - a.level));
  readonly groups = computed(() => {
    const s = this.q().trim().toLowerCase();
    return (this.p().skills ?? [])
      .map((g) => ({ group: g.group, items: g.items.filter((i) => !s || i.toLowerCase().includes(s) || g.group.toLowerCase().includes(s)) }))
      .filter((g) => g.items.length);
  });
  readonly certs = computed(() => this.p().certifications ?? []);
  join(...parts: (string | undefined)[]): string { return parts.filter(Boolean).join(' · '); }
  onInput(e: Event): void { this.q.set((e.target as HTMLInputElement).value); }
}
