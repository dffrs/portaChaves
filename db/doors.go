package db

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

	results := make([]ResultForDoorsPage, 0)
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
