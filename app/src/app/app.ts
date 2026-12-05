import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProfileService } from './core/profile.service';
import { ThemeService } from './core/theme.service';
import { AnalyticsService } from './core/analytics.service';
import { AskDock } from './shared/ask-dock/ask-dock';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AskDock],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  readonly profiles = inject(ProfileService);
  readonly theme = inject(ThemeService);
  private readonly analytics = inject(AnalyticsService);
  readonly year = new Date().getFullYear();
  readonly askOpen = signal(false);
  readonly nav = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/experience', label: 'Experience', icon: 'work' },
    { path: '/projects', label: 'Projects', icon: 'grid' },
    { path: '/skills', label: 'Skills', icon: 'spark' },
    { path: '/writing', label: 'Writing', icon: 'pen' },
    { path: '/contact', label: 'Contact', icon: 'mail' },
  ];
  readonly links = computed(() => this.profiles.profile().links ?? {});

  async ngOnInit(): Promise<void> {
    await this.profiles.load();
    this.analytics.init(this.profiles.profile().analytics?.goatcounter);
  }
  openAsk(): void { this.askOpen.set(true); this.analytics.event('ask-open'); }
}
