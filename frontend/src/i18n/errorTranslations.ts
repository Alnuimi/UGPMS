// Mapping للرسائل الشائعة من Backend
const errorMessageMap: Record<string, string> = {
  // Login errors
  'Invalid username or password': 'auth.login.invalidCredentials',
  'Invalid username or password.': 'auth.login.invalidCredentials',
  'Username or password is incorrect': 'auth.login.invalidCredentials',
  'User not found': 'auth.login.invalidCredentials',
  'Invalid credentials': 'auth.login.invalidCredentials',
  
  // Registration errors
  'Email already exists': 'auth.register.emailExists',
  'Username already exists': 'auth.register.usernameExists',
  'Student with number': 'auth.register.studentNotFound',
  'Staff member with number': 'auth.register.staffNotFound',
  'Student number not found': 'auth.register.studentNotFound',
  'Staff number not found': 'auth.register.staffNotFound',
  'Student.NotFound': 'auth.register.studentNotFound',
  'UniversityStaff.NotFound': 'auth.register.staffNotFound',
}

export function translateErrorMessage(errorMessage: string, t: (key: string) => string): string {
  if (!errorMessage) return t('common.error')
  
  const normalizedMessage = errorMessage.trim()
  
  // البحث عن تطابق مباشر
  if (errorMessageMap[normalizedMessage]) {
    return t(errorMessageMap[normalizedMessage])
  }
  
  // البحث عن تطابق جزئي (case-insensitive)
  for (const [key, translationKey] of Object.entries(errorMessageMap)) {
    if (normalizedMessage.toLowerCase().includes(key.toLowerCase())) {
      return t(translationKey)
    }
  }
  
  // إذا لم نجد تطابق، نعيد الرسالة كما هي
  return errorMessage
}

