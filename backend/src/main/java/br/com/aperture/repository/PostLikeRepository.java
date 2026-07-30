package br.com.aperture.repository;

import br.com.aperture.entity.PostLike;
import br.com.aperture.entity.PostLikeId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface PostLikeRepository
        extends JpaRepository<PostLike, PostLikeId> {

    long countByPostId(UUID postId);

    boolean existsByUserIdAndPostId(
            UUID userId,
            UUID postId
    );

    void deleteByUserIdAndPostId(
            UUID userId,
            UUID postId
    );

    @Modifying
    @Query(
            value = """
                    INSERT INTO post_likes (
                        user_id,
                        post_id,
                        created_at
                    )
                    VALUES (
                        :userId,
                        :postId,
                        now()
                    )
                    ON CONFLICT (user_id, post_id) DO NOTHING
                    """,
            nativeQuery = true
    )
    int insertLike(
            @Param("userId") UUID userId,
            @Param("postId") UUID postId
    );
}