type RosterPlayer = {
  id: string;
  playerName: string;
};

export function EventRoster({ players }: { players: RosterPlayer[] }) {
  return (
    <section className="event-roster" data-roster="players">
      <h2 className="event-roster__heading">Registered players</h2>
      <p className="event-roster__note">Display names of players registered for this event.</p>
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
