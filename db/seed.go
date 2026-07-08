package db

import (
	"database/sql"
	"fmt"
	"log"
	"math/rand"
)

type seedDoor struct {
	name        string
	description string
	floor       string
	zone        string
}

type seedKey struct {
	name        string
	description string
	quantity    int
	locker      string
}

var seedLockers = []string{
	"Chaveiro A",
	"Chaveiro B",
	"Chaveiro C",
	"Chaveiro D",
	"Chaveiro E",
}

var seedDoors = []seedDoor{
	{
		name:        "ZB 0.01",
		description: "Arrecadação da administração entre piso-1 e piso 0",
		floor:       "Piso -1 / 0",
		zone:        "Zona A",
	},
	{
		name:        "ZB 0.02",
		description: "Arrecadação da administração entre piso0 e piso 2",
		floor:       "Piso 0 / 2",
		zone:        "Zona B",
	},
	{
		name:        "ZB 0.03",
		description: "Sala de reuniões - piso 1",
		floor:       "Piso 1",
		zone:        "Zona C",
	},
	{
		name:        "ZB 0.04",
		description: "Depósito - piso -1",
		floor:       "Piso -1",
		zone:        "Zona A",
	},
	{
		name:        "ZB 0.05",
		description: "Escritório 4 - piso 2",
		floor:       "Piso 2",
		zone:        "Zona B",
	},
	{
		name:        "ZB 0.06",
		description: "Sala de servidores - piso -1",
		floor:       "Piso -1",
		zone:        "Zona A",
	},
	{
		name:        "ZB 0.07",
		description: "Copa - piso 1",
		floor:       "Piso 1",
		zone:        "Zona C",
	},
	{
		name:        "ZB 0.08",
		description: "Arquivo morto - piso 2",
		floor:       "Piso 2",
		zone:        "Zona B",
	},
}

var seedStatuses = []string{
	"success",
	"warning",
	"error",
}

var seedKeys = []seedKey{
	{
		name:        "ZB 0.01",
		description: "Arrecadação da administração entre piso-1 e piso 0",
		quantity:    1,
		locker:      "Chaveiro A",
	},
	{
		name:        "ZB 0.02",
		description: "Arrecadação da administração entre piso0 e piso 2",
		quantity:    0,
		locker:      "Chaveiro B",
	},
	{
		name:        "ZB 0.03",
		description: "Sala de reuniões - piso 1",
		quantity:    2,
		locker:      "Chaveiro C",
	},
	{
		name:        "ZB 0.04",
		description: "Depósito - piso -1",
		quantity:    1,
		locker:      "Chaveiro A",
	},
	{
		name:        "ZB 0.05",
		description: "Escritório 4 - piso 2",
		quantity:    3,
		locker:      "Chaveiro B",
	},
	{
		name:        "ZB 0.06",
		description: "Sala de servidores - piso -1",
		quantity:    1,
		locker:      "Chaveiro D",
	},
	{
		name:        "ZB 0.07",
		description: "Copa - piso 1",
		quantity:    2,
		locker:      "Chaveiro C",
	},
	{
		name:        "ZB 0.08",
		description: "Arquivo morto - piso 2",
		quantity:    1,
		locker:      "Chaveiro E",
	},
	{
		name:        "ZB 0.01",
		description: "Arrecadação da administração entre piso-1 e piso 0",
		quantity:    2,
		locker:      "Chaveiro D",
	},
	{
		name:        "ZB 0.03",
		description: "Sala de reuniões - piso 1",
		quantity:    1,
		locker:      "Chaveiro E",
	},
}

func (d *Database) Seed() error {
	tx, err := d.DB.Begin()
	if err != nil {
		return fmt.Errorf("begin seed transaction: %w", err)
	}
	defer tx.Rollback()

	if err := clearSeedData(tx); err != nil {
		return err
	}

	lockerIDs, err := insertLockers(tx)
	if err != nil {
		return err
	}

	floorIDs, err := insertFloors(tx)
	if err != nil {
		return err
	}

	zoneIDs, err := insertZones(tx)
	if err != nil {
		return err
	}

	doorIDs, err := insertDoors(tx, floorIDs, zoneIDs)
	if err != nil {
		return err
	}

	statusIDs, err := insertStatus(tx)
	if err != nil {
		return err
	}

	if err := insertKeys(tx, doorIDs, lockerIDs, statusIDs); err != nil {
		return err
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit seed transaction: %w", err)
	}

	log.Println("database seeded")
	return nil
}

func clearSeedData(tx *sql.Tx) error {
	queries := []string{
		`DELETE FROM "key"`,
		`DELETE FROM status`,
		`DELETE FROM door`,
		`DELETE FROM floor_zone`,
		`DELETE FROM floor`,
		`DELETE FROM zone`,
		`DELETE FROM locker`,
	}

	for _, query := range queries {
		if _, err := tx.Exec(query); err != nil {
			return fmt.Errorf("clear seed data: %w", err)
		}
	}

	return nil
}

func insertStatus(tx *sql.Tx) (map[string]int64, error) {
	ids := make(map[string]int64, len(seedStatuses))

	for _, name := range seedStatuses {
		id, err := insertID(tx, `INSERT INTO status (name) VALUES (?)`, name)
		if err != nil {
			return nil, fmt.Errorf("insert status %q: %w", name, err)
		}
		ids[name] = id
	}

	return ids, nil
}

func insertLockers(tx *sql.Tx) (map[string]int64, error) {
	ids := make(map[string]int64, len(seedLockers))

	for _, name := range seedLockers {
		id, err := insertID(tx, `INSERT INTO locker (name) VALUES (?)`, name)
		if err != nil {
			return nil, fmt.Errorf("insert locker %q: %w", name, err)
		}
		ids[name] = id
	}

	return ids, nil
}

func insertFloors(tx *sql.Tx) (map[string]int64, error) {
	seen := make(map[string]int64)

	for _, door := range seedDoors {
		if _, ok := seen[door.floor]; ok {
			continue
		}

		id, err := insertID(tx, `INSERT INTO floor (name) VALUES (?)`, door.floor)
		if err != nil {
			return nil, fmt.Errorf("insert floor %q: %w", door.floor, err)
		}
		seen[door.floor] = id
	}

	return seen, nil
}

func insertZones(tx *sql.Tx) (map[string]int64, error) {
	seen := make(map[string]int64)

	for _, door := range seedDoors {
		if _, ok := seen[door.zone]; ok {
			continue
		}

		id, err := insertID(tx, `INSERT INTO zone (name) VALUES (?)`, door.zone)
		if err != nil {
			return nil, fmt.Errorf("insert zone %q: %w", door.zone, err)
		}
		seen[door.zone] = id
	}

	return seen, nil
}

func insertDoors(tx *sql.Tx, floorIDs, zoneIDs map[string]int64) (map[string]int64, error) {
	seenFloorZones := make(map[string]struct{})
	ids := make(map[string]int64, len(seedDoors))

	for _, door := range seedDoors {
		floorID, ok := floorIDs[door.floor]
		if !ok {
			return nil, fmt.Errorf("missing floor %q for door %q", door.floor, door.name)
		}

		zoneID, ok := zoneIDs[door.zone]
		if !ok {
			return nil, fmt.Errorf("missing zone %q for door %q", door.zone, door.name)
		}

		floorZoneKey := fmt.Sprintf("%d:%d", floorID, zoneID)
		if _, ok := seenFloorZones[floorZoneKey]; !ok {
			if _, err := tx.Exec(
				`INSERT INTO floor_zone (floor_id, zone_id) VALUES (?, ?)`,
				floorID,
				zoneID,
			); err != nil {
				return nil, fmt.Errorf("insert floor_zone for door %q: %w", door.name, err)
			}
			seenFloorZones[floorZoneKey] = struct{}{}
		}

		id, err := insertID(
			tx,
			`INSERT INTO door (name, description, floor_id, zone_id) VALUES (?, ?, ?, ?)`,
			door.name,
			door.description,
			floorID,
			zoneID,
		)
		if err != nil {
			return nil, fmt.Errorf("insert door %q: %w", door.name, err)
		}
		ids[door.name] = id
	}

	return ids, nil
}

func insertKeys(tx *sql.Tx, doorIDs, lockerIDs, statusIDs map[string]int64) error {
	for _, key := range seedKeys {
		doorID, ok := doorIDs[key.name]
		if !ok {
			return fmt.Errorf("missing door %q for key %q", key.name, key.name)
		}

		lockerID, ok := lockerIDs[key.locker]
		if !ok {
			return fmt.Errorf("missing locker %q for key %q", key.locker, key.name)
		}

		statusID := statusIDs[seedStatuses[rand.Intn(len(seedStatuses))]]

		if _, err := tx.Exec(
			`INSERT INTO "key" (name, description, quantity, door_id, locker_id, status_id) VALUES (?, ?, ?, ?, ?, ?)`,
			key.name,
			key.description,
			key.quantity,
			doorID,
			lockerID,
			statusID,
		); err != nil {
			return fmt.Errorf("insert key %q: %w", key.name, err)
		}
	}

	return nil
}

func insertID(tx *sql.Tx, query string, args ...any) (int64, error) {
	result, err := tx.Exec(query, args...)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return id, nil
}
