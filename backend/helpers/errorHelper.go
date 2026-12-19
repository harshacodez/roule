package helpers

import (
	pb "roule/proto"
)

func ErrorHelper(title string, description string) *pb.Error {
	error := &pb.Error{
		Title:   title,
		Message: description,
	}

	return error

}
