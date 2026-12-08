package com.taskhive.backend.controller;


import com.taskhive.backend.entity.Person;
import com.taskhive.backend.generated.model.PersonRegDto;
import com.taskhive.backend.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;


    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record ProfileResponse(
        Long id,
        String vorname,
        String name,
        String email,
        String role
    ) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ProfileResponse register(
        @Valid @RequestBody PersonRegDto personRegDto
    ) {
        Person person = authService.register(personRegDto);

        return toProfile(person);
    }

    @PostMapping("/login")
    public ProfileResponse login(
        @Valid @RequestBody LoginRequest request
    ) {
        return toProfile(
            authService.login(request.email(), request.password())
        );
    }

    private ProfileResponse toProfile(Person person) {
        return new ProfileResponse(
            person.getId(),
            person.getVorname(),
            person.getName(),
            person.getEmail(),
            "Mitglied"
        );
    }
}
