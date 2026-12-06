// URL base de la API. Debe coincidir con el backend (puerto 8081 en este proyecto) y con el prefijo /api
// de los controladores: si se repite /api aparece un 404; si falta, también.
export const environment = {
  apiUrl: 'http://localhost:8081/api'
};
