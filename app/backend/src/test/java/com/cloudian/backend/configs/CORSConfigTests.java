package com.cloudian.backend.configs;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.convert.support.DefaultConversionService;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.context.support.TestPropertySourceUtils;
import org.springframework.web.cors.CorsConfigurationSource;

class CORSConfigTests {

    @Test
    void usesConfiguredOriginsAndRejectsOthers() {
        try (var context = createContext(
                "app.cors.allowed-origins=https://discord.cloudian.io.vn,https://admin.example.com")) {
            var config = context.getBean(CorsConfigurationSource.class)
                    .getCorsConfiguration(new MockHttpServletRequest("GET", "/health"));

            assertThat(config).isNotNull();
            assertThat(config.checkOrigin("https://discord.cloudian.io.vn"))
                    .isEqualTo("https://discord.cloudian.io.vn");
            assertThat(config.checkOrigin("https://admin.example.com"))
                    .isEqualTo("https://admin.example.com");
            assertThat(config.checkOrigin("http://localhost:5173")).isNull();
            assertThat(config.checkOrigin("https://untrusted.example.com")).isNull();
            assertThat(config.getAllowCredentials()).isTrue();
        }
    }

    @Test
    void defaultsToLocalOriginsWhenPropertyIsAbsent() {
        try (var context = createContext()) {
            var config = context.getBean(CorsConfigurationSource.class)
                    .getCorsConfiguration(new MockHttpServletRequest("GET", "/health"));

            assertThat(config).isNotNull();
            assertThat(config.checkOrigin("http://localhost:3000")).isEqualTo("http://localhost:3000");
            assertThat(config.checkOrigin("http://localhost:5173")).isEqualTo("http://localhost:5173");
            assertThat(config.checkOrigin("https://discord.cloudian.io.vn")).isNull();
        }
    }

    private AnnotationConfigApplicationContext createContext(String... properties) {
        var context = new AnnotationConfigApplicationContext();
        TestPropertySourceUtils.addInlinedPropertiesToEnvironment(context, properties);
        context.getBeanFactory().setConversionService(new DefaultConversionService());
        context.register(CORSConfig.class);
        context.refresh();
        return context;
    }
}
