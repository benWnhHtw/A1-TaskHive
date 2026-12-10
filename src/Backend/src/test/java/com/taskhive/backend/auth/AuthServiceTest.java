package com.taskhive.backend.auth;

import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.PersonRegDto;
import com.taskhive.backend.repository.PersonRepository;
import com.taskhive.backend.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    PersonRepository repository;
    AuthService service;
    final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @BeforeEach
    void setUp() {
        service = new AuthService(repository);
    }

    static PersonRegDto registration(String email) {
        PersonRegDto dto = new PersonRegDto();
        dto.setVorname(" Alex ");
        dto.setName(" Schneider ");
        dto.setEmail(email);
        dto.setPassword("example123");
        return dto;
    }

    @Test
    void registrationSavesNamesAndUsablePasswordHash() {
        when(repository.saveAndFlush(any(Person.class))).thenAnswer(i -> i.getArgument(0));
        Person saved = service.register(registration("alex@example.com"));
        assertAll(
            () -> assertEquals("Alex", saved.getVorname()),
            () -> assertEquals("Schneider", saved.getName()),
            () -> assertNull(saved.getId()),
            () -> assertNull(saved.getZimmer()),
            () -> assertNotEquals("example123", saved.getPasswordHash()),
            () -> assertTrue(encoder.matches("example123", saved.getPasswordHash()))
        );
        verify(repository).saveAndFlush(saved);
    }

    @Test
    void duplicateEmailIsRejectedWithoutSaving() {
        when(repository.existsByEmail("alex@example.com")).thenReturn(true);
        var error = assertThrows(ResponseStatusException.class,
            () -> service.register(registration("alex@example.com")));
        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).saveAndFlush(any());
    }

    @ParameterizedTest
    @ValueSource(strings = {"Alex@Example.com", " alex@example.com "})
    void registrationStoresNormalizedEmail(String email) {
        service.register(registration(email));
        ArgumentCaptor<Person> captor = ArgumentCaptor.forClass(Person.class);
        verify(repository).saveAndFlush(captor.capture());
        verify(repository).existsByEmail("alex@example.com");
        assertEquals("alex@example.com", captor.getValue().getEmail(),
            "Registration and login must use the same normalized identifier");
    }

    @Test
    void validLoginReturnsExistingPersonAndDoesNotSave() {
        Person person = new Person();
        person.setId(42L);
        person.setPasswordHash(encoder.encode("example123"));
        when(repository.findByEmail("alex@example.com")).thenReturn(Optional.of(person));
        assertSame(person, service.login(" Alex@Example.com ", "example123"));
        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void wrongPasswordIsUnauthorized() {
        Person person = new Person();
        person.setPasswordHash(encoder.encode("example123"));
        when(repository.findByEmail("alex@example.com")).thenReturn(Optional.of(person));
        var error = assertThrows(ResponseStatusException.class,
            () -> service.login("alex@example.com", "wrong-password"));
        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }

    @Test
    void unknownEmailIsUnauthorized() {
        when(repository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());
        var error = assertThrows(ResponseStatusException.class,
            () -> service.login("unknown@example.com", "example123"));
        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }

    @Test
    void legacyPersonWithoutPasswordCannotLogin() {
        when(repository.findByEmail("alex@example.com")).thenReturn(Optional.of(new Person()));
        var error = assertThrows(ResponseStatusException.class,
            () -> service.login("alex@example.com", "example123"));
        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }
}
