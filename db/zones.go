package db

import "database/sql"

func (d *Database) GetZonesByFloor() (map[int][]Zone, error) {
	query := `
	SELECT
		f.id, z.id, z.name
	FROM floor as f
	LEFT JOIN
		floor_zone as fz ON fz.floor_id = f.id
	LEFT JOIN 
		zone as z ON fz.zone_id = z.id
	ORDER BY
		f.id, z.name;
	`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := map[int][]Zone{}

	for rows.Next() {
		var floorID int
		var zoneID sql.NullInt64
		var zoneName sql.NullString

		if err := rows.Scan(&floorID, &zoneID, &zoneName); err != nil {
			return nil, err
		}

		if zoneID.Valid {
			result[floorID] = append(result[floorID], Zone{ZoneID: int(zoneID.Int64), ZoneName: zoneName.String})
		} else {
			if _, ok := result[floorID]; !ok {
				result[floorID] = []Zone{}
			}
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) GetZones() ([]Zone, error) {
	query := `
	SELECT
		z.id, z.name
	FROM
		zone as z;
	`

	var result []Zone
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var zoneID int
		var zoneName string

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, err
		}

		result = append(result, Zone{ZoneID: zoneID, ZoneName: zoneName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}
