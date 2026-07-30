package br.com.aperture.service;

import br.com.aperture.dto.comment.CommentResponse;
import br.com.aperture.dto.comment.CreateCommentRequest;
import br.com.aperture.entity.Comment;
import br.com.aperture.entity.Post;
import br.com.aperture.entity.User;
import br.com.aperture.repository.CommentRepository;
import br.com.aperture.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final AuthService authService;

    public CommentResponse create(UUID postId,
                                  CreateCommentRequest request,
                                  String email) {

        Post post = postRepository.findById(postId)
                .orElseThrow();

        User author = authService.current(email);

        Comment comment = new Comment();
        comment.setPost(post);
        comment.setAuthor(author);
        comment.setContent(request.getContent());

        comment = commentRepository.save(comment);

        return toResponse(comment);
    }

    public List<CommentResponse> list(UUID postId) {

        Post post = postRepository.findById(postId)
                .orElseThrow();

        return commentRepository
                .findByPostOrderByCreatedAtAsc(post)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private CommentResponse toResponse(Comment comment) {

        return CommentResponse.builder()
                .id(comment.getId())
                .authorId(comment.getAuthor().getId())
                .authorName(comment.getAuthor().getName())
                .authorUsername(comment.getAuthor().getUsername())
                .authorAvatarUrl(comment.getAuthor().getAvatarUrl())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}