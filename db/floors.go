package db

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

func (d *Database) GetFloors() ([]Floor, error) {
	query := `
	SELECT 
		f.id, f.name
	FROM 
		floor as f;
	`

	result := make([]Floor, 0)
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var floorID int
		var floorName string

		if err := rows.Scan(&floorID, &floorName); err != nil {
			return nil, err
		}

		result = append(result, Floor{FloorID: floorID, FloorName: floorName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) getDoorsForFloor(ctx context.Context, tx *sql.Tx, floorID int) (doors []DoorsByFloor, numOfDoors int, err error) {
	query := `
	SELECT
    d.id,
    d.name,
    d.description,
    z.id,
    z.name
  FROM
		door AS d
  LEFT JOIN
		zone AS z ON z.id = d.zone_id
  WHERE
		d.floor_id = ?
  ORDER BY
		d.id, z.id
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	doors = make([]DoorsByFloor, 0)

	for rows.Next() {
		var doorID, zoneID sql.NullInt64
		var doorName, doorDescription, zoneName sql.NullString

		if err := rows.Scan(&doorID, &doorName, &doorDescription, &zoneID, &zoneName); err != nil {
			return nil, 0, err
		}

		if doorID.Valid && zoneID.Valid {
			doors = append(doors, DoorsByFloor{
				DoorID:          int(doorID.Int64),
				DoorName:        doorName.String,
				DoorDescription: doorDescription.String,
				ZoneID:          int(zoneID.Int64),
				ZoneName:        zoneName.String,
			})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, 0, err
	}

	return doors, len(doors), nil
}

func (d *Database) getZonesForFloor(ctx context.Context, tx *sql.Tx, floorID int) (zones []Zone, numOfZones int, err error) {
	query := `
	SELECT
    z.id,
    z.name
  FROM 
		floor_zone AS fz
  LEFT JOIN 
		zone AS z ON z.id = fz.zone_id
  WHERE 
		fz.floor_id = ?
  ORDER BY
		z.id
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	zones = make([]Zone, 0)

	for rows.Next() {
		var zoneID sql.NullInt64
		var zoneName sql.NullString

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, 0, err
		}

		if zoneID.Valid {
			zones = append(zones, Zone{ZoneID: int(zoneID.Int64), ZoneName: zoneName.String})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, 0, err
	}

	return zones, len(zones), nil
}

func (d *Database) getKeysForFloor(ctx context.Context, tx *sql.Tx, floorID int) (keys []Keys, keyQuantity int, err error) {
	query := `
	SELECT
    k.id,
    k.name,
    k.description,
    l.name,
    k.status_note,
    k.quantity
  FROM 
		door AS d
  LEFT JOIN 
		"key" AS k ON k.door_id = d.id
  LEFT JOIN 
		locker AS l ON l.id = k.locker_id
  WHERE 
		d.floor_id = ?
  ORDER BY 
		k.id
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	keys = make([]Keys, 0)

	for rows.Next() {
		var keyID, qty sql.NullInt64
		var keyName, keyDescription, lockerName, statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &keyDescription, &lockerName, &statusNote, &qty); err != nil {
			return nil, 0, err
		}

		if keyID.Valid {
			keys = append(keys, Keys{
				KeyID:          int(keyID.Int64),
				KeyName:        keyName.String,
				KeyDescription: keyDescription.String,
				LockerName:     lockerName.String,
				KeyStatusNote:  statusNote.String,
				KeyQuantity:    int(qty.Int64),
			})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, 0, err
	}

	for _, v := range keys {
		keyQuantity += v.KeyQuantity
	}

	return keys, keyQuantity, nil
}

func (d *Database) GetFloorsMetadata() ([]FloorMetadata, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := d.DB.BeginTx(ctx, &sql.TxOptions{ReadOnly: true})
	if err != nil {
		return nil, fmt.Errorf("begin getFloorsMetadata transaction: %w", err)
	}
	defer tx.Rollback()

	query := `
	SELECT
		f.id,
		f.name
	FROM
		floor as f
	ORDER BY
		f.id
	`

	rows, err := tx.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	metadata := make([]FloorMetadata, 0)
	for rows.Next() {
		var floorID int
		var floorName string

		if err := rows.Scan(&floorID, &floorName); err != nil {
			return nil, err
		}

		doors, numOfDoors, err := d.getDoorsForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get doors for floor: %w", err)
		}

		zones, numOfZones, err := d.getZonesForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get zones for floor: %w", err)
		}

		keys, keysQuantity, err := d.getKeysForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get keys for floor: %w", err)
		}

		metadata = append(metadata, FloorMetadata{
			FloorID:             floorID,
			FloorName:           floorName,
			Doors:               doors,
			NumberOfDoors:       numOfDoors,
			Zones:               zones,
			NumberOfZones:       numOfZones,
			Keys:                keys,
			KeyQuantityForFloor: keysQuantity,
		})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit getFloorsMetadata transaction: %w", err)
	}

	return metadata, nil
}
