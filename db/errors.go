package db

import "encoding/json"

// Error codes are grouped by the user action that can produce them so the
// frontend can show a specific message for each failure.
//
// EditZone: 101-199
const (
	CodeEditZoneNameRequired   = 101
	CodeEditZoneFloorsRequired = 102
	CodeEditZoneZoneNotFound   = 103
	CodeEditZoneFloorNotFound  = 104
	CodeEditZoneNameDuplicate  = 105
	CodeEditZoneInUse          = 106
	CodeEditZoneUnexpected     = 199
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
