package br.com.aperture.repository;

import br.com.aperture.entity.Comment;
import br.com.aperture.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    @Query("""
        SELECT comment
        FROM Comment comment
        JOIN FETCH comment.author
        WHERE comment.post = :post
        ORDER BY comment.createdAt ASC
    """)
    List<Comment> findByPostOrderByCreatedAtAsc(
            @Param("post") Post post
    );

    long countByPost(Post post);
}