package com.templehostel.repository;

import com.templehostel.model.Booking;
import com.templehostel.model.BookingStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {

    boolean existsByBookingReference(String bookingReference);

    long countByBookingStatus(BookingStatus status);

    boolean existsByAssignedRoomIdAndBookingStatusAndCheckOutDateAfter(
            String roomId, BookingStatus status, LocalDate date);

    /** Approved bookings of a room whose stay overlaps [checkIn, checkOut). */
    @Query("{ 'assignedRoomId': ?0, 'bookingStatus': 'APPROVED', "
         + "'checkInDate': { $lt: ?2 }, 'checkOutDate': { $gt: ?1 } }")
    List<Booking> findOverlapping(String roomId, LocalDate checkIn, LocalDate checkOut);

    /** Approved bookings (any room) that are occupying a room on the given day. */
    @Query("{ 'bookingStatus': 'APPROVED', 'checkInDate': { $lte: ?0 }, 'checkOutDate': { $gt: ?0 } }")
    List<Booking> findStayingOn(LocalDate day);
}
