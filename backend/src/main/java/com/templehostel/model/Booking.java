
package com.templehostel.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@Document("bookings")
@CompoundIndex(
        name = "stay_dates_idx",
        def = "{'checkInDate': 1, 'checkOutDate': 1}"
)
public class Booking {

    @Id
    private String id;

    @Indexed(unique = true)
    private String bookingReference;

    private String fullName;

    @Indexed
    private String contactNumber;

    private int numberOfPilgrims;

    private int numberOfDays;

    private String nativeLocation;

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

    @Indexed
    private String assignedRoomId;

    private String additionalRequirements;

    @Indexed
    private BookingStatus bookingStatus;

    private String rejectionReason;

    private Instant createdAt;

    private Instant updatedAt;
}
