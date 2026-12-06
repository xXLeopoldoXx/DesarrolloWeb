import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { diagnosticoErrorInterceptor } from './core/diagnostico-error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // UNA sola configuración de HttpClient, con el interceptor JWT
    provideHttpClient(withInterceptors([authInterceptor, diagnosticoErrorInterceptor]))
  ]
};
