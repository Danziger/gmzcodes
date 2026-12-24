'use client';

import { clsx } from 'clsx';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { useLinkEffect } from '../cyber-link/cyber-link.component';
import linkStyles from '../cyber-link/cyber-link.module.scss';

import { NavNotch } from './components/notch/notch.component';
import styles from './nav.module.scss';
import type { NavNotchBox, NavNotchState, NavProps } from './nav.types';
import {
  NAV_NOTCH_BORDER,
  NAV_NOTCH_BORDER_COLOR,
  NAV_NOTCH_VIEWBOX_WIDTH,
  currentNav,
  notchLean,
} from './nav.utils';

import { Link } from '@/components/common/link/link.component';
import { VibrationService } from '@/lib/vibration';
import { AudioService } from '@/lib/audio';

const ONE_PAGE_LOVE_HEART = 'M44.78,14.85,29.18.74v0A14.47,14.47,0,0,0,22.59,6.6h0a.46.46,0,0,0,0,.08'
  + 's0,0-.05-.08h0c-.55-.95-6-9.9-15.76-5.29C-2.84,5.83-1.65,18,6.8,26.09c7.76,7.42,'
  + '13.93,12.61,15.73,13.24h0c1.8-.63,8-5.82,15.74-13.24a21.76,21.76,0,0,0,6.5-11.24Z';

const ONE_PAGE_LOVE_HIGHLIGHT = 'M42.27,17.82c-7.52,0-13.33-5.27-13.33-13.65h2.69A10.66,10.66,0,0,0,'
  + '42.27,14.82a10.8,10.8,0,0,0,3.27-.52l.92,2.85A13.6,13.6,0,0,1,42.27,17.82Z';

