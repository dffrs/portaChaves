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

func (d *Database) GetFloorsMetadata() ([]FloorMetadata, error) {
	query := `
	SELECT 
		f.id,
		f.name,
		(SELECT COUNT(*) FROM floor_zone as fz WHERE fz.floor_id = f.id) as num_zones,
		COUNT(DISTINCT d.id) as num_doors,
		COALESCE(SUM(k.quantity), 0) as qty_keys 
	FROM 
		floor as f 
	LEFT JOIN 
		door as d ON f.id = d.floor_id
	LEFT JOIN 
		'key' as k ON k.door_id = d.id
	GROUP BY f.id
	`

	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, err
	}

	metadata := []FloorMetadata{}

	for rows.Next() {
		var floorID, numZones, numDoors, qtyKeys int
		var floorName string

		if err := rows.Scan(&floorID, &floorName, &numZones, &numDoors, &qtyKeys); err != nil {
			return nil, err
		}

		metadata = append(metadata, FloorMetadata{FloorID: floorID, FloorName: floorName, NumberOfZones: numZones, NumberOfDoors: numDoors, QtyKeys: qtyKeys})
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return metadata, nil
}
