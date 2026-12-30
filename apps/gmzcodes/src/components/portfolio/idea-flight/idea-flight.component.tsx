'use client';

import { clsx } from 'clsx';
import Image from 'next/image';

import { CopyBeat } from './components/copy-beat/copy-beat.component';
import { FlightControls } from './components/flight-controls/flight-controls.component';
import {
  ABOUT_SECTION_ID,
  IDEA_FLIGHT_SECTION_ID,
  ideaFlightAssets,
  ideaFlightBeats,
  ideaFlightIntro,
  ideaFlightStoryTitle,
} from './idea-flight.constants';
import { useIdeaFlight } from './idea-flight.hooks';
import styles from './idea-flight.module.scss';

export function IdeaFlight() {
  const {
    mode,
    isPlaying,
    rootRef,
    stageRef,
    canvasRef,
    logoRef,
    togglePlay,
    releaseControls,
    steer,
  } = useIdeaFlight();

  return (
    <section
      ref={rootRef}
      className={clsx(styles.root, mode === 'stills' && styles.stills)}
      id={IDEA_FLIGHT_SECTION_ID}
      aria-labelledby="idea-flight-title"
    >
      <div className={styles.track}>
        <div ref={stageRef} className={styles.stage}>
          <canvas
            ref={canvasRef}
            className={clsx(styles.canvas, mode === 'webgl' && styles.canvasReady)}
            aria-hidden="true"
          />
          <Image
            ref={logoRef}
            className={clsx(styles.pixelLogo, mode === 'webgl' && styles.pixelLogoReplaced)}
            src={ideaFlightAssets.pixelLogo}
            width={192}
            height={192}
            alt=""
            priority
          />
          {isPlaying ? <FlightControls onSteer={steer} onRelease={releaseControls} /> : null}
        </div>
      </div>

      <div className={styles.content}>
        <a className={styles.skip} href={`#${ ABOUT_SECTION_ID }`}>
          Skip to CV & About
        </a>

        <h2 className={styles.storyTitle} id="idea-flight-title">{ideaFlightStoryTitle}</h2>
        <p className={styles.intro}>{ideaFlightIntro}</p>

        {ideaFlightBeats.map((beat) => (
          <CopyBeat key={beat.id} beat={beat} hasStill={mode === 'stills'}>
            {beat.id === 'iteration' && mode === 'webgl' ? (
              <p className={styles.playWrap}>
                <button className={styles.play} type="button" aria-pressed={isPlaying} onClick={togglePlay}>
                  {isPlaying ? 'Release controls' : 'Fly it'}
                </button>
              </p>
            ) : null}
          </CopyBeat>
        ))}
      </div>
    </section>
  );
}
