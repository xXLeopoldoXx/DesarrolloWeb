# Backend Tienda UTP (Spring Boot). El contexto es esta carpeta; .dockerignore excluye frontend/, target/ y secretos.

# ETAPA 1: compilar con Maven + JDK 21 (versión del pom.xml del proyecto)
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
# Descarga dependencias en una capa propia: se reutiliza mientras el pom.xml no cambie
RUN mvn -B -q dependency:go-offline
COPY src ./src
# Las pruebas ya se ejecutaron antes con "mvnw clean verify": aquí solo se empaqueta
RUN mvn -B -q -DskipTests package

# ETAPA 2: ejecutar solo con el JRE (sin Maven ni código fuente)
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app app
COPY --from=build --chown=app:app /workspace/target/tienda-*.jar /app/app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
