'use client';

import { clsx } from 'clsx';
import { forwardRef } from 'react';

import type { ArtistCredit } from '../js-paint/js-paint.types';

import styles from './footer.module.scss';

import { Link } from '@/components/common/link/link.component';

const COLORS = [
  { hex: '#FFFFFF', shadow: 'rgba(0, 0, 0, .125)', label: 'White (#FFF)' },
  { hex: '#FFFF00', shadow: 'rgba(255, 200, 0, .75)', label: 'Yellow (#FF0)' },
  { hex: '#FF00FF', shadow: 'rgba(255, 0, 255, .5)', label: 'Magenta (#F0F)' },
  { hex: '#0000FF', shadow: 'rgba(0, 0, 255, .5)', label: 'Blue (#00F)' },
  { hex: '#000000', shadow: 'rgba(0, 0, 0, .5)', label: 'Black (#000)' },
];

interface FooterProps {
  color: string;
  artist: ArtistCredit | null;
  onColor: (hex: string) => void;
}

export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer({ color, artist, onColor }, ref) {
  return (
    <footer ref={ref} className={styles.root}>
      <ul className={styles.colors}>
        {COLORS.map((sample) => (
          <li key={sample.hex} className={styles.item}>
            <button
              type="button"
              className={clsx(styles.sample, sample.hex === color && styles.sampleCurrent)}
              style={{ ['--bg' as string]: sample.hex, ['--shadow' as string]: sample.shadow }}
              title={sample.label}
              aria-label={sample.label}
              onClick={() => onColor(sample.hex)}
            />
          </li>
        ))}
      </ul>
      {artist ? (
        <Link href={artist.websiteURL} className={clsx(styles.note, styles.attribution)}>
          <span className={styles.attributionByName}>By {artist.name}</span>
          <span className={styles.attributionSurname}>{artist.surname}</span>
        </Link>
      ) : (
        <Link href="https://www.linkedin.com/in/danigamezfranco/" className={clsx(styles.note, styles.hiring)}>
          Hiring?
        </Link>
      )}
    </footer>
  );
});
