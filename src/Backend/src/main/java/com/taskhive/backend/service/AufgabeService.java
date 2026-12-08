package com.taskhive.backend.service;

import com.taskhive.backend.entity.Aufgabe;
import com.taskhive.backend.entity.AufgabeStatus;
import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.AufgabeDTO;
import com.taskhive.backend.mapper.AufgabeMapper;
import com.taskhive.backend.repository.AufgabeRepository;
import com.taskhive.backend.repository.PersonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AufgabeService {

    private final AufgabeRepository aufgabeRepository;
    private final PersonRepository personRepository;
    private final AufgabeMapper aufgabeMapper;

    @Transactional(readOnly = true)
    public AufgabeDTO findById(long id) {
        return aufgabeMapper.toAufgabeDTO(aufgabeRepository.findById(id).orElse(null));
    }

    @Transactional(readOnly = true)
    public List<AufgabeDTO> findAll() {
        return aufgabeMapper.toListAufgabeDTO(aufgabeRepository.findAll());
    }

    @Transactional
    public AufgabeDTO createAufgabe(AufgabeDTO aufgabeDTO){

        Aufgabe aufgabe = aufgabeMapper.toAufgabe(aufgabeDTO);

        aufgabe.setId(null);
        aufgabe.setStatus(
            com.taskhive.backend.entity.AufgabeStatus.OFFEN
        );

        Set<Long> personIds = aufgabeDTO.getPersonIds();

        if (personIds != null && !personIds.isEmpty()) {
            List<Person> personen = personRepository.findAllById(personIds);

            if (personen.size() != personIds.size()) {
                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Eine angegebene Person wurde nicht gefunden"
                );
            }

            aufgabe.setPersonen(new HashSet<>(personen));
        }


        return aufgabeMapper.toAufgabeDTO(aufgabeRepository.save(aufgabeMapper.toAufgabe(aufgabeDTO)));
    }

    @Transactional
    public AufgabeDTO updateStatus(long id, AufgabeStatus status) {
        Aufgabe aufgabe = findAufgabe(id);

        aufgabe.setStatus(
            com.taskhive.backend.entity.AufgabeStatus.valueOf(status.name())
        );

        return aufgabeMapper.toAufgabeDTO(
            aufgabeRepository.save(aufgabe)
        );
    }

    private Aufgabe findAufgabe(long id) {
        return aufgabeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Aufgabe wurde nicht gefunden"
            ));
    }
}
