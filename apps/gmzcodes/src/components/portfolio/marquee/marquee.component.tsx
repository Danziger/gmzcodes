import { GenericList, type GenericListItemKey } from '@gmzcodes/ui';
import { clsx } from 'clsx';

import { Mark } from './components/mark/mark.component';
import styles from './marquee.module.scss';
import type { MarqueeItemAdditionalProps, MarqueeProps } from './marquee.types';

const mainItemProps: MarqueeItemAdditionalProps = { clone: false };
const cloneItemProps: MarqueeItemAdditionalProps = { clone: true };

function cloneItemKey<T>(itemKey: GenericListItemKey<T>): GenericListItemKey<T> {
  return (item, index) => `clone-${ itemKey(item, index) }`;
}

export function MarqueeRoot<T>({
  data,
  itemComponent,
  itemKey,
  className,
  ...rootProps
}: MarqueeProps<T>) {
  return (
    <div className={clsx(styles.root, className)} {...rootProps}>
      <div className={styles.track}>
        <GenericList
          className={styles.list}
          data={data}
          itemComponent={itemComponent}
          itemKey={itemKey}
          additionalProps={mainItemProps}
        />
        <GenericList
          className={clsx(styles.list, styles.listClone)}
          aria-hidden="true"
          data={data}
          itemComponent={itemComponent}
          itemKey={cloneItemKey(itemKey)}
          additionalProps={cloneItemProps}
        />
      </div>
    </div>
  );
}

export const Marquee = {
  Root: MarqueeRoot,
  Mark,
};
