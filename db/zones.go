package db

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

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

	result := make(map[int][]Zone, 0)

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

	result := make([]Zone, 0)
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

func (d *Database) getDoorsForZone(ctx context.Context, tx *sql.Tx, zoneID int) (doors []DoorsByZone, numOfDoors int, err error) {
	query := `
	SELECT
    d.id,
    d.name,
    d.description,
    f.id,
    f.name
  FROM
		door AS d
  LEFT JOIN
		floor AS f ON f.id = d.floor_id
  WHERE
		d.zone_id = ?
  ORDER BY
		d.id, f.id
	`

	rows, err := tx.QueryContext(ctx, query, zoneID)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	doors = make([]DoorsByZone, 0)

	for rows.Next() {
		var doorID, floorID sql.NullInt64
		var doorName, doorDescription, floorName sql.NullString

		if err := rows.Scan(&doorID, &doorName, &doorDescription, &floorID, &floorName); err != nil {
			return nil, 0, err
		}

		if doorID.Valid && floorID.Valid {
			doors = append(doors, DoorsByZone{
				DoorID:          int(doorID.Int64),
				DoorName:        doorName.String,
				DoorDescription: doorDescription.String,
				FloorID:         int(floorID.Int64),
				FloorName:       floorName.String,
			})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, 0, err
	}

	return doors, len(doors), nil
}

func (d *Database) getFloorsForZone(ctx context.Context, tx *sql.Tx, zoneID int) (floors []Floor, numOfFloors int, err error) {
	query := `
	SELECT
    f.id,
    f.name
  FROM 
		floor_zone AS fz
  LEFT JOIN 
		floor AS f ON f.id = fz.floor_id
  WHERE 
		fz.zone_id = ?
  ORDER BY
		f.id
	`

	rows, err := tx.QueryContext(ctx, query, zoneID)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	floors = make([]Floor, 0)

	for rows.Next() {
		var floorID sql.NullInt64
		var floorName sql.NullString

		if err := rows.Scan(&floorID, &floorName); err != nil {
			return nil, 0, err
		}

		if floorID.Valid {
			floors = append(floors, Floor{FloorID: int(floorID.Int64), FloorName: floorName.String})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, 0, err
	}

	return floors, len(floors), nil
}

func (d *Database) getKeysForZone(ctx context.Context, tx *sql.Tx, zoneID int) (keys []Keys, keyQuantity int, err error) {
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
		d.zone_id = ?
  ORDER BY 
		k.id
	`

	rows, err := tx.QueryContext(ctx, query, zoneID)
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

func (d *Database) GetZonesMetadata() ([]ZoneMetadata, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := d.DB.BeginTx(ctx, &sql.TxOptions{ReadOnly: true})
	if err != nil {
		return nil, fmt.Errorf("begin getZonesMetadata transaction: %w", err)
	}
	defer tx.Rollback()

	query := `
	SELECT
		z.id,
		z.name
	FROM
		zone as z
	ORDER BY
		z.id
	`

	rows, err := tx.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	metadata := make([]ZoneMetadata, 0)

	for rows.Next() {
		var zoneID int
		var zoneName string

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, err
		}

		doors, numOfDoors, err := d.getDoorsForZone(ctx, tx, zoneID)
		if err != nil {
			return nil, fmt.Errorf("could not get doors for zone: %w", err)
		}

		floors, numOfFloors, err := d.getFloorsForZone(ctx, tx, zoneID)
		if err != nil {
			return nil, fmt.Errorf("could not get floors for zone: %w", err)
		}

		keys, keysQuantity, err := d.getKeysForZone(ctx, tx, zoneID)
		if err != nil {
			return nil, fmt.Errorf("could not get keys for zone: %w", err)
		}

		metadata = append(metadata, ZoneMetadata{
			ZoneID:             zoneID,
			ZoneName:           zoneName,
			Doors:              doors,
			NumberOfDoors:      numOfDoors,
			Floors:             floors,
			NumberOfFloors:     numOfFloors,
			Keys:               keys,
			KeyQuantityForZone: keysQuantity,
		})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit getZonesMetadata transaction: %w", err)
	}

	return metadata, nil
}
