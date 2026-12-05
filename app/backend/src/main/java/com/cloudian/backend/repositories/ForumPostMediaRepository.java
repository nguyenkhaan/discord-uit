package com.cloudian.backend.repositories;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.cloudian.backend.models.ForumPostMedia;

public interface ForumPostMediaRepository extends JpaRepository<ForumPostMedia, UUID> {
    List<ForumPostMedia> findByPost_Id(UUID postId);
}
