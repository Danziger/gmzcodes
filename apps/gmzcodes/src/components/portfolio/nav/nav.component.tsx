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
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import { useLinkEffect } from '../cyber-link/cyber-link.component';
import linkStyles from '../cyber-link/cyber-link.module.scss';

import { Item } from './components/item/item.component';
import { Menu } from './components/menu/menu.component';
import { Toggle } from './components/toggle/toggle.component';
import { navItems } from './nav.constants';
import { useNavCollapse } from './nav.hooks';
import styles from './nav.module.scss';
import type {
  NavItem,
  NavItemAdditionalProps,
  NavItemId,
  NavItemRefs,
} from './nav.types';
import { currentNav, navNotchX } from './nav.utils';

import { Link } from '@/components/common/link/link.component';
import { Notch } from '@/components/common/notch/notch.component';
import { NOTCH_VIEWBOX_WIDTH } from '@/components/common/notch/notch.constants';
import { useNotch } from '@/components/common/notch/notch.hooks';
import { useOverlayLock } from '@/components/common/overlay/overlay.hooks';

function navItemKey(item: NavItem) {
  return item.id;
}

function subscribe() {
  return () => {};
}

function clientMounted() {
  return true;
}

function serverMounted() {
  return false;
}

export function Nav() {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribe, clientMounted, serverMounted);
  const current = currentNav(pathname);
  const logo = useLinkEffect();
  const { collapsed, measured, measureRef, sentinelRef } = useNavCollapse(mounted);
  const linksReady = measured && !collapsed;
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<NavItemRefs>({});
  const { notch: activeNotch, show, hide } = useNotch();
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const menuOpen = open && collapsed;

  useOverlayLock(menuOpen);

  const setItemRef = useCallback((id: NavItemId, node: HTMLAnchorElement | null) => {
    itemRefs.current[id] = node;
  }, []);
  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);
  const onMenuOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
  }, []);
  const navItemProps: NavItemAdditionalProps = {
    current,
    setItemRef,
  };
  const menuItemProps: NavItemAdditionalProps = {
    current,
    hasMenu: true,
    onClick: closeMenu,
  };

  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useLayoutEffect(() => {
    const nav = navRef.current;
    // 1. Pick the active target: menu toggle, home logo, or the current link.
    const item = menuOpen ? toggleRef.current
      : current === 'home' ? logoRef.current
        : collapsed ? null
          : current ? itemRefs.current[current] ?? null
            : null;

    // 2. The portal and refs are missing until the client mount.
    if (!mounted || !nav) return undefined;

    const measure = () => {
      // 3. No target, for example a collapsed nav with the menu closed: hide.
      if (!item) {
        hide();

        return;
      }

      // 4. Centre the notch on the target. useNotch raises, leans, or moves.
      show(navNotchX(nav, item, NOTCH_VIEWBOX_WIDTH));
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
  }, [current, collapsed, menuOpen, mounted, hide, show]);

  const tree = (
    <nav ref={navRef} className={clsx(styles.root, { [styles.menuOpen]: menuOpen })}>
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

      {collapsed ? (
        <>
          <Toggle
            ref={toggleRef}
            isOpen={menuOpen}
          />
          <Menu isOpen={menuOpen} onOpenChange={onMenuOpenChange}>
            <GenericList
              className={styles.menuList}
              data={navItems}
              itemComponent={Item}
              itemKey={navItemKey}
              additionalProps={menuItemProps}
            />
          </Menu>
        </>
      ) : (
        <GenericList
          className={clsx(styles.list, styles.links, { [styles.linksReady]: linksReady })}
          data={navItems}
          itemComponent={Item}
          itemKey={navItemKey}
          additionalProps={navItemProps}
        />
      )}

      <div ref={measureRef} className={styles.measure} aria-hidden="true">
        <span className={clsx(styles.item, styles.logoLink, styles.measureLogo)}>
          <span className={styles.logoImg} />
          <span className={styles.logoUnderline}>GMZcodes</span>
        </span>
        <span className={styles.list}>
          {navItems.map((item, index) => (
            <span
              key={item.id}
              ref={index === navItems.length - 1 ? sentinelRef : undefined}
              className={styles.item}
            >
              {item.label}
            </span>
          ))}
        </span>
      </div>

      <Notch notch={activeNotch} />
    </nav>
  );

  if (!mounted) return tree;

  return createPortal(tree, document.body);
}
