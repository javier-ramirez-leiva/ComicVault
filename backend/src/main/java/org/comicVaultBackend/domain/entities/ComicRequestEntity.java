package org.comicVaultBackend.domain.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "comicRequests")
public class ComicRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requestId;

    @NotNull(message = "idGc cannot be null")
    @Size(min = 1, message = "idGc cannot be empty")
    private String idGc;

    private String title;
    private String link;
    private String image;
    private String category;
    private String year;
    private String size;

    @ElementCollection
    @CollectionTable(
            name = "comicRequestComments",
            joinColumns = @JoinColumn(name = "requestId")
    )
    @OrderColumn(name = "position")
    @Builder.Default
    private List<ComicRequestComment> comments = new ArrayList<>();

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "createdAt", updatable = false)
    private Date createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null)
            createdAt = new Date();
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    @Embeddable
    public static class ComicRequestComment {

        @Column(name = "username", nullable = false)
        private String user;

        @Column(name = "comment", length = 4000)
        private String comment;
    }
}