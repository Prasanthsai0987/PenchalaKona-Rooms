
package com.templehostel.service;

import com.templehostel.dto.Dtos.RoomRequest;
import com.templehostel.dto.Dtos.RoomView;
import com.templehostel.exception.ConflictException;
import com.templehostel.exception.NotFoundException;
import com.templehostel.model.BookingStatus;
import com.templehostel.model.Room;
import com.templehostel.repository.BookingRepository;
import com.templehostel.repository.RoomRepository;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class RoomService {

    public static final ZoneId ZONE =
            ZoneId.of("Asia/Kolkata");

    private final RoomRepository rooms;
    private final BookingRepository bookings;

    public RoomService(
            RoomRepository rooms,
            BookingRepository bookings
    ) {
        this.rooms = rooms;
        this.bookings = bookings;
    }

    public static LocalDate today() {
        return LocalDate.now(ZONE);
    }

    public Room getEntity(String id) {
        return rooms.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Room not found"));
    }

    public boolean isFree(
            String roomId,
            LocalDate from,
            LocalDate to,
            String ignoreBookingId
    ) {
        return bookings.findOverlapping(roomId, from, to)
                .stream()
                .noneMatch(b ->
                        ignoreBookingId == null
                                || !ignoreBookingId.equals(b.getId())
                );
    }

    public RoomView view(
            Room room,
            LocalDate from,
            LocalDate to
    ) {
        String status;

        if (room.isUnderMaintenance()) {
            status = "MAINTENANCE";
        } else if (isFree(room.getId(), from, to, null)) {
            status = "AVAILABLE";
        } else {
            status = "BOOKED";
        }

        return new RoomView(
                room.getId(),
                room.getRoomNumber(),
                room.getPrice(),
                room.isUnderMaintenance(),
                status
        );
    }

    public List<RoomView> listAll() {
        LocalDate currentDate = today();

        return rooms.findAll(Sort.by("roomNumber"))
                .stream()
                .map(room ->
                        view(
                                room,
                                currentDate,
                                currentDate.plusDays(1)
                        )
                )
                .toList();
    }

    public RoomView get(String id) {
        LocalDate currentDate = today();

        return view(
                getEntity(id),
                currentDate,
                currentDate.plusDays(1)
        );
    }

    public List<RoomView> search(
            LocalDate checkIn,
            int days,
            Integer pilgrims
    ) {
        LocalDate checkOut =
                checkIn.plusDays(Math.max(days, 1));

        return rooms.findAll(Sort.by("roomNumber"))
                .stream()
                .map(room -> view(room, checkIn, checkOut))
                .toList();
    }

    private void apply(Room room, RoomRequest req) {
        room.setRoomNumber(req.roomNumber().trim());
        room.setPrice(req.price());
        room.setUnderMaintenance(req.underMaintenance());
    }

    public RoomView create(RoomRequest req) {
        String roomNumber = req.roomNumber().trim();

        if (rooms.existsByRoomNumberIgnoreCase(roomNumber)) {
            throw new ConflictException(
                    "Room number " + roomNumber + " already exists"
            );
        }

        Room room = new Room();
        apply(room, req);

        Room savedRoom = rooms.save(room);

        return get(savedRoom.getId());
    }

    public RoomView update(String id, RoomRequest req) {
        Room room = getEntity(id);

        String roomNumber = req.roomNumber().trim();

        if (!room.getRoomNumber().equalsIgnoreCase(roomNumber)
                && rooms.existsByRoomNumberIgnoreCase(roomNumber)) {
            throw new ConflictException(
                    "Room number " + roomNumber + " already exists"
            );
        }

        apply(room, req);
        rooms.save(room);

        return get(id);
    }

    public void delete(String id) {
        Room room = getEntity(id);

        if (bookings
                .existsByAssignedRoomIdAndBookingStatusAndCheckOutDateAfter(
                        id,
                        BookingStatus.APPROVED,
                        today().minusDays(1)
                )) {
            throw new ConflictException(
                    "This room has current or upcoming approved bookings. "
                            + "Cancel them first or mark the room "
                            + "as under maintenance instead."
            );
        }

        rooms.delete(room);
    }
}
