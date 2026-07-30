package br.com.aperture.controller;

import br.com.aperture.dto.PostDtos.PostResponse;
import br.com.aperture.service.PostService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PostController {

    private final PostService service;

    @GetMapping("/feed")
    public Page<PostResponse> feed(
            Authentication authentication,
            @PageableDefault(size = 12) Pageable pageable
    ) {
        return service.feed(
                authentication.getName(),
                pageable
        );
    }

    @GetMapping("/posts/{id}")
    public PostResponse one(
            Authentication authentication,
            @PathVariable UUID id
    ) {
        return service.one(authentication.getName(), id);
    }

    @GetMapping("/users/{username}/posts")
    public Page<PostResponse> user(
            Authentication authentication,
            @PathVariable String username,
            @PageableDefault(size = 24) Pageable pageable
    ) {
        return service.byUser(
                authentication.getName(),
                username,
                pageable
        );
    }

    @PostMapping(
            value = "/posts",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public PostResponse create(
            Authentication authentication,
            @RequestPart MultipartFile image,
            @RequestParam(defaultValue = "") String caption,
            @RequestParam(required = false) String categories,
            @RequestParam(required = false) String exif
    ) {
        return service.create(
                authentication.getName(),
                image,
                caption,
                categories,
                exif
        );
    }
}