package helpers

import (
	"google.golang.org/protobuf/encoding/protojson"
	"google.golang.org/protobuf/proto"
)

// JSON marshal/unmarshal options
var defaultMarshaler = protojson.MarshalOptions{
	EmitDefaultValues: true,
}
var defaultUnmarshaler = protojson.UnmarshalOptions{
	DiscardUnknown: true, // Safely ignore unknown fields
}

func MarshalProto(msg proto.Message) ([]byte, error) {
	return proto.Marshal(msg)
}

func UnmarshalProto(data []byte, msg proto.Message) error {
	return proto.Unmarshal(data, msg)
}

func MarshalProtoJSON(msg proto.Message) ([]byte, error) {
	return defaultMarshaler.Marshal(msg)
}

func UnmarshalProtoJSON(data []byte, msg proto.Message) error {
	return defaultUnmarshaler.Unmarshal(data, msg)
}

func MarshalProtoToStringJSON(msg proto.Message) (string, error) {
	b, err := defaultMarshaler.Marshal(msg)
	if err != nil {
		return "", err
	}
	return string(b), nil
}

func UnmarshalProtoFromStringJSON(data string, msg proto.Message) error {
	return defaultUnmarshaler.Unmarshal([]byte(data), msg)
}
