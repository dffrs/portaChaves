package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"portaChaves/db"
)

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

	if err := database.Seed(); err != nil {
		log.Fatalf("failed to seed database: %v", err)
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

func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}
