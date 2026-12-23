
package com.templehostel.controller;

import com.templehostel.dto.Dtos.*;
import com.templehostel.model.HostelSettings;
import com.templehostel.service.BookingService;
import com.templehostel.service.RoomService;
import com.templehostel.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Public endpoints. Nothing here returns pilgrim booking data.
 */
@RestController
@RequestMapping("/api")
public class PublicController {

    private final BookingService bookingService;
    private final RoomService roomService;
    private final SettingsService settingsService;

    // Correct constructor name
    public PublicController(
            BookingService bookingService,
            RoomService roomService,
            SettingsService settingsService) {

        this.bookingService = bookingService;
        this.roomService = roomService;
        this.settingsService = settingsService;
    }

    @GetMapping("/rooms")
    public List<RoomView> rooms() {
        return roomService.listAll();
    }

    @GetMapping("/rooms/available")
    public List<RoomView> available(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate checkIn,

            @RequestParam(defaultValue = "1") int days,

            @RequestParam(required = false) Integer pilgrims) {

        return roomService.search(checkIn, days, pilgrims);
    }

    @GetMapping("/rooms/{id}")
    public RoomView room(@PathVariable String id) {
        return roomService.get(id);
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingSubmitted book(
            @Valid @RequestBody BookingRequest request) {

        return bookingService.submit(request);
    }

    @GetMapping("/contact")
    public HostelSettings contact() {
        return settingsService.get();
    }
}
