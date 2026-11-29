export function canParticipantAct(status: string) {
  return status === "active" || status === "joined";
}
