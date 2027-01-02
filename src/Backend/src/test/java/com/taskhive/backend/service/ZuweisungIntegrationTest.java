
package com.taskhive.backend.service;
 
import com.taskhive.backend.auth.AuthTestDatabaseGuard;
import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.AufgabeDTO;
import com.taskhive.backend.generated.model.AufgabeStatus;
import com.taskhive.backend.repository.AufgabeRepository;
import com.taskhive.backend.repository.PersonRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.ContextConfiguration;
 
import java.time.LocalDate;
import java.util.Set;
 
import static org.junit.jupiter.api.Assertions.*;
 
// BE2 (#18): Die Aufgabe ist der Person als verantwortlich zugeordnet (echte Testdatenbank).
@SpringBootTest
@ActiveProfiles("auth-test")
@ContextConfiguration(initializers = AuthTestDatabaseGuard.class)
class ZuweisungIntegrationTest {
 
    @Autowired
    AufgabeService aufgabeService;
 
    @Autowired
    PersonService personService;
 
    @Autowired
    AufgabeRepository aufgabeRepository;
 
    @Autowired
    PersonRepository personRepository;
 
    @Autowired
    JdbcTemplate jdbc;
 
    Person peter;
 
    @BeforeEach
    void setUp() {
        aufraeumen();
        peter = new Person();
        peter.setVorname("Peter");
        peter.setName("Müller");
        peter = personRepository.save(peter);
    }
 
    @AfterEach
    void aufraeumen() {
        aufgabeRepository.deleteAll();   // zuerst Aufgaben, dann werden auch die Zeilen in person_aufgabe gelöscht
        personRepository.deleteAll();
    }
 
    AufgabeDTO kuechePutzen() {
        AufgabeDTO dto = new AufgabeDTO();
        dto.setTitel("Küche putzen");
        dto.setFaelligkeitsdatum(LocalDate.of(2027, 1, 15));
        dto.setStatus(AufgabeStatus.OFFEN);
        return dto;
    }
 
    int verknuepfungen(long aufgabeId, long personId) {
        return jdbc.queryForObject(
            "SELECT COUNT(*) FROM person_aufgabe WHERE aufgabe_id = ? AND person_id = ?",
            Integer.class, aufgabeId, personId);
    }
 
    @Test
    void zuweisungWieImFrontendStehtInDerDatenbank() {
        // Arrange
        AufgabeDTO eingabe = kuechePutzen();
        eingabe.setPersonIds(Set.of(peter.getId()));
 
        // Act: wie das Frontend, erst anlegen, dann zuweisen
        AufgabeDTO angelegt = aufgabeService.createAufgabe(eingabe);
        personService.addAufgabeToPerson(peter.getId(), angelegt.getId());
 
        // Assert
        assertEquals(1, verknuepfungen(angelegt.getId(), peter.getId()),
            "In person_aufgabe muss genau eine Zeile für Küche putzen und Peter Müller stehen");
    }
 
    @Test
    void createAufgabeAlleinSpeichertDieVerknuepfung() {
        // Arrange
        AufgabeDTO eingabe = kuechePutzen();
        eingabe.setPersonIds(Set.of(peter.getId()));
 
        // Act: nur createAufgabe
        AufgabeDTO angelegt = aufgabeService.createAufgabe(eingabe);
 
        // Assert
        assertEquals(1, verknuepfungen(angelegt.getId(), peter.getId()),
            "createAufgabe muss die Verknüpfung zu Peter Müller in person_aufgabe speichern");
    }
}