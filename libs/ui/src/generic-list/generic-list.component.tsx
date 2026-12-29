import type { GenericListItemProps, GenericListProps } from './generic-list.types';

export function GenericList<T, A = undefined>({
  rootTag: Root = 'ul',
  data,
  additionalProps,
  itemComponent: ItemComponent,
  itemKey,
  ...rootProps
}: GenericListProps<T, A>) {
  return (
    <Root {...rootProps}>
      {data.map((item, index) => {
        const itemProps = {
          data: item,
          index,
          ...(additionalProps === undefined ? {} : { additionalProps }),
        } as GenericListItemProps<T, A>;

        return <ItemComponent key={itemKey(item, index)} {...itemProps} />;
      })}
    </Root>
  );
}
