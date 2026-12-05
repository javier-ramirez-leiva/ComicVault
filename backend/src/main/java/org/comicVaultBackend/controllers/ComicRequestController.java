package org.comicVaultBackend.controllers;

import org.comicVaultBackend.domain.dto.ComicRequestDTO;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.domain.regular.ComicRequestAndComic;
import org.comicVaultBackend.domain.regular.ComicRequestQuery;
import org.comicVaultBackend.exceptions.EntityAlreadyExistringException;
import org.comicVaultBackend.exceptions.EntityNotFoundException;
import org.comicVaultBackend.exceptions.NoPermissionException;
import org.comicVaultBackend.exceptions.SlackNotifyException;
import org.comicVaultBackend.mappers.Mapper;
import org.comicVaultBackend.services.ComicRequestService;
import org.comicVaultBackend.services.ConfigurationService;
import org.comicVaultBackend.services.SlackNotifyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("${api.version}")
public class ComicRequestController {

    @Autowired
    private ComicRequestService comicRequestService;

    @Autowired
    private Mapper<ComicRequestEntity, ComicRequestDTO> requestMapper;

    @Autowired
    private SlackNotifyService slackNotifyService;

    @Autowired
    private ConfigurationService configurationService;

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @PostMapping(path = "/requests/all")
    public List<ComicRequestAndComic> listRequestsAllRequests() {
        List<ComicRequestEntity> comicRequestEntities = comicRequestService.listAll();
        return comicRequestEntities.stream()
                // .filter(filterHistory::filterHistory)
                // .sorted(Comparator.comparing(HistoryEntity::getProgress_date).reversed())
                .map(requestMapper::mapTo)
                .map(comicRequestService::mapComicRequestAndDTO)
                .collect(Collectors.toList());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @PostMapping(path = "/requests/create")
    public void createRequest(@RequestBody ComicRequestQuery requestQuery) throws EntityAlreadyExistringException, SlackNotifyException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        // Check if the username and idgc already exists
        if (comicRequestService.getRequestByIdGc(requestQuery.getIdGc()).isPresent()) {
            throw new EntityAlreadyExistringException(requestQuery.getIdGc(), EntityNotFoundException.Entity.REQUEST);
        }
        ComicRequestDTO comicRequestDTO = comicRequestService.createRequest(requestQuery, username);
        slackNotifyService.sendRequestNotification("Request", configurationService.getNotificationFile(), configurationService.getConfiguration().getSlackConfiguration().getSlackWebHook(), configurationService.getConfiguration().getSlackConfiguration().getComicVaultBaseUrl(),
                comicRequestDTO,
                username);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @PostMapping(path = "/requests/clean")
    public void cleanRequests() {
        comicRequestService.cleanInLibraryRequests();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @GetMapping(path = "/requests/get")
    public ComicRequestEntity getRequest(@RequestParam(name = "idGc", required = true) String idGc)
            throws EntityNotFoundException {
        Optional<ComicRequestEntity> requestEntity = comicRequestService.getRequestByIdGc(idGc);
        if (requestEntity.isEmpty()) {
            throw new EntityNotFoundException(idGc, EntityNotFoundException.Entity.REQUEST);
        }
        return requestEntity.get();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR')")
    @DeleteMapping(path = "/requests/delete")
    public void deleteRequest(@RequestParam(name = "idGc", required = true) String idGc)
            throws EntityNotFoundException {
        Optional<ComicRequestEntity> requestEntity = comicRequestService.getRequestByIdGc(idGc);
        if (requestEntity.isEmpty()) {
            throw new EntityNotFoundException(idGc, EntityNotFoundException.Entity.REQUEST);
        }
        comicRequestService.delete(requestEntity.get());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR',  'REQUESTER')")
    @DeleteMapping(path = "/requests/me/delete")
    public void deleteMeRequest(@RequestParam(name = "idGc", required = true) String idGc)
            throws EntityNotFoundException, NoPermissionException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Optional<ComicRequestEntity> requestEntity = comicRequestService.getRequestByIdGc(idGc);
        if (requestEntity.isEmpty()) {
            throw new EntityNotFoundException(idGc, EntityNotFoundException.Entity.REQUEST);
        }
        if (!requestEntity.get().getUsername().equals(username)) {
            throw new NoPermissionException(idGc, EntityNotFoundException.Entity.REQUEST, NoPermissionException.Action.DELETE);
        }
        comicRequestService.delete(requestEntity.get());
    }
}
