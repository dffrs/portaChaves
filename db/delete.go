package db

import "errors"

func (d *Database) DeleteFloor(floorID int) error {
	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteFloorNotFound, "floor not found", err)
		}
		return NewDBError(CodeDeleteFloorUnexpected, "failed to verify floor", err)
	}

	query := `DELETE FROM floor WHERE id = ?`
	result, err := d.DB.Exec(query, floorID)
	if err != nil {
		return NewDBError(CodeDeleteFloorUnexpected, "failed to delete", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteFloorGone, "floor not found", err)
		}
		return NewDBError(CodeDeleteFloorUnexpected, "failed to delete", err)
	}

	return nil
}

func (d *Database) DeleteDoor(doorID int) error {
	if err := d.ensureIDExists("door", "door", doorID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteDoorNotFound, "door not found", err)
		}
		return NewDBError(CodeDeleteDoorUnexpected, "failed to verify door", err)
	}

	query := `DELETE FROM door WHERE id = ?`
	result, err := d.DB.Exec(query, doorID)
	if err != nil {
		return NewDBError(CodeDeleteDoorUnexpected, "failed to delete", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteDoorGone, "door not found", err)
		}
		return NewDBError(CodeDeleteDoorUnexpected, "failed to delete", err)
	}

	return nil
}

func (d *Database) DeleteKey(keyID int) error {
	if err := d.ensureIDExists("key", "key", keyID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteKeyNotFound, "key not found", err)
		}
		return NewDBError(CodeDeleteKeyUnexpected, "failed to verify key", err)
	}

	query := `DELETE FROM key WHERE id = ?`
	result, err := d.DB.Exec(query, keyID)
	if err != nil {
		return NewDBError(CodeDeleteKeyUnexpected, "failed to delete", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteKeyGone, "key not found", err)
		}
		return NewDBError(CodeDeleteKeyUnexpected, "failed to delete", err)
	}

	return nil
}

func (d *Database) DeleteZone(zoneID int) error {
	if err := d.ensureIDExists("zone", "zone", zoneID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteZoneNotFound, "zone not found", err)
		}
		return NewDBError(CodeDeleteZoneUnexpected, "failed to verify zone", err)
	}

	query := `DELETE FROM zone WHERE id = ?`
	result, err := d.DB.Exec(query, zoneID)
	if err != nil {
		return NewDBError(CodeDeleteZoneUnexpected, "failed to delete", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteZoneGone, "zone not found", err)
		}
		return NewDBError(CodeDeleteZoneUnexpected, "failed to delete", err)
	}

	return nil
}

func (d *Database) DeleteLocker(lockerID int) error {
	if err := d.ensureIDExists("locker", "locker", lockerID); err != nil {
		if errors.Is(err, ErrInvalidID) || errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteLockerNotFound, "locker not found", err)
		}
		return NewDBError(CodeDeleteLockerUnexpected, "failed to verify locker", err)
	}

	query := `DELETE FROM locker WHERE id = ?`
	result, err := d.DB.Exec(query, lockerID)
	if err != nil {
		return NewDBError(CodeDeleteLockerUnexpected, "failed to delete", err)
	}

	if err := rowsUpdated(result); err != nil {
		if errors.Is(err, ErrNotFound) {
			return NewDBError(CodeDeleteLockerGone, "locker not found", err)
		}
		return NewDBError(CodeDeleteLockerUnexpected, "failed to delete", err)
	}

	return nil
}
