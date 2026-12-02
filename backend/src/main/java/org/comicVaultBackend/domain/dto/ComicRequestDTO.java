package org.comicVaultBackend.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;

import java.util.Date;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ComicRequestDTO {
    private Long requestId;
    private String idGc;
    private String title;
    private String link;
    private String image;
    private String category;
    private String year;
    private String size;
    List<ComicRequestEntity.ComicRequestComment> comments;
    private Date createdAt;
}
