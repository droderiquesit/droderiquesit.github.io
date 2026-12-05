import { Injectable, inject, signal } from '@angular/core';
import { ProfileService } from './profile.service';
import type { Profile } from './profile.model';

export interface ChatTurn { role: 'user' | 'assistant'; text: string; source?: 'claude' | 'profile' }

/** Answers visitor questions. With an API base configured it streams from the
 *  Node service in /server, which asks Claude with the profile as context.
 *  Without one, or when the service fails, it answers from profile.json
 *  directly so the feature never shows a dead end. */
@Injectable({ providedIn: 'root' })
export class AskService {
  private readonly profiles = inject(ProfileService);
  readonly turns = signal<ChatTurn[]>([]);
  readonly busy = signal(false);
  readonly mode = signal<'claude' | 'profile'>('profile');

  get apiBase(): string { return (this.profiles.profile().ai?.apiBase ?? '').replace(/\/$/, ''); }

  reset(): void { this.turns.set([]); }

  async ask(question: string): Promise<void> {
    const q = question.trim().slice(0, 600);
    if (!q || this.busy()) return;
    this.busy.set(true);
    this.turns.update((t) => [...t, { role: 'user', text: q }, { role: 'assistant', text: '' }]);
    try {
      if (this.apiBase) {
        await this.streamRemote(q);
        this.mode.set('claude');
      } else {
        this.setLast(this.localAnswer(q), 'profile');
        this.mode.set('profile');
      }
    } catch {
      this.setLast(this.localAnswer(q), 'profile');
      this.mode.set('profile');
    } finally {
      this.busy.set(false);
    }
  }

  private setLast(text: string, source: ChatTurn['source']): void {
    this.turns.update((t) => { const c = [...t]; c[c.length - 1] = { role: 'assistant', text, source }; return c; });
  }

  private async streamRemote(q: string): Promise<void> {
    const history = this.turns().slice(0, -1).filter((t) => t.text).slice(-10).map((t) => ({ role: t.role, content: t.text }));
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 45_000);
    try {
      const res = await fetch(`${this.apiBase}/api/ask`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        this.setLast(acc, 'claude');
      }
      if (!acc.trim()) throw new Error('empty answer');
    } finally { clearTimeout(timer); }
  }

  /** Keyword retrieval over the profile. Deterministic, offline, honest about
   *  being a lookup rather than a conversation. */
  private localAnswer(q: string): string {
    const p: Profile = this.profiles.profile();
    const s = q.toLowerCase();
    const has = (...w: string[]) => w.some((x) => s.includes(x));
    const lines: string[] = [];

    if (has('observab', 'monitor', 'datadog', 'telemetry', 'reliab', 'sre', 'incident', 'uptime')) {
      lines.push('Observability and reliability:');
      (p.projects ?? []).filter((x) => ['Observability', 'Reliability', 'Platform'].includes(x.kind ?? ''))
        .forEach((x) => lines.push(`• ${x.name}: ${x.outcome ?? x.summary}`));
      const tools = (p.skills ?? []).find((g) => g.group === 'Observability');
      if (tools) lines.push(`• Tools: ${tools.items.join(', ')}`);
    }
    if (has('built', 'project', 'work on', 'portfolio', 'quantum', 'platform', 'result', 'achiev', 'deliver', 'impact')) {
      lines.push('Projects:');
      (p.projects ?? []).slice(0, 5).forEach((x) => lines.push(`• ${x.name}: ${x.outcome ?? x.summary}`));
    }
    if (has('ai', 'llm', 'claude', 'agent', 'machine learning', 'model')) {
      lines.push('AI skills:');
      (p.aiSkills ?? []).forEach((x) => lines.push(`• ${x.name}${x.note ? ' — ' + x.note : ''}`));
    }
    if (has('cert', 'qualif', 'credential', 'course')) {
      lines.push('Certifications:');
      (p.certifications ?? []).forEach((x) => lines.push(`• ${x.name}${x.issuer ? ', ' + x.issuer : ''}${x.year ? ' (' + x.year + ')' : ''}`));
    }
    if (has('experience', 'job', 'role', 'career', 'company', 'harbourvest', 'bose', 'employ', ' do ')) {
      lines.push('Experience:');
      (p.experience ?? []).forEach((x) => lines.push(`• ${x.title}, ${x.company} (${[x.start, x.end].filter(Boolean).join(' – ')}): ${x.summary ?? ''}`));
    }
    if (has('skill', 'stack', 'language', 'rust', 'cloud', 'terraform')) {
      lines.push('Skills:');
      (p.skills ?? []).forEach((g) => lines.push(`• ${g.group}: ${g.items.join(', ')}`));
    }
    if (has('open to', 'hire', 'hiring', 'available', 'looking', 'opportunit', 'contact', 'reach')) {
      lines.push('Open to:');
      (p.openTo ?? []).forEach((x) => lines.push(`• ${x}`));
      if (p.links?.linkedin) lines.push(`Best contact: ${p.links.linkedin}`);
    }
    if (has('educat', 'school', 'university', 'degree', 'study')) {
      lines.push('Education:');
      (p.education ?? []).forEach((x) => lines.push(`• ${[x.degree, x.field].filter(Boolean).join(' ')}, ${x.school}${x.year ? ' (' + x.year + ')' : ''}`));
    }
    if (has('where', 'location', 'based', 'live', 'boston')) lines.push(`Based in ${p.location ?? 'Boston, MA'}.`);
    if (has('who', 'about', 'summary', 'introduce') || !lines.length) {
      lines.unshift(`${p.name} — ${p.headline ?? ''}. ${p.summary ?? ''}`);
    }
    lines.push('', 'Answered from the published profile. Connect the AI service for a conversational answer.');
    return lines.join('\n');
  }
}
