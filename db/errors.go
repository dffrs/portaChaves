package db

import "encoding/json"

// Error codes are grouped by the user action that can produce them so the
// frontend can show a specific message for each failure.
const (
	// EditZone: 101-199
	CodeEditZoneNameRequired   = 101
	CodeEditZoneFloorsRequired = 102
	CodeEditZoneZoneNotFound   = 103
	CodeEditZoneFloorNotFound  = 104
	CodeEditZoneNameDuplicate  = 105
	CodeEditZoneInUse          = 106
	CodeEditZoneUnexpected     = 199

	// EditKey: 201-299
	CodeEditKeyInvalidStatus  = 201
	CodeEditKeyKeyNotFound    = 202
	CodeEditKeyDoorNotFound   = 203
	CodeEditKeyLockerNotFound = 204
	CodeEditKeyStatusNotFound = 205
	CodeEditKeyUnexpected     = 299

	// EditDoor: 301-399
	CodeEditDoorDoorNotFound  = 301
	CodeEditDoorFloorNotFound = 302
	CodeEditDoorZoneNotFound  = 303
	CodeEditDoorUnexpected    = 399

	// EditLocker: 401-499
	CodeEditLockerNameRequired  = 401
	CodeEditLockerNotFound      = 402
	CodeEditLockerNameDuplicate = 403
	CodeEditLockerUnexpected    = 499

	// EditFloor: 501-599
	CodeEditFloorNameRequired  = 501
	CodeEditFloorNotFound      = 502
	CodeEditFloorNameDuplicate = 503
	CodeEditFloorUnexpected    = 599
)

type DBError struct {
	Code   int    `json:"code"`
	Reason string `json:"reason"`
	Err    error  `json:"-"`
}

func NewDBError(code int, reason string, err error) *DBError {
	return &DBError{Code: code, Reason: reason, Err: err}
}

func (dbE *DBError) Error() string {
	payload, err := json.Marshal(struct {
		Code   int    `json:"code"`
		Reason string `json:"reason"`
	}{
		Code:   dbE.Code,
		Reason: dbE.Reason,
	})
	if err != nil {
		return `{"code":0,"reason":"unknown error"}`
	}

	return string(payload)
}

func (dbE *DBError) Unwrap() error {
	return dbE.Err
}
