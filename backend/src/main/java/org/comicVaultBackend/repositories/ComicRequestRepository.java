package org.comicVaultBackend.repositories;

import java.util.List;

import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

public interface ComicRequestRepository extends CrudRepository<ComicRequestEntity, Long> {
    List<ComicRequestEntity> findAllByUsersContaining(String username);

    List<ComicRequestEntity> findAllByIdGc(String idgc);

    @Query("""
            SELECT c
            FROM ComicRequestEntity c
            WHERE :username MEMBER OF c.users
            AND c.idGc = :idGc
            """)
    List<ComicRequestEntity> findAllByUsernameAndIdGc(
            @Param("username") String username,
            @Param("idGc") String idGc);

    List<ComicRequestEntity> findAllByOrderByCreatedAtDesc();
}
