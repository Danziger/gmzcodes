interface CssModuleClasses {
  readonly [key: string]: string;
}

declare module '*.module.scss' {
  const classes: CssModuleClasses;
  export default classes;
}

declare module '*.scss' {}
