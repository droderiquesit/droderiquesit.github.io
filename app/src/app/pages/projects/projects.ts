import { Component, computed, inject, signal } from '@angular/core';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';

@Component({ selector: 'page-projects', imports: [Reveal], templateUrl: './projects.html', styleUrl: './projects.scss' })
export class Projects {
  readonly p = inject(ProfileService).profile;
  readonly filter = signal<string>('All');
  readonly kinds = computed(() => ['All', ...new Set((this.p().projects ?? []).map((x) => x.kind ?? 'Other'))]);
  readonly list = computed(() => (this.p().projects ?? []).filter((x) => this.filter() === 'All' || (x.kind ?? 'Other') === this.filter()));
}
