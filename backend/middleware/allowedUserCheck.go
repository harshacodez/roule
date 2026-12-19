package middleware

func AllowedUserCheck(allowedUsers []string, currentUser string) bool {
	for _, user := range allowedUsers {
		if user == currentUser {
			return true
		}
	}
	return false
}
