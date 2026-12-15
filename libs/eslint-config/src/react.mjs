import browser from './browser.mjs';
import layout from './layout.mjs';
import { typeScriptLanguage } from './typescript.mjs';

const react = [...browser, typeScriptLanguage, ...layout];

export default react;
