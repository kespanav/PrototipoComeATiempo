import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { PageTitleStrategy } from '@core/services/page-title.strategy';
import { routes } from './app.routes';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    { provide: LOCALE_ID, useValue: 'es' },
    // Data layer: every service extends BaseLocalRepository. With the Supabase settings filled in
    // (core/config/supabase-public.mjs) the data comes from Supabase after the login; this waits for
    // the session of this tab to come back after a reload before showing any page.
    provideAppInitializer(() => inject(AuthService).restore()),
  ],
};
