package db

import (
	"cmp"
	"context"
	"database/sql"
	"errors"
	"fmt"
	"slices"
	"strings"
)

var validStatuses = map[Status]struct{}{
	StatusSuccess: {},
	StatusWarning: {},
	StatusError:   {},
}

var (
	ErrInvalidID     = errors.New("invalid id")
	ErrRequiredField = errors.New("required field is empty")
	ErrInvalidStatus = errors.New("invalid status")
	ErrNotFound      = errors.New("not found")
	ErrDuplicates    = errors.New("already exists")
	ErrEmpty         = errors.New("empty arg")
	ErrInUse         = errors.New("in use")
)

func trimOptional(s string) string {
	return strings.TrimSpace(s)
}

func trimRequired(s string) (string, error) {
	s = strings.TrimSpace(s)
	if s == "" {
		return "", fmt.Errorf("%w", ErrRequiredField)
	}
	return s, nil
}

func removeDuplicatesMut[T cmp.Ordered](list *[]T) {
	slices.Sort(*list)
	*list = slices.Compact(*list)
}

func validatePositiveID(id int) error {
	if id <= 0 {
		return fmt.Errorf("%w", ErrInvalidID)
	}
	return nil
}

func validateStatus(name string) (Status, error) {
	name = strings.TrimSpace(name)
	status := Status(name)
	if _, ok := validStatuses[status]; !ok {
		return "", fmt.Errorf("%w: %q", ErrInvalidStatus, name)
	}
	return status, nil
}

func (d *Database) ensureIDExistsTx(tx *sql.Tx, label, table string, id int) error {
	if err := validatePositiveID(id); err != nil {
		return fmt.Errorf("%s: %w", label, err)
	}

	var one int
	err := tx.QueryRow(fmt.Sprintf("SELECT 1 FROM %s WHERE id = ? LIMIT 1", table), id).Scan(&one)

	if errors.Is(err, sql.ErrNoRows) {
		return fmt.Errorf("%s: %w", label, ErrNotFound)
	}

	if err != nil {
		return err
	}

	return nil
}

func (d *Database) ensureIDExists(label, table string, id int) error {
	if err := validatePositiveID(id); err != nil {
		return fmt.Errorf("%s: %w", label, err)
	}

	var one int
	err := d.DB.QueryRow(fmt.Sprintf("SELECT 1 FROM %s WHERE id = ? LIMIT 1", table), id).Scan(&one)

	if errors.Is(err, sql.ErrNoRows) {
		return fmt.Errorf("%s: %w", label, ErrNotFound)
	}

	if err != nil {
		return err
	}

	return nil
}

func (d *Database) ensureFloorZone(floorID, zoneID int) error {
	var one int
	err := d.DB.QueryRow(
		"SELECT 1 FROM floor_zone WHERE floor_id = ? AND zone_id = ? LIMIT 1",
		floorID,
		zoneID,
	).Scan(&one)

	if errors.Is(err, sql.ErrNoRows) {
		_, err = d.DB.Exec(
			"INSERT INTO floor_zone (floor_id, zone_id) VALUES (?, ?)",
			floorID,
			zoneID,
		)
		if err != nil {
			return fmt.Errorf("floor_zone: %w", err)
		}
		return nil
	}

	return err
}

func (d *Database) ensureZoneFloorsRemovableTx(ctx context.Context, tx *sql.Tx, zoneID int, floorIDs []int) error {
	placeholders := strings.Repeat("?,", len(floorIDs))
	placeholders = placeholders[:len(placeholders)-1] // to remove the last ","

	query := fmt.Sprintf(`
	SELECT COUNT(*)
	FROM
		door as d
	WHERE
		d.zone_id = ? AND d.floor_id NOT IN (%s)
	`, placeholders)

	ids := []any{zoneID}
	for _, fIDs := range floorIDs {
		ids = append(ids, fIDs)
	}

	var numberOfdoors int
	err := tx.QueryRowContext(ctx, query, ids...).Scan(&numberOfdoors)
	if err != nil {
		return err
	}

	if numberOfdoors > 0 {
		return fmt.Errorf("zone: %w", ErrInUse)
	}

	return nil
}

func isUniqueConstraint(err error) bool {
	return strings.Contains(err.Error(), "UNIQUE constraint failed")
}

func rowsUpdated(result sql.Result) error {
	n, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if n == 0 {
		return fmt.Errorf("%w", ErrNotFound)
	}

	return nil
}
