package helpers

import "google.golang.org/protobuf/types/known/structpb"

func ConvertInt32SliceToStructValues(slice []int32) []*structpb.Value {
	values := make([]*structpb.Value, len(slice))
	for i, v := range slice {
		values[i] = &structpb.Value{
			Kind: &structpb.Value_NumberValue{
				NumberValue: float64(v),
			},
		}
	}
	return values
}
