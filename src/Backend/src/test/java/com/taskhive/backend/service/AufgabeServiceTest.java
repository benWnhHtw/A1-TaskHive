package com.taskhive.backend.service;

import com.taskhive.backend.entity.Aufgabe;
import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.AufgabeDTO;
import com.taskhive.backend.mapper.AufgabeMapper;
import com.taskhive.backend.repository.AufgabeRepository;
import com.taskhive.backend.repository.PersonRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// BE1 (#18): Zugewiesene Personen werden zusammen mit der Aufgabe gespeichert.
@ExtendWith(MockitoExtension.class)
class AufgabeServiceTest {

    @Mock
    AufgabeRepository aufgabeRepository;

    @Mock
    PersonRepository personRepository;

    AufgabeMapper aufgabeMapper = Mappers.getMapper(AufgabeMapper.class);

    AufgabeService service;

    @BeforeEach
    void setUp() {
        service = new AufgabeService(aufgabeRepository, personRepository, aufgabeMapper);
    }

    @Test
    void zugewiesenePersonWirdMitAufgabeGespeichert() {
        // Arrange
        Person peter = new Person();
        peter.setId(1L);
        peter.setVorname("Peter");
        peter.setName("Müller");

        AufgabeDTO eingabe = new AufgabeDTO();
        eingabe.setTitel("Küche putzen");
        eingabe.setFaelligkeitsdatum(LocalDate.of(2027, 1, 15));
        eingabe.setPersonIds(Set.of(1L));

        when(personRepository.findAllById(Set.of(1L))).thenReturn(List.of(peter));
        when(aufgabeRepository.save(any(Aufgabe.class))).thenAnswer(aufruf -> aufruf.getArgument(0));

        // Act
        service.createAufgabe(eingabe);

        // Assert
        ArgumentCaptor<Aufgabe> gespeichert = ArgumentCaptor.forClass(Aufgabe.class);
        verify(aufgabeRepository).save(gespeichert.capture());

        assertTrue(gespeichert.getValue().getPersonen().contains(peter),
                "Peter Müller muss mit der Aufgabe gespeichert werden");
    }
}
