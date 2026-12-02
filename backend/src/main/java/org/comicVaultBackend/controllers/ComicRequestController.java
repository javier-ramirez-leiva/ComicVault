package org.comicVaultBackend.controllers;

import org.comicVaultBackend.domain.dto.ComicRequestDTO;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.domain.regular.ComicRequestAndComic;
import org.comicVaultBackend.domain.regular.ComicRequestQuery;
import org.comicVaultBackend.exceptions.EntityAlreadyExistringException;
import org.comicVaultBackend.exceptions.EntityNotFoundException;
import org.comicVaultBackend.exceptions.SlackNotifyException;
import org.comicVaultBackend.mappers.Mapper;
import org.comicVaultBackend.services.ComicRequestService;
import org.comicVaultBackend.services.ConfigurationService;
import org.comicVaultBackend.services.SlackNotifyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Nullable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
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
    @PostMapping(path = "/requests/me/all")
    public List<ComicRequestAndComic> listRequestsForUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        List<ComicRequestDTO> comicRequestEntities = comicRequestService.getRequestForUser(username);
        return comicRequestEntities.stream()
                // .filter(filterHistory::filterHistory)
                // .sorted(Comparator.comparing(HistoryEntity::getProgress_date).reversed())
                // .map(historyMapper::mapTo)
                .sorted(Comparator.comparing(ComicRequestDTO::getCreatedAt).reversed())
                .map(comicRequestService::mapComicRequestAndDTO)
                .collect(Collectors.toList());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER')")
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
        if (!comicRequestService.getRequestForUserAndIdGc(username, requestQuery.getIdGc()).isEmpty()) {
            //throw new EntityAlreadyExistringException(requestQuery.getIdGc(), EntityNotFoundException.Entity.REQUEST);
        }
        ComicRequestDTO comicRequestDTO = comicRequestService.createRequest(requestQuery, username);
        slackNotifyService.sendRequestNotification("Request", configurationService.getNotificationFile(), configurationService.getConfiguration().getSlackConfiguration().getSlackWebHook(), configurationService.getConfiguration().getSlackConfiguration().getComicVaultBaseUrl(),
                comicRequestDTO,
                username);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER')")
    @PostMapping(path = "/requests/clean")
    public void cleanRequests() {
        comicRequestService.cleanInLibraryRequests();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER')")
    @GetMapping(path = "/requests/get")
    public ComicRequestEntity getRequest(@RequestParam(name = "id", required = true) Long id)
            throws EntityNotFoundException {
        Optional<ComicRequestEntity> requestEntity = comicRequestService.getRequestById(id);
        if (requestEntity.isEmpty()) {
            throw new EntityNotFoundException(id, EntityNotFoundException.Entity.REQUEST);
        }
        return requestEntity.get();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @GetMapping(path = "/requests/me/getByIdGc")
    @Nullable
    public ComicRequestDTO getRequestMeByIdGc(@RequestParam(name = "idGc", required = true) String idGc) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        List<ComicRequestDTO> requestEntities = comicRequestService.getRequestForUserAndIdGc(username, idGc);
        return !requestEntities.isEmpty() ? requestEntities.get(0) : null;
    }

    @PreAuthorize("hasAnyAuthority('ADMIN','OWNER', 'CONTRIBUTOR', 'REQUESTER')")
    @GetMapping(path = "/requests/me/getById")
    public ComicRequestDTO getRequestMeById(@RequestParam(name = "idGc", required = true) Long id)
            throws EntityNotFoundException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        ComicRequestDTO comicRequestDTO = comicRequestService.getRequestByIdAndUser(id, username);
        if (comicRequestDTO == null) {
            throw new EntityNotFoundException(id, EntityNotFoundException.Entity.REQUEST);
        }
        return comicRequestDTO;
    }
}
