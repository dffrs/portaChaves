package db

import "fmt"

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
	// TODO: implement — update zone name and floor_zone link
	_ = zoneID
	_ = zoneName
	_ = floorIDs
	return nil
}
