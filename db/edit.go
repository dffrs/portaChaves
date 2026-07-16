package db

import (
	"context"
	"fmt"
	"time"
)

func (d *Database) EditKey(keyID, doorID, lockerID int, statusName, statusNote string) error {
	status, err := validateStatus(statusName)
	if err != nil {
		return err
	}

	if err := d.ensureIDExists("key", `"key"`, keyID); err != nil {
		return err
	}

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		return err
	}

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		return err
	}

	var statusID int
	err = d.DB.QueryRow("SELECT id FROM status WHERE name = ?", status).Scan(&statusID)
	if err != nil {
		return fmt.Errorf("status: %w", ErrNotFound)
	}

	statusNote = trimOptional(statusNote)

	query := `
	UPDATE key
	SET 
		door_id = ?,
		locker_id = ?,
		status_id = ?,
		status_note = ?
	WHERE
		id = ?;
	`

	result, err := d.DB.Exec(query, doorID, lockerID, statusID, statusNote, keyID)
	if err != nil {
		return fmt.Errorf("failed to update key: %w", err)
	}

	if err := rowsUpdated(result); err != nil {
		return fmt.Errorf("key: %w", err)
	}

	return nil
}

func (d *Database) EditDoor(doorID int, doorDescription string, floorID, zoneID int) error {
	doorDescription = trimOptional(doorDescription)

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		return err
	}

	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		return err
	}

	if err := d.ensureIDExists("zone", "zone", zoneID); err != nil {
		return err
	}

	if err := d.ensureFloorZone(floorID, zoneID); err != nil {
		return err
	}

	query := `
	UPDATE door
	SET 
		description = ?,
		floor_id = ?,
		zone_id = ?
	WHERE
		id = ?;
	`

	result, err := d.DB.Exec(query, doorDescription, floorID, zoneID, doorID)
	if err != nil {
		return fmt.Errorf("failed to update door: %w", err)
	}

	if err := rowsUpdated(result); err != nil {
		return fmt.Errorf("door: %w", err)
	}

	return nil
}

func (d *Database) EditLocker(lockerID int, lockerName string, lockerDescription string) error {
	lockerName, err := trimRequired(lockerName)
	if err != nil {
		return fmt.Errorf("locker name: %w", err)
	}

	lockerDescription = trimOptional(lockerDescription)

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		return err
	}

	query := `
	UPDATE locker
	SET 
		name = ?,
		description = ?
	WHERE
		id = ?;
	`

	result, err := d.DB.Exec(query, lockerName, lockerDescription, lockerID)
	if err != nil {
		if isUniqueConstraint(err) {
			return fmt.Errorf("locker name: %w", ErrDuplicates)
		}
		return fmt.Errorf("failed to update locker: %w", err)
	}

	if err := rowsUpdated(result); err != nil {
		return fmt.Errorf("locker: %w", err)
	}

	return nil
}

func (d *Database) EditFloor(floorID int, floorName string) error {
	floorName, err := trimRequired(floorName)
	if err != nil {
		return fmt.Errorf("floor name: %w", err)
	}

	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		return err
	}

	query := `
	UPDATE floor
	SET
		name = ?
	WHERE
		id = ?;
	`

	result, err := d.DB.Exec(query, floorName, floorID)
	if err != nil {
		if isUniqueConstraint(err) {
			return fmt.Errorf("floor name: %w", ErrDuplicates)
		}
		return fmt.Errorf("failed to update floor: %w", err)
	}

	if err := rowsUpdated(result); err != nil {
		return fmt.Errorf("floor: %w", err)
	}

	return nil
}

func (d *Database) EditZone(zoneID int, zoneName string, floorIDs []int) error {
	// TODO: before reassigning zones -> floors, make sure we won't have orphan doors

	zoneName, err := trimRequired(zoneName)
	if err != nil {
		return fmt.Errorf("zone name: %w", err)
	}

	if len(floorIDs) == 0 {
		return fmt.Errorf("floorIDs: %w", ErrEmpty)
	}

	removeDuplicatesMut(&floorIDs)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := d.DB.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin editZone transaction: %w", err)
	}
	defer tx.Rollback()

	if err := d.ensureIDExistsTx(tx, "zone", "zone", zoneID); err != nil {
		return err
	}

	query := `
	UPDATE zone 
	SET
		name = ?
	WHERE
		id = ?;
	`

	result, err := tx.ExecContext(ctx, query, zoneName, zoneID)
	if err != nil {
		if isUniqueConstraint(err) {
			return fmt.Errorf("zone name: %w", ErrDuplicates)
		}
		return fmt.Errorf("failed to update zone: %w", err)
	}

	if err := rowsUpdated(result); err != nil {
		return fmt.Errorf("zone: %w", err)
	}

	if err := d.ensureZoneFloorsRemovableTx(ctx, tx, zoneID, floorIDs); err != nil {
		return err
	}

	query = `
		DELETE FROM
			floor_zone
		WHERE
			zone_id = ?
		`

	_, err = tx.ExecContext(ctx, query, zoneID)
	if err != nil {
		return fmt.Errorf("deleting floor-zone: %w", err)
	}

	for _, floorID := range floorIDs {
		if err := d.ensureIDExistsTx(tx, "floor", "floor", floorID); err != nil {
			return err
		}

		query = `INSERT INTO floor_zone(floor_id, zone_id) VALUES(?, ?)`
		result, err = tx.ExecContext(ctx, query, floorID, zoneID)
		if err != nil {
			return fmt.Errorf("failed to create a new floor-zone: %w", err)
		}

		if err := rowsUpdated(result); err != nil {
			return fmt.Errorf("floor-zone: %w", err)
		}

	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit editZone transaction: %w", err)
	}

	return nil
}
