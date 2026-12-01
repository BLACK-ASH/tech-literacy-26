type RosterPlayer = {
  id: string;
  playerName: string;
};

export function EventRoster({ players, heading = "Registered players" }: { players: RosterPlayer[]; heading?: string }) {
  return (
    <section className="event-roster" data-roster="players">
      <h2 className="event-roster__heading">{heading}</h2>
      {players.length > 0 ? (
        <ul className="event-roster__list">
          {players.map((player) => (
            <li className="event-roster__name" key={player.id}>
              {player.playerName}
            </li>
          ))}
        </ul>
      ) : (
        <p className="event-roster__empty">No players have registered yet.</p>
      )}
    </section>
  );
}
