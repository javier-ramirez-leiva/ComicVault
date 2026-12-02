package org.comicVaultBackend.domain.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "comicRequests")
public class ComicRequestEntity {
    @Id
    @NotNull(message = "idGc cannot be null")
    @Size(min = 1, message = "idGc cannot be empty")
    private String idGc;
    private String title;
    private String link;
    private String image;
    private String category;
    private String year;
    private String size;
    private String username;
    private String comment;
    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "createdAt", updatable = false)
    private Date createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null)
            createdAt = new Date();
    }
}
