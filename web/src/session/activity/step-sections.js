// What an opened step shows: its input and output as labelled blocks of text.
import { getLanguageFromPath } from '../render/entry-format.js';
import { t } from '../../shared/i18n.js';
import { resultText } from './activity-rows.js';

const asText = (value) => (typeof value === 'string' ? value : JSON.stringify(value, null, 2));

const inputSection = (args) => ({
  name: t('activity.input'),
  text: JSON.stringify(args, null, 2),
  language: 'json',
});

const commandSection = ({ command }, language) => ({
  name: t('activity.command'),
  text: asText(command ?? ''),
  language,
});

const languageOf = ({ path, file_path }) => {
  const file = path ?? file_path;
  return typeof file === 'string' ? getLanguageFromPath(file) : undefined;
};

export function stepSections({ call, result, status }) {
  const args = call.arguments || {};
  const output = {
    name: t('activity.output'),
    text: resultText(result).replace(/^\n+|\s+$/g, ''),
  };
  const succeeded = status === 'done';
  const sections = {
    bash: () => [commandSection(args, 'bash'), output],
    powershell: () => [commandSection(args, 'powershell'), output],
    read: () => [{ ...output, language: succeeded ? languageOf(args) : undefined }],
    write: () => [
      {
        name: t('activity.content'),
        text: asText(args.content ?? ''),
        language: languageOf(args),
      },
      ...(succeeded ? [] : [output]),
    ],
    edit: () =>
      succeeded && result.details?.diff
        ? [{ name: t('activity.changes'), text: result.details.diff, isDiff: true }]
        : [inputSection(args), output],
  };
  const forTool = Object.hasOwn(sections, call.name)
    ? sections[call.name]()
    : [...(Object.keys(args).length ? [inputSection(args)] : []), output];
  return forTool.filter((section) => section.text);
}

export const stepImages = ({ result }) =>
  Array.isArray(result?.content) ? result.content.filter((block) => block?.type === 'image') : [];
