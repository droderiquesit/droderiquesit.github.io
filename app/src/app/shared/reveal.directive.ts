import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';

/** Adds .in when the element scrolls into view. Without IntersectionObserver
 *  the element is shown at once, so nothing is ever hidden. */
@Directive({ selector: '[reveal]', host: { class: 'reveal' } })
export class Reveal implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private io?: IntersectionObserver;
  ngOnInit(): void {
    const n = this.el.nativeElement;
    if (!('IntersectionObserver' in window)) { n.classList.add('in'); return; }
    this.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { n.classList.add('in'); this.io?.disconnect(); } }), { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    this.io.observe(n);
  }
  ngOnDestroy(): void { this.io?.disconnect(); }
}
