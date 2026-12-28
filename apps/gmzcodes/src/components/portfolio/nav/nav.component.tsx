'use client';

import { GenericList } from '@gmzcodes/ui';
import { clsx } from 'clsx';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { useLinkEffect } from '../cyber-link/cyber-link.component';
import linkStyles from '../cyber-link/cyber-link.module.scss';

import { Item } from './components/item/item.component';
import { NavNotch } from './components/notch/notch.component';
import { navItems } from './nav.constants';
import styles from './nav.module.scss';
import type {
  NavItem,
  NavItemAdditionalProps,
  NavItemId,
  NavItemRefs,
  NavNotchBox,
  NavNotchState,
} from './nav.types';
import {
  NAV_NOTCH_BORDER,
  NAV_NOTCH_BORDER_COLOR,
  NAV_NOTCH_VIEWBOX_WIDTH,
  currentNav,
  notchLean,
} from './nav.utils';

import { Link } from '@/components/common/link/link.component';

function navItemKey(item: NavItem) {
  return item.id;
}

export function Nav() {
  const pathname = usePathname();
  const current = currentNav(pathname);
  const logo = useLinkEffect();
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const itemRefs = useRef<NavItemRefs>({});
  const activeXRef = useRef<NavNotchBox | null>(null);
  const lastActiveMove = useRef(0);
  const activeGen = useRef(0);
  const [activeNotch, setActiveNotch] = useState<NavNotchState | null>(null);
  const setItemRef = useCallback((id: NavItemId, node: HTMLAnchorElement | null) => {
    itemRefs.current[id] = node;
  }, []);
  const navItemProps: NavItemAdditionalProps = {
    current,
    setItemRef,
  };

  useLayoutEffect(() => {
    const nav = navRef.current;
    const item = current === 'home' ? logoRef.current
      : current ? itemRefs.current[current] ?? null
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
  }, [current]);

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

      <GenericList
        className={styles.list}
        data={navItems}
        itemComponent={Item}
        itemKey={navItemKey}
        additionalProps={navItemProps}
      />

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
