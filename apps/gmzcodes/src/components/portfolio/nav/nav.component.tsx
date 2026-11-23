'use client';

import { useEffect, useRef, useState } from 'react';

import { AudioService } from '@/lib/audio';
import { VibrationService } from '@/lib/vibration';

import { useLinkEffect } from '../link/link.component';
import linkStyles from '../link/link.module.scss';
import styles from './nav.module.scss';

interface NavProps {
  onMagic: () => void;
  onClear: () => void;
  onDownload: () => void;
  onUpload: (file: File) => void;
  onRuler: (open: boolean) => void;
  onMenu: (open: boolean) => void;
}

export function Nav({
  onMagic,
  onClear,
  onDownload,
  onUpload,
  onRuler,
  onMenu,
}: NavProps) {
  const logo = useLinkEffect();
  const github = useLinkEffect();
  const logoRef = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  const [rulerOn, setRulerOn] = useState(false);
  const [vibrationOn, setVibrationOn] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const openRef = useRef(open);

  openRef.current = open;

  useEffect(() => {
    setVibrationOn(VibrationService.enabled);
    setSoundOn(AudioService.enabled);
  }, []);

  const setMenu = (next: boolean) => {
    if (next === openRef.current) return;

    VibrationService.vibrate(100);
    openRef.current = next;
    setOpen(next);
    onMenu(next);
  };

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') {
        setMenu(false);

        return;
      }

      if (event.code !== 'Tab') return;

      const actions = document.querySelectorAll<HTMLElement>('[data-nav-action]');
      const lastAction = actions[actions.length - 1];
      const logoLink = logoRef.current;

      if (event.shiftKey && document.activeElement === logoLink && lastAction) {
        event.preventDefault();
        lastAction.focus();
      } else if (!event.shiftKey && document.activeElement === lastAction && logoLink) {
        event.preventDefault();
        logoLink.focus();
      }
    };

    const onClick = (event: MouseEvent) => {
      const action = (event.target as HTMLElement).closest<HTMLElement>('[data-nav-action]');
      const id = action?.id ?? null;
      const checked = action?.getAttribute('aria-checked');
      const isChecked = checked == null ? null : checked === 'true';

      if (action && isChecked === true) action.setAttribute('aria-checked', 'false');
      if (action && isChecked === false) action.setAttribute('aria-checked', 'true');

      if (isChecked === null || id === 'ruler') setMenu(false);

      if (id === 'clear') onClear();
      if (id === 'download') onDownload();
      if (id === 'ruler') {
        setRulerOn(!isChecked);
        onRuler(!isChecked);
      }
      if (id === 'vibration') {
        if (isChecked) VibrationService.disable();
        else VibrationService.enable();
        setVibrationOn(!isChecked);
      }
      if (id === 'sound') {
        if (isChecked) AudioService.disable();
        else AudioService.enable();
        setSoundOn(!isChecked);
      }

      if (id) VibrationService.vibrate(100);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, [open, onClear, onDownload, onRuler]);

  return (
    <nav className={styles.root}>
      <a
        ref={logoRef}
        className={`${linkStyles.root} ${styles.logoLink}`}
        href="/"
        style={logo.style}
        onMouseEnter={logo.onMouseEnter}
        onMouseLeave={logo.onMouseLeave}
      >
        <img className={styles.logoImg} src="/logo/gmzcodes-t-e-64.png" width="64" height="64" alt="" />
        <span className={`${linkStyles.underline} ${linkStyles.underlineHidden} ${styles.logoUnderline}`}>GMZcodes</span>
        <span className={`${linkStyles.linkEffect} ${styles.logoLinkEffect}`} aria-hidden="true">GMZcodes</span>
      </a>

      <button type="button" className={styles.button} aria-label="Magic Drawing" onClick={onMagic}>
        <img className={styles.buttonIcon} src="/icons/magic-wand-t-e-32.gif" width="32" height="32" alt="" />
      </button>

      <a
        className={styles.button}
        target="_blank"
        rel="noopener"
        href="https://onepagelove.com/gmzcodes"
        aria-label="Visit One Page Love's gmzcodes.com entry"
      >
        <svg viewBox="0 0 46.46 39.33" className={`${styles.buttonIcon} ${styles.onePageLoveSvg}`}>
          <defs>
            <clipPath id="clip-path">
              <path className="cls-1" d="M44.78,14.85,29.18.74v0A14.47,14.47,0,0,0,22.59,6.6h0a.46.46,0,0,0,0,.08s0,0-.05-.08h0c-.55-.95-6-9.9-15.76-5.29C-2.84,5.83-1.65,18,6.8,26.09c7.76,7.42,13.93,12.61,15.73,13.24h0c1.8-.63,8-5.82,15.74-13.24a21.76,21.76,0,0,0,6.5-11.24Z" />
            </clipPath>
          </defs>
          <g>
            <path className="cls-1" d="M44.78,14.85,29.18.74v0A14.47,14.47,0,0,0,22.59,6.6h0a.46.46,0,0,0,0,.08s0,0-.05-.08h0c-.55-.95-6-9.9-15.76-5.29C-2.84,5.83-1.65,18,6.8,26.09c7.76,7.42,13.93,12.61,15.73,13.24h0c1.8-.63,8-5.82,15.74-13.24a21.76,21.76,0,0,0,6.5-11.24Z" />
            <g className="cls-2">
              <path className="cls-3" d="M42.27,17.82c-7.52,0-13.33-5.27-13.33-13.65h2.69A10.66,10.66,0,0,0,42.27,14.82a10.8,10.8,0,0,0,3.27-.52l.92,2.85A13.6,13.6,0,0,1,42.27,17.82Z" />
            </g>
            <path className="cls-4" d="M29.18.74h0A12.7,12.7,0,0,0,28.9,3.3,12.11,12.11,0,0,0,44.78,14.85Z" />
          </g>
        </svg>
      </a>

      <button
        type="button"
        className={`${styles.button} ${styles.menuButton}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="menu"
        aria-label="Actions Menu"
        onClick={(event) => {
          event.stopPropagation();
          setMenu(!open);
        }}
      >
        <div className={`${styles.icon} ${open ? styles.iconClose : ''}`} />
      </button>

      <div id="menu" className={`${styles.menuWrapper} ${open ? styles.menuOpen : ''}`} aria-labelledby="menuButton">
        <div className={styles.menuScroll}>
          <ul className={styles.menu} role="menu">
            <li className={styles.li} role="none">
              <button type="button" className={styles.action} id="clear" data-nav-action="" tabIndex={open ? 0 : -1} role="menuitem">
                <span className={styles.actionTitle}>Clear Canvas</span>
                <span className={styles.actionDescription}>Get rid of your atrocious creation and try again.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <button type="button" className={styles.action} id="download" data-nav-action="" tabIndex={open ? 0 : -1} role="menuitem">
                <span className={styles.actionTitle}>Download Canvas</span>
                <span className={styles.actionDescription}>Get a copy of your masterpiece so that it can live forever.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <label className={styles.action} id="upload" data-nav-action="" tabIndex={open ? 0 : -1}>
                <span className={styles.actionTitle}>Upload Image</span>
                <span className={styles.actionDescription}>Continue you work where you left off.</span>
                <input
                  type="file"
                  className={styles.fileInput}
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];

                    if (file) onUpload(file);
                    event.currentTarget.value = '';
                  }}
                />
              </label>
            </li>
            <li className={styles.li} role="none">
              <button type="button" className={styles.action} role="menuitem" aria-checked={rulerOn} id="ruler" data-nav-action="" tabIndex={open ? 0 : -1}>
                <span className={styles.actionTitle}>Focus Mode</span>
                <span className={styles.actionDescription}>Hide all my personal information and focus on your creation.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <button type="button" className={styles.action} role="menuitem" aria-checked={vibrationOn} id="vibration" data-nav-action="" tabIndex={open ? 0 : -1}>
                <span className={styles.actionTitle}>Vibration</span>
                <span className={styles.actionDescription}>Some additional feedback is always nice.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <button type="button" className={styles.action} role="menuitem" aria-checked={soundOn} id="sound" data-nav-action="" tabIndex={open ? 0 : -1}>
                <span className={styles.actionTitle}>Accessibility Sound</span>
                <span className={styles.actionDescription}>Have you ever heard colors? Try now (better on desktop)!</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <a
                className={`${styles.githubLink} ${linkStyles.root}`}
                data-nav-action=""
                tabIndex={open ? 0 : -1}
                href="https://github.com/Danziger/gmzcodes"
                target="_blank"
                rel="noopener"
                title="Visit GitHub Repo"
                style={github.style}
                onMouseEnter={github.onMouseEnter}
                onMouseLeave={github.onMouseLeave}
              >
                <img className={styles.githubLinkIcon} src="/icons/github-t-e-16.png" width="16" height="16" alt="" />
                <span className={`${linkStyles.underline} ${linkStyles.underlineHidden}`}>GitHub</span>
                <span className={`${linkStyles.linkEffect} ${styles.githubLinkEffect}`} aria-hidden="true">GitHub</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
