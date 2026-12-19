package db

import "database/sql"

func (d *Database) GetKeys() ([]ResultForKeysPage, error) {
	query := `
	SELECT 
		k.id, k.name, k.status_note, d.id, d.name, d.description, f.id, f.name, z.id, z.name, l.id, l.name, k.quantity, s.id, s.name
	FROM 
		key as k
	INNER JOIN door as d ON d.id = k.door_id
	INNER JOIN floor as f ON f.id = d.floor_id
	INNER JOIN zone as z ON z.id = d.zone_id
	INNER JOIN locker as l ON l.id = k.locker_id
	INNER JOIN status as s ON s.id = k.status_id
	ORDER BY 
		k.name;
	`

	results := make([]ResultForKeysPage, 0)

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}

	for rows.Next() {
		var keyName, doorName, doorDescription, floorName, zoneName, lockerName, statusName string
		var keyID, doorID, floorID, zoneID, lockerID, statusID, keyQuantity int
		var statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &statusNote, &doorID, &doorName, &doorDescription, &floorID, &floorName, &zoneID, &zoneName, &lockerID, &lockerName, &keyQuantity, &statusID, &statusName); err != nil {
			return nil, err
		}

		results = append(results, ResultForKeysPage{KeyID: keyID, KeyName: keyName, KeyStatusNote: statusNote.String, DoorID: doorID, DoorName: doorName, DoorDescription: doorDescription, FloorID: floorID, FloorName: floorName, ZoneID: zoneID, ZoneName: zoneName, LockerID: lockerID, LockerName: lockerName, KeyQuantity: keyQuantity, StatusID: statusID, StatusName: statusName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return results, nil
}

func (d *Database) GetKeysForDoor(doorID int) ([]ResultForKeysPage, error) {
	query := `
	SELECT 
		k.id, k.name, k.status_note, d.id, d.name, d.description, f.id, f.name, z.id, z.name, l.id, l.name, COALESCE(SUM(k.quantity), 0), s.id, s.name
	FROM 
		key as k
	INNER JOIN door as d ON d.id = k.door_id
	INNER JOIN floor as f ON f.id = d.floor_id
	INNER JOIN zone as z ON z.id = d.zone_id
	INNER JOIN locker as l ON l.id = k.locker_id
	INNER JOIN status as s ON s.id = k.status_id
	WHERE d.id = ?
  GROUP BY k.id, d.id, l.id, s.id, f.id, z.id
	ORDER BY 
		k.name;
	`
	rows, err := d.DB.Query(query, doorID)
	if err != nil {
		return nil, err
	}

	keys := make([]ResultForKeysPage, 0)
	for rows.Next() {
		var keyName, doorName, doorDescription, floorName, zoneName, lockerName, statusName string
		var keyID, doorID, floorID, zoneID, lockerID, statusID, keyQuantity int
		var statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &statusNote, &doorID, &doorName, &doorDescription, &floorID, &floorName, &zoneID, &zoneName, &lockerID, &lockerName, &keyQuantity, &statusID, &statusName); err != nil {
			return nil, err
		}

		keys = append(keys, ResultForKeysPage{KeyID: keyID, KeyName: keyName, KeyStatusNote: statusNote.String, DoorID: doorID, DoorName: doorName, DoorDescription: doorDescription, FloorID: floorID, FloorName: floorName, ZoneID: zoneID, ZoneName: zoneName, LockerID: lockerID, LockerName: lockerName, KeyQuantity: keyQuantity, StatusID: statusID, StatusName: statusName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return keys, nil
}
