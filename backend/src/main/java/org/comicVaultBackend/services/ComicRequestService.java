package org.comicVaultBackend.services;

import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.domain.regular.ComicRequestAndComic;
import org.comicVaultBackend.domain.regular.ComicRequestQuery;

import java.util.List;
import java.util.Optional;

public interface ComicRequestService {
    ComicRequestEntity createRequest(ComicRequestQuery requestQuery, String username);

    void save(ComicRequestEntity comicRequestEntity);

    Optional<ComicRequestEntity> getRequestById(Long requestId);

    Optional<ComicRequestEntity> getRequestByIdAndUser(Long requestId, String username);

    List<ComicRequestEntity> getRequestForUser(String username);

    List<ComicRequestEntity> getRequestForUserAndIdGc(String username, String idGc);

    void delete(ComicRequestEntity comicRequestEntity);

    void cleanInLibraryRequests();

    List<ComicRequestEntity> listAll();

    ComicRequestAndComic mapComicRequestAndEntity(ComicRequestEntity comicRequestEntity);
}
