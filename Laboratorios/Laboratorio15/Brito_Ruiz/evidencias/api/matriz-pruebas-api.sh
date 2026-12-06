#!/usr/bin/env bash
# Matriz de pruebas de la Semana 15 contra la API real (sin imprimir tokens).
API=${API:-http://localhost:8081/api}
code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
token() { curl -s -X POST "$API/auth/login" -H 'Content-Type: application/json' -d "{\"username\":\"$1\",\"password\":\"$2\"}" | sed -E 's/.*"accessToken":"([^"]+)".*/\1/'; }
stock() { curl -s "$API/productos" -H "Authorization: Bearer $ADMIN" | python -c "import sys,json;print([p['stock'] for p in json.load(sys.stdin) if p['id']==$1][0])"; }

ADMIN=$(token admin 'Admin123*')
USER=$(token usuario 'Usuario123*')

echo "P01 login correcto (admin)            -> $(code -X POST "$API/auth/login" -H 'Content-Type: application/json' -d '{"username":"admin","password":"Admin123*"}')  | token recibido: $([ ${#ADMIN} -gt 50 ] && echo si || echo no) (no se imprime)"
echo "P01 /auth/me con el token             -> $(curl -s "$API/auth/me" -H "Authorization: Bearer $ADMIN")"
echo "P02 login con clave incorrecta        -> $(code -X POST "$API/auth/login" -H 'Content-Type: application/json' -d '{"username":"admin","password":"mala"}')"
echo "P03 USER GET /productos               -> $(code "$API/productos" -H "Authorization: Bearer $USER")"
echo "P04 USER rango min=100 max=1000       -> $(code "$API/productos/precio?min=100&max=1000" -H "Authorization: Bearer $USER") | $(curl -s "$API/productos/precio?min=100&max=1000" -H "Authorization: Bearer $USER" | python -c "import sys,json;print([(p['nombre'],p['precio']) for p in json.load(sys.stdin)])")"
NUEVO=$(curl -s -X POST "$API/productos" -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -d '{"nombre":"Audifonos de prueba","categoria":"Tecnologia","precio":150.00,"stock":10}')
ID=$(echo "$NUEVO" | python -c "import sys,json;print(json.load(sys.stdin)['id'])")
echo "P05 ADMIN crea producto               -> creado id=$ID stock=$(stock $ID)"
echo "P05b ADMIN crea con nombre vacío      -> $(code -X POST "$API/productos" -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -d '{"nombre":" ","categoria":"X","precio":1,"stock":1}') (validación del servidor)"
ANTES=$(stock $ID)
echo "P07 ADMIN salida de 2 unidades        -> $(code -X POST "$API/inventario/$ID/salida?cantidad=2" -H "Authorization: Bearer $ADMIN") | stock antes=$ANTES después=$(stock $ID)"
echo "P08 cantidad 0                        -> $(code -X POST "$API/inventario/$ID/salida?cantidad=0" -H "Authorization: Bearer $ADMIN")"
echo "P08 cantidad decimal 1.5              -> $(code -X POST "$API/inventario/$ID/salida?cantidad=1.5" -H "Authorization: Bearer $ADMIN")"
ANTES=$(stock $ID)
echo "P09 salida que excede el stock (999)  -> $(code -X POST "$API/inventario/$ID/salida?cantidad=999" -H "Authorization: Bearer $ADMIN") | stock antes=$ANTES después=$(stock $ID) (sin cambio)"
ANTES=$(stock $ID)
echo "P10 USER intenta POST de inventario   -> $(code -X POST "$API/inventario/$ID/salida?cantidad=1" -H "Authorization: Bearer $USER") | stock antes=$ANTES después=$(stock $ID) (sin cambio)"
echo "P11 catálogo sin token                -> $(code "$API/productos")"
echo "P12 token manipulado                  -> $(code "$API/productos" -H "Authorization: Bearer ${ADMIN}x")"
echo "P13 ruta inexistente (con token)      -> $(code "$API/productoss" -H "Authorization: Bearer $ADMIN")"
ANTES=$(stock $ID)
echo "P16 rollback provocado                -> $(code -X POST "$API/productos/$ID/salidas/simular-error?cantidad=1" -H "Authorization: Bearer $ADMIN") | stock antes=$ANTES después=$(stock $ID) (sin cambio parcial)"
echo "USER GET /admin/resumen               -> $(code "$API/admin/resumen" -H "Authorization: Bearer $USER")"
echo "ADMIN GET /admin/resumen              -> $(curl -s "$API/admin/resumen" -H "Authorization: Bearer $ADMIN")"
echo "CORS preflight desde :4200            -> $(curl -s -o /dev/null -D - -X OPTIONS "$API/inventario/1/salida" -H 'Origin: http://localhost:4200' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,content-type' | tr -d '\r' | grep -iE '^HTTP|access-control-allow-origin' | tr '\n' ' ')"
echo "CORS preflight desde otro origen      -> $(code -X OPTIONS "$API/productos" -H 'Origin: http://sitio-ajeno.test' -H 'Access-Control-Request-Method: GET')"
