import { Component, ElementRef, afterRenderEffect, computed, inject, model, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AskService } from '../../core/ask.service';
import { ProfileService } from '../../core/profile.service';
import { AnalyticsService } from '../../core/analytics.service';

/** The AI assistant panel. A sheet on phones, a side panel on desktop. */
@Component({
  selector: 'ask-dock',
  imports: [FormsModule],
  templateUrl: './ask-dock.html',
  styleUrl: './ask-dock.scss',
})
export class AskDock {
  readonly open = model(false);
  readonly ask = inject(AskService);
  readonly profiles = inject(ProfileService);
  private readonly analytics = inject(AnalyticsService);
  readonly draft = signal('');
  readonly log = viewChild<ElementRef<HTMLElement>>('log');
  readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');
  readonly name = computed(() => this.profiles.profile().ai?.assistantName ?? 'Ask the assistant');
  readonly suggested = computed(() => this.profiles.profile().ai?.suggested ?? []);
  readonly live = computed(() => !!this.ask.apiBase);

  constructor() {
    afterRenderEffect(() => {
      this.ask.turns();
      const el = this.log()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
      if (this.open()) this.input()?.nativeElement.focus();
    });
  }

  close(): void { this.open.set(false); }
  async send(text = this.draft()): Promise<void> {
    const q = text.trim();
    if (!q) return;
    this.draft.set('');
    this.analytics.event('ask-question');
    await this.ask.ask(q);
  }
  onKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void this.send(); }
    if (e.key === 'Escape') this.close();
  }
}
