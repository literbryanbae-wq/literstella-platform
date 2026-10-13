import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './hero-film.css';

export default function HeroFilm({ src = '/navigation-events/first-course-reading-film.mp4', poster = '/navigation-events/first-course-reading-desk.webp' }) {
  const video = useRef(null);
  const frame = useRef(null);
  const [wanted, setWanted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => setWanted(!motion.matches && !navigator.connection?.saveData);
    const visibility = () => setVisible(!document.hidden);
    preference();
    visibility();
    motion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(frame.current);
    return () => {
      motion.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (wanted && !loaded) { setLoaded(true); return; }
    if (wanted && inView && visible) video.current?.play().catch(() => setPlaying(false));
    else video.current?.pause();
  }, [wanted, loaded, inView, visible]);

  const toggle = () => {
    if (playing) { setWanted(false); video.current?.pause(); }
    else {
      setWanted(true);
      if (loaded) video.current?.play().catch(() => setPlaying(false));
    }
  };

  return <>
    <div className="ls-hero-film" ref={frame} aria-hidden="true">
      <img src={poster} alt="" width="1672" height="941" fetchPriority="high" />
      <video ref={video} src={loaded ? src : undefined}
        muted loop playsInline preload="none" tabIndex={-1} className={ready ? 'is-ready' : ''}
        onPlaying={() => { setReady(true); setPlaying(true); }} onPause={() => setPlaying(false)}
        onError={() => { setReady(false); setPlaying(false); setWanted(false); }} />
    </div>
    <button type="button" className="ls-hero-film-control" onClick={toggle}
      aria-label={playing ? '배경 영상 일시정지' : '배경 영상 재생'} title={playing ? '배경 영상 일시정지' : '배경 영상 재생'}>
      {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
    </button>
  </>;
}
