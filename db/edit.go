package db

import (
	"context"
	"errors"
	"fmt"
	"time"
)

func (d *Database) EditKey(keyID, doorID, lockerID int, statusName, statusNote string) error {
	status, err := validateStatus(statusName)
	if err != nil {
		return NewDBError(CodeEditKeyInvalidStatus, "invalid key status", err)
	}

	if err := d.ensureIDExists("key", `"key"`, keyID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditKeyKeyNotFound, "key not found", err)
		}
		return NewDBError(CodeEditKeyUnexpected, "failed to verify key", err)
	}

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditKeyDoorNotFound, "door not found", err)
		}
		return NewDBError(CodeEditKeyUnexpected, "failed to verify door", err)
	}

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditKeyLockerNotFound, "locker not found", err)
		}
		return NewDBError(CodeEditKeyUnexpected, "failed to verify locker", err)
	}

	var statusID int
	err = d.DB.QueryRow("SELECT id FROM status WHERE name = ?", status).Scan(&statusID)
	if err != nil {
		return NewDBError(CodeEditKeyStatusNotFound, "status not found", fmt.Errorf("status: %w", ErrNotFound))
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
		return NewDBError(CodeEditKeyUnexpected, "failed to update key", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditKeyKeyNotFound, "key not found", err)
		}
		return NewDBError(CodeEditKeyUnexpected, "failed to update key", err)
	}

	return nil
}

func (d *Database) EditDoor(doorID int, doorDescription string, floorID, zoneID int) error {
	doorDescription = trimOptional(doorDescription)

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditDoorDoorNotFound, "door not found", err)
		}
		return NewDBError(CodeEditDoorUnexpected, "failed to verify door", err)
	}

	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditDoorFloorNotFound, "floor not found", err)
		}
		return NewDBError(CodeEditDoorUnexpected, "failed to verify floor", err)
	}

	if err := d.ensureIDExists("zone", "zone", zoneID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditDoorZoneNotFound, "zone not found", err)
		}
		return NewDBError(CodeEditDoorUnexpected, "failed to verify zone", err)
	}

	if err := d.ensureFloorZone(floorID, zoneID); err != nil {
		return NewDBError(CodeEditDoorUnexpected, "failed to assign zone to floor", err)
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
		return NewDBError(CodeEditDoorUnexpected, "failed to update door", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditDoorDoorNotFound, "door not found", err)
		}
		return NewDBError(CodeEditDoorUnexpected, "failed to update door", err)
	}

	return nil
}

func (d *Database) EditLocker(lockerID int, lockerName string, lockerDescription string) error {
	lockerName, err := trimRequired(lockerName)
	if err != nil {
		return NewDBError(CodeEditLockerNameRequired, "locker name is required", err)
	}

	lockerDescription = trimOptional(lockerDescription)

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditLockerNotFound, "locker not found", err)
		}
		return NewDBError(CodeEditLockerUnexpected, "failed to verify locker", err)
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
			return NewDBError(CodeEditLockerNameDuplicate, "locker name already exists", ErrDuplicates)
		}
		return NewDBError(CodeEditLockerUnexpected, "failed to update locker", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditLockerNotFound, "locker not found", err)
		}
		return NewDBError(CodeEditLockerUnexpected, "failed to update locker", err)
	}

	return nil
}

func (d *Database) EditFloor(floorID int, floorName string) error {
	floorName, err := trimRequired(floorName)
	if err != nil {
		return NewDBError(CodeEditFloorNameRequired, "floor name is required", err)
	}

	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditFloorNotFound, "floor not found", err)
		}
		return NewDBError(CodeEditFloorUnexpected, "failed to verify floor", err)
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
			return NewDBError(CodeEditFloorNameDuplicate, "floor name already exists", ErrDuplicates)
		}
		return NewDBError(CodeEditFloorUnexpected, "failed to update floor", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditFloorNotFound, "floor not found", err)
		}
		return NewDBError(CodeEditFloorUnexpected, "failed to update floor", err)
	}

	return nil
}

func (d *Database) EditZone(zoneID int, zoneName string, floorIDs []int) error {
	zoneName, err := trimRequired(zoneName)
	if err != nil {
		return NewDBError(CodeEditZoneNameRequired, "zone name is required", err)
	}

	if len(floorIDs) == 0 {
		return NewDBError(CodeEditZoneFloorsRequired, "at least one floor is required", ErrEmpty)
	}

	removeDuplicatesMut(&floorIDs)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	tx, err := d.DB.BeginTx(ctx, nil)
	if err != nil {
		return NewDBError(CodeEditZoneUnexpected, "failed to begin edit zone transaction", err)
	}
	defer tx.Rollback()

	if err := d.ensureIDExistsTx(tx, "zone", "zone", zoneID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditZoneZoneNotFound, "zone not found", err)
		}
		return NewDBError(CodeEditZoneUnexpected, "failed to verify zone", err)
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
			return NewDBError(CodeEditZoneNameDuplicate, "zone name already exists", ErrDuplicates)
		}
		return NewDBError(CodeEditZoneUnexpected, "failed to update zone", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeEditZoneZoneNotFound, "zone not found", err)
		}
		return NewDBError(CodeEditZoneUnexpected, "failed to update zone", err)
	}

	if err := d.ensureZoneFloorsRemovableTx(ctx, tx, zoneID, floorIDs); err != nil {
		if errors.Is(err, ErrInUse) {
			return NewDBError(CodeEditZoneInUse, "zone is in use", err)
		}
		return NewDBError(CodeEditZoneUnexpected, "failed to check if zone is in use", err)
	}

	query = `
		DELETE FROM
			floor_zone
		WHERE
			zone_id = ?
		`

	_, err = tx.ExecContext(ctx, query, zoneID)
	if err != nil {
		return NewDBError(CodeEditZoneUnexpected, "failed to delete zone floors", err)
	}

	for _, floorID := range floorIDs {
		if err := d.ensureIDExistsTx(tx, "floor", "floor", floorID); err != nil {
			if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
				return NewDBError(CodeEditZoneFloorNotFound, "floor not found", err)
			}
			return NewDBError(CodeEditZoneUnexpected, "failed to verify floor", err)
		}

		query = `INSERT INTO floor_zone(floor_id, zone_id) VALUES(?, ?)`
		result, err = tx.ExecContext(ctx, query, floorID, zoneID)
		if err != nil {
			return NewDBError(CodeEditZoneUnexpected, "failed to add floor to zone", err)
		}

		if err := rowsUpdated(result); err != nil {
			return NewDBError(CodeEditZoneUnexpected, "failed to add floor to zone", err)
		}

	}

	if err := tx.Commit(); err != nil {
		return NewDBError(CodeEditZoneUnexpected, "failed to commit edit zone transaction", err)
	}

	return nil
}
