import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';
import { CountUp } from '../../shared/count-up.directive';

@Component({
  selector: 'page-home',
  imports: [RouterLink, Reveal, CountUp],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly profiles = inject(ProfileService);
  readonly p = this.profiles.profile;
  readonly current = computed(() => (this.p().experience ?? [])[0]);
  readonly selected = computed(() => (this.p().projects ?? []).filter((x) => x.kind !== 'Personal R&D').slice(0, 3));
  readonly ai = computed(() => (this.p().aiSkills ?? []).slice(0, 4));
  readonly links = computed(() => this.p().links ?? {});
}
