package helpers

func RemoveValue[T comparable](slice []T, val T) []T {
	var result []T
	for _, v := range slice {
		if v != val {
			result = append(result, v)
		}
	}
	return result
}
