import { Component, inject, signal } from '@angular/core';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';

@Component({ selector: 'page-experience', imports: [Reveal], templateUrl: './experience.html', styleUrl: './experience.scss' })
export class Experience {
  readonly p = inject(ProfileService).profile;
  readonly openIdx = signal<number | null>(0);
  toggle(i: number): void { this.openIdx.update((v) => (v === i ? null : i)); }
  join(...parts: (string | undefined)[]): string { return parts.filter(Boolean).join(', '); }
  dates(j: { start?: string; end?: string }): string { return [j.start, j.end].filter(Boolean).join(' – '); }
}
