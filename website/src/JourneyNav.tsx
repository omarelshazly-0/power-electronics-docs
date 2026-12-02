import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const chapters = [
  ['overview', '01', 'System'], ['budget', '02', 'Power budget'], ['charging', '03', 'Charging'],
  ['cccv', '04', 'Charge profile'], ['solar', '05', 'Solar & MPPT'], ['usb', '06', 'USB output'],
  ['battery', '07', 'Battery'], ['inverter', '08', 'AC inverter'], ['protection', '09', 'Protection'],
  ['monitoring', '10', 'Monitoring'], ['evidence', '11', 'Validation'], ['documentation', '12', 'Report'],
] as const;

export function JourneyNav() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * .38;
      let current = 0;
      chapters.forEach(([id], index) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = index;
      });
      setActive(current);
      const first = document.getElementById(chapters[0][0]);
      const last = document.getElementById(chapters[chapters.length - 1][0]);
      if (first && last && progress.current) {
        const start = first.getBoundingClientRect().top + window.scrollY;
        const end = last.getBoundingClientRect().top + window.scrollY;
        const amount = Math.max(0, Math.min(1, (window.scrollY + line - start) / Math.max(1, end - start)));
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.set(progress.current, { scaleY: amount });
        else gsap.to(progress.current, { scaleY: amount, duration: .25, overwrite: true, ease: 'power1.out' });
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const bar = progress.current;
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); if (bar) gsap.killTweensOf(bar); };
  }, []);
  return <nav className={`journey-nav${open ? ' is-open' : ''}`} aria-label="Energy journey">
    <button className="journey-toggle" type="button" aria-expanded={open} aria-controls="journey-list" onClick={() => setOpen(!open)}><span className="journey-toggle-index">{chapters[active][1]} / 12</span><span>{chapters[active][2]}</span><span aria-hidden="true">{open ? '−' : '+'}</span></button>
    <div className="journey-panel" id="journey-list">
      <div className="journey-heading"><span>ENERGY JOURNEY</span><span>{chapters[active][1]} / 12</span></div>
      <div className="journey-rail" aria-hidden="true"><span ref={progress}/></div>
      <ol>{chapters.map(([id, number, label], index) => <li key={id}><a href={`#${id}`} aria-current={active === index ? 'location' : undefined} onClick={() => setOpen(false)}><span className="journey-dot" aria-hidden="true"/><span className="journey-number">{number}</span><span className="journey-label">{label}</span></a></li>)}</ol>
    </div>
  </nav>;
}
