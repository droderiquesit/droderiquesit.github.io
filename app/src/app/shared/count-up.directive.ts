import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/** Animates a number from 0 to its target when it scrolls into view. */
@Directive({ selector: '[countUp]' })
export class CountUp implements OnInit, OnDestroy {
  readonly countUp = input.required<number>();
  readonly suffix = input('');
  readonly prefix = input('');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private io?: IntersectionObserver;
  private raf = 0;
  ngOnInit(): void {
    const n = this.el.nativeElement;
    const target = this.countUp();
    const done = () => { n.textContent = `${this.prefix()}${target}${this.suffix()}`; };
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    n.textContent = `${this.prefix()}0${this.suffix()}`;
    this.io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      this.io?.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1100);
        const e = 1 - Math.pow(1 - k, 3);
        n.textContent = `${this.prefix()}${Math.round(target * e)}${this.suffix()}`;
        if (k < 1) this.raf = requestAnimationFrame(tick); else done();
      };
      this.raf = requestAnimationFrame(tick);
    }, { threshold: 0.2 });
    this.io.observe(n);
    // Safety net: whatever the observer does, the real number shows within 3 s.
    setTimeout(() => { if (n.textContent === `${this.prefix()}0${this.suffix()}` && target !== 0) { this.io?.disconnect(); cancelAnimationFrame(this.raf); done(); } }, 3000);
  }
  ngOnDestroy(): void { this.io?.disconnect(); cancelAnimationFrame(this.raf); }
}
