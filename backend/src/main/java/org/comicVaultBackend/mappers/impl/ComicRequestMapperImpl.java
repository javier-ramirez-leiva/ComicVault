package org.comicVaultBackend.mappers.impl;

import org.comicVaultBackend.domain.dto.ComicRequestDTO;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.mappers.Mapper;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
public class ComicRequestMapperImpl implements Mapper<ComicRequestEntity, ComicRequestDTO> {
    private final ModelMapper modelMapper;

    public ComicRequestMapperImpl(ModelMapper modelMapper) {
        this.modelMapper = modelMapper;
    }

    @Override
    public ComicRequestDTO mapTo(Object comicRequestEntity) {
        return modelMapper.map(comicRequestEntity, ComicRequestDTO.class);
    }

    @Override
    public ComicRequestEntity mapFrom(ComicRequestDTO comicRequestDTO) {
        return modelMapper.map(comicRequestDTO, ComicRequestEntity.class);
    }
}
