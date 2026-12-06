import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { diagnosticoErrorInterceptor } from './core/diagnostico-error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // UNA sola configuracion de HttpClient con ambos interceptores.
    provideHttpClient(withInterceptors([authInterceptor, diagnosticoErrorInterceptor]))
  ]
};
