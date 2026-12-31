'use client';

import { clsx } from 'clsx';
import Image from 'next/image';

import { CopyBeat } from './components/copy-beat/copy-beat.component';
import { CopyPanel } from './components/copy-panel/copy-panel.component';
import { FlightHud } from './components/flight-hud/flight-hud.component';
import {
  ABOUT_SECTION_ID,
  GAME_STEP_ID,
  IDEA_FLIGHT_SECTION_ID,
  IDEA_FLIGHT_TITLE_ID,
  ideaFlightAssets,
  ideaFlightBeats,
  ideaFlightStoryTitle,
} from './idea-flight.constants';
import { useIdeaFlight } from './idea-flight.hooks';
import styles from './idea-flight.module.scss';

export function IdeaFlight() {
  const {
    mode,
    step,
    isPlaying,
    game,
    rootRef,
    stageRef,
    canvasRef,
    logoRef,
    panelRef,
    playRef,
    play,
    restart,
    exit,
    keepReading,
  } = useIdeaFlight();
  const hasStills = mode === 'stills';

  return (
    <section
      ref={rootRef}
      className={clsx(styles.root, hasStills && styles.stills)}
      id={IDEA_FLIGHT_SECTION_ID}
      aria-labelledby={IDEA_FLIGHT_TITLE_ID}
    >
      <div className={styles.track}>
        <div ref={stageRef} className={clsx(styles.stage, isPlaying && styles.playing)}>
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
          />
          {hasStills ? null : (
            <div className={styles.column}>
              <CopyPanel ref={panelRef} step={step} isHidden={isPlaying}>
                {ideaFlightBeats[step].id === GAME_STEP_ID && mode === 'webgl' ? (
                  <button ref={playRef} className={styles.play} type="button" onClick={play}>Fly it</button>
                ) : null}
              </CopyPanel>
              <a className={clsx(styles.skip, isPlaying && styles.skipHidden)} href={`#${ ABOUT_SECTION_ID }`}>
                Skip to CV & About
              </a>
            </div>
          )}
          {isPlaying && game ? (
            <FlightHud game={game} onRestart={restart} onKeepReading={keepReading} onExit={exit} />
          ) : null}
        </div>
      </div>

      <div className={styles.beats}>
        {hasStills ? <h2 className={styles.storyTitle} id={IDEA_FLIGHT_TITLE_ID}>{ideaFlightStoryTitle}</h2> : null}
        {ideaFlightBeats.map((beat) => <CopyBeat key={beat.id} beat={beat} hasStill={hasStills} />)}
      </div>
    </section>
  );
}
