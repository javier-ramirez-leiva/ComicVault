package org.comicVaultBackend.config;

import jakarta.servlet.http.HttpServletRequest;
import org.apache.coyote.BadRequestException;
import org.comicVaultBackend.domain.dto.ResponseErrorDTO;
import org.comicVaultBackend.domain.entities.ExceptionEntity;
import org.comicVaultBackend.exceptions.*;
import org.comicVaultBackend.services.ExceptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.webmvc.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.Arrays;
import java.util.Date;
import java.util.List;

import static org.comicVaultBackend.exceptions.EntityNotFoundException.Entity.REFRESH_TOKEN;

@ControllerAdvice
public class GlobalExceptionHandler {

    @Autowired
    private ExceptionService exceptionService;

    private void printAndStoreException(Exception ex) {
        System.out.println(ex.getMessage());
        System.out.println(Arrays.toString(ex.getStackTrace()));
        //FileNotFoundException happens a lot when mini pages are not there. Filter it
        if (ex instanceof FileNotFoundException exNotFound && exNotFound.getMessage().contains("covers/mini")) {
            return;
        }

        if (ex instanceof EntityNotFoundException exNotFound && exNotFound.entity == REFRESH_TOKEN) {
            return;
        }
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        String endpoint = null;
        String httpMethod = null;
        String queryString = null;

        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            endpoint = request.getRequestURI();
            httpMethod = request.getMethod();
            queryString = request.getQueryString();

        }

        ExceptionEntity exception = ExceptionEntity.builder()
                .timeStamp(new Date())
                .message(ex.getMessage())
                .type(ex.getClass().getSimpleName())
//                .details(Arrays.stream(ex.getStackTrace()[0])
//                        .map(StackTraceElement::toString)
//                        .toList())
                .details(List.of(ex.getStackTrace()[0].toString()))
                .username(username)
                .endpoint(endpoint)
                .build();
        exceptionService.save(exception);


    }

    //FORBIDDEN
    @ExceptionHandler(ForbiddenAuthException.class)
    public ResponseEntity<ResponseErrorDTO> handleForbiddenAuthException(ForbiddenAuthException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.FORBIDDEN;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "AUTH_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //NOT_FOUND
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ResponseErrorDTO> handleResourceNotFound(ResourceNotFoundException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.NOT_FOUND;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "RESOURCE_NOT_FOUND", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ResponseErrorDTO> handleEntityNotFoundException(EntityNotFoundException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.NOT_FOUND;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "RESOURCE_ENTITY_NOT_FOUND", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(EntityWriteException.class)
    public ResponseEntity<ResponseErrorDTO> handleEntityWriteException(EntityWriteException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.CONFLICT;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "RESOURCE_ENTITY_NOT_FOUND", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<ResponseErrorDTO> handleUsernameNotFoundException(UsernameNotFoundException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.NOT_FOUND;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "USER_DETAILS_NOT_FOUND", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //BAD_REQUEST
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ResponseErrorDTO> handleIllegalArgument(IllegalArgumentException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_REQUEST;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "INVALID_ARGUMENT", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ResponseErrorDTO> handleBadRequestException(BadRequestException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_REQUEST;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "BAD_AUTH_REQUEST", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(IllegalAccessException.class)
    public ResponseEntity<ResponseErrorDTO> handleIllegalAccessException(IllegalAccessException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_REQUEST;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "ILLEGAL_ENTITY_ACCESS", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ConfigurationArgumentException.class)
    public ResponseEntity<ResponseErrorDTO> handleConfigurationException(ConfigurationArgumentException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_REQUEST;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "INVALID_CONFIGURATION_ARGUMENT", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //BAD_GATEWAY
    @ExceptionHandler(ComicScrapperGatewayException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicScrapperGatewayException(ComicScrapperGatewayException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_GATEWAY;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "SCRAPER_GATEWAY_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ComicScrapperGatewayPageException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicScrapperGatewayPageException(ComicScrapperGatewayPageException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_GATEWAY;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "SCRAPER_PAGE_GATEWAY_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(SlackNotifyException.class)
    public ResponseEntity<ResponseErrorDTO> handleSlackNotifyException(SlackNotifyException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.BAD_GATEWAY;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "SLACK_GATEWAY_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //UNPROCESSABLE_ENTITY
    @ExceptionHandler(ComicScrapperParsingException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicScrapperParsingException(ComicScrapperParsingException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.UNPROCESSABLE_ENTITY;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "SCRAPER_PARSING_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //CONFLICT
    @ExceptionHandler(EntityAlreadyExistringException.class)
    public ResponseEntity<ResponseErrorDTO> hnadleEntityAlreadyExistringException(EntityAlreadyExistringException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.CONFLICT;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "RESOURCE_ALREADY_EXISTING_FOUND", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(AtLeastOneAdminException.class)
    public ResponseEntity<ResponseErrorDTO> handleAtLeastOneAdminException(AtLeastOneAdminException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.CONFLICT;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "ONE_ADMIN", status.value());
        return ResponseEntity.status(status).body(error);
    }

    //INTERNAL_SERVER_ERROR
    @ExceptionHandler(ConfigurationValueException.class)
    public ResponseEntity<ResponseErrorDTO> handleConfigurationValueException(ConfigurationValueException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "INVALID_CONFIGURATION_VALUE", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ComicScrapperUntreatedException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicScrapperUntreatedException(ComicScrapperUntreatedException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "SCRAPER_UNKNOWN_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(EmptySeriesException.class)
    public ResponseEntity<ResponseErrorDTO> handleEmptySeriesException(EmptySeriesException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "EMPTY_SERIES", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(FileManagerException.class)
    public ResponseEntity<ResponseErrorDTO> handleFileManagerException(FileManagerException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "FILES_INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(DownloadException.class)
    public ResponseEntity<ResponseErrorDTO> handleDownloadException(DownloadException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "DOWNLOAD_INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(DownloadToDeviceException.class)
    public ResponseEntity<ResponseErrorDTO> handleDownloadToDeviceException(DownloadToDeviceException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "DOWNLOAD_DEVICE_INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ComicMetaDataException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicMetaDataException(ComicMetaDataException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "METADATA_INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ComicFileException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicFileException(ComicFileException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "COMIC_FILE_INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(ComicVineException.class)
    public ResponseEntity<ResponseErrorDTO> handleComicVineException(ComicVineException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "COMIC_VINE_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler({IOException.class, Exception.class})
    public ResponseEntity<ResponseErrorDTO> handleInternalServerException(Exception ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "INTERNAL_ERROR", status.value());
        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(NoPermissionException.class)
    public ResponseEntity<ResponseErrorDTO> handleNoPermissionExceptionException(NoPermissionException ex) {
        printAndStoreException(ex);
        HttpStatus status = HttpStatus.FORBIDDEN;
        ResponseErrorDTO error = new ResponseErrorDTO(ex.getMessage(), "NO_PERMISSIONS_FOR_ACTION", status.value());
        return ResponseEntity.status(status).body(error);
    }
}
