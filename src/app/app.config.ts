import { provideFileRouter } from '@analogjs/router';
import {
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  type ApplicationConfig,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideEtymaAnalog, withLocalizedRoutes } from '@etyma/analog';
import { SITE_ORIGIN } from './seo/site';
import { provideEtyma } from '@etyma/angular';
import { provideVoltTheme } from '@voltui/components/quartz';
import { provideMovement } from 'angular-movement';

import { i18n } from './i18n/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideFileRouter(withLocalizedRoutes()),
    provideClientHydration(withEventReplay()),
    provideEtyma(i18n),
    provideEtymaAnalog({ origin: SITE_ORIGIN }),
    // The theme controller (src/app/theme) owns light/dark and the palette.
    provideVoltTheme({ color: 'volt', style: 'soft' }),
    provideMovement({ duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }),
  ],
};
