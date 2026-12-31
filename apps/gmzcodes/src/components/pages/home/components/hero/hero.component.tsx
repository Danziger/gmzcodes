'use client';

import { clsx } from 'clsx';

import { More } from './components/more/more.component';
import { useHeroCanvas } from './hero.hooks';
import styles from './hero.module.scss';
import type { HeroProps } from './hero.types';

import { Content } from '@/components/portfolio/content/content.component';
import { Paint } from '@/components/portfolio/paint/paint.component';

export function Hero({ restRef }: HeroProps) {
  const {
    heroRef,
    isAway,
    hasDrawn,
    isSession,
    showMore,
    resumeDrawing,
    exitSession,
    engageSession,
    onPristineChange,
  } = useHeroCanvas(restRef);

  return (
    <section ref={heroRef} className={styles.root}>
      <Paint
        isActive={!isAway}
        isBlurred={hasDrawn && !isSession}
        isSession={isSession}
        hasDrawn={hasDrawn}
        onPristineChange={onPristineChange}
        onEngageSession={engageSession}
        onExitSession={exitSession}
      />
      <div className={clsx(styles.overlay, { [styles.overlayHidden]: isSession })}>
        <Content />
      </div>
      {isSession ? null : (
        <More
          isAway={isAway}
          hasDrawn={hasDrawn}
          onClick={isAway && hasDrawn ? resumeDrawing : showMore}
        />
      )}
    </section>
  );
}
