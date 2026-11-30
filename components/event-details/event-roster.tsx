type RosterPlayer = {
  id: string;
  playerName: string;
};

import Link from "next/link";

export function EventRoster({ players }: { players: RosterPlayer[] }) {
  return (
    <section className="event-roster" data-roster="players">
      <div className="event-roster__head">
        <h2 className="event-roster__heading">Registered players</h2>
        <Link href="/events" className="event-roster__back">Back to events</Link>
      </div>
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
