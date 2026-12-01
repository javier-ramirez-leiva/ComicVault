package org.comicVaultBackend.services;

import org.comicVaultBackend.domain.dto.ComicSearchDetailsDTO;
import org.comicVaultBackend.domain.entities.ComicEntity;
import org.comicVaultBackend.domain.entities.ComicRequestEntity;
import org.comicVaultBackend.exceptions.SlackNotifyException;

import java.nio.file.Path;

public interface SlackNotifyService {
    void sendGenericNotification(String template, Path notificationFile, String slackWebHook, String comicVaultBaseUrl, String username) throws SlackNotifyException;

    void sendDownloadNotification(String template, Path notificationFile, String slackWebHook, String comicVaultBaseUrl, ComicSearchDetailsDTO comicSearchDetailsDto, ComicEntity comicEntity, String username) throws SlackNotifyException;

    void sendRequestNotification(String template, Path notificationFile, String slackWebHook, String comicVaultBaseUrl, ComicRequestEntity comicRequestEntity, String username) throws SlackNotifyException;

}
