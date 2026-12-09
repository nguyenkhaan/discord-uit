package com.cloudian.backend.models;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import org.hibernate.annotations.BatchSize;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import com.cloudian.backend.commons.enums.DocumentVisibilityStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A document can be assigned to multiple collections and tags. */
@Entity
@Table(name = "document")
@Getter
@Setter
@NoArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploaded_by_user_id", nullable = false, updatable = false)
    private UserAccount uploadedBy;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "media_id", nullable = false)
    private Media media;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description")
    private String description;

    @Column(name = "slug", nullable = false, unique = true)
    private String slug;

    @Enumerated(EnumType.STRING)
    @Column(name = "visibility_status", nullable = false)
    private DocumentVisibilityStatus visibilityStatus = DocumentVisibilityStatus.HIDDEN;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "removed_by_user_id")
    private UserAccount removedBy;

    @Column(name = "removed_at")
    private Instant removedAt;

    @Column(name = "removal_reason")
    private String removalReason;

    /** Tăng nguyên tử bằng query riêng, không ghi đè từ entity. */
    @Column(name = "download_count", nullable = false, insertable = false, updatable = false)
    private long downloadCount;

    // Admin lists read tags/collections of every document: load them in batches, not one query per row.
    @BatchSize(size = 100)
    @OneToMany(mappedBy = "document", fetch = FetchType.LAZY)
    private Set<DocumentTag> documentTags = new HashSet<>();

    @BatchSize(size = 100)
    @OneToMany(mappedBy = "document", fetch = FetchType.LAZY)
    private Set<DocumentCollection> documentCollections = new HashSet<>();

    @OneToMany(mappedBy = "document", fetch = FetchType.LAZY)
    private Set<DocumentSubmission> submissions = new HashSet<>();
}
