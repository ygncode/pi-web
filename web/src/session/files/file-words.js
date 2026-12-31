import { t } from '../../shared/i18n.js';

const PROBLEMS = {
  missing: 'files.missing',
  large: 'files.large',
  sensitive: 'files.sensitive',
  failed: 'files.failed',
};

/** Why a file does not show. `state` is that of file-info.js, or 'failed'. */
export const problemText = (state, name) => t(PROBLEMS[state] || 'files.unavailable', { name });
