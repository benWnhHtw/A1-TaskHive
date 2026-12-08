package com.taskhive.backend.service;

import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.PersonRegDto;
import com.taskhive.backend.repository.PersonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final PersonRepository personRepository;

    private final BCryptPasswordEncoder passwordEncoder =
        new BCryptPasswordEncoder();


    @Transactional
    public Person register(PersonRegDto dto) {
        String email = normalizeEmail(dto.getEmail());

        if (personRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Diese E-Mail-Adresse ist bereits registriert"
            );
        }

        Person person = new Person();
        person.setName(dto.getName().trim());
        person.setVorname(dto.getVorname().trim());
        person.setEmail(dto.getEmail());
        person.setPasswordHash(passwordEncoder.encode(dto.getPassword()));

        return personRepository.saveAndFlush(person);
    }

    @Transactional
    public Person login(String email, String password){

        Person person = personRepository.findByEmail(normalizeEmail(email))
            .orElseThrow(this::invalidCredentials);


        if (person.getPasswordHash() == null ||
            !passwordEncoder.matches(password, person.getPasswordHash())) {
            throw invalidCredentials();
        }

        return person;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "E-Mail-Adresse oder Passwort ist nicht korrekt"
        );
    }
}
