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

	// CreateZone: 601-699
	CodeCreateZoneNameRequired  = 601
	CodeCreateZoneFloorNotFound = 602
	CodeCreateZoneNameDuplicate = 603
	CodeCreateZoneUnexpected    = 699

	// CreateKey: 701-799
	CodeCreateKeyNameRequired   = 701
	CodeCreateKeyDoorNotFound   = 702
	CodeCreateKeyLockerNotFound = 703
	CodeCreateKeyInvalidStatus  = 704
	CodeCreateKeyStatusNotFound = 705
	CodeCreateKeyUnexpected     = 799

	// CreateDoor: 801-899
	CodeCreateDoorNameRequired  = 801
	CodeCreateDoorNameDuplicate = 802
	CodeCreateDoorFloorNotFound = 803
	CodeCreateDoorZoneNotFound  = 804
	CodeCreateDoorUnexpected    = 899

	// CreateLocker: 901-999
	CodeCreateLockerNameRequired  = 901
	CodeCreateLockerNameDuplicate = 902
	CodeCreateLockerUnexpected    = 999

	// CreateFloor: 1001-1099
	CodeCreateFloorNameRequired  = 1001
	CodeCreateFloorNameDuplicate = 1002
	CodeCreateFloorUnexpected    = 1099

	// DeleteFloor: 1101-1199
	CodeDeleteFloorNotFound   = 1101
	CodeDeleteFloorGone       = 1102
	CodeDeleteFloorUnexpected = 1199

	// DeleteDoor: 1201-1299
	CodeDeleteDoorNotFound   = 1201
	CodeDeleteDoorGone       = 1202
	CodeDeleteDoorUnexpected = 1299

	// DeleteKey: 1301-1399
	CodeDeleteKeyNotFound   = 1301
	CodeDeleteKeyGone       = 1302
	CodeDeleteKeyUnexpected = 1399

	// DeleteZone: 1401-1499
	CodeDeleteZoneNotFound   = 1401
	CodeDeleteZoneGone       = 1402
	CodeDeleteZoneUnexpected = 1499

	// DeleteLocker: 1501-1599
	CodeDeleteLockerNotFound   = 1501
	CodeDeleteLockerGone       = 1502
	CodeDeleteLockerUnexpected = 1599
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
