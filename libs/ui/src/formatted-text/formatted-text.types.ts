import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';

import type { SimpleFormattedTextSpacing } from '../simple-formatted-text/simple-formatted-text.types';

export type FormattedTextSpacing = SimpleFormattedTextSpacing;

export type FormattedTextPlainContent = string | string[];

export interface FormattedTextMdxProps {
  components?: FormattedTextMdxComponents;
}

export type FormattedTextMdxContent = ComponentType<FormattedTextMdxProps>;

export type FormattedTextContent = FormattedTextPlainContent | FormattedTextMdxContent;

export interface FormattedTextMdxElementProps {
  children?: ReactNode;
  id?: string;
}

export type FormattedTextMdxComponent = ComponentType<FormattedTextMdxElementProps>;

export type FormattedTextMdxComponents = {
  [key: string]: FormattedTextMdxComponent | undefined;
};

export interface FormattedTextReactElement {
  props?: FormattedTextReactElementProps;
}

export interface FormattedTextReactElementProps {
  children?: unknown;
}

export interface TocHeading {
  id: string;
  depth: 2 | 3 | 4;
  label: string;
}

export type MdxStructureNode =
  | FormattedTextHeadingStructure
  | FormattedTextParagraphStructure
  | FormattedTextListStructure
  | FormattedTextTableStructure;

export interface FormattedTextHeadingStructure {
  kind: 'heading';
  depth: 2 | 3 | 4;
}

export interface FormattedTextParagraphStructure {
  kind: 'paragraph';
}

export interface FormattedTextListStructure {
  kind: 'list';
  items: number;
}

export interface FormattedTextTableStructure {
  kind: 'table';
}

export interface FormattedTextOwnProps {
  children?: ReactNode;
  content?: FormattedTextContent;
  components?: FormattedTextMdxComponents;
  spacing?: FormattedTextSpacing;
}

export type FormattedTextProps = FormattedTextOwnProps
  & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'content'>;
