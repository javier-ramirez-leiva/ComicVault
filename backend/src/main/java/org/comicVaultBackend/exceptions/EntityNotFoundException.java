package org.comicVaultBackend.exceptions;

public class EntityNotFoundException extends Exception {

    public Entity entity;

    public enum Entity {
        COMIC,
        COMIC_SEARCH,
        SERIES,
        USER,
        REFRESH_TOKEN,
        DEVICES,
        JOB,
        EXCEPTION,
        REQUEST
    }

    public EntityNotFoundException(String id, Entity entity) {
        super(String.format("%s not found: %s", entity.name(), id));
        this.entity = entity;
    }

    public EntityNotFoundException(Long id, Entity entity) {
        super(String.format("%s not found: %s", entity.name(), id));
        this.entity = entity;
    }
}
