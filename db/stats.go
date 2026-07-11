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
