import browser from './browser.mjs';
import layout from './layout.mjs';
import { typeScriptLanguage } from './typescript.mjs';

export default [...browser, typeScriptLanguage, ...layout];
