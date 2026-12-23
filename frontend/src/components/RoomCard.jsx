const LABEL = { AVAILABLE: 'Available', BOOKED: 'Booked', MAINTENANCE: 'Maintenance' };

export default function RoomCard({ room }) {
  return (
    <article className="card room-card">
      <div className="room-img" style={room.imageUrl ? { backgroundImage: `url(${room.imageUrl})` } : undefined}>
        {!room.imageUrl && <span aria-hidden="true">🛏️</span>}
        <span className={`badge badge-${room.status.toLowerCase()}`}>{LABEL[room.status]}</span>
      </div>
      <div className="card-body">
        <h3>Room {room.roomNumber}</h3>
        <p className="muted">{room.category}</p>
        <p>Sleeps {room.capacity} · {room.beds} {room.beds === 1 ? 'bed' : 'beds'}</p>
        {room.facilities?.length > 0 && (
          <ul className="chips">{room.facilities.map((f) => <li key={f}>{f}</li>)}</ul>
        )}
        <p className="price">{room.price ? `₹${room.price} per night` : 'Donation / ask admin'}</p>
      </div>
    </article>
  );
}
