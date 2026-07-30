package br.com.aperture.dto.comment;

import lombok.Builder;

import java.time.Instant;
import java.util.UUID;

@Builder
public record CommentResponse(

        UUID id,
        UUID authorId,
        String authorName,
        String authorUsername,
        String authorAvatarUrl,
        String content,
        Instant createdAt

) {}