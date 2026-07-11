package db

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
