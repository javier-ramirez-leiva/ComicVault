package org.comicVaultBackend.domain.regular;

import javax.annotation.Nullable;

import org.comicVaultBackend.domain.dto.ComicDTO;
import org.comicVaultBackend.domain.dto.ComicRequestDTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ComicRequestAndComic {
    private ComicRequestDTO comicRequest;
    @Nullable
    private ComicDTO comic;
}
