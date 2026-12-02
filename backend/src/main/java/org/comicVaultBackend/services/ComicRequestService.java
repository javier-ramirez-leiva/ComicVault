package org.comicVaultBackend.services;

import org.comicVaultBackend.domain.dto.ComicRequestDTO;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.domain.regular.ComicRequestAndComic;
import org.comicVaultBackend.domain.regular.ComicRequestQuery;
import org.springframework.lang.Nullable;

import java.util.List;
import java.util.Optional;

public interface ComicRequestService {
    ComicRequestDTO createRequest(ComicRequestQuery requestQuery, String username);

    void save(ComicRequestEntity comicRequestEntity);

    Optional<ComicRequestEntity> getRequestById(Long requestId);

    @Nullable
    ComicRequestDTO getRequestByIdAndUser(Long requestId, String username);

    List<ComicRequestDTO> getRequestForUser(String username);

    List<ComicRequestDTO> getRequestForUserAndIdGc(String username, String idGc);

    void delete(ComicRequestEntity comicRequestEntity);

    void cleanInLibraryRequests();

    List<ComicRequestEntity> listAll();

    ComicRequestAndComic mapComicRequestAndDTO(ComicRequestDTO comicRequestDTO);
}
