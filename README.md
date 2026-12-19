# portaChaves

A desktop application for managing keys and their locations within a building.

portaChaves keeps information about keys, doors, floors, zones and key cabinets in one place. It helps users identify which keys open each door, how many copies exist, where those copies are stored and whether a key is available or needs attention.

## Features

### Key management

- Create, view, edit and delete key records.
- Associate each key record with the door it opens and the cabinet where it is stored.
- Record the number of copies held in each cabinet.
- Track the current status of each key and add notes when further information is needed.
- View the floor and zone associated with the door a key opens.

### Door management

- Create, view, edit and delete doors.
- Assign each door to a floor and a zone.
- View the keys associated with a door, including their cabinets and quantities.
- See the total number of key copies associated with each door.

### Floor and zone management

- Manage the floors in a building.
- Create and manage zones.
- Associate a zone with one or more floors.
- View the doors and key records associated with each floor or zone.

### Key cabinet management

- Create, view, edit and delete key cabinets.
- Add a description to identify a cabinet or its location.
- View the keys stored in each cabinet, along with their status.

### Search and overview

- Search within the currently selected section.
- View record counts for keys, doors, floors, zones and cabinets.
- See an overview of keys grouped by status.
- Open a detail panel to inspect a record and access its available actions.

## Key statuses

Each key record has one of the following statuses:

| Status          | Meaning                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| Available       | The key is where it is expected to be and is ready to use.               |
| Needs attention | The key requires attention. Additional details can be added to its note. |
| Missing         | The key is not where it is expected to be.                               |

## How the data is organised

The application models the relationships between the building and its keys as follows:

- **Floors** represent the physical levels of a building.
- **Zones** represent areas within a building. A zone can be associated with more than one floor, and a floor can contain multiple zones.
- **Doors** belong to one floor and one zone.
- **Key records** describe copies of a key that open a specific door. Each record belongs to one cabinet and has its own quantity and status.
- **Key cabinets** represent the locations where keys are stored.

A door can have multiple key records. For example, copies of the same key can be stored in different cabinets. Each record tracks the copies held in that particular cabinet.

> **Deletion warning:** Removing a door, floor, zone or cabinet also removes the key records associated with it. Check the confirmation message before proceeding.

## Technology stack

| Technology                                    | Purpose                                                 |
| --------------------------------------------- | ------------------------------------------------------- |
| [Go](https://go.dev/)                         | Application logic and database operations               |
| [Wails v2](https://wails.io/)                 | Desktop application runtime and Go-to-frontend bindings |
| [SQLite](https://www.sqlite.org/)             | Local data storage, using `modernc.org/sqlite`          |
| [React](https://react.dev/)                   | User interface                                          |
| [TypeScript](https://www.typescriptlang.org/) | Frontend development                                    |
| [Vite](https://vite.dev/)                     | Frontend development server and build tool              |
| [Lucide](https://lucide.dev/)                 | Interface icons                                         |

The frontend uses React 19, TypeScript 5.6 and Vite 5. The Go application uses Wails v2.16 and `modernc.org/sqlite` v1.64.

The application interface is currently in Portuguese.

## Requirements

Before building the application, install:

- Go 1.26 or newer.
- Node.js and npm.
- Wails CLI v2.16.0.
- The platform-specific dependencies required by Wails.

See the [Wails installation guide](https://wails.io/docs/gettingstarted/installation) for the operating system requirements.

Install the Wails CLI version used by this project:

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0
```

Make sure the Go `bin` directory is available in your `PATH` so that the `wails` command can be used.

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/dffrs/portaChaves.git
cd portaChaves
```

### 2. Download Go dependencies

Run this command from the project root:

```bash
go mod download
```

### 3. Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

### 4. Run the application in development mode

From the project root, run:

```bash
wails dev
```

Wails starts the Vite development server and launches the desktop application. Frontend changes are picked up by the development server.

### 5. Build the application

To create a production build, run the following command from the project root:

```bash
wails build
```

The build process runs the frontend build command configured in `wails.json` and places the generated application in `build/bin/`.

## Frontend commands

The frontend has the following npm scripts. Run them from the `frontend/` directory.

| Command            | Description                                                            |
| ------------------ | ---------------------------------------------------------------------- |
| `npm run dev`      | Starts the Vite development server.                                    |
| `npm run build`    | Runs the TypeScript compiler checks and builds the frontend with Vite. |
| `npm run preview`  | Serves the production frontend build locally for preview.              |
| `npm run lint`     | Runs ESLint.                                                           |
| `npm run lint:fix` | Runs ESLint and applies automatic fixes where possible.                |

## Data storage

portaChaves uses a local SQLite database. The database file is named `portachaves.db` and is stored in the user's configuration directory, inside a `portaChaves` folder.

The application resolves the location using Go's `os.UserConfigDir()` function:

```text
<UserConfigDir>/portaChaves/portachaves.db
```

No external database server is required.

## Project structure

```text
portaChaves/
├── app.go                  # Application lifecycle and methods exposed to the frontend
├── main.go                 # Wails application entry point and configuration
├── db/                     # SQLite connection, schema and database operations
│   ├── create.go           # Create operations
│   ├── database.go         # Database initialisation, schema and data models
│   ├── delete.go           # Delete operations
│   ├── doors.go            # Door queries
│   ├── edit.go             # Update operations
│   ├── errors.go           # Database error codes and error types
│   ├── floors.go           # Floor queries and summaries
│   ├── keys.go             # Key queries
│   ├── lockers.go          # Cabinet queries
│   ├── seed.go            # Development database seed data
│   ├── stats.go            # Record counts and key status summary
│   ├── status.go           # Key status definitions
│   ├── validation.go       # Input and relationship validation
│   └── zones.go            # Zone queries and summaries
├── frontend/
│   ├── src/
│   │   ├── components/     # Shared interface components
│   │   ├── hooks/          # React hooks, including data fetching and form validation
│   │   ├── pages/          # Keys, doors, floors, zones and cabinets pages
│   │   ├── styles/         # Global styles, layout, colours and animations
│   │   └── util/           # Shared frontend utilities
│   ├── wailsjs/            # Wails-generated Go bindings and runtime files
│   ├── package.json        # Frontend dependencies and scripts
│   └── vite.config.ts      # Vite configuration
├── build/                  # Platform-specific application and installer assets
├── manual/
│   ├── user-manual-en.html # English user manual in HTML format
│   ├── user-manual-en.pdf  # English user manual in PDF format
│   ├── user-manual-pt.html # Portuguese user manual in HTML format
│   └── user-manual-pt.pdf  # Portuguese user manual in PDF format
├── DATABASE.md             # Database schema and relationship documentation
├── go.mod                  # Go module and dependencies
├── go.sum                  # Go dependency checksums
└── wails.json              # Wails project configuration
```

## Documentation

- [User manual (HTML)](manual/user-manual-en.html)
- [User manual (PDF)](manual/user-manual-en.pdf)
- [Database model](DATABASE.md)

`DATABASE.md` describes the database tables, relationships, constraints and the queries used by the application.
