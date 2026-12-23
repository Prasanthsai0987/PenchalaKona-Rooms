package com.templehostel.repository;

import com.templehostel.model.HostelSettings;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SettingsRepository extends MongoRepository<HostelSettings, String> { }
