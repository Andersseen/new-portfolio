import { defineEventHandler } from 'h3';

import { proxyTheme } from '../../utils/theme-proxy';

export default defineEventHandler((event) => proxyTheme(event, 'POST'));
