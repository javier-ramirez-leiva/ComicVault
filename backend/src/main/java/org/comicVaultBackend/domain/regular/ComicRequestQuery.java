package org.comicVaultBackend.domain.regular;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ComicRequestQuery {
    private String idGc;
    private String title;
    private String link;
    private String image;
    private String category;
    private String year;
    private String size;
    private String comment;
}
