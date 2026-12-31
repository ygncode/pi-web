// Names of the settings that pi on a computer can change on the piremotecontrol website.
const LABELS = {
  'pi-web-theme': 'settings.theme',
  'pi-web:v1:locale': 'settings.language',
  'pi-web:v1:font-ui': 'settings.interfaceFont',
  'pi-web:v1:font-content': 'settings.contentFont',
  'pi-web:v1:font-code': 'settings.codeFont',
  'pi-web:v1:font-ui-size': 'settings.interfaceFontSize',
  'pi-web:v1:font-content-size': 'settings.contentFontSize',
  'pi-sessions:spinner-style': 'settings.spinnerStyle',
  'pi-web:v1:toggle:activity': 'settings.activityView',
  'pi-web:v1:toggle:thinking': 'settings.thinkingExpanded',
  'pi-web:v1:toggle:tools': 'settings.toolsVisible',
  'pi-web:v1:toggle:tool-outputs': 'settings.toolOutputsExpanded',
  'pi-web:v1:cat:enabled': 'settings.catGatekeeper',
  'pi-web:v1:greetings:enabled': 'settings.greetings',
  'pi-web:v1:system-usage:enabled': 'settings.systemUsage',
  'pi-web:v1:touch-focus:enabled': 'settings.touchFocus',
};

const VALUES = {
  true: 'service.changeOn',
  false: 'service.changeOff',
  dark: 'settings.themeDark',
  light: 'settings.themeLight',
  mono: 'settings.fontMono',
  system: 'settings.fontSystem',
  sans: 'settings.fontSans',
  serif: 'settings.fontSerif',
};

export const settingLabel = (key, say) => (LABELS[key] ? say(LABELS[key]) : key);

export function valueLabel(key, value, say, locales) {
  if (value === null || value === undefined || value === '') return say('service.changeDefault');
  if (key === 'pi-web:v1:locale') {
    return locales.find(({ code }) => code === value)?.label ?? value;
  }
  return Object.hasOwn(VALUES, value) ? say(VALUES[value]) : value;
}
