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
  readonly featured = computed(() => (this.p().projects ?? []).find((x) => x.featured) ?? (this.p().projects ?? [])[0]);
  readonly topAi = computed(() => [...(this.p().aiSkills ?? [])].sort((a, b) => b.level - a.level).slice(0, 4));
  readonly links = computed(() => this.p().links ?? {});
}
