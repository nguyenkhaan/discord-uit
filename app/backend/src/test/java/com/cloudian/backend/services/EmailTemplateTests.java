package com.cloudian.backend.services;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;
import org.thymeleaf.templatemode.TemplateMode;

class EmailTemplateTests {

    @Test
    void rendersVerificationParametersAndEscapesUserContent() {
        SpringTemplateEngine templateEngine = templateEngine();
        Context context = new Context();
        context.setVariable("fullName", "<script>alert('x')</script>");
        context.setVariable("verificationUrl", "http://localhost:3000/verify-email?token=test.token");
        context.setVariable("logoUrl", "https://example.com/logo.png");

        String html = templateEngine.process("email/email-verification", context);

        assertThat(html)
                .contains("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;")
                .contains("http://localhost:3000/verify-email?token=test.token")
                .contains("https://example.com/logo.png")
                .doesNotContain("<script>alert('x')</script>");
    }

    @ParameterizedTest
    @ValueSource(strings = {"email-change", "email-change-notification", "password-reset",
            "password-changed-notification"})
    void rendersEveryTemplateInsideSharedLayout(String template) {
        Context context = new Context();
        context.setVariable("fullName", "Nguyen Van A");
        context.setVariable("logoUrl", "https://example.com/logo.png");
        context.setVariable("confirmationUrl", "https://example.com/confirm?token=t");
        context.setVariable("resetUrl", "https://example.com/reset?token=t");
        context.setVariable("newEmail", "new@example.com");

        String html = templateEngine().process("email/" + template, context);

        assertThat(html)
                .contains("Nguyen Van A")
                .contains("https://example.com/logo.png")
                .doesNotContain(" th:");
    }

    private static SpringTemplateEngine templateEngine() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding(StandardCharsets.UTF_8.name());

        SpringTemplateEngine templateEngine = new SpringTemplateEngine();
        templateEngine.setTemplateResolver(resolver);
        return templateEngine;
    }
}
