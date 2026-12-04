param(
    [Parameter(Mandatory)]
    [string]$NginxExe,
    [ValidateSet('Iniciar', 'Probar', 'Detener')]
    [string]$Accion = 'Iniciar',
    [ValidateRange(1, 65535)]
    [int]$PuertoApi = 8080
)

$ErrorActionPreference = 'Stop'
$ejecutable = Get-Item -LiteralPath $NginxExe
$lab = Split-Path $PSScriptRoot -Parent
$temporal = Join-Path $lab 'target/nginx-local'
$config = Join-Path $temporal 'nginx.conf'

function RutaNginx([string]$ruta) {
    $ruta.Replace('\', '/')
}

$prefijo = (RutaNginx $temporal) + '/'
$configNginx = RutaNginx $config
$argumentos = @('-p', $prefijo, '-c', $configNginx)
$archivoProceso = Join-Path $temporal 'logs/nginx.pid'
$pidNginx = 0
if (Test-Path -LiteralPath $archivoProceso) {
    [int]::TryParse([string](Get-Content -LiteralPath $archivoProceso -Raw), [ref]$pidNginx) | Out-Null
}
$instancia = if ($pidNginx -gt 0) {
    Get-Process -Id $pidNginx -ErrorAction SilentlyContinue | Where-Object ProcessName -eq 'nginx'
}

if ($Accion -eq 'Detener') {
    if (-not $instancia) {
        throw 'No se encontró un proceso Nginx iniciado con este script.'
    }
    & $ejecutable.FullName @argumentos -s quit
    exit $LASTEXITCODE
}

$publicacion = Join-Path $lab 'tienda-frontend/dist/frontend/browser'
$mimeTypes = Join-Path $ejecutable.DirectoryName 'conf/mime.types'
if (-not (Test-Path -LiteralPath (Join-Path $publicacion 'index.html'))) {
    throw 'Compila primero Angular para producción.'
}
if (-not (Test-Path -LiteralPath $mimeTypes)) {
    throw 'Indica el nginx.exe del ZIP oficial, junto a su carpeta conf.'
}
if ($instancia) {
    throw 'Detén la instancia local de Nginx antes de generar otra configuración.'
}

New-Item -ItemType Directory -Path (Join-Path $temporal 'logs'), (Join-Path $temporal 'temp') -Force | Out-Null
$sitio = Get-Content -LiteralPath (Join-Path $lab 'tienda-frontend/nginx.conf') -Raw
$sitio = $sitio.Replace('zone tienda_backend 64k;', '')
$sitio = $sitio.Replace('resolver 127.0.0.11 valid=10s ipv6=off;', '')
$sitio = $sitio.Replace('server backend:8080 resolve;', "server 127.0.0.1:$PuertoApi;")
$sitio = $sitio.Replace('listen 80;', 'listen 127.0.0.1:8088;')
$sitio = $sitio.Replace('root /usr/share/nginx/html;', ('root "{0}";' -f (RutaNginx $publicacion)))
$archivoSitio = Join-Path $temporal 'sitio.conf'
Set-Content -LiteralPath $archivoSitio -Value $sitio -Encoding utf8NoBOM
$principal = @"
worker_processes 1;
events { worker_connections 256; }
http {
    include "$(RutaNginx $mimeTypes)";
    default_type application/octet-stream;
    include "$(RutaNginx $archivoSitio)";
}
"@
Set-Content -LiteralPath $config -Value $principal -Encoding utf8NoBOM

& $ejecutable.FullName @argumentos -t
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($Accion -eq 'Iniciar') {
    $argumentosInicio = @('-p', ('"{0}"' -f $prefijo), '-c', ('"{0}"' -f $configNginx))
    Start-Process -FilePath $ejecutable.FullName -WindowStyle Hidden -WorkingDirectory $temporal -ArgumentList $argumentosInicio
    'Nginx sirve la compilación local en http://localhost:8088.'
}
