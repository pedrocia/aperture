package br.com.aperture.service;

import io.minio.BucketExistsArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.http.Method;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class StorageService {

    private final MinioClient minio;

    @Value("${app.minio.bucket}")
    private String bucket;

    @PostConstruct
    void init() {
        try {
            boolean bucketExists = minio.bucketExists(
                    BucketExistsArgs.builder()
                            .bucket(bucket)
                            .build()
            );

            if (!bucketExists) {
                minio.makeBucket(
                        MakeBucketArgs.builder()
                                .bucket(bucket)
                                .build()
                );
            }
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Não foi possível preparar o bucket MinIO",
                    e
            );
        }
    }

    public Stored upload(
            UUID userId,
            MultipartFile file
    ) {
        try {
            String originalFilename = Optional
                    .ofNullable(file.getOriginalFilename())
                    .orElse("image");

            String extension = "";

            if (originalFilename.contains(".")) {
                extension = originalFilename
                        .substring(originalFilename.lastIndexOf('.'))
                        .toLowerCase();
            }

            String objectKey =
                    "posts/"
                            + userId
                            + "/"
                            + UUID.randomUUID()
                            + extension;

            minio.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectKey)
                            .stream(
                                    file.getInputStream(),
                                    file.getSize(),
                                    -1
                            )
                            .contentType(file.getContentType())
                            .build()
            );

            String temporaryUrl = generateTemporaryUrl(objectKey);

            return new Stored(
                    objectKey,
                    temporaryUrl
            );
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Falha ao enviar imagem ao MinIO",
                    e
            );
        }
    }

    public String generateTemporaryUrl(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return null;
        }

        try {
            return minio.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(bucket)
                            .object(objectKey)
                            .expiry(7, TimeUnit.DAYS)
                            .build()
            );
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Falha ao gerar URL temporária da imagem: "
                            + objectKey,
                    e
            );
        }
    }

    public record Stored(
            String key,
            String url
    ) {
    }
}