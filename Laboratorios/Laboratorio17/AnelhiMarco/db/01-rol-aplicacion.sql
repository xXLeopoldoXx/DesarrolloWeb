\set ON_ERROR_STOP on
\getenv app_password DB_PASSWORD

CREATE ROLE tienda_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE tienda_lab17 TO tienda_app;
ALTER SCHEMA public OWNER TO tienda_app;
