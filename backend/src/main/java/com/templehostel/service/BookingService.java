
package com.templehostel.service;

import com.templehostel.dto.Dtos.*;
import com.templehostel.exception.ConflictException;
import com.templehostel.exception.NotFoundException;
import com.templehostel.model.Booking;
import com.templehostel.model.BookingStatus;
import com.templehostel.model.Room;
import com.templehostel.repository.BookingRepository;
import com.templehostel.repository.RoomRepository;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final String REF_CHARS =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookings;
    private final RoomRepository rooms;
    private final RoomService roomService;
    private final MongoTemplate mongo;

    private final Object approvalLock = new Object();

    public BookingService(
            BookingRepository bookings,
            RoomRepository rooms,
            RoomService roomService,
            MongoTemplate mongo
    ) {
        this.bookings = bookings;
        this.rooms = rooms;
        this.roomService = roomService;
        this.mongo = mongo;
    }

    // ================= PUBLIC: BOOKING =================

    public BookingSubmitted submit(BookingRequest r) {

        Booking b = new Booking();

        b.setBookingReference(newReference());
        b.setFullName(r.fullName().trim());
        b.setContactNumber(normalizeNumber(r.contactNumber()));
        b.setNumberOfPilgrims(r.numberOfPilgrims());
        b.setNumberOfDays(r.numberOfDays());
        b.setNativeLocation(r.nativeLocation().trim());
        b.setCheckInDate(r.checkInDate());

        b.setCheckOutDate(
                r.checkInDate().plusDays(r.numberOfDays())
        );

        b.setAdditionalRequirements(
                r.additionalRequirements() == null
                        ? ""
                        : r.additionalRequirements().trim()
        );

        b.setBookingStatus(BookingStatus.PENDING);
        b.setCreatedAt(Instant.now());
        b.setUpdatedAt(b.getCreatedAt());

        bookings.save(b);

        return new BookingSubmitted(
                b.getBookingReference(),
                BookingStatus.PENDING,
                "Your booking request has been submitted successfully. "
                        + "The hostel administrator will verify room availability "
                        + "and contact you shortly."
        );
    }

    // ================= BOOKING REFERENCE =================

    private String newReference() {

        String ref;

        do {
            StringBuilder sb = new StringBuilder("TH-")
                    .append(
                            LocalDate.now(RoomService.ZONE)
                                    .format(DateTimeFormatter.BASIC_ISO_DATE)
                    )
                    .append('-');

            for (int i = 0; i < 5; i++) {
                sb.append(
                        REF_CHARS.charAt(
                                RANDOM.nextInt(REF_CHARS.length())
                        )
                );
            }

            ref = sb.toString();

        } while (bookings.existsByBookingReference(ref));

        return ref;
    }

    // ================= MOBILE NUMBER =================

    private static String normalizeNumber(String number) {

        String digits = number.replaceAll("\\D", "");

        return digits.length() > 10
                ? digits.substring(digits.length() - 10)
                : digits;
    }

    // ================= ADMIN: SEARCH BOOKINGS =================

    public List<Booking> search(
            String q,
            BookingStatus status,
            LocalDate checkIn
    ) {
        Query query = new Query()
                .with(Sort.by(Sort.Direction.DESC, "createdAt"));

        if (q != null && !q.isBlank()) {
            Pattern p = Pattern.compile(
                    Pattern.quote(q.trim()),
                    Pattern.CASE_INSENSITIVE
            );

            query.addCriteria(
                    new Criteria().orOperator(
                            Criteria.where("fullName").regex(p),
                            Criteria.where("contactNumber").regex(p),
                            Criteria.where("bookingReference").regex(p)
                    )
            );
        }

        if (status != null) {
            query.addCriteria(
                    Criteria.where("bookingStatus").is(status)
            );
        }

        if (checkIn != null) {
            query.addCriteria(
                    Criteria.where("checkInDate").is(checkIn)
            );
        }

        return mongo.find(query, Booking.class);
    }

    // ================= GET BOOKING =================

    public Booking get(String id) {
        return bookings.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Booking not found")
                );
    }

    // ================= SUITABLE ROOMS =================

    public List<RoomView> suitableRooms(String id) {

        Booking b = get(id);

        return rooms.findAll(Sort.by("roomNumber"))
                .stream()
                .filter(r -> !r.isUnderMaintenance())
                .filter(r ->
                        roomService.isFree(
                                r.getId(),
                                b.getCheckInDate(),
                                b.getCheckOutDate(),
                                b.getId()
                        )
                )
                .map(r ->
                        roomService.view(
                                r,
                                b.getCheckInDate(),
                                b.getCheckOutDate()
                        )
                )
                .toList();
    }

    // ================= ADMIN: APPROVE BOOKING =================

    public Booking approve(String id, String roomId) {

        synchronized (approvalLock) {

            Booking b = get(id);

            if (b.getBookingStatus() != BookingStatus.PENDING) {
                throw new ConflictException(
                        "Only pending requests can be approved"
                );
            }

            Room room = (roomId == null || roomId.isBlank())
                    ? autoPick(b)
                    : roomService.getEntity(roomId);

            ensureRoomFits(room, b);

            b.setAssignedRoomId(room.getId());
            b.setBookingStatus(BookingStatus.APPROVED);
            b.setRejectionReason(null);

            return touchAndSave(b);
        }
    }

    // ================= ADMIN: REJECT BOOKING =================

    public Booking reject(String id, String reason) {

        synchronized (approvalLock) {

            Booking b = get(id);

            if (b.getBookingStatus() != BookingStatus.PENDING) {
                throw new ConflictException(
                        "Only pending requests can be rejected"
                );
            }

            b.setBookingStatus(BookingStatus.REJECTED);
            b.setRejectionReason(
                    reason == null ? "" : reason.trim()
            );
            b.setAssignedRoomId(null);

            return touchAndSave(b);
        }
    }

    // ================= ADMIN: CANCEL BOOKING =================

    public Booking cancel(String id) {

        synchronized (approvalLock) {

            Booking b = get(id);

            if (b.getBookingStatus() != BookingStatus.APPROVED
                    && b.getBookingStatus() != BookingStatus.PENDING) {
                throw new ConflictException(
                        "Only pending or approved bookings can be cancelled"
                );
            }

            b.setBookingStatus(BookingStatus.CANCELLED);

            return touchAndSave(b);
        }
    }

    // ================= ADMIN: COMPLETE BOOKING =================

    public Booking complete(String id) {

        synchronized (approvalLock) {

            Booking b = get(id);

            if (b.getBookingStatus() != BookingStatus.APPROVED) {
                throw new ConflictException(
                        "Only approved bookings can be marked completed"
                );
            }

            b.setBookingStatus(BookingStatus.COMPLETED);

            return touchAndSave(b);
        }
    }

    // ================= ADMIN: UPDATE BOOKING =================

    public Booking update(String id, BookingUpdateRequest r) {

        synchronized (approvalLock) {

            Booking b = get(id);

            b.setFullName(r.fullName().trim());
            b.setContactNumber(normalizeNumber(r.contactNumber()));
            b.setNumberOfPilgrims(r.numberOfPilgrims());
            b.setNumberOfDays(r.numberOfDays());
            b.setNativeLocation(r.nativeLocation().trim());
            b.setCheckInDate(r.checkInDate());

            b.setCheckOutDate(
                    r.checkInDate().plusDays(r.numberOfDays())
            );

            b.setAdditionalRequirements(
                    r.additionalRequirements() == null
                            ? ""
                            : r.additionalRequirements().trim()
            );

            if (b.getBookingStatus() == BookingStatus.APPROVED) {

                String roomId =
                        (r.assignedRoomId() == null
                                || r.assignedRoomId().isBlank())
                                ? b.getAssignedRoomId()
                                : r.assignedRoomId();

                if (roomId == null || roomId.isBlank()) {
                    throw new ConflictException(
                            "Please assign a room to this approved booking"
                    );
                }

                ensureRoomFits(
                        roomService.getEntity(roomId),
                        b
                );

                b.setAssignedRoomId(roomId);

            } else if (r.assignedRoomId() != null
                    && !r.assignedRoomId().isBlank()) {

                roomService.getEntity(r.assignedRoomId());
            }

            return touchAndSave(b);
        }
    }

    // ================= HELPER METHODS =================

    private Booking touchAndSave(Booking b) {
        b.setUpdatedAt(Instant.now());
        return bookings.save(b);
    }

    private void ensureRoomFits(Room room, Booking b) {

        if (room.isUnderMaintenance()) {
            throw new ConflictException(
                    "Room " + room.getRoomNumber()
                            + " is under maintenance"
            );
        }

        if (!roomService.isFree(
                room.getId(),
                b.getCheckInDate(),
                b.getCheckOutDate(),
                b.getId()
        )) {
            throw new ConflictException(
                    "Room " + room.getRoomNumber()
                            + " already has an approved booking "
                            + "that overlaps these dates"
            );
        }
    }

    // ================= AUTOMATIC ROOM ASSIGNMENT =================

    private Room autoPick(Booking b) {

        return rooms.findAll().stream()
                .filter(r -> !r.isUnderMaintenance())
                .filter(r ->
                        roomService.isFree(
                                r.getId(),
                                b.getCheckInDate(),
                                b.getCheckOutDate(),
                                b.getId()
                        )
                )
                .min(
                        Comparator.comparing(
                                Room::getRoomNumber,
                                Comparator.nullsLast(
                                        Comparator.naturalOrder()
                                )
                        )
                )
                .orElseThrow(() ->
                        new ConflictException(
                                "No available room is free for these dates. "
                                        + "Add a room or change the dates."
                        )
                );
    }

    // ================= DASHBOARD STATISTICS =================

    public DashboardStats stats() {

        List<Room> all = rooms.findAll();

        Set<String> occupied =
                bookings.findStayingOn(RoomService.today())
                        .stream()
                        .map(Booking::getAssignedRoomId)
                        .filter(id -> id != null)
                        .collect(Collectors.toSet());

        long maintenance = all.stream()
                .filter(Room::isUnderMaintenance)
                .count();

        long occupiedCount = all.stream()
                .filter(r -> !r.isUnderMaintenance()
                        && occupied.contains(r.getId()))
                .count();

        long available =
                all.size() - maintenance - occupiedCount;

        return new DashboardStats(
                all.size(),
                available,
                occupiedCount,
                maintenance,
                bookings.countByBookingStatus(BookingStatus.PENDING),
                bookings.countByBookingStatus(BookingStatus.APPROVED),
                bookings.countByBookingStatus(BookingStatus.REJECTED),
                bookings.countByBookingStatus(BookingStatus.CANCELLED),
                bookings.countByBookingStatus(BookingStatus.COMPLETED)
        );
    }
}
