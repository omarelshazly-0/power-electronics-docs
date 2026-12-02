import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useScrollMotion() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const active = new WeakMap<HTMLButtonElement, gsap.core.Timeline>();
    const replay = (event: Event) => {
      const { name: key, button: target } = (event as CustomEvent<{name:string;button:HTMLButtonElement}>).detail;
      const selectors: Record<string, string> = {
        system: '.system-diagram path.solar, .system-diagram path.energy',
        charge: '.charge-section .trace', solar: '.solar-curve .trace',
        inverter: '.spwm .trace', buck: '.usb-section .plot:not(.buck-ripple) .trace', ripple: '.buck-ripple .trace',
        protection: '.protection-input, .protection-output', monitor: '.monitor-flow .trace'
      };
      const paths = gsap.utils.toArray<SVGPathElement>(selectors[key] ?? '').filter(path => root.current?.contains(path));
      if (!paths.length) return;
      active.get(target)?.kill();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      const unit = 0.8;
      paths.forEach(path => {
        gsap.killTweensOf(path);
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });
      const timeline = gsap.timeline({ onComplete: () => target.setAttribute('aria-pressed', 'false') });
      active.set(target, timeline);
      target.setAttribute('aria-pressed', 'true');
      timeline.to(paths, { strokeDashoffset: 0, duration: unit, stagger: unit * 0.22, ease: 'power1.inOut' });
      if (key === 'system') {
        timeline.fromTo('.system-diagram .node', { fill: '#071117' }, { fill: '#102d39', stroke: '#66c8ee', duration: unit * 0.35, stagger: unit * 0.12 }, 0.12);
        const pulse = root.current?.querySelector<SVGCircleElement>('.flow-pulse');
        const connector = paths[2];
        if (pulse && connector) {
          const motion = { progress: 0 }, length = connector.getTotalLength();
          timeline.fromTo(pulse, { opacity: 0 }, { opacity: 1, duration: unit * 0.12 }, 0.2)
            .to(motion, { progress: 1, duration: unit * 0.6, onUpdate: () => { const point = connector.getPointAtLength(length * motion.progress); pulse.setAttribute('cx', String(point.x)); pulse.setAttribute('cy', String(point.y)); } }, 0.32)
            .to(pulse, { opacity: 0, duration: unit * 0.12 });
        }
      }
      if (key === 'charge') {
        gsap.set('.charge-mask-reveal', { attr: { width: 50 } });
        gsap.set('.charge-fill', { scaleX: 0.08, transformOrigin: 'left center' });
        timeline.to('.charge-mask-reveal', { attr: { width: 700 }, duration: unit }, 0)
          .to('.charge-fill', { scaleX: 1, duration: unit }, 0);
      }
      if (key === 'solar') {
        const curve = paths[0], dot = root.current?.querySelector<SVGCircleElement>('.solar-point');
        if (curve && dot) {
          const endX = Number(dot.getAttribute('cx')), len = curve.getTotalLength();
          let lo = 0, hi = len;
          for (let i = 0; i < 25; i++) { const m = (lo + hi) / 2; if (curve.getPointAtLength(m).x < endX) lo = m; else hi = m; }
          const motion = { distance: len };
          dot.setAttribute('cx', '630'); dot.setAttribute('cy', '250');
          timeline.to(motion, { distance: (lo + hi) / 2, duration: unit * 0.55, onUpdate: () => { const p = curve.getPointAtLength(motion.distance); dot.setAttribute('cx', String(p.x)); dot.setAttribute('cy', String(p.y)); } }, unit * 0.45);
        }
      }
      if (key === 'protection') {
        gsap.set('.trip-arm', { attr: { x2: 255, y2: 245 } }); gsap.set('.protection-output', { opacity: 1 }); gsap.set('.trip-warning', { opacity: 0.25 });
        timeline.to('.trip-arm', { attr: { x2: 245, y2: 222 }, duration: unit * 0.45 }, unit * 0.4)
          .to('.protection-output', { opacity: 0.22, duration: unit * 0.35 }, unit * 0.48)
          .to('.trip-warning', { opacity: 1, duration: unit * 0.2 }, unit * 0.42);
      }
      if (key === 'buck' || key === 'ripple') {
        timeline.to('.buck-states > div:nth-child(1)', { borderColor: '#ffd37c', duration: unit * 0.15 }, 0)
          .to('.buck-states > div:nth-child(1)', { borderColor: '#29404a', duration: unit * 0.15 }, unit * 0.25)
          .to('.buck-states > div:nth-child(2)', { borderColor: '#ffd37c', duration: unit * 0.15 }, unit * 0.5)
          .to('.buck-states > div:nth-child(2)', { borderColor: '#29404a', duration: unit * 0.15 }, unit * 0.75);
      }
    };
    root.current?.addEventListener('play-motion', replay);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const solarMarker = root.current?.querySelector<SVGCircleElement>('.solar-point');
      const markerX = solarMarker?.getAttribute('cx'), markerY = solarMarker?.getAttribute('cy');
      const context = gsap.context(() => {
        const draw = (path: SVGPathElement) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        };
        const systemPaths = gsap.utils.toArray<SVGPathElement>('.system-diagram path.solar, .system-diagram path.energy');
        systemPaths.forEach(draw);
        const system = gsap.timeline({ scrollTrigger: { trigger: '.system-figure', start: 'top 82%', end: 'bottom 40%', scrub: 0.7 } });
        const illuminate = (selector: string, at: number) => system.to(selector, { stroke: '#66c8ee', fill: '#102d39', duration: 0.25 }, at);
        system.to(systemPaths.slice(0, 2), { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 0);
        illuminate('.flow-solar .node, .flow-wall .node', 0.1);
        illuminate('.flow-charger .node', 0.7);
        system.to(systemPaths.slice(2, 3), { strokeDashoffset: 0, duration: 0.6, ease: 'none' }, 0.8);
        illuminate('.flow-battery .node', 1.25);
        system.to(systemPaths.slice(3), { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 1.4);
        illuminate('.flow-usb .node, .flow-inverter .node', 1.95);
        const pulse = root.current?.querySelector<SVGCircleElement>('.flow-pulse');
        if (pulse && systemPaths[2]) {
          const connector = systemPaths[2], motion = { progress: 0 }, length = connector.getTotalLength();
          system.to(pulse, { opacity: 1, duration: 0.1 }, 0.86)
            .to(motion, { progress: 1, duration: 0.55, ease: 'none', onUpdate: () => { const point = connector.getPointAtLength(length * motion.progress); pulse.setAttribute('cx', String(point.x)); pulse.setAttribute('cy', String(point.y)); } }, 0.88)
            .to(pulse, { opacity: 0, duration: 0.1 }, 1.42);
        }

        gsap.utils.toArray<HTMLElement>('.ambient').forEach((light, index) => {
          gsap.fromTo(light, { xPercent: index % 2 ? -6 : 6, yPercent: -5, opacity: 0.45 }, { xPercent: index % 2 ? 6 : -6, yPercent: 5, opacity: 0.85, ease: 'none', scrollTrigger: { trigger: light.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
        });
        gsap.utils.toArray<SVGPathElement>('.trace').filter(path => !path.closest('.charge-section, .spwm, .solar-curve, .buck-ripple')).forEach(path => {
          draw(path);
          gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path.closest('svg'), start: 'top 82%', end: 'bottom 38%', scrub: 0.7 } });
        });
        const chargePaths = gsap.utils.toArray<SVGPathElement>('.charge-section .trace');
        chargePaths.forEach(draw);
        const charge = gsap.timeline({ scrollTrigger: { trigger: '.chart-area', start: 'top 80%', end: 'bottom 34%', scrub: 0.7 } });
        charge.to(chargePaths, { strokeDashoffset: 0, duration: 1, ease: 'none' }, 0)
          .fromTo('.charge-fill', { scaleX: 0.08 }, { scaleX: 1, duration: 1, ease: 'none' }, 0)
          .fromTo('.charge-mask-reveal', { attr: { width: 50 } }, { attr: { width: 700 }, duration: 1, ease: 'none' }, 0);

        const curve = root.current?.querySelector<SVGPathElement>('.solar-curve .trace');
        const dot = root.current?.querySelector<SVGCircleElement>('.solar-point');
        if (curve && dot) {
          const targetX = Number(dot.getAttribute('cx')), length = curve.getTotalLength();
          let lo = 0, hi = length;
          for (let i = 0; i < 25; i++) { const middle = (lo + hi) / 2; if (curve.getPointAtLength(middle).x < targetX) lo = middle; else hi = middle; }
          const target = (lo + hi) / 2, travel = { distance: length };
          draw(curve);
          gsap.set(dot, { attr: { cx: 630, cy: 250 } });
          const solar = gsap.timeline({ scrollTrigger: { trigger: '.solar-curve-wrap', start: 'top 84%', end: 'bottom 30%', scrub: 0.7 } });
          solar.to(curve, { strokeDashoffset: 0, duration: 0.65, ease: 'none' }, 0)
            .to(travel, { distance: target, duration: 0.35, ease: 'power1.inOut', onUpdate: () => { const point = curve.getPointAtLength(travel.distance); dot.setAttribute('cx', String(point.x)); dot.setAttribute('cy', String(point.y)); } }, 0.65);
        }
        gsap.utils.toArray<HTMLElement>('.voc-steps > div').forEach((el, i) => gsap.fromTo(el, { borderColor: '#49382f' }, { borderColor: '#c89155', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 55%', scrub: true }, delay: i * 0.03 }));
        const inverterPaths = gsap.utils.toArray<SVGPathElement>('.spwm .trace');
        inverterPaths.forEach(draw);
        const inverterMedia = gsap.matchMedia();
        inverterMedia.add({ wide: '(min-width: 901px)', compact: '(max-width: 900px)' }, mediaContext => {
          const wide = !!mediaContext.conditions?.wide;
          const inverter = gsap.timeline({ scrollTrigger: { trigger: wide ? '.pin-wrap' : '.spwm', start: wide ? 'top 80%' : 'top 90%', end: wide ? 'bottom 40%' : 'bottom 55%', scrub: 0.5 } });
          inverter.to(inverterPaths[0], { strokeDashoffset: 0, duration: 0.35, ease: 'none' })
            .to(inverterPaths[1], { strokeDashoffset: 0, duration: 0.35, ease: 'none' })
            .to(inverterPaths[2], { strokeDashoffset: 0, duration: 0.3, ease: 'none' });
          return () => inverter.kill();
        });
        const ripplePaths = gsap.utils.toArray<SVGPathElement>('.buck-ripple .trace');
        ripplePaths.forEach(draw);
        const buck = gsap.timeline({ scrollTrigger: { trigger: '.buck-states', start: 'top 82%', end: 'bottom 22%', scrub: 0.7 } });
        buck.to(ripplePaths[0], { strokeDashoffset: 0, duration: 1, ease: 'none' }, 0)
          .to(ripplePaths[1], { strokeDashoffset: 0, duration: 1, ease: 'none' }, 0);
        for (let i = 0; i < 6; i++) {
          buck.to(`.buck-states > div:nth-child(${i % 2 + 1})`, { borderColor: '#ffd37c', duration: 0.08 }, i / 6)
            .to(`.buck-states > div:nth-child(${i % 2 + 1})`, { borderColor: '#29404a', duration: 0.08 }, i / 6 + 0.09);
        }
        const trip = gsap.timeline({ scrollTrigger: { trigger: '.protection-visual', start: 'top 75%', end: 'bottom 30%', scrub: 0.7 } });
        trip.to('.trip-arm', { attr: { x2: 245, y2: 222 }, duration: 0.45, ease: 'power1.inOut' }, 0.4)
          .to('.protection-output', { opacity: 0.22, duration: 0.35 }, 0.5)
          .to('.trip-warning', { opacity: 1, duration: 0.2 }, 0.42);
      }, root);
      return () => { context.revert(); if (solarMarker && markerX !== null && markerX !== undefined && markerY !== null && markerY !== undefined) { solarMarker.setAttribute('cx', markerX); solarMarker.setAttribute('cy', markerY); } };
    });
    media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      const pin = ScrollTrigger.create({ trigger: '.pin-wrap', start: 'top top', end: 'bottom bottom', pin: '.pin-visual', pinSpacing: false, invalidateOnRefresh: true });
      return () => pin.kill();
    });
    return () => { root.current?.removeEventListener('play-motion', replay); media.revert(); };
  }, []);
  return root;
}
