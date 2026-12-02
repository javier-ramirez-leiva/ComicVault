package org.comicVaultBackend.services;

import org.comicVaultBackend.domain.entities.LogEntity;
import org.comicVaultBackend.domain.regular.LogFilter;
import org.springframework.lang.Nullable;

import java.util.List;

public interface LogService {

    List<LogEntity> listLogs(int page);

    List<LogEntity> filterLogs(int page, @Nullable LogFilter logFilter);

    void save(LogEntity log);

    void removeComicIdFromLog(String comicId);

    void removeSeriesIdFromLog(String comicId);

    List<LogEntity> findAllByJobId(long jobId);
}
