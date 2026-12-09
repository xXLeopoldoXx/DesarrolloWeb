# Etapa de compilación: Maven y JDK 21 solo se usan para construir el artefacto.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Aprovecha la caché de Docker mientras pom.xml no cambie.
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -q -DskipTests package

# Etapa de ejecución: imagen más pequeña, sin Maven ni código fuente.
FROM eclipse-temurin:21-jre
WORKDIR /app

# Ejecutar la aplicación sin privilegios de root.
RUN groupadd --system app && useradd --system --gid app app
COPY --from=build --chown=app:app /workspace/target/proyecto-riesgo-*.jar /app/app.jar

USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
