package com.taskhive.backend.auth;

import com.taskhive.backend.entity.Person;
import com.taskhive.backend.repository.PersonRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.ContextConfiguration;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Real HTTP + production controller/service/repository + isolated PostgreSQL
 * No test transaction: register must commit before login/new repository queries
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("auth-test")
@ContextConfiguration(initializers = AuthTestDatabaseGuard.class)
class AuthIntegrationTest {
    @LocalServerPort
    int port;
    @Autowired
    PersonRepository repository;
    final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    final JsonMapper json = JsonMapper.builder().build();

    @BeforeEach
    void clearTestAccounts() {
        repository.deleteAll();
    }

    static Map<String, String> registration() {
        return new LinkedHashMap<>(Map.of("vorname", "Alex", "name", "Schneider",
            "email", "alex@example.com", "password", "example123"));
    }

    HttpResponse<String> post(String path, Object body) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .timeout(Duration.ofSeconds(20)).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
            HttpResponse.BodyHandlers.ofString());
    }

    void assertNoSecrets(JsonNode body) {
        // Check the whole response, including nested objects.
        String text = body.toString().toLowerCase();
        assertFalse(text.contains("password"), "Response must not expose password fields");
        assertFalse(text.contains("example123"));
        assertFalse(text.contains("$2a$") || text.contains("$2b$"));
    }

    @Test
    void registrationCommitsAccountAndSubsequentLoginWorks() throws Exception {
        var response = post("/auth/register", registration());
        assertEquals(201, response.statusCode(), response.body());
        JsonNode profile = json.readTree(response.body());
        Person saved = repository.findByEmail("alex@example.com").orElseThrow();
        assertAll(
            () -> assertEquals(1, repository.count()),
            () -> assertEquals(saved.getId().longValue(), profile.get("id").asLong()),
            () -> assertEquals("Alex", saved.getVorname()),
            () -> assertEquals("Schneider", saved.getName()),
            () -> assertNull(saved.getZimmer()),
            () -> assertNotEquals("example123", saved.getPasswordHash()),
            () -> assertTrue(new BCryptPasswordEncoder().matches("example123", saved.getPasswordHash()))
        );
        assertNoSecrets(profile);
        var login = post("/auth/login", Map.of("email", "alex@example.com", "password", "example123"));
        assertEquals(200, login.statusCode(), login.body());
        JsonNode loggedIn = json.readTree(login.body());
        assertEquals(saved.getId().longValue(), loggedIn.get("id").asLong());
        assertEquals("alex@example.com", loggedIn.get("email").asText());
        assertEquals("Mitglied", loggedIn.get("role").asText());
        assertNoSecrets(loggedIn);
    }

    @Test
    void duplicateRegistrationReturns409AndKeepsOriginalAccount() throws Exception {
        assertEquals(201, post("/auth/register", registration()).statusCode());
        Person original = repository.findByEmail("alex@example.com").orElseThrow();
        Map<String, String> duplicate = registration();
        duplicate.put("password", "different123");
        assertEquals(409, post("/auth/register", duplicate).statusCode());
        assertEquals(1, repository.count());
        assertEquals(original.getPasswordHash(), repository.findById(original.getId()).orElseThrow().getPasswordHash());
    }

    static Stream<Map<String, String>> invalidRegistrations() {
        Stream.Builder<Map<String, String>> cases = Stream.builder();
        for (String field : registration().keySet()) {
            var missing = registration();
            missing.remove(field);
            cases.add(missing);
        }
        for (var entry : Map.of("email", "not-an-email", "password", "1234567",
            "vorname", "A", "name", "S").entrySet()) {
            var invalid = registration();
            invalid.put(entry.getKey(), entry.getValue());
            cases.add(invalid);
        }
        for (String field : new String[]{"vorname", "name", "email"}) {
            var invalid = registration();
            invalid.put(field, "x".repeat(256));
            cases.add(invalid);
        }
        var longPassword = registration();
        longPassword.put("password", "x".repeat(73));
        cases.add(longPassword);
        return cases.build();
    }

    @ParameterizedTest
    @MethodSource("invalidRegistrations")
    void invalidRegistrationReturns400WithoutPersisting(Map<String, String> request) throws Exception {
        var response = post("/auth/register", request);
        assertEquals(400, response.statusCode(), response.body());
        assertEquals(0, repository.count());
    }

    @ParameterizedTest
    @ValueSource(ints = {8, 72})
    void passwordBoundaryLengthsAreAccepted(int length) throws Exception {
        var request = registration();
        request.put("password", "a".repeat(length));
        assertEquals(201, post("/auth/register", request).statusCode());
        assertEquals(200, post("/auth/login", Map.of("email", request.get("email"),
            "password", request.get("password"))).statusCode());
    }

    @Test
    void wrongAndUnknownCredentialsReturn401WithoutChangingAccount() throws Exception {
        assertEquals(201, post("/auth/register", registration()).statusCode());
        String originalHash = repository.findByEmail("alex@example.com").orElseThrow().getPasswordHash();
        for (String email : new String[]{"alex@example.com", "unknown@example.com"}) {
            assertEquals(401, post("/auth/login", Map.of("email", email, "password", "wrong-password")).statusCode());
        }
        assertEquals(1, repository.count());
        assertEquals(originalHash, repository.findByEmail("alex@example.com").orElseThrow().getPasswordHash());
    }

    @Test
    void invalidLoginRequestReturns400() throws Exception {
        for (var request : java.util.List.of(Map.of("email", "invalid", "password", "example123"),
            Map.of("email", "alex@example.com"), Map.of("password", "example123"))) {
            assertEquals(400, post("/auth/login", request).statusCode());
        }
        assertEquals(0, repository.count());
    }

    @Test
    void mixedCaseRegistrationCanLoginUsingNormalizedEmail() throws Exception {
        var request = registration();
        request.put("email", "Alex@Example.com");
        assertEquals(201, post("/auth/register", request).statusCode());
        var login = post("/auth/login", Map.of("email", "alex@example.com", "password", "example123"));
        assertEquals(200, login.statusCode(), "Case-insensitive identity: " + login.body());
        assertEquals("alex@example.com", repository.findAll().getFirst().getEmail());
    }

    @Test
    void caseVariantDuplicateIsRejected() throws Exception {
        var first = registration();
        first.put("email", "Alex@Example.com");
        assertEquals(201, post("/auth/register", first).statusCode());
        assertEquals(409, post("/auth/register", registration()).statusCode());
        assertEquals(1, repository.count());
    }

    @Test
    void anonymousRequestMustNotExposePersonData() throws Exception {
        assertEquals(201, post("/auth/register", registration()).statusCode());
        var response = http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/person"))
            .GET().build(), HttpResponse.BodyHandlers.ofString());
        assertTrue(response.statusCode() == 401 || response.statusCode() == 403,
            "Expected access denial for personal data without authentication, got " + response.statusCode());
    }
}
