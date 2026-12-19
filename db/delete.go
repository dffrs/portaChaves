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
