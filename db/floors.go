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

	var result []Floor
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

func (d *Database) getDoorsForFloor(ctx context.Context, tx *sql.Tx, floorID int) ([]DoorsByFloor, error) {
	query := `
	SELECT
		d.id,
		d.name,
		d.description,
		z.id,
		z.name
	FROM
		floor as f
	LEFT JOIN
		door as d ON d.floor_id = f.id
	LEFT JOIN
		zone as z ON z.id = d.zone_id
	WHERE
		f.id = ?
	ORDER BY 
		d.id, z.id
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	doorsByFloor := []DoorsByFloor{}

	for rows.Next() {
		var doorID, zoneID sql.NullInt64
		var doorName, doorDescription, zoneName sql.NullString

		if err := rows.Scan(&doorID, &doorName, &doorDescription, &zoneID, &zoneName); err != nil {
			return nil, err
		}

		if doorID.Valid && zoneID.Valid {
			doorsByFloor = append(doorsByFloor, DoorsByFloor{
				DoorID:          int(doorID.Int64),
				DoorName:        doorName.String,
				DoorDescription: doorDescription.String,
				ZoneID:          int(zoneID.Int64),
				ZoneName:        zoneName.String,
			})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return doorsByFloor, nil
}

func (d *Database) getZonesForFloor(ctx context.Context, tx *sql.Tx, floorID int) ([]Zone, error) {
	query := `
	SELECT
		z.id,
		z.name
	FROM 
		floor as f
	LEFT JOIN
		floor_zone as fz ON fz.floor_id = f.id
	LEFT JOIN 
		zone as z ON fz.zone_id = z.id
	WHERE
		f.id = ?
	ORDER BY
		f.id, z.id;
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := []Zone{}

	for rows.Next() {
		var zoneID sql.NullInt64
		var zoneName sql.NullString

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, err
		}

		if zoneID.Valid {
			result = append(result, Zone{ZoneID: int(zoneID.Int64), ZoneName: zoneName.String})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) getKeysForFloor(ctx context.Context, tx *sql.Tx, floorID int) ([]KeysByFloor, error) {
	query := `
	SELECT
		k.id,
		k.name,
		k.description,
		s.name,
		k.status_note,
		k.quantity
	FROM
		floor as f
	LEFT JOIN
		door as d ON f.id = d.floor_id
	LEFT JOIN
		"key" as k ON k.door_id = d.id
	LEFT JOIN
		status as s ON k.status_id = s.id
	WHERE
		f.id = ?
	ORDER BY 
		f.id, k.id
	`

	rows, err := tx.QueryContext(ctx, query, floorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	keysForFloor := []KeysByFloor{}

	for rows.Next() {
		var keyID, keyQuantity sql.NullInt64
		var keyName, keyDescription, statusName, statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &keyDescription, &statusName, &statusNote, &keyQuantity); err != nil {
			return nil, err
		}

		if keyID.Valid {
			keysForFloor = append(keysForFloor, KeysByFloor{
				KeyID:          int(keyID.Int64),
				KeyName:        keyName.String,
				KeyDescription: keyDescription.String,
				KeyStatus:      statusName.String,
				KeyStatusNote:  statusNote.String,
				KeyQuantity:    int(keyQuantity.Int64),
			})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return keysForFloor, nil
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

	metadata := []FloorMetadata{}

	for rows.Next() {
		var floorID int
		var floorName string

		if err := rows.Scan(&floorID, &floorName); err != nil {
			return nil, err
		}

		doors, err := d.getDoorsForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get doors for floor: %w", err)
		}

		zones, err := d.getZonesForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get zones for floor: %w", err)
		}

		keys, err := d.getKeysForFloor(ctx, tx, floorID)
		if err != nil {
			return nil, fmt.Errorf("could not get keys for floor: %w", err)
		}

		metadata = append(metadata, FloorMetadata{
			FloorID:   floorID,
			FloorName: floorName,
			Doors:     doors,
			Zones:     zones,
			Keys:      keys,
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
