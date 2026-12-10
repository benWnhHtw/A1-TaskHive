package com.taskhive.backend.auth;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;

/** Fail before Hibernate starts if destructive test DDL targets another database. */
public class AuthTestDatabaseGuard
    implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override public void initialize(ConfigurableApplicationContext context) {
        String url = context.getEnvironment().getRequiredProperty("spring.datasource.url");
        if (!url.matches("jdbc:postgresql://[^/]+/taskhive_test(?:\\?.*)?")) {
            throw new IllegalStateException(
                "Auth tests require a dedicated database named taskhive_test: " + url);
        }
    }
}
