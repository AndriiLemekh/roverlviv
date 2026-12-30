// Convert database rows (snake_case) to the short objects used inside trips, reservations and reports.
export function toBikeSummary(row) {
  return {
    id: row.id,
    code: row.code,
    type: row.bike_types.code,
    batteryLevel: row.battery_level,
  };
}

export function toStationSummary(row) {
  return { id: row.id, nameEn: row.name_en, nameUk: row.name_uk, address: row.address };
}
