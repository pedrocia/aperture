package br.com.aperture.repository;

import br.com.aperture.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {

    @EntityGraph(attributePaths = {
            "author",
            "categories",
            "exifData"
    })
    Page<Post> findAllByOrderByCreatedAtDesc(
            Pageable pageable
    );

    @EntityGraph(attributePaths = {
            "author",
            "categories",
            "exifData"
    })
    Page<Post> findDistinctByCategories_SlugInOrderByCreatedAtDesc(
            Collection<String> slugs,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {
            "author",
            "categories",
            "exifData"
    })
    Page<Post> findByAuthorUsernameIgnoreCaseOrderByCreatedAtDesc(
            String username,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {
            "author",
            "categories",
            "exifData"
    })
    Optional<Post> findWithDetailsById(UUID id);
}