export type LoginPage = 'email' | 'create' | 'reset' | 'entry'

export type ErrorType = 'email' | 'password' | 'repeat_password' | 'user'

export type LoginAuthError = { type: ErrorType; value: string }
