package db

type Status string

const (
	StatusSuccess Status = "success"
	StatusWarning Status = "warning"
	StatusError   Status = "error"
)

type StatusEnum struct {
	Value  Status
	TSName string
}

var AllStatuses = []StatusEnum{
	{Value: StatusSuccess, TSName: "Success"},
	{Value: StatusWarning, TSName: "Warning"},
	{Value: StatusError, TSName: "Error"},
}
