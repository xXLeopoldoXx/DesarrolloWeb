#!/usr/bin/env bash
# Matriz de la Semana 16 contra la API real (sin imprimir tokens).
API=${API:-http://localhost:8081/api}
code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
token() { curl -s -X POST "$API/auth/login" -H 'Content-Type: application/json' -d "{\"username\":\"$1\",\"password\":\"$2\"}" | sed -E 's/.*"accessToken":"([^"]+)".*/\1/'; }
post() { curl -s -w " [HTTP %{http_code}]" -X POST "$API/diagnostico/validar" -H "Authorization: Bearer $USER" -H 'Content-Type: application/json' -d "$1"; }

USER=$(token usuario 'Usuario123*')

echo "T02 GET estado con JWT válido        -> $(curl -s -w ' [HTTP %{http_code}]' "$API/diagnostico/estado" -H "Authorization: Bearer $USER")"
echo "T03 GET estado sin JWT               -> $(code "$API/diagnostico/estado")"
echo "T04 GET estado con JWT inválido      -> $(code "$API/diagnostico/estado" -H "Authorization: Bearer ${USER}x")"
echo "T05 POST válido (ISO yyyy-MM-dd)     -> $(post '{"nombre":"Prueba integral","monto":125.50,"fecha":"2026-10-01"}')"
echo "T06 POST nombre de 1 carácter        -> $(post '{"nombre":"A","monto":10,"fecha":"2026-10-01"}')"
echo "T07 POST monto negativo              -> $(post '{"nombre":"Prueba","monto":-10,"fecha":"2026-10-01"}')"
echo "T08 POST fecha dd/MM/yyyy            -> $(post '{"nombre":"Prueba de fecha","monto":50,"fecha":"01/10/2026"}')"
echo "T09 POST sin campo monto             -> $(post '{"nombre":"Prueba","fecha":"2026-10-01"}')"
echo "Reto correo válido                   -> $(post '{"nombre":"Prueba","monto":5,"fecha":"2026-10-01","correo":"ana@utp.edu.pe"}')"
echo "Reto correo inválido                 -> $(post '{"nombre":"Prueba","monto":5,"fecha":"2026-10-01","correo":"no-es-correo"}')"
echo "T10 URL incorrecta (diagnosticos)    -> $(code "$API/diagnosticos/estado" -H "Authorization: Bearer $USER")"
echo "T10b URL incorrecta SIN token        -> $(code "$API/diagnosticos/estado") (la seguridad responde antes que el mapping)"
echo "T11 USER en operación de ADMIN       -> $(code -X POST "$API/inventario/1/salida?cantidad=1" -H "Authorization: Bearer $USER")"
echo "405 GET donde corresponde POST       -> $(code "$API/diagnostico/validar" -H "Authorization: Bearer $USER")"
echo "T13 preflight origen permitido       -> $(curl -s -o /dev/null -D - -X OPTIONS "$API/diagnostico/validar" -H 'Origin: http://localhost:4200' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,content-type' | tr -d '\r' | grep -iE '^HTTP|access-control-allow-(origin|methods|headers)' | tr '\n' ' ')"
echo "T12 preflight origen NO permitido    -> $(curl -s -o /dev/null -D - -X OPTIONS "$API/diagnostico/validar" -H 'Origin: http://127.0.0.1:4200' -H 'Access-Control-Request-Method: POST' | tr -d '\r' | grep -iE '^HTTP|access-control-allow-origin' | tr '\n' ' ') (127.0.0.1 es otro origen)"
