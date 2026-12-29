import type { ComponentPropsWithoutRef, ComponentType } from 'react';

export type GenericListRootTag = 'ul' | 'ol';

export interface GenericListItemBase<T> {
  data: T;
  index: number;
}

export interface GenericListAdditionalOptional<A> {
  additionalProps?: A;
}

export interface GenericListAdditionalRequired<A> {
  additionalProps: A;
}

export type GenericListAdditionalProps<A> = undefined extends A
  ? GenericListAdditionalOptional<A>
  : GenericListAdditionalRequired<A>;

export type GenericListItemProps<T, A = undefined> = GenericListItemBase<T> & GenericListAdditionalProps<A>;

export type GenericListItemKey<T> = (item: T, index: number) => string;

export interface GenericListOwnProps<T, A = undefined> {
  rootTag?: GenericListRootTag;
  data: readonly T[];
  itemComponent: ComponentType<GenericListItemProps<T, A>>;
  itemKey: GenericListItemKey<T>;
}

export type GenericListRootProps = Omit<ComponentPropsWithoutRef<'ul'>, 'children'>;

export type GenericListProps<T, A = undefined> = GenericListOwnProps<T, A>
  & GenericListAdditionalProps<A>
  & GenericListRootProps;
