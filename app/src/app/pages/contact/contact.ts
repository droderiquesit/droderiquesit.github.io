import { Component, computed, inject } from '@angular/core';
import { ProfileService } from '../../core/profile.service';
import { Reveal } from '../../shared/reveal.directive';

@Component({ selector: 'page-contact', imports: [Reveal], templateUrl: './contact.html', styleUrl: './contact.scss' })
export class Contact {
  readonly profiles = inject(ProfileService);
  readonly p = this.profiles.profile;
  readonly actions = this.profiles.actions;
  readonly interests = computed(() => this.p().interests ?? []);
}
