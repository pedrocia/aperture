package br.com.aperture.service;

import br.com.aperture.dto.PostDtos.AuthorResponse;
import br.com.aperture.dto.PostDtos.ExifRequest;
import br.com.aperture.dto.PostDtos.ExifResponse;
import br.com.aperture.dto.PostDtos.PostResponse;
import br.com.aperture.entity.Category;
import br.com.aperture.entity.ExifData;
import br.com.aperture.entity.Post;
import br.com.aperture.entity.User;
import br.com.aperture.repository.CategoryRepository;
import br.com.aperture.repository.PostRepository;
import br.com.aperture.repository.PostLikeRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import br.com.aperture.repository.UserInterestRepository;
import br.com.aperture.entity.UserInterest;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import br.com.aperture.repository.CommentRepository;

@Service
@RequiredArgsConstructor
public class PostService {

        private final PostRepository posts;
        private final PostLikeRepository likes;
        private final CommentRepository comments;
        private final CategoryRepository categories;
        private final StorageService storage;
        private final AuthService auth;
        private final ObjectMapper json;
        private final UserInterestRepository userInterests;

    @Transactional
    public PostResponse create(
            String email,
            MultipartFile image,
            String caption,
            String categorySlugs,
            String exifJson
    ) {
        if (
                image == null
                        || image.isEmpty()
                        || image.getContentType() == null
                        || !image.getContentType().startsWith("image/")
        ) {
            throw new IllegalArgumentException(
                    "Envie uma imagem válida"
            );
        }

        User user = auth.current(email);

        StorageService.Stored stored =
                storage.upload(user.getId(), image);

        Post post = new Post();

        post.setAuthor(user);

        /*
         * A chave é permanente e será utilizada para gerar
         * novas URLs temporárias sempre que o post for carregado.
         */
        post.setImageObjectKey(stored.key());

        /*
         * Mantemos a URL no banco para preservar compatibilidade
         * com a estrutura atual. Entretanto, ela não será mais
         * utilizada diretamente ao carregar o feed.
         */
        post.setImageUrl(stored.url());

        post.setImageName(
                Optional.ofNullable(image.getOriginalFilename())
                        .orElse("image")
        );

        post.setMimeType(image.getContentType());

        post.setCaption(
                Optional.ofNullable(caption)
                        .orElse("")
        );

        if (
                categorySlugs != null
                        && !categorySlugs.isBlank()
        ) {
            post.getCategories().addAll(
                    categories.findBySlugIn(
                            Arrays.stream(categorySlugs.split(","))
                                    .map(String::trim)
                                    .filter(slug -> !slug.isBlank())
                                    .toList()
                    )
            );
        }

        if (
                exifJson != null
                        && !exifJson.isBlank()
        ) {
            try {
                ExifRequest request = json.readValue(
                        exifJson,
                        ExifRequest.class
                );

                ExifData exifData = new ExifData();

                exifData.setPost(post);
                exifData.setCameraMake(request.make());
                exifData.setCameraModel(request.model());
                exifData.setLensModel(request.lensModel());
                exifData.setFNumber(request.fNumber());
                exifData.setIso(request.iso());
                exifData.setExposureTime(request.exposureTime());
                exifData.setFocalLength(request.focalLength());
                exifData.setDateTimeOriginal(
                        request.dateTimeOriginal()
                );
                exifData.setWhiteBalance(
                        request.whiteBalance()
                );
                exifData.setFlash(request.flash());

                post.setExifData(exifData);
            } catch (Exception e) {
                throw new IllegalArgumentException(
                        "EXIF inválido"
                );
            }
        }

        return map(posts.save(post), user);
    }

    @Transactional(readOnly = true)
public Page<PostResponse> feed(
        String email,
        Pageable pageable
) {
    User currentUser = auth.current(email);

    var selectedCategories = userInterests
            .findByUser_Id(currentUser.getId())
            .stream()
            .map(UserInterest::getCategory)
            .map(Category::getSlug)
            .toList();

    if (selectedCategories.isEmpty()) {
        return Page.empty(pageable);
    }

    return posts
            .findDistinctByCategories_SlugInOrderByCreatedAtDesc(
                    selectedCategories,
                    pageable
            )
            .map(post -> map(post, currentUser));
}

    @Transactional(readOnly = true)
    public Page<PostResponse> byUser(
            String email,
            String username,
            Pageable pageable
    ) {
        User currentUser = auth.current(email);
        return posts
                .findByAuthorUsernameIgnoreCaseOrderByCreatedAtDesc(
                        username,
                        pageable
                )
                .map(post -> map(post, currentUser));
    }

    @Transactional(readOnly = true)
    public PostResponse one(String email, UUID id) {
        User currentUser = auth.current(email);
        Post post = posts
                .findWithDetailsById(id)
                .orElseThrow();

        return map(post, currentUser);
    }

    private PostResponse map(Post post, User currentUser) {
        User author = post.getAuthor();

        ExifResponse exifResponse = null;

        if (post.getExifData() != null) {
            ExifData exif = post.getExifData();

            exifResponse = new ExifResponse(
                    exif.getCameraMake(),
                    exif.getCameraModel(),
                    exif.getLensModel(),
                    exif.getFNumber(),
                    exif.getIso(),
                    exif.getExposureTime(),
                    exif.getFocalLength(),
                    exif.getDateTimeOriginal(),
                    exif.getWhiteBalance(),
                    exif.getFlash()
            );
        }

        String imageUrl = resolveImageUrl(post);

        return new PostResponse(
                post.getId(),

                new AuthorResponse(
                        author.getId(),
                        author.getName(),
                        author.getUsername(),
                        author.getAvatarUrl()
                ),

                imageUrl,
                post.getImageName(),
                post.getCaption(),

                post.getCategories()
                        .stream()
                        .map(Category::getSlug)
                        .collect(
                                Collectors.toCollection(
                                        LinkedHashSet::new
                                )
                        ),

                exifResponse,

                        likes.countByPostId(post.getId()),
                        comments.countByPost(post),
                        likes.existsByUserIdAndPostId(currentUser.getId(), post.getId()),

                post.getCreatedAt(),
                post.getUpdatedAt()
        );
    }

    private String resolveImageUrl(Post post) {
        String objectKey = post.getImageObjectKey();

        if (
                objectKey != null
                        && !objectKey.isBlank()
        ) {
            return storage.generateTemporaryUrl(objectKey);
        }

        /*
         * Compatibilidade com algum registro antigo que,
         * eventualmente, não possua imageObjectKey.
         */
        return post.getImageUrl();
    }
}