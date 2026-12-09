FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /app

# Maven Central rate-limits CI runners (HTTP 429): back off and retry instead of failing on the first refusal.
ENV GRADLE_OPTS="-Dorg.gradle.internal.repository.max.retries=8 -Dorg.gradle.internal.repository.initial.backoff=2000"

COPY gradlew build.gradle settings.gradle ./
COPY gradle ./gradle
# Dependencies get their own layer, so the CI layer cache reuses them until build.gradle changes
# and a source-only change no longer re-downloads every artifact.
RUN chmod +x gradlew \
    && printf '%s\n' \
        "allprojects { tasks.register('resolveDependencies') { doLast {" \
        "  configurations.findAll { it.canBeResolved }.each { it.files } } } }" \
        > /tmp/resolve.gradle \
    && ./gradlew --no-daemon --quiet --init-script /tmp/resolve.gradle resolveDependencies

COPY src/main ./src/main
RUN ./gradlew --no-daemon --offline bootJar

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
RUN groupadd --gid 10001 app && useradd --uid 10001 --gid app --create-home app
COPY --from=build --chown=app:app /app/build/libs/*.jar /app/app.jar
USER app
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
