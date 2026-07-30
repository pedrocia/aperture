package br.com.aperture.service;

import br.com.aperture.entity.User;
import br.com.aperture.repository.PostLikeRepository;
import br.com.aperture.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.NoSuchElementException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PostLikeService {

    private final PostLikeRepository likes;
    private final PostRepository posts;
    private final AuthService auth;

    @Transactional
    public void like(String email, UUID postId) {
        User user = auth.current(email);

        if (!posts.existsById(postId)) {
            throw new NoSuchElementException("Publicação não encontrada");
        }

        likes.insertLike(user.getId(), postId);
    }

    @Transactional
    public void unlike(String email, UUID postId) {
        User user = auth.current(email);
        likes.deleteByUserIdAndPostId(user.getId(), postId);
    }
}
