package db

import (
	"errors"
	"fmt"
)

func (d *Database) CreateLocker(lockerName, lockerDescription string) (int, error) {
	lockerName, err := trimRequired(lockerName)
	if err != nil {
		return 0, NewDBError(CodeCreateLockerNameRequired, "locker name is required", err)
	}

	lockerDescription = trimOptional(lockerDescription)

	query := `INSERT INTO locker(name, description) VALUES(?, ?)`

	result, err := d.DB.Exec(query, lockerName, lockerDescription)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, NewDBError(CodeCreateLockerNameDuplicate, "locker name already exists", ErrDuplicates)
		}
		return 0, NewDBError(CodeCreateLockerUnexpected, "failed to create locker", err)
	}

	newLockerID, err := result.LastInsertId()
	if err != nil {
		return 0, NewDBError(CodeCreateLockerUnexpected, "failed to return new locker id", err)
	}

	return int(newLockerID), nil
}

func (d *Database) CreateDoor(doorName, doorDescription string, floorID, zoneID int) (int, error) {
	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return 0, NewDBError(CodeCreateDoorFloorNotFound, "floor not found", err)
		}
		return 0, NewDBError(CodeCreateDoorUnexpected, "failed to verify floor", err)
	}

	if err := d.ensureIDExists("zone", "zone", zoneID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return 0, NewDBError(CodeCreateDoorZoneNotFound, "zone not found", err)
		}
		return 0, NewDBError(CodeCreateDoorUnexpected, "failed to verify zone", err)
	}

	if err := d.ensureFloorZone(floorID, zoneID); err != nil {
		return 0, NewDBError(CodeCreateDoorUnexpected, "failed to assign zone to floor", err)
	}

	doorName, err := trimRequired(doorName)
	if err != nil {
		return 0, NewDBError(CodeCreateDoorNameRequired, "door name is required", err)
	}

	doorDescription = trimOptional(doorDescription)

	query := `INSERT INTO door(name, description, floor_id, zone_id) VALUES(?, ?, ?, ?)`

	result, err := d.DB.Exec(query, doorName, doorDescription, floorID, zoneID)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, NewDBError(CodeCreateDoorNameDuplicate, "door name already exists", ErrDuplicates)
		}
		return 0, NewDBError(CodeCreateDoorUnexpected, "failed to create door", err)
	}

	newDoorID, err := result.LastInsertId()
	if err != nil {
		return 0, NewDBError(CodeCreateDoorUnexpected, "failed to return new door id", err)
	}

	return int(newDoorID), nil
}

func (d *Database) CreateKey(keyName string, quantity, doorID, lockerID int, statusName, statusNote string) (int, error) {
	keyName, err := trimRequired(keyName)
	if err != nil {
		return 0, NewDBError(CodeCreateKeyNameRequired, "key name is required", err)
	}

	statusNote = trimOptional(statusNote)

	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return 0, NewDBError(CodeCreateKeyDoorNotFound, "door not found", err)
		}
		return 0, NewDBError(CodeCreateKeyUnexpected, "failed to verify door", err)
	}

	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return 0, NewDBError(CodeCreateKeyLockerNotFound, "locker not found", err)
		}
		return 0, NewDBError(CodeCreateKeyUnexpected, "failed to verify locker", err)
	}

	status, err := validateStatus(statusName)
	if err != nil {
		return 0, NewDBError(CodeCreateKeyInvalidStatus, "invalid key status", err)
	}

	var statusID int
	err = d.DB.QueryRow("SELECT id FROM status WHERE name = ?", status).Scan(&statusID)
	if err != nil {
		return 0, NewDBError(CodeCreateKeyStatusNotFound, "status not found", fmt.Errorf("status: %w", ErrNotFound))
	}

	query := `INSERT INTO key(name, description, quantity, door_id, locker_id, status_id, status_note) VALUES(?, ?, ?, ?, ?, ?, ?)`

	result, err := d.DB.Exec(query, keyName, nil, quantity, doorID, lockerID, statusID, statusNote)
	if err != nil {
		return 0, NewDBError(CodeCreateKeyUnexpected, "failed to create key", err)
	}

	keyID, err := result.LastInsertId()
	if err != nil {
		return 0, NewDBError(CodeCreateKeyUnexpected, "failed to return new key id", err)
	}

	return int(keyID), nil
}

func (d *Database) CreateFloor(floorName string) (int, error) {
	floorName, err := trimRequired(floorName)
	if err != nil {
		return 0, NewDBError(CodeCreateFloorNameRequired, "floor name is required", err)
	}

	query := "INSERT INTO floor(name) VALUES(?)"

	result, err := d.DB.Exec(query, floorName)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, NewDBError(CodeCreateFloorNameDuplicate, "floor name already exists", ErrDuplicates)
		}
		return 0, NewDBError(CodeCreateFloorUnexpected, "failed to create floor", err)
	}

	floorID, err := result.LastInsertId()
	if err != nil {
		return 0, NewDBError(CodeCreateFloorUnexpected, "failed to return new floor id", err)
	}

	return int(floorID), nil
}

func (d *Database) CreateZone(zoneName string, floorID int) (int, error) {
	err := d.ensureIDExists("floor", "floor", floorID)
	if err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return 0, NewDBError(CodeCreateZoneFloorNotFound, "floor not found", err)
		}
		return 0, NewDBError(CodeCreateZoneUnexpected, "failed to verify floor", err)
	}

	zoneName, err = trimRequired(zoneName)
	if err != nil {
		return 0, NewDBError(CodeCreateZoneNameRequired, "zone name is required", err)
	}

	query := "INSERT INTO zone(name) VALUES(?)"

	result, err := d.DB.Exec(query, zoneName)
	if err != nil {
		if isUniqueConstraint(err) {
			return 0, NewDBError(CodeCreateZoneNameDuplicate, "zone name already exists", ErrDuplicates)
		}
		return 0, NewDBError(CodeCreateZoneUnexpected, "failed to create zone", err)
	}

	zoneID, err := result.LastInsertId()
	if err != nil {
		return 0, NewDBError(CodeCreateZoneUnexpected, "failed to return new zone id", err)
	}

	if err := d.ensureFloorZone(floorID, int(zoneID)); err != nil {
		return 0, NewDBError(CodeCreateZoneUnexpected, "failed to add zone to floor", err)
	}

	return int(zoneID), nil
}
