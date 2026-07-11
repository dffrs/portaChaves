package db

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"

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
	`
	_, err := d.DB.Exec(schema)
	return err
}

// TODO: move me elsewhere

func (d *Database) GetNumberOfKeys() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM key"

	var numberOfKeys int
	err := d.DB.QueryRow(query).Scan(&numberOfKeys)
	if err != nil {
		return 0, err
	}

	return numberOfKeys, nil
}

// TODO: move me elsewhere

func (d *Database) GetNumberOfDoors() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM door"

	var numberOfDoors int
	err := d.DB.QueryRow(query).Scan(&numberOfDoors)
	if err != nil {
		return 0, err
	}

	return numberOfDoors, nil
}

// TODO: move me elsewhere

func (d *Database) GetNumberOfLockers() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM locker"

	var numberOfLockers int
	err := d.DB.QueryRow(query).Scan(&numberOfLockers)
	if err != nil {
		return 0, err
	}

	return numberOfLockers, nil
}

// TODO: move me elsewhere

func (d *Database) GetArchivesWithKeys() ([]LockerKey, error) {
	query := `
	SELECT 
		locker.id,
		locker.name, 
		locker.description,
		key.name, 
		key.description,
		status.name,
		key.status_note
	FROM locker 
	LEFT JOIN key ON key.locker_id = locker.id
	LEFT JOIN status ON status.id = key.status_id
	ORDER BY locker.name;`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	lockerMap := make(map[string]*LockerKey)

	for rows.Next() {
		var lockerID int
		var lockerName string
		var keyName, statusName, lockerDesc, keyDesc, keyStatusNote sql.NullString

		if err := rows.Scan(&lockerID, &lockerName, &lockerDesc, &keyName, &keyDesc, &statusName, &keyStatusNote); err != nil {
			return nil, err
		}

		lk, ok := lockerMap[lockerName]
		if !ok {
			lk = &LockerKey{ID: lockerID, Name: lockerName, Description: lockerDesc.String, Keys: []SimpleKey{}}
			lockerMap[lockerName] = lk
		}

		if keyName.Valid && statusName.Valid {
			lk.Keys = append(lk.Keys, SimpleKey{Name: keyName.String, Description: keyDesc.String, StatusName: statusName.String, StatusNote: keyStatusNote.String})
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	var data []LockerKey
	for _, lk := range lockerMap {
		data = append(data, *lk)
	}

	sort.Slice(data, func(i, j int) bool {
		return data[i].Name < data[j].Name
	})

	return data, nil
}

func (d *Database) GetKeysSummary() (map[string]int, error) {
	query := `
		SELECT s.name, COUNT(DISTINCT k.id)
		FROM status s
		LEFT JOIN key k ON k.status_id = s.id
		GROUP BY s.id, s.name
	`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	summary := make(map[string]int)
	for rows.Next() {
		var name string
		var amount int

		if err := rows.Scan(&name, &amount); err != nil {
			return nil, err
		}

		summary[name] = amount
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return summary, nil
}

func (d *Database) GetKeys() ([]ResultForKeysPage, error) {
	query := `
	SELECT 
		k.id, k.name, k.status_note, d.id, d.name, d.description, f.id, f.name, z.id, z.name, l.id, l.name, k.quantity, s.id, s.name
	FROM 
		key as k
	INNER JOIN door as d ON d.id = k.door_id
	INNER JOIN floor as f ON f.id = d.floor_id
	INNER JOIN zone as z ON z.id = d.zone_id
	INNER JOIN locker as l ON l.id = k.locker_id
	INNER JOIN status as s ON s.id = k.status_id
	ORDER BY 
		k.name;
	`

	var results []ResultForKeysPage

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}

	for rows.Next() {
		var keyName, doorName, doorDescription, floorName, zoneName, lockerName, statusName string
		var keyID, doorID, floorID, zoneID, lockerID, statusID, keyQuantity int
		var statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &statusNote, &doorID, &doorName, &doorDescription, &floorID, &floorName, &zoneID, &zoneName, &lockerID, &lockerName, &keyQuantity, &statusID, &statusName); err != nil {
			return nil, err
		}

		results = append(results, ResultForKeysPage{KeyID: keyID, KeyName: keyName, KeyStatusNote: statusNote.String, DoorID: doorID, DoorName: doorName, DoorDescription: doorDescription, FloorID: floorID, FloorName: floorName, ZoneID: zoneID, ZoneName: zoneName, LockerID: lockerID, LockerName: lockerName, KeyQuantity: keyQuantity, StatusID: statusID, StatusName: statusName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return results, nil
}

func (d *Database) GetDoors() ([]ResultForDoorsPage, error) {
	query := `
	 SELECT
		d.id,
    d.name,
    d.description,
    f.id,
    f.name AS floor_name,
    z.id,
    z.name AS zone_name,
    COALESCE(SUM(k.quantity), 0) AS total_keys
  FROM door d
  INNER JOIN floor f       ON d.floor_id = f.id
  INNER JOIN zone z        ON d.zone_id = z.id
  LEFT JOIN key k          ON k.door_id = d.id
  GROUP BY d.id, d.name, d.description, f.id, f.name, z.id, z.name
  ORDER BY d.name;
	`

	var results []ResultForDoorsPage
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}

	for rows.Next() {
		var doorName, doorDescription, floorName, zoneName string
		var doorID, floorID, zoneID, keyQuantity int

		if err := rows.Scan(&doorID, &doorName, &doorDescription, &floorID, &floorName, &zoneID, &zoneName, &keyQuantity); err != nil {
			return nil, err
		}

		results = append(results, ResultForDoorsPage{DoorID: doorID, DoorName: doorName, DoorDescription: doorDescription, FloorID: floorID, FloorName: floorName, ZoneID: zoneID, ZoneName: zoneName, KeyQuantity: keyQuantity})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return results, nil
}

func (d *Database) GetFloors() ([]Floor, error) {
	query := `
	SELECT 
		f.id, f.name
	FROM 
		floor as f;
	`

	var result []Floor
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}

	for rows.Next() {
		var floorID int
		var floorName string

		if err := rows.Scan(&floorID, &floorName); err != nil {
			return nil, err
		}

		result = append(result, Floor{FloorID: floorID, FloorName: floorName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

// TODO: Remove me
func (d *Database) GetZonesForFloor(floorID int) ([]Zone, error) {
	if err := d.ensureIDExists("floor", "floor", floorID); err != nil {
		return nil, err
	}

	query := `
	SELECT
		z.id, z.name
	FROM
		zone as z
	INNER JOIN floor_zone as fz ON fz.zone_id = z.id
	WHERE
		fz.floor_id = ?
	ORDER BY
		z.name;
	`

	result := []Zone{}
	rows, err := d.DB.Query(query, floorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var zoneID int
		var zoneName string

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, err
		}

		result = append(result, Zone{ZoneID: zoneID, ZoneName: zoneName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) GetZonesByFloor() (map[int][]Zone, error) {
	query := `
	SELECT
		f.id, z.id, z.name
	FROM floor as f
	LEFT JOIN
		floor_zone as fz ON fz.floor_id = f.id
	LEFT JOIN 
		zone as z ON fz.zone_id = z.id
	ORDER BY
		f.id, z.name;
	`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := map[int][]Zone{}

	for rows.Next() {
		var floorID int
		var zoneID sql.NullInt64
		var zoneName sql.NullString

		if err := rows.Scan(&floorID, &zoneID, &zoneName); err != nil {
			return nil, err
		}

		if zoneID.Valid {
			result[floorID] = append(result[floorID], Zone{ZoneID: int(zoneID.Int64), ZoneName: zoneName.String})
		} else {
			if _, ok := result[floorID]; !ok {
				result[floorID] = []Zone{}
			}
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) GetZones() ([]Zone, error) {
	query := `
	SELECT
		z.id, z.name
	FROM
		zone as z;
	`

	var result []Zone
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var zoneID int
		var zoneName string

		if err := rows.Scan(&zoneID, &zoneName); err != nil {
			return nil, err
		}

		result = append(result, Zone{ZoneID: zoneID, ZoneName: zoneName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return result, nil
}

func (d *Database) GetKeysForDoor(doorID int) ([]ResultForKeysPage, error) {
	query := `
	SELECT 
		k.id, k.name, k.status_note, d.id, d.name, d.description, f.id, f.name, z.id, z.name, l.id, l.name, COALESCE(SUM(k.quantity), 0), s.id, s.name
	FROM 
		key as k
	INNER JOIN door as d ON d.id = k.door_id
	INNER JOIN floor as f ON f.id = d.floor_id
	INNER JOIN zone as z ON z.id = d.zone_id
	INNER JOIN locker as l ON l.id = k.locker_id
	INNER JOIN status as s ON s.id = k.status_id
	WHERE d.id = ?
  GROUP BY k.id, d.id, l.id, s.id, f.id, z.id
	ORDER BY 
		k.name;
	`
	rows, err := d.DB.Query(query, doorID)
	if err != nil {
		return nil, err
	}

	keys := []ResultForKeysPage{}

	for rows.Next() {
		var keyName, doorName, doorDescription, floorName, zoneName, lockerName, statusName string
		var keyID, doorID, floorID, zoneID, lockerID, statusID, keyQuantity int
		var statusNote sql.NullString

		if err := rows.Scan(&keyID, &keyName, &statusNote, &doorID, &doorName, &doorDescription, &floorID, &floorName, &zoneID, &zoneName, &lockerID, &lockerName, &keyQuantity, &statusID, &statusName); err != nil {
			return nil, err
		}

		keys = append(keys, ResultForKeysPage{KeyID: keyID, KeyName: keyName, KeyStatusNote: statusNote.String, DoorID: doorID, DoorName: doorName, DoorDescription: doorDescription, FloorID: floorID, FloorName: floorName, ZoneID: zoneID, ZoneName: zoneName, LockerID: lockerID, LockerName: lockerName, KeyQuantity: keyQuantity, StatusID: statusID, StatusName: statusName})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return keys, nil
}

func (d *Database) EditKey(keyID, doorID, lockerID int, statusName, statusNote string) error {
	statusName, err := validateStatus(statusName)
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
	err = d.DB.QueryRow("SELECT id FROM status WHERE name = ?", statusName).Scan(&statusID)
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
