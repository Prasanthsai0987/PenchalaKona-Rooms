package com.templehostel.controller;

import com.templehostel.dto.Dtos.*;
import com.templehostel.model.Booking;
import com.templehostel.model.BookingStatus;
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

/** Admin endpoints (no authentication in this version). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final BookingService bookingService;
    private final RoomService roomService;
    private final SettingsService settingsService;

    public AdminController(
            BookingService bookingService,
            RoomService roomService,
            SettingsService settingsService) {
        this.bookingService = bookingService;
        this.roomService = roomService;
        this.settingsService = settingsService;
    }

    @GetMapping("/dashboard")
    public DashboardStats dashboard() { return bookingService.stats(); }

    // ----- bookings -----
    @GetMapping("/bookings")
    public List<Booking> bookings(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn) {
        return bookingService.search(q, status, checkIn);
    }

    @GetMapping("/bookings/{id}")
    public Booking booking(@PathVariable String id) { return bookingService.get(id); }

    @GetMapping("/bookings/{id}/suitable-rooms")
    public List<RoomView> suitableRooms(@PathVariable String id) { return bookingService.suitableRooms(id); }

    @PutMapping("/bookings/{id}/approve")
    public Booking approve(@PathVariable String id, @RequestBody(required = false) ApproveRequest body) {
        return bookingService.approve(id, body == null ? null : body.roomId());
    }

    @PutMapping("/bookings/{id}/reject")
    public Booking reject(@PathVariable String id, @RequestBody(required = false) RejectRequest body) {
        return bookingService.reject(id, body == null ? null : body.reason());
    }

    @PutMapping("/bookings/{id}/cancel")
    public Booking cancel(@PathVariable String id) { return bookingService.cancel(id); }

    @PutMapping("/bookings/{id}/complete")
    public Booking complete(@PathVariable String id) { return bookingService.complete(id); }

    @PutMapping("/bookings/{id}")
    public Booking update(@PathVariable String id, @Valid @RequestBody BookingUpdateRequest body) {
        return bookingService.update(id, body);
    }

    // ----- rooms -----
    @GetMapping("/rooms")
    public List<RoomView> rooms() { return roomService.listAll(); }

    @PostMapping("/rooms")
    @ResponseStatus(HttpStatus.CREATED)
    public RoomView createRoom(@Valid @RequestBody RoomRequest body) { return roomService.create(body); }

    @PutMapping("/rooms/{id}")
    public RoomView updateRoom(@PathVariable String id, @Valid @RequestBody RoomRequest body) {
        return roomService.update(id, body);
    }

    @DeleteMapping("/rooms/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoom(@PathVariable String id) { roomService.delete(id); }

    // ----- settings -----
    @GetMapping("/settings")
    public HostelSettings settings() { return settingsService.get(); }

    @PutMapping("/settings")
    public HostelSettings updateSettings(@Valid @RequestBody SettingsRequest body) {
        return settingsService.update(body);
    }
}
