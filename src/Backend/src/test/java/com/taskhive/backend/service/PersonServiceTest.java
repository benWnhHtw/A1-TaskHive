package com.taskhive.backend.service;

import com.taskhive.backend.entity.Aufgabe;
import com.taskhive.backend.entity.Person;
import com.taskhive.backend.mapper.PersonMapper;
import com.taskhive.backend.repository.AufgabeRepository;
import com.taskhive.backend.repository.PersonRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

// BE3 (#18): Eine Person wird einer bestehenden Aufgabe zugewiesen und mit ihr gespeichert.
@ExtendWith(MockitoExtension.class)
class PersonServiceTest {

    @Mock
    PersonRepository personRepository;

    @Mock
    AufgabeRepository aufgabeRepository;

    PersonMapper personMapper = Mappers.getMapper(PersonMapper.class);

    PersonService service;

    @BeforeEach
    void setUp() {
        service = new PersonService(personRepository, personMapper, aufgabeRepository);
    }

    @Test
    void personWirdBestehenderAufgabeZugewiesen() {
        // Arrange
        Aufgabe kuechePutzen = new Aufgabe();
        kuechePutzen.setId(10L);
        kuechePutzen.setTitel("Küche putzen");   // noch keine Person

        Person jonas = new Person();
        jonas.setId(2L);
        jonas.setVorname("Jonas");
        jonas.setName("Becker");

        when(personRepository.findById(2L)).thenReturn(Optional.of(jonas));
        when(aufgabeRepository.findById(10L)).thenReturn(Optional.of(kuechePutzen));

        // Act
        service.addAufgabeToPerson(2L, 10L);

        // Assert
        ArgumentCaptor<Aufgabe> gespeichert = ArgumentCaptor.forClass(Aufgabe.class);
        verify(aufgabeRepository).save(gespeichert.capture());

        assertTrue(gespeichert.getValue().getPersonen().contains(jonas),
                "Jonas Becker muss mit der Aufgabe Küche putzen gespeichert werden");
    }
}