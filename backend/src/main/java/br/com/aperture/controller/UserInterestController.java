package br.com.aperture.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import br.com.aperture.dto.UpdateInterestsRequest;
import br.com.aperture.service.UserInterestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/me/preferences")
@RequiredArgsConstructor
public class UserInterestController {

    private final UserInterestService service;

    @GetMapping
    public List<String> getPreferences(Authentication authentication) {
        return service.getUserInterests(authentication.getName());
    }

    @PutMapping
    public List<String> updatePreferences(
            Authentication authentication,
            @Valid @RequestBody UpdateInterestsRequest request
    ) {
        return service.updateUserInterests(
                authentication.getName(),
                request.categories()
        );
    }
}