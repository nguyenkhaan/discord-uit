package com.cloudian.backend.modules.forum;

import java.security.SecureRandom;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import com.cloudian.backend.models.AnonymousAlias;
import com.cloudian.backend.models.ForumPost;
import com.cloudian.backend.repositories.AnonymousAliasRepository;
import com.cloudian.backend.repositories.ForumPostRepository;
import com.cloudian.backend.repositories.UserAccountRepository;

/**
 * Biệt danh ẩn danh: mỗi người một biệt danh trong mỗi bài,
 * biệt danh ở các bài khác nhau không liên kết được với nhau.
 */
@Service
public class AnonymousAliasService {

    private static final List<String> ANIMALS = List.of(
            "Cáo", "Cú Mèo", "Gấu Trúc", "Mèo Mun", "Sóc", "Rái Cá", "Chim Sẻ", "Cá Heo",
            "Hươu", "Thỏ", "Nhím", "Chim Cánh Cụt", "Gấu Koala", "Hải Cẩu", "Vẹt", "Tắc Kè");
    private static final int MAX_ATTEMPTS = 20;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final AnonymousAliasRepository aliasRepository;
    private final ForumPostRepository postRepository;
    private final UserAccountRepository userAccountRepository;
    private final TransactionTemplate insertTransaction;

    public AnonymousAliasService(
            AnonymousAliasRepository aliasRepository,
            ForumPostRepository postRepository,
            UserAccountRepository userAccountRepository,
            PlatformTransactionManager transactionManager) {
        this.aliasRepository = aliasRepository;
        this.postRepository = postRepository;
        this.userAccountRepository = userAccountRepository;
        this.insertTransaction = new TransactionTemplate(transactionManager);
        this.insertTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /** Dùng lại biệt danh đã có, chưa có thì tạo mới; bài phải đã được lưu trước đó */
    public String getOrCreate(UUID postId, UUID userId) {
        Optional<AnonymousAlias> existing = aliasRepository.findByForumPost_IdAndUser_Id(postId, userId);
        if (existing.isPresent()) {
            return existing.get().getDisplayAlias();
        }
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            String candidate = randomAlias();
            if (aliasRepository.existsByForumPost_IdAndDisplayAlias(postId, candidate)) {
                continue;
            }
            try {
                // Transaction riêng: trùng thì không làm hỏng transaction đang chạy
                return insertTransaction.execute(status -> insert(postId, userId, candidate));
            } catch (DataIntegrityViolationException exception) {
                // Hai request cùng tạo: lấy bản đã có, nếu không thì thử tên khác
                Optional<AnonymousAlias> created = aliasRepository.findByForumPost_IdAndUser_Id(postId, userId);
                if (created.isPresent()) {
                    return created.get().getDisplayAlias();
                }
            }
        }
        throw new IllegalStateException("Could not create an anonymous alias.");
    }

    /**
     * Biệt danh cho tác giả bài mới, trong cùng transaction tạo bài
     * (bài chưa commit nên không dùng transaction riêng được). Bài mới chưa có biệt danh nào nên không trùng.
     */
    public String createForNewPost(UUID postId, UUID authorUserId) {
        return insert(postId, authorUserId, randomAlias());
    }

    /** Biệt danh của nhiều người trong một bài, theo userId */
    public Map<UUID, String> aliasesInPost(UUID postId, Collection<UUID> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        return aliasRepository.findInPost(postId, userIds).stream()
                .collect(Collectors.toMap(alias -> alias.getUser().getId(), AnonymousAlias::getDisplayAlias));
    }

    /** Biệt danh của tác giả các bài, theo postId */
    public Map<UUID, String> postAuthorAliases(Collection<ForumPost> posts) {
        List<UUID> postIds = posts.stream().filter(ForumPost::isAnonymous).map(ForumPost::getId).toList();
        if (postIds.isEmpty()) {
            return Map.of();
        }
        return aliasRepository.findPostAuthorAliases(postIds).stream()
                .collect(Collectors.toMap(alias -> alias.getForumPost().getId(), AnonymousAlias::getDisplayAlias));
    }

    private String insert(UUID postId, UUID userId, String displayAlias) {
        AnonymousAlias alias = new AnonymousAlias();
        alias.setForumPost(postRepository.getReferenceById(postId));
        alias.setUser(userAccountRepository.getReferenceById(userId));
        alias.setDisplayAlias(displayAlias);
        return aliasRepository.saveAndFlush(alias).getDisplayAlias();
    }

    private static String randomAlias() {
        return ANIMALS.get(RANDOM.nextInt(ANIMALS.size())) + " " + (10 + RANDOM.nextInt(90));
    }
}
