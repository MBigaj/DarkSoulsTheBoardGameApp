import { useEffect, useRef, type RefObject } from 'react';
import { preload } from 'react-dom';
import { imageUrl } from '@/shared/lib/card-image';
import { useMediaQuery } from '@/shared/lib/use-media-query';
import { ButtonLink } from '@/shared/ui/Button';
import { StoreImage } from '@/shared/ui/StoreImage';
import { DRAGON } from './content';
import styles from './DragonHero.module.css';

/** `navigator.connection` isn't in TypeScript's DOM types yet (Chromium only). */
type WithConnection = Navigator & { connection?: { saveData?: boolean } };

function saveData(): boolean {
  return (navigator as WithConnection).connection?.saveData === true;
}

/**
 * Home hero (board HomeAbyssMotion): title and actions on the left, the dragon on the right ~66%
 * with fades to the left and bottom. The dragon is a pre-rendered 30 s loop; with reduced motion
 * or Save-Data it's the poster alone and no video element.
 */
export function DragonHero() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const still = reduced || saveData();
  const heroRef = useRef<HTMLElement>(null);
  const poster = imageUrl(DRAGON.poster);
  // The poster is the page's largest paint: fetch it before the CSS and fonts settle.
  if (poster) preload(poster, { as: 'image', fetchPriority: 'high' });

  return (
    <section ref={heroRef} className={styles.hero} aria-labelledby="home-title">
      <div className={styles.art} aria-hidden="true">
        {still ? (
          <StoreImage
            className={styles.media}
            art={DRAGON.poster}
            width={DRAGON.width}
            height={DRAGON.height}
            priority
          />
        ) : (
          <DragonVideo heroRef={heroRef} poster={poster} />
        )}
      </div>
      <span className={styles.aura} aria-hidden="true" />
      <span className={styles.topShade} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.divider} aria-hidden="true">
            <span />
            <span className={styles.diamond} />
            <span />
          </span>
          <h1 id="home-title" className={styles.title}>
            Rest at the bonfire.
            <br />
            Plan the descent.
          </h1>
          <p className={styles.lede}>
            Every card, class and encounter from the three core sets, kept in one ledger.
          </p>
          <div className={styles.actions}>
            <ButtonLink to="/cards" className={styles.primary}>
              Open the archive
            </ButtonLink>
            <ButtonLink to="/forge" variant="ghost" className={styles.ghost}>
              Forge an encounter
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The looping video. Plays only while the hero is on screen and the tab is visible, so it
 * doesn't decode frames nobody sees.
 */
function DragonVideo({
  heroRef,
  poster,
}: {
  heroRef: RefObject<HTMLElement | null>;
  poster: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const hero = heroRef.current;
    if (!video || !hero) return;
    // React sets `muted` as a property, not the attribute browsers check for autoplay; set it
    // here too so play() is always allowed.
    video.muted = true;
    let onScreen = true;
    const update = () => {
      if (onScreen && !document.hidden) {
        // Rejected when the browser blocks autoplay anyway (e.g. low-power mode): the poster stays.
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    };
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry?.isIntersecting ?? true;
            update();
          })
        : null;
    observer?.observe(hero);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [heroRef]);

  const src = imageUrl(DRAGON.video);
  if (!src) return null;
  return (
    <video
      ref={videoRef}
      className={styles.media}
      src={src}
      poster={poster ?? undefined}
      width={DRAGON.width}
      height={DRAGON.height}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      tabIndex={-1}
    />
  );
}
