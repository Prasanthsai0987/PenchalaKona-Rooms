package com.templehostel.repository;

import com.templehostel.model.Room;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RoomRepository extends MongoRepository<Room, String> {
    boolean existsByRoomNumberIgnoreCase(String roomNumber);
}
