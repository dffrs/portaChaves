package db

import "errors"

var errNotImplemented = errors.New("not implemented")

func (d *Database) CreateLocker(lockerName, lockerDescription string) error {
	return errNotImplemented
}

func (d *Database) CreateDoor(doorName, doorDescription string, floorID int) error {
	return errNotImplemented
}

func (d *Database) CreateKey(keyName, keyDescription string, quantity, doorID, lockerID int, statusName, statusNote string) error {
	return errNotImplemented
}

func (d *Database) CreateFloor(floorName string, zoneID int) (int, error) {
	return 0, errNotImplemented
}
