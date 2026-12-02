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
import org.springframework.stereotype.Service;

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
        ComicRequestEntity requestEntity = ComicRequestEntity.builder()
                .idGc(requestQuery.getIdGc())
                .title(requestQuery.getTitle())
                .link(requestQuery.getLink())
                .image(requestQuery.getImage())
                .category(requestQuery.getCategory())
                .year(requestQuery.getYear())
                .size(requestQuery.getSize())
                .build();

        requestEntity.setComment(requestQuery.getComment());
        requestEntity.setUsername(username);
        save(requestEntity);
        return requestMapper.mapTo(requestEntity);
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
    public List<ComicRequestDTO> getRequestForUser(String username) {
        return StreamSupport.stream(comicRequestRepository.findAll().spliterator(), false)
                .filter(request -> request.getUsername().equals(username))
                .map(requestMapper::mapTo)
                .toList();
    }

    @Override
    @CVReadTransaction
    public Optional<ComicRequestEntity> getRequestByIdGc(String idGc) {
        return comicRequestRepository.findById(idGc);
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

}
