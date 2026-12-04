FROM maven:3.10.2-eclipse-temurin-25-noble AS build
WORKDIR /workspace
COPY pom.xml ./
COPY src ./src
RUN mvn -B verify

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
RUN addgroup -S tienda && adduser -S -G tienda tienda
COPY --from=build --chown=tienda:tienda /workspace/target/tienda-utp-laboratorio17-0.0.1-SNAPSHOT.jar /app/app.jar
USER tienda
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
