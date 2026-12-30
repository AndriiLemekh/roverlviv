/*
 * A tiny in-memory imitation of the Supabase tables for tests of whole scenarios.
 * It supports only the query methods and relations that the rental services use.
 */
const UNIQUE_ACTIVE_TABLES = ['reservations', 'trips'];

export function createFakeDatabase({ stations, bikes }) {
  const tables = { stations, bikes, reservations: [], trips: [], malfunction_reports: [] };
  const failingInserts = new Set();

  function withRelations(tableName, row) {
    const findStation = (id) => tables.stations.find((station) => station.id === id) ?? null;

    if (tableName === 'bikes') return { ...row, stations: findStation(row.station_id) };
    if (tableName === 'stations') {
      return { ...row, bikes: tables.bikes.filter((bike) => bike.station_id === row.id) };
    }
    return {
      ...row,
      bikes: tables.bikes.find((bike) => bike.id === row.bike_id),
      station: findStation(row.station_id ?? row.start_station_id),
      start_station: findStation(row.start_station_id),
      end_station: findStation(row.end_station_id),
    };
  }

  function insertRow(tableName, values) {
    if (failingInserts.has(tableName)) return { data: null, error: { message: 'insert failed' } };

    const table = tables[tableName];
    const isDuplicate =
      UNIQUE_ACTIVE_TABLES.includes(tableName) &&
      table.some((row) => row.status === 'active' && row.user_id === values.user_id);
    if (isDuplicate) return { data: null, error: { code: '23505', message: 'duplicate key' } };

    const row = {
      id: table.length + 1,
      status: tableName === 'malfunction_reports' ? 'new' : 'active',
      admin_comment: null,
      created_at: new Date().toISOString(),
      ...values,
    };
    table.push(row);
    return { data: row, error: null };
  }

  function from(tableName) {
    const filters = [];
    let changes = null;
    let newValues = null;
    let isSingle = false;
    let sorting = null;
    let limits = null;

    function run() {
      if (newValues) return insertRow(tableName, newValues);

      const rows = tables[tableName].filter((row) => filters.every((matches) => matches(row)));
      if (changes) rows.forEach((row) => Object.assign(row, changes));

      if (sorting) rows.sort(sorting);
      const page = limits ? rows.slice(limits.from, limits.to + 1) : rows;
      const data = page.map((row) => withRelations(tableName, row));
      return { data: isSingle ? (data[0] ?? null) : data, error: null, count: rows.length };
    }

    const query = {
      select: () => query,
      insert: (values) => ((newValues = values), query),
      update: (values) => ((changes = values), query),
      eq: (column, value) => (filters.push((row) => row[column] === value), query),
      lt: (column, value) => (filters.push((row) => row[column] < value), query),
      in: (column, values) => (filters.push((row) => values.includes(row[column])), query),
      order: (column, { ascending = true } = {}) => {
        const direction = ascending ? 1 : -1;
        sorting = (a, b) => (a[column] < b[column] ? -direction : direction);
        return query;
      },
      range: (from, to) => ((limits = { from, to }), query),
      single: () => ((isSingle = true), query),
      maybeSingle: () => ((isSingle = true), query),
      then: (resolve, reject) => Promise.resolve().then(run).then(resolve, reject),
    };
    return query;
  }

  return { tables, from, failInsertsInto: (tableName) => failingInserts.add(tableName) };
}

const classic = { code: 'classic', unlock_fee: 10, price_per_minute: 1, daily_cap: 300 };

function createBike(id, stationId, status = 'available') {
  return {
    id,
    code: `RL-000${id}`,
    station_id: stationId,
    status,
    battery_level: null,
    bike_types: classic,
  };
}

// Station 1 has 3 bikes (bike 3 is in maintenance), station 2 has a free dock,
// station 3 is full, station 4 is closed.
export function createRentalDatabase() {
  return createFakeDatabase({
    stations: [
      { id: 1, name_en: 'A', name_uk: 'А', address: 'a', capacity: 5, is_active: true },
      { id: 2, name_en: 'B', name_uk: 'Б', address: 'b', capacity: 1, is_active: true },
      { id: 3, name_en: 'C', name_uk: 'В', address: 'c', capacity: 1, is_active: true },
      { id: 4, name_en: 'D', name_uk: 'Г', address: 'd', capacity: 5, is_active: false },
    ],
    bikes: [
      createBike(1, 1),
      createBike(2, 1),
      createBike(3, 1, 'maintenance'),
      createBike(4, 3),
      createBike(5, 4),
    ],
  });
}