export function Nav({
  onMagic,
  onClear,
  onDownload,
  onUpload,
  onMenu,
}: NavProps) {
  const pathname = usePathname();
  const current = currentNav(pathname);
  const [collapseItems, setCollapseItems] = useState(false);
  const logo = useLinkEffect();
  const github = useLinkEffect();
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const libsRef = useRef<HTMLAnchorElement>(null);
  const blogRef = useRef<HTMLAnchorElement>(null);
  const cvRef = useRef<HTMLAnchorElement>(null);
  const activeXRef = useRef<NavNotchBox | null>(null);
  const lastActiveMove = useRef(0);
  const activeGen = useRef(0);
  const [activeNotch, setActiveNotch] = useState<NavNotchState | null>(null);
  const [open, setOpen] = useState(false);
  const vibrationOn = useSyncExternalStore(
    VibrationService.subscribe,
    () => VibrationService.enabled,
    () => false,
  );
  const soundOn = useSyncExternalStore(
    AudioService.subscribe,
    () => AudioService.enabled,
    () => false,
  );
  const openRef = useRef(open);

  const setMenu = useCallback((next: boolean) => {
    if (next === openRef.current) return;

    VibrationService.vibrate(100);
    openRef.current = next;
    setOpen(next);
    onMenu?.(next);
  }, [onMenu]);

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

      if (isChecked === null) setMenu(false);

      if (id === 'clear') onClear?.();
      if (id === 'download') onDownload?.();
      if (id === 'vibration') {
        if (isChecked) VibrationService.disable();
        else VibrationService.enable();
      }
      if (id === 'sound') {
        if (isChecked) AudioService.disable();
        else AudioService.enable();
      }

      if (id) VibrationService.vibrate(100);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClick);
    };
  }, [open, onClear, onDownload, setMenu]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const item = current === 'home' ? logoRef.current
      : current === 'libs' ? libsRef.current
        : current === 'blog' ? blogRef.current
          : current === 'cv' ? cvRef.current
            : null;

    if (!nav) return undefined;

    const measure = () => {
      if (!item) {
        activeXRef.current = null;
        setActiveNotch(null);

        return;
      }

      const nextX = item.offsetLeft + (item.offsetWidth - NAV_NOTCH_VIEWBOX_WIDTH) / 2;
      const width = NAV_NOTCH_VIEWBOX_WIDTH;
      const prev = activeXRef.current;

      if (prev && prev.x === nextX && prev.width === width) return;

      activeXRef.current = { x: nextX, width };
      const now = performance.now();
      const rapid = prev != null && lastActiveMove.current !== 0 && now - lastActiveMove.current < 80;

      if (prev != null && prev.x !== nextX) lastActiveMove.current = now;

      const lean = prev == null || rapid ? 0 : notchLean(prev.x, nextX);
      const generation = ++activeGen.current;

      if (lean === 0 || prev == null) {
        setActiveNotch({
          x: nextX, width, lean: 0, instant: true,
        });

        return;
      }

      setActiveNotch({
        x: prev.x, width, lean, instant: true,
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (generation !== activeGen.current) return;

          setActiveNotch({
            x: nextX, width, lean: 0, instant: false,
          });
        });
      });
    };

    measure();
    const observer = new ResizeObserver(measure);

    observer.observe(nav);
    if (item) observer.observe(item);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [current, collapseItems]);

  return (
    <nav ref={navRef} className={styles.root}>
      <Link
        ref={logoRef}
        className={clsx(linkStyles.root, styles.item, styles.logoLink)}
        href="/"
        aria-current={current === 'home' ? 'page' : undefined}
        style={logo.style}
        onMouseEnter={logo.onMouseEnter}
        onMouseLeave={logo.onMouseLeave}
      >
        <Image
          className={styles.logoImg}
          src="/logo/gmzcodes-t-e-64.png"
          width={32}
          height={32}
          alt=""
          style={{ width: 32, height: 32 }}
        />
        <span className={clsx(linkStyles.underline, linkStyles.underlineHidden, styles.logoUnderline)}>GMZcodes</span>
        <span className={clsx(linkStyles.linkEffect, styles.logoLinkEffect)} aria-hidden="true">GMZcodes</span>
      </Link>

      { collapseItems ? (<>
        <button
          type="button"
          className={styles.item}
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls="menu"
          aria-label="Actions Menu"
          onClick={(event) => {
            event.stopPropagation();
            setMenu(!open);
          }}
        >
          <div className={clsx(styles.hamburgerIconWrapper)}>
            <div className={clsx(styles.hamburgerIcon, { [styles.hamburgerCloseIcon]: open })} />
          </div>
        </button>
      </>) : (<>
        <Link
          ref={libsRef}
          className={clsx(linkStyles.root, styles.item)}
          href="/libs"
          aria-current={current === 'libs' ? 'page' : undefined}
        >
          Libs
        </Link>

        <Link
          ref={blogRef}
          className={clsx(linkStyles.root, styles.item)}
          href="/blog"
          aria-current={current === 'blog' ? 'page' : undefined}
        >
          Blog
        </Link>

        <Link
          ref={cvRef}
          className={clsx(linkStyles.root, styles.item)}
          href="/libs"
          aria-current={current === 'cv' ? 'page' : undefined}
        >
          CV
        </Link>
      </>) } 

      { /*  
      <button type="button" className={styles.button} aria-label="Magic Drawing" onClick={onMagic}>
        <Image
          className={styles.buttonIcon}
          src="/icons/magic-wand-t-e-32.gif"
          width={24}
          height={24}
          alt=""
          unoptimized
          style={{ width: 24, height: 24 }}
        />
      </button>

      <Link
        className={styles.button}
        href="https://onepagelove.com/gmzcodes"
        aria-label="Visit One Page Love's gmzcodes.com entry"
      >
        <svg viewBox="0 0 46.46 39.33" className={clsx(styles.buttonIcon, styles.onePageLoveSvg)}>
          <defs>
            <clipPath id="clip-path">
              <path className={styles.cls1} d={ONE_PAGE_LOVE_HEART} />
            </clipPath>
          </defs>
          <g>
            <path className={styles.cls1} d={ONE_PAGE_LOVE_HEART} />
            <g className={styles.cls2}>
              <path className={styles.cls3} d={ONE_PAGE_LOVE_HIGHLIGHT} />
            </g>
            <path className={styles.cls4} d="M29.18.74h0A12.7,12.7,0,0,0,28.9,3.3,12.11,12.11,0,0,0,44.78,14.85Z" />
          </g>
        </svg>
      </Link>
      */ }

      <div id="menu" className={clsx(styles.menuWrapper, open && styles.menuOpen)} aria-labelledby="menuButton">
        <div className={styles.menuScroll}>
          <ul className={styles.menu} role="menu">
            <li className={styles.li} role="none">
              <button
                type="button"
                className={styles.action}
                id="clear"
                data-nav-action=""
                tabIndex={open ? 0 : -1}
                role="menuitem"
              >
                <span className={styles.actionTitle}>Clear Canvas</span>
                <span className={styles.actionDescription}>Get rid of your atrocious creation and try again.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <button
                type="button"
                className={styles.action}
                id="download"
                data-nav-action=""
                tabIndex={open ? 0 : -1}
                role="menuitem"
              >
                <span className={styles.actionTitle}>Download Canvas</span>
                <span className={styles.actionDescription}>
                  Get a copy of your masterpiece so that it can live forever.
                </span>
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

                    if (file) onUpload?.(file);
                    event.currentTarget.value = '';
                  }}
                />
              </label>
            </li>
            <li className={styles.li} role="none">
              <button
                type="button"
                className={styles.action}
                role="menuitemcheckbox"
                aria-checked={vibrationOn}
                id="vibration"
                data-nav-action=""
                tabIndex={open ? 0 : -1}
              >
                <span className={styles.actionTitle}>Vibration</span>
                <span className={styles.actionDescription}>Some additional feedback is always nice.</span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <button
                type="button"
                className={styles.action}
                role="menuitemcheckbox"
                aria-checked={soundOn}
                id="sound"
                data-nav-action=""
                tabIndex={open ? 0 : -1}
              >
                <span className={styles.actionTitle}>Accessibility Sound</span>
                <span className={styles.actionDescription}>
                  Have you ever heard colors? Try now (better on desktop)!
                </span>
              </button>
            </li>
            <li className={styles.li} role="none">
              <Link
                className={clsx(styles.githubLink, linkStyles.root)}
                data-nav-action=""
                tabIndex={open ? 0 : -1}
                href="https://github.com/Danziger/gmzcodes"
                title="Visit GitHub Repo"
                style={github.style}
                onMouseEnter={github.onMouseEnter}
                onMouseLeave={github.onMouseLeave}
              >
                <Image
                  className={styles.githubLinkIcon}
                  src="/icons/github-t-e-16.png"
                  width={16}
                  height={16}
                  alt=""
                  style={{ width: 16, height: 16 }}
                />
                <span className={clsx(linkStyles.underline, linkStyles.underlineHidden)}>GitHub</span>
                <span className={clsx(linkStyles.linkEffect, styles.githubLinkEffect)} aria-hidden="true">GitHub</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
      {activeNotch ? (
        <NavNotch
          notch={activeNotch}
          border={NAV_NOTCH_BORDER}
          borderColor={NAV_NOTCH_BORDER_COLOR}
        />
      ) : null}
    </nav>
  );
}
