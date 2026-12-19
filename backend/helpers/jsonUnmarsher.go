package helpers

import (
	"google.golang.org/protobuf/proto"
)

func JsonUnmarsher(data string, v proto.Message) error {
	return UnmarshalProto([]byte(data), v)
}
