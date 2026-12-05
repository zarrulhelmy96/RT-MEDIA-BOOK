// Explicit allowlist: never expose customer, team, venue or package data publicly.
export function publicBooking(b:Record<string,unknown>){return {date:b.date,slot:b.slot,status:'confirmed'};}
