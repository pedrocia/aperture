package br.com.aperture.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import br.com.aperture.service.PostLikeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/posts/{postId}/like")
@RequiredArgsConstructor
public class PostLikeController {

    private final PostLikeService service;

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void like(Authentication authentication, @PathVariable UUID postId) {
        service.like(authentication.getName(), postId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unlike(Authentication authentication, @PathVariable UUID postId) {
        service.unlike(authentication.getName(), postId);
    }
}
