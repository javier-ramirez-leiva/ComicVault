package org.comicVaultBackend.repositories;

import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface ComicRequestRepository extends CrudRepository<ComicRequestEntity, Long> {
    List<ComicRequestEntity> findAllByIdGc(String idgc);

    List<ComicRequestEntity> findAllByOrderByCreatedAtDesc();
}
