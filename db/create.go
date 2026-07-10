package db

import (
	"errors"
	"fmt"
)

var errNotImplemented = errors.New("not implemented")

func (d *Database) CreateLocker(lockerName, lockerDescription string) (int, error) {
	lockerName, err := trimRequired(lockerName)
	if err != nil {
		return 0, fmt.Errorf("locker name: %w", err)
	}

	lockerDescription = trimOptional(lockerDescription)

	query := `INSERT INTO locker(name, description) VALUES(?, ?)`

	result, err := d.DB.Exec(query, lockerName, lockerDescription)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, fmt.Errorf("locker name: %w", ErrDuplicates)
		}
		return 0, fmt.Errorf("failed to create a new locker: %w", err)
	}

	newLockerID, err := result.LastInsertId()
	if err != nil {
		return 0, fmt.Errorf("failed to return new locker's id: %w", err)
	}

	return int(newLockerID), nil
}

func (d *Database) CreateDoor(doorName, doorDescription string, floorID, zoneID int) (int, error) {
	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		return 0, err
	}

	if err := d.ensureIDExists("zone", "zone", zoneID); err != nil {
		return 0, err
	}

	if err := d.ensureFloorZone(floorID, zoneID); err != nil {
		return 0, err
	}

	doorName, err := trimRequired(doorName)
	if err != nil {
		return 0, fmt.Errorf("door name: %w", err)
	}

	doorDescription = trimOptional(doorDescription)

	query := `INSERT INTO door(name, description, floor_id, zone_id) VALUES(?, ?, ?, ?)`

	result, err := d.DB.Exec(query, doorName, doorDescription, floorID, zoneID)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, fmt.Errorf("door name: %w", ErrDuplicates)
		}
		return 0, fmt.Errorf("failed to create a new door: %w", err)
	}

	newDoorID, err := result.LastInsertId()
	if err != nil {
		return 0, fmt.Errorf("failed to return new door's id: %w", err)
	}

	return int(newDoorID), nil
}

func (d *Database) CreateKey(keyName string, quantity, doorID, lockerID int, statusName, statusNote string) (int, error) {
	keyName, err := trimRequired(keyName)
	if err != nil {
		return 0, err
	}

	statusNote = trimOptional(statusNote)

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		return 0, err
	}

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		return 0, nil
	}

	statusName, err = validateStatus(statusName)
	if err != nil {
		return 0, err
	}

	var statusID int
	err = d.DB.QueryRow("SELECT id FROM status WHERE name = ?", statusName).Scan(&statusID)
	if err != nil {
		return 0, fmt.Errorf("status: %w", ErrNotFound)
	}

	query := `INSERT INTO key(name, description, quantity, door_id, locker_id, status_id, status_note) VALUES(?, ?, ?, ?, ?, ?, ?)`

	result, err := d.DB.Exec(query, keyName, nil, quantity, doorID, lockerID, statusID, statusNote)
	if err != nil {
		return 0, fmt.Errorf("failed to create a new key: %w", err)
	}

	keyID, err := result.LastInsertId()
	if err != nil {
		return 0, fmt.Errorf("failed to return new key's id: %w", err)
	}

	return int(keyID), nil
}

func (d *Database) CreateFloor(floorName string, zoneID int) (int, error) {
	return 0, errNotImplemented
}
