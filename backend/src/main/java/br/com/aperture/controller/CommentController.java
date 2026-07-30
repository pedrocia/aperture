package br.com.aperture.controller;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import br.com.aperture.dto.comment.CommentResponse;
import br.com.aperture.dto.comment.CreateCommentRequest;
import br.com.aperture.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/posts/{postId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping
    public List<CommentResponse> list(@PathVariable UUID postId) {
        return commentService.list(postId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse create(
            @PathVariable UUID postId,
            @Valid @RequestBody CreateCommentRequest request,
            Authentication authentication
    ) {
        return commentService.create(
                postId,
                request,
                authentication.getName()
        );
    }
}