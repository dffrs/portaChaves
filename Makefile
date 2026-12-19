.PHONY: dev build

VERSION ?= dev

dev:
	wails dev

build:
	wails build -ldflags "-X app.Version=$(VERSION)"
