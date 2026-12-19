package main

import (
	"context"
	"log"
	"os"
	"path/filepath"

	"portaChaves/db"
)

// Version is the release tag, set at build time with
// -ldflags "-X main.Version=<tag>".
// Untagged builds keep "dev".
var Version = "dev"

type App struct {
	ctx context.Context
	DB  *db.Database
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	cfgDir, err := os.UserConfigDir()
	if err != nil {
		log.Fatalf("failed to get config dir: %v", err)
	}

	dbPath := filepath.Join(cfgDir, "portaChaves", "portachaves.db")
	database, err := db.New(dbPath)
	if err != nil {
		log.Fatalf("failed to initialize database: %v", err)
	}

	if Version == "dev" {
		if err := database.Seed(); err != nil {
			log.Fatalf("failed to seed database: %v", err)
		}
	}

	a.DB = database
	log.Println("app started")
}

func (a *App) shutdown(_ context.Context) {
	if a.DB != nil {
		a.DB.Close()
	}
	log.Println("app stopped")
}

/*
**********************
*
* PUBLIC METHODS
*
**********************
**/

func (a *App) GetNumberOfKeys() (int, error) {
	return a.DB.GetNumberOfKeys()
}

func (a *App) GetNumberOfDoors() (int, error) {
	return a.DB.GetNumberOfDoors()
}

func (a *App) GetNumberOfLockers() (int, error) {
	return a.DB.GetNumberOfLockers()
}

func (a *App) GetNumberOfFloors() (int, error) {
	return a.DB.GetNumberOfFloors()
}

func (a *App) GetNumberOfZones() (int, error) {
	return a.DB.GetNumberOfZones()
}

func (a *App) GetArchivesWithKeys() ([]db.LockerKey, error) {
	return a.DB.GetArchivesWithKeys()
}

func (a *App) GetKeysSummary() (map[string]int, error) {
	return a.DB.GetKeysSummary()
}

func (a *App) GetKeys() ([]db.ResultForKeysPage, error) {
	return a.DB.GetKeys()
}

func (a *App) GetDoors() ([]db.ResultForDoorsPage, error) {
	return a.DB.GetDoors()
}

func (a *App) GetFloors() ([]db.Floor, error) {
	return a.DB.GetFloors()
}

func (a *App) GetZones() ([]db.Zone, error) {
	return a.DB.GetZones()
}

func (a *App) GetZonesByFloor() (map[int][]db.Zone, error) {
	return a.DB.GetZonesByFloor()
}

func (a *App) GetKeysForDoor(doorID int) ([]db.ResultForKeysPage, error) {
	return a.DB.GetKeysForDoor(doorID)
}

func (a *App) EditKey(keyID, doorID, lockerID int, statusName, statusNote string) error {
	return a.DB.EditKey(keyID, doorID, lockerID, statusName, statusNote)
}

func (a *App) EditDoor(doorID int, doorDescription string, floorID, zoneID int) error {
	return a.DB.EditDoor(doorID, doorDescription, floorID, zoneID)
}

func (a *App) EditLocker(lockerID int, lockerName, lockerDescription string) error {
	return a.DB.EditLocker(lockerID, lockerName, lockerDescription)
}

func (a *App) EditFloor(floorID int, floorName string) error {
	return a.DB.EditFloor(floorID, floorName)
}

func (a *App) EditZone(zoneID int, zoneName string, floorIDs []int) error {
	return a.DB.EditZone(zoneID, zoneName, floorIDs)
}

func (a *App) CreateLocker(lockerName, lockerDescription string) (int, error) {
	return a.DB.CreateLocker(lockerName, lockerDescription)
}

func (a *App) CreateDoor(doorName, doorDescription string, floorID, zoneID int) (int, error) {
	return a.DB.CreateDoor(doorName, doorDescription, floorID, zoneID)
}

func (a *App) CreateKey(keyName string, quantity, doorID, lockerID int, statusName, statusNote string) (int, error) {
	return a.DB.CreateKey(keyName, quantity, doorID, lockerID, statusName, statusNote)
}

func (a *App) CreateFloor(floorName string) (int, error) {
	return a.DB.CreateFloor(floorName)
}

func (a *App) CreateZone(zoneName string, floorID int) (int, error) {
	return a.DB.CreateZone(zoneName, floorID)
}

func (a *App) GetFloorsMetadata() ([]db.FloorMetadata, error) {
	return a.DB.GetFloorsMetadata()
}

func (a *App) GetZonesMetadata() ([]db.ZoneMetadata, error) {
	return a.DB.GetZonesMetadata()
}

func (a *App) DeleteFloor(floorID int) error {
	return a.DB.DeleteFloor(floorID)
}

func (a *App) DeleteDoor(doorID int) error {
	return a.DB.DeleteDoor(doorID)
}

func (a *App) DeleteKey(keyID int) error {
	return a.DB.DeleteKey(keyID)
}

func (a *App) DeleteZone(zoneID int) error {
	return a.DB.DeleteZone(zoneID)
}

func (a *App) DeleteLocker(lockerID int) error {
	return a.DB.DeleteLocker(lockerID)
}
