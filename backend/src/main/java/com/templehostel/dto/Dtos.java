
package com.templehostel.dto;

import com.templehostel.model.BookingStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public class Dtos {

    public static final String MOBILE_REGEX =
            "^(\\+91[\\- ]?|91[\\- ]?|0)?[6-9]\\d{9}$";

    // ================= BOOKING REQUEST =================

    public record BookingRequest(

            @NotBlank(message = "Full name is required")
            String fullName,

            @NotBlank(message = "Contact number is required")
            @Pattern(
                    regexp = MOBILE_REGEX,
                    message = "Enter a valid 10-digit Indian mobile number"
            )
            String contactNumber,

            @NotNull(message = "Number of pilgrims is required")
            @Min(value = 1, message = "Number of pilgrims must be at least 1")
            Integer numberOfPilgrims,

            @NotNull(message = "Number of days is required")
            @Min(value = 1, message = "Number of days must be at least 1")
            Integer numberOfDays,

            @NotBlank(message = "Native location is required")
            String nativeLocation,

            @NotNull(message = "Check-in date is required")
            @FutureOrPresent(message = "Check-in date cannot be in the past")
            LocalDate checkInDate,

            String additionalRequirements

    ) { }

    // ================= BOOKING UPDATE =================

    public record BookingUpdateRequest(

            @NotBlank(message = "Full name is required")
            String fullName,

            @NotBlank(message = "Contact number is required")
            @Pattern(
                    regexp = MOBILE_REGEX,
                    message = "Enter a valid 10-digit Indian mobile number"
            )
            String contactNumber,

            @NotNull
            @Min(1)
            Integer numberOfPilgrims,

            @NotNull
            @Min(1)
            Integer numberOfDays,

            @NotBlank
            String nativeLocation,

            @NotNull
            LocalDate checkInDate,

            String additionalRequirements,

            String assignedRoomId

    ) { }

    // ================= BOOKING RESPONSE =================

    public record BookingSubmitted(
            String bookingReference,
            BookingStatus bookingStatus,
            String message
    ) { }

    // ================= APPROVE / REJECT =================

    public record ApproveRequest(String roomId) { }

    public record RejectRequest(String reason) { }

    // ================= ROOM REQUEST =================

    public record RoomRequest(

            @NotBlank(message = "Room number is required")
            String roomNumber,

            @NotNull(message = "Price is required")
            @PositiveOrZero(message = "Price cannot be negative")
            Double price,

            boolean underMaintenance

    ) { }

    // ================= ROOM RESPONSE =================

    public record RoomView(
            String id,
            String roomNumber,
            Double price,
            boolean underMaintenance,
            String status
    ) { }

    // ================= DASHBOARD =================

    public record DashboardStats(
            long totalRooms,
            long availableRooms,
            long occupiedRooms,
            long maintenanceRooms,
            long pendingBookings,
            long approvedBookings,
            long rejectedBookings,
            long cancelledBookings,
            long completedBookings
    ) { }

    // ================= SETTINGS =================

    public record SettingsRequest(

            @NotBlank(message = "Hostel name is required")
            String hostelName,

            @NotBlank(message = "Administrator name is required")
            String adminName,

            @NotBlank(message = "Contact number is required")
            @Pattern(
                    regexp = MOBILE_REGEX,
                    message = "Enter a valid Indian mobile number"
            )
            String contactNumber,

            @NotBlank(message = "WhatsApp number is required")
            @Pattern(
                    regexp = MOBILE_REGEX,
                    message = "Enter a valid Indian mobile number"
            )
            String whatsappNumber,

            @Email(message = "Enter a valid email")
            String email,

            String address,

            String mapEmbedUrl

    ) { }
}
