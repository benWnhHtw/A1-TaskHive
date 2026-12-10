package com.taskhive.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import com.taskhive.backend.auth.AuthTestDatabaseGuard;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.ContextConfiguration;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("auth-test")
@ContextConfiguration(initializers = AuthTestDatabaseGuard.class)
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
