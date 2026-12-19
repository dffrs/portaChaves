package db

import (
	"database/sql"
	"sort"
)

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

	data := make([]LockerKey, 0)
	for _, lk := range lockerMap {
		data = append(data, *lk)
	}

	sort.Slice(data, func(i, j int) bool {
		return data[i].Name < data[j].Name
	})

	return data, nil
}
