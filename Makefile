.PHONY: dev build

VERSION ?= dev
TAGS ?=

dev:
	wails dev

build:
	wails build -ldflags "-X main.Version=$(VERSION)" $(if $(TAGS),-tags "$(TAGS)")
