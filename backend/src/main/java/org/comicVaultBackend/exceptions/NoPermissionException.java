package org.comicVaultBackend.exceptions;

public class NoPermissionException extends Exception {
    public EntityNotFoundException.Entity entity;

    public enum Action {
        DELETE,
    }

    public NoPermissionException(String id, EntityNotFoundException.Entity entity, Action action) {
        super(String.format("No permissions to perform %s action on %s `%s`", action, entity.name(), id));
        this.entity = entity;
    }

    public NoPermissionException(Long id, EntityNotFoundException.Entity entity, Action action) {
        super(String.format("No permissions to perform %s action on %s `%s`", action, entity.name(), id));
        this.entity = entity;
    }
}
