package org.comicVaultBackend.domain.dto;

import java.util.Date;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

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
    private List<String> users;
    private List<String> comments;
    private Date createdAt;
}
