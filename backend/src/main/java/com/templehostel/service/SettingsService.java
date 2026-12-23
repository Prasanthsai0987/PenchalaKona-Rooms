package com.templehostel.service;

import com.templehostel.dto.Dtos.SettingsRequest;
import com.templehostel.model.HostelSettings;
import com.templehostel.repository.SettingsRepository;
import org.springframework.stereotype.Service;

@Service
public class SettingsService {

    private final SettingsRepository repo;

    public SettingsService(SettingsRepository repo) {
        this.repo = repo;
    }

    public HostelSettings get() {
        return repo.findById(HostelSettings.ID).orElseGet(() -> {
            HostelSettings s = new HostelSettings();
            s.setHostelName("Sri Temple Pilgrim Hostel");
            s.setAdminName("Hostel Administrator");
            s.setContactNumber("9876543210");
            s.setWhatsappNumber("9876543210");
            s.setEmail("hostel@example.com");
            s.setAddress("Temple Road, Your Town, Andhra Pradesh, India");
            s.setMapEmbedUrl("");
            return repo.save(s);
        });
    }

    public HostelSettings update(SettingsRequest r) {
        HostelSettings s = get();
        s.setHostelName(r.hostelName().trim());
        s.setAdminName(r.adminName().trim());
        s.setContactNumber(r.contactNumber().trim());
        s.setWhatsappNumber(r.whatsappNumber().trim());
        s.setEmail(r.email() == null ? "" : r.email().trim());
        s.setAddress(r.address() == null ? "" : r.address().trim());
        s.setMapEmbedUrl(r.mapEmbedUrl() == null ? "" : r.mapEmbedUrl().trim());
        return repo.save(s);
    }
}