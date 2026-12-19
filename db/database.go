package db

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"

	_ "modernc.org/sqlite"
)

type Database struct {
	DB *sql.DB
}

type SimpleKey struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	StatusName  string `json:"statusName"`
	StatusNote  string `json:"statusNote"`
}

type LockerKey struct {
	ID          int         `json:"id"`
	Name        string      `json:"name"`
	Description string      `json:"description"`
	Keys        []SimpleKey `json:"keys"`
}

type ResultForKeysPage struct {
	KeyID           int    `json:"keyID"`
	KeyName         string `json:"keyName"`
	KeyStatusNote   string `json:"keyStatusNote"`
	DoorID          int    `json:"doorID"`
	DoorName        string `json:"doorName"`
	DoorDescription string `json:"doorDescription"`
	FloorID         int    `json:"floorID"`
	FloorName       string `json:"floorName"`
	ZoneID          int    `json:"zoneID"`
	ZoneName        string `json:"zoneName"`
	LockerID        int    `json:"lockerID"`
	LockerName      string `json:"locker"`
	KeyQuantity     int    `json:"quantity"`
	StatusID        int    `json:"statusID"`
	StatusName      string `json:"status"`
}

type ResultForDoorsPage struct {
	DoorID          int    `json:"doorID"`
	DoorName        string `json:"doorName"`
	DoorDescription string `json:"doorDescription"`
	FloorID         int    `json:"floorID"`
	FloorName       string `json:"floor"`
	ZoneID          int    `json:"zoneID"`
	ZoneName        string `json:"zone"`
	KeyQuantity     int    `json:"keyQuantity"`
}

type Floor struct {
	FloorID   int    `json:"floorID"`
	FloorName string `json:"floorName"`
}

type Zone struct {
	ZoneID   int    `json:"zoneID"`
	ZoneName string `json:"zoneName"`
}

type DoorsByFloor struct {
	DoorID          int    `json:"doorID"`
	DoorName        string `json:"doorName"`
	DoorDescription string `json:"doorDescription"`
	ZoneID          int    `json:"zoneID"`
	ZoneName        string `json:"zoneName"`
}

type DoorsByZone struct {
	DoorID          int    `json:"doorID"`
	DoorName        string `json:"doorName"`
	DoorDescription string `json:"doorDescription"`
	FloorID         int    `json:"floorID"`
	FloorName       string `json:"floorName"`
}

type Keys struct {
	KeyID          int    `json:"keyID"`
	KeyName        string `json:"keyName"`
	KeyDescription string `json:"keyDescription"`
	KeyQuantity    int    `json:"keyQuantity"`
	LockerName     string `json:"lockerName"`
	KeyStatusNote  string `json:"keyStatusNote"`
}

type FloorMetadata struct {
	FloorID             int            `json:"floorID"`
	FloorName           string         `json:"floorName"`
	Doors               []DoorsByFloor `json:"doors"`
	NumberOfDoors       int            `json:"numberOfDoors"`
	Zones               []Zone         `json:"zones"`
	NumberOfZones       int            `json:"numberOfZones"`
	Keys                []Keys         `json:"keys"`
	KeyQuantityForFloor int            `json:"keysQuantityForFloor"`
}

type ZoneMetadata struct {
	ZoneID             int           `json:"zoneID"`
	ZoneName           string        `json:"zoneName"`
	Doors              []DoorsByZone `json:"doors"`
	NumberOfDoors      int           `json:"numberOfDoors"`
	Floors             []Floor       `json:"floors"`
	NumberOfFloors     int           `json:"numberOfFloors"`
	Keys               []Keys        `json:"keys"`
	KeyQuantityForZone int           `json:"keysQuantityForZone"`
}

func New(dbPath string) (*Database, error) {
	dir := filepath.Dir(dbPath)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}

	conn, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	conn.SetMaxOpenConns(1)

	if _, err := conn.Exec("PRAGMA foreign_keys = ON"); err != nil {
		return nil, fmt.Errorf("enable foreign keys: %w", err)
	}

	d := &Database{DB: conn}
	if err := d.migrate(); err != nil {
		return nil, err
	}

	log.Println("database initialized:", dbPath)
	return d, nil
}

func (d *Database) Close() error {
	return d.DB.Close()
}

func (d *Database) migrate() error {
	schema := `
	CREATE TABLE IF NOT EXISTS floor (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE
	);

	CREATE TABLE IF NOT EXISTS zone (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
	);

	CREATE TABLE IF NOT EXISTS floor_zone (
    floor_id INTEGER NOT NULL,
    zone_id INTEGER NOT NULL,
    PRIMARY KEY (floor_id, zone_id),

    FOREIGN KEY (floor_id) REFERENCES floor (id) ON DELETE CASCADE,
    FOREIGN KEY (zone_id) REFERENCES zone (id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS door (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE,
		description TEXT,
		floor_id INTEGER NOT NULL,
		zone_id INTEGER NOT NULL,

		FOREIGN KEY (floor_id) REFERENCES floor (id) ON DELETE CASCADE,
		FOREIGN KEY (zone_id) REFERENCES zone (id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS key (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		description TEXT,
		quantity INTEGER DEFAULT 1,
		door_id INTEGER NOT NULL,
		locker_id INTEGER NOT NULL,
		status_id INTEGER NOT NULL,
		status_note TEXT,

		FOREIGN KEY (door_id) REFERENCES door (id) ON DELETE CASCADE,
		FOREIGN KEY (locker_id) REFERENCES locker (id) ON DELETE CASCADE,
		FOREIGN KEY (status_id) REFERENCES status (id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS locker (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE,
		description TEXT
	);

	CREATE TABLE IF NOT EXISTS status (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE
	);

	INSERT OR IGNORE INTO status (name) VALUES ("success"), ("warning"), ("error");
	`
	_, err := d.DB.Exec(schema)
	return err
}
