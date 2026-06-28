package db

import (
	"database/sql"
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
	Name        string      `json:"name"`
	Description string      `json:"description"`
	Keys        []SimpleKey `json:"keys"`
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
		name TEXT NOT NULL,
		description TEXT,
		floor_id INTEGER NOT NULL,

		FOREIGN KEY (floor_id) REFERENCES floor (id) ON DELETE CASCADE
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
		locker.name, 
		locker.description,
		key.name, 
		key.description,
		status.name,
		key.status_note
	FROM locker INNER JOIN key 
	ON key.locker_id = locker.id
	INNER JOIN status 
	ON status.id = key.status_id
	ORDER BY locker.name;`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	lockerMap := make(map[string]*LockerKey)

	for rows.Next() {
		var lockerName, keyName, statusName string
		var lockerDesc, keyDesc, keyStatusNote sql.NullString

		if err := rows.Scan(&lockerName, &lockerDesc, &keyName, &keyDesc, &statusName, &keyStatusNote); err != nil {
			return nil, err
		}

		lk, ok := lockerMap[lockerName]
		if !ok {
			lk = &LockerKey{Name: lockerName, Description: lockerDesc.String}
			lockerMap[lockerName] = lk
		}

		lk.Keys = append(lk.Keys, SimpleKey{Name: keyName, Description: keyDesc.String, StatusName: statusName, StatusNote: keyStatusNote.String})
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

func (d *Database) getAmountByStatusID(summary map[string]int, id int, status string) error {
	query := "SELECT COUNT(DISTINCT id) FROM key WHERE key.status_id = ?"

	var amount int
	err := d.DB.QueryRow(query, id).Scan(&amount)
	if err != nil {
		return err
	}

	summary[status] = amount

	return nil
}

func (d *Database) GetKeysSummary() (map[string]int, error) {
	// get all statusses and append them to this slice
	statusses := make(map[int]string)
	query := "SELECT id, name FROM status"

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var id int
		var name string

		if err := rows.Scan(&id, &name); err != nil {
			return nil, err
		}

		statusses[id] = name
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	// now that we have all status, get the amount of keys
	summary := make(map[string]int)
	for id, status := range statusses {
		if err := d.getAmountByStatusID(summary, id, status); err != nil {
			return nil, err
		}
	}

	return summary, nil
}
