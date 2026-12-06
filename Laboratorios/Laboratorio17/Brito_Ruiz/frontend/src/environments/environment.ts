// Semana 17: ruta RELATIVA. En el despliegue, Nginx (mismo origen :8088) reenvía /api/* a Spring Boot.
// El navegador nunca conoce "backend:8080" ni "localhost:8081". En desarrollo, proxy.conf.json hace lo mismo.
export const environment = {
  apiUrl: '/api'
};
