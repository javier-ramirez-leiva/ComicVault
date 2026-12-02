package org.comicVaultBackend.services.impl;

import org.comicVaultBackend.annotations.CVReadTransaction;
import org.comicVaultBackend.annotations.CVWriteTransaction;
import org.comicVaultBackend.domain.dto.ComicDTO;
import org.comicVaultBackend.domain.dto.ComicRequestDTO;
import org.comicVaultBackend.domain.entities.ComicEntity;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.domain.regular.ComicRequestAndComic;
import org.comicVaultBackend.domain.regular.ComicRequestQuery;
import org.comicVaultBackend.mappers.Mapper;
import org.comicVaultBackend.repositories.ComicRequestRepository;
import org.comicVaultBackend.services.ComicRequestService;
import org.comicVaultBackend.services.ComicService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

@Service
public class ComicRequestServiceImpl implements ComicRequestService {

    @Autowired
    private Mapper<ComicRequestEntity, ComicRequestDTO> requestMapper;

    @Autowired
    private Mapper<ComicEntity, ComicDTO> comicMapper;

    @Autowired
    private ComicRequestRepository comicRequestRepository;

    @Autowired
    private ComicService comicService;

    @Override
    @CVWriteTransaction
    public ComicRequestDTO createRequest(ComicRequestQuery requestQuery, String username) {
        List<ComicRequestEntity> listRequests = comicRequestRepository.findAllByIdGc(requestQuery.getIdGc());
        ComicRequestEntity requestEntity = null;
        // There should be only one match
        if (listRequests.size() > 0) {
            requestEntity = listRequests.get(0);
        } else {
            requestEntity = ComicRequestEntity.builder()
                    .idGc(requestQuery.getIdGc())
                    .title(requestQuery.getTitle())
                    .link(requestQuery.getLink())
                    .image(requestQuery.getImage())
                    .category(requestQuery.getCategory())
                    .year(requestQuery.getYear())
                    .size(requestQuery.getSize())
                    .comments(new ArrayList<>())
                    .build();
        }
        requestEntity.getComments().add(new ComicRequestEntity.ComicRequestComment(username, requestQuery.getComment()));
        save(requestEntity);
        return mapWithUsernameFilter(username, requestEntity);
    }

    @Override
    @CVWriteTransaction
    public void save(ComicRequestEntity comicRequestEntity) {
        comicRequestRepository.save(comicRequestEntity);
    }

    @Override
    @CVReadTransaction
    public List<ComicRequestEntity> listAll() {
        return StreamSupport
                .stream(
                        comicRequestRepository.findAllByOrderByCreatedAtDesc().spliterator(),
                        false)
                .collect(Collectors.toList());
    }

    @Override
    @CVReadTransaction
    public Optional<ComicRequestEntity> getRequestById(Long requestId) {
        return comicRequestRepository.findById(requestId);
    }

    @Override
    @CVReadTransaction
    @Nullable
    public ComicRequestDTO getRequestByIdAndUser(Long requestId, String username) {
        Optional<ComicRequestEntity> requestEntity = getRequestById(requestId);
        if (requestEntity.isEmpty() || requestEntity.get().getComments().stream().noneMatch(comment -> comment.getUser().equals(username))) {
            return null;
        }
        return mapWithUsernameFilter(username, requestEntity.get());
    }

    @Override
    @CVReadTransaction
    public List<ComicRequestDTO> getRequestForUser(String username) {
        return StreamSupport.stream(comicRequestRepository.findAll().spliterator(), false)
                .filter(request -> request.getComments().stream().anyMatch(comment -> comment.getUser().equals(username)))
                .map(requestEntity -> mapWithUsernameFilter(username, requestEntity))
                .toList();
    }

    @Override
    @CVReadTransaction
    public List<ComicRequestDTO> getRequestForUserAndIdGc(String username, String idGc) {
        return comicRequestRepository.findAllByIdGc(idGc).stream()
                .filter(request -> request.getComments().stream().anyMatch(comment -> comment.getUser().equals(username)))
                .map(requestEntity -> mapWithUsernameFilter(username, requestEntity))
                .toList();
    }

    @Override
    @CVWriteTransaction
    public void delete(ComicRequestEntity comicRequestEntity) {
        comicRequestRepository.delete(comicRequestEntity);
    }

    @Override
    @CVWriteTransaction
    public void cleanInLibraryRequests() {
        for (ComicRequestEntity comicRequestEntity : listAll()) {
            String idGc = comicRequestEntity.getIdGc();
            Optional<ComicEntity> comicOptional = comicService.getcomicbyidGc(idGc);
            if (comicOptional.isPresent()) {
                delete(comicRequestEntity);
            }
        }
    }

    @Override
    @CVReadTransaction
    public ComicRequestAndComic mapComicRequestAndDTO(ComicRequestDTO comicRequestDTO) {
        ComicRequestAndComic comicRequestAndComic = new ComicRequestAndComic();
        comicRequestAndComic.setComicRequest(requestMapper.mapTo(comicRequestDTO));
        Optional<ComicEntity> comicEntity = comicService.getcomicbyidGc(comicRequestDTO.getIdGc());
        if (comicEntity.isPresent()) {
            comicRequestAndComic.setComic(comicMapper.mapTo(comicEntity.get()));
        } else {
            comicRequestAndComic.setComic(null);
        }
        return comicRequestAndComic;
    }

    private ComicRequestDTO mapWithUsernameFilter(String username, ComicRequestEntity requestEntity) {
        ComicRequestDTO requestDTO = requestMapper.mapTo(requestEntity);
        requestDTO.setComments(requestDTO.getComments().stream()
                .filter(comment -> comment.getUser().equals(username)).toList());
        return requestDTO;
    }

}
