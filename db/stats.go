package db

func (d *Database) GetNumberOfKeys() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM key"

	var numberOfKeys int
	err := d.DB.QueryRow(query).Scan(&numberOfKeys)
	if err != nil {
		return 0, err
	}

	return numberOfKeys, nil
}

func (d *Database) GetNumberOfDoors() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM door"

	var numberOfDoors int
	err := d.DB.QueryRow(query).Scan(&numberOfDoors)
	if err != nil {
		return 0, err
	}

	return numberOfDoors, nil
}

func (d *Database) GetNumberOfLockers() (int, error) {
	query := "SELECT COUNT(DISTINCT id) FROM locker"

	var numberOfLockers int
	err := d.DB.QueryRow(query).Scan(&numberOfLockers)
	if err != nil {
		return 0, err
	}

	return numberOfLockers, nil
}

func (d *Database) GetNumberOfFloors() (int, error) {
	query := `
		SELECT COUNT(DISTINCT floor.id)
		FROM floor
	`
	var numberOfFloors int
	err := d.DB.QueryRow(query).Scan(&numberOfFloors)
	if err != nil {
		return 0, err
	}

	return numberOfFloors, nil
}

func (d *Database) GetNumberOfZones() (int, error) {
	query := `
		SELECT COUNT(DISTINCT zone.id)
		FROM zone
	`
	var numberOfZones int
	err := d.DB.QueryRow(query).Scan(&numberOfZones)
	if err != nil {
		return 0, err
	}

	return numberOfZones, nil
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
