package br.com.aperture.service;

import br.com.aperture.entity.Category;
import br.com.aperture.entity.User;
import br.com.aperture.entity.UserInterest;
import br.com.aperture.repository.CategoryRepository;
import br.com.aperture.repository.UserInterestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserInterestService {

    private final UserInterestRepository interests;
    private final CategoryRepository categories;
    private final AuthService auth;

    @Transactional(readOnly = true)
    public List<String> getUserInterests(String email) {
        User currentUser = auth.current(email);

        return interests.findByUser_Id(currentUser.getId())
                .stream()
                .map(UserInterest::getCategory)
                .map(Category::getSlug)
                .sorted()
                .toList();
    }

    @Transactional
    public List<String> updateUserInterests(
            String email,
            List<String> categorySlugs
    ) {
        User currentUser = auth.current(email);

        Set<String> normalizedSlugs = new LinkedHashSet<>();

        if (categorySlugs != null) {
            categorySlugs.stream()
                    .filter(slug -> slug != null && !slug.isBlank())
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .forEach(normalizedSlugs::add);
        }

        List<Category> selectedCategories =
                categories.findBySlugIn(normalizedSlugs);

        if (selectedCategories.size() != normalizedSlugs.size()) {
            Set<String> foundSlugs = selectedCategories.stream()
                    .map(Category::getSlug)
                    .collect(Collectors.toSet());

            List<String> invalidSlugs = normalizedSlugs.stream()
                    .filter(slug -> !foundSlugs.contains(slug))
                    .toList();

            throw new IllegalArgumentException(
                    "Categorias inválidas: "
                            + String.join(", ", invalidSlugs)
            );
        }

        interests.deleteByUser_Id(currentUser.getId());
        interests.flush();

        List<UserInterest> newInterests = selectedCategories.stream()
                .map(category -> new UserInterest(currentUser, category))
                .toList();

        interests.saveAll(newInterests);

        return selectedCategories.stream()
                .map(Category::getSlug)
                .sorted()
                .toList();
    }
}