import { stackIconLabels, stackIconPaths } from './icon.constants';
import styles from './icon.module.scss';
import type { IconProps } from './icon.types';

export function Icon({ id }: IconProps) {
  const path = stackIconPaths[id];

  return (
    <svg className={styles.root} viewBox="0 0 24 24" role="img" aria-label={stackIconLabels[id]}>
      {path ? <path d={path} /> : null}
      {id === 'jotai' ? (
        <>
          <circle cx="12" cy="12" r="3.2" />
          <circle cx="5.2" cy="7.2" r="2.1" />
          <circle cx="18.8" cy="7.2" r="2.1" />
          <circle cx="12" cy="19.2" r="2.1" />
        </>
      ) : null}
      {id === 'viem' ? (
        <path d="M3.2 4.4h4.4L12 16.2 16.4 4.4h4.4L13.8 20.2h-3.6Z" />
      ) : null}
      {id === 'webcrypto' ? (
        <path
          d={'M15.6 3.6a5.2 5.2 0 0 0-5 6.6L3.8 17v3.2h3.2v-2.2h2.2v-2.2h2.1l1.5-1.5A5.2 5.2 0 1 0'
            + ' 15.6 3.6Zm1.8 4.4a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2Z'}
        />
      ) : null}
    </svg>
  );
}
