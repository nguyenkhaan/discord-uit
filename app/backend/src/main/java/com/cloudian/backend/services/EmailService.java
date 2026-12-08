package com.cloudian.backend.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
public class EmailService {

    private static final String VERIFICATION_TEMPLATE = "email/email-verification";
    private static final String VERIFICATION_SUBJECT = "Xác thực email tài khoản UIT Connect";
    private static final String EMAIL_CHANGE_TEMPLATE = "email/email-change";
    private static final String EMAIL_CHANGED_TEMPLATE = "email/email-change-notification";
    private static final String EMAIL_CHANGE_SUBJECT = "Xác nhận email mới cho UIT Connect";
    private static final String EMAIL_CHANGED_SUBJECT = "Email tài khoản UIT Connect đã được thay đổi";
    private static final String PASSWORD_RESET_TEMPLATE = "email/password-reset";
    private static final String PASSWORD_RESET_SUBJECT = "Đặt lại mật khẩu UIT Connect";
    private static final String PASSWORD_CHANGED_TEMPLATE = "email/password-changed-notification";
    private static final String PASSWORD_CHANGED_SUBJECT = "Mật khẩu UIT Connect đã được thay đổi";

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final String fromAddress;
    private final String fromName;
    private final String logoUrl;

    public EmailService(
            JavaMailSender mailSender,
            TemplateEngine templateEngine,
            @Value("${app.mail.from}") String fromAddress,
            @Value("${app.mail.from-name}") String fromName,
            @Value("${app.mail.logo-url:https://discord.cloudian.io.vn/apple-touch-icon.png}") String logoUrl
    ) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.fromAddress = fromAddress;
        this.fromName = fromName;
        this.logoUrl = logoUrl;
    }

    public void sendVerificationEmail(String recipient, String fullName, String verificationUrl) {
        Context context = newContext();
        context.setVariable("fullName", fullName);
        context.setVariable("verificationUrl", verificationUrl);
        send(recipient, VERIFICATION_SUBJECT, templateEngine.process(VERIFICATION_TEMPLATE, context));
    }

    public void sendEmailChangeConfirmation(String recipient, String fullName, String confirmationUrl) {
        Context context = newContext();
        context.setVariable("fullName", fullName);
        context.setVariable("confirmationUrl", confirmationUrl);
        send(recipient, EMAIL_CHANGE_SUBJECT, templateEngine.process(EMAIL_CHANGE_TEMPLATE, context));
    }

    public void sendEmailChangedNotice(String oldEmail, String fullName, String newEmail) {
        Context context = newContext();
        context.setVariable("fullName", fullName);
        context.setVariable("newEmail", newEmail);
        send(oldEmail, EMAIL_CHANGED_SUBJECT,templateEngine.process(EMAIL_CHANGED_TEMPLATE, context));
    }

    public void sendPasswordResetEmail(String recipient, String fullName, String resetUrl) {
        Context context = newContext();
        context.setVariable("fullName", fullName);
        context.setVariable("resetUrl", resetUrl);
        send(recipient, PASSWORD_RESET_SUBJECT, templateEngine.process(PASSWORD_RESET_TEMPLATE, context));
    }

    public void sendPasswordChangedNotice(String recipient, String fullName) {
        Context context = newContext();
        context.setVariable("fullName", fullName);
        send(recipient, PASSWORD_CHANGED_SUBJECT, templateEngine.process(PASSWORD_CHANGED_TEMPLATE, context));
    }

    private Context newContext() {
        Context context = new Context();
        context.setVariable("logoUrl", logoUrl);
        return context;
    }

    public void send(String recipient, String subject, String htmlBody) {
        mailSender.send(mimeMessage -> {
            MimeMessageHelper message = new MimeMessageHelper(mimeMessage, false, "UTF-8");
            message.setFrom(fromAddress, fromName);
            message.setTo(recipient);
            message.setSubject(subject);
            message.setText(htmlBody, true);
        });
    }
}
