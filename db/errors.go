package db

import "fmt"

type DBError struct {
	Code   int    `json:"name"`
	Reason string `json:"reason"`
	Err    error  `json:"error"`
}

func NewDBError(code int, reason string, err error) *DBError {
	return &DBError{Code: code, Reason: reason, Err: err}
}

func (dbE *DBError) Error() string {
	return fmt.Sprintf("[code:%d]: %s", dbE.Code, dbE.Reason)
}

func (dbE *DBError) Unwrap() error {
	return dbE.Err
}
