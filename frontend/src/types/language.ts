export type ValueType = "INTEGER" | "DECIMAL" | "BOOLEAN" | "STRING"

export type LanguageType = ValueType | "NULL"

export type FunctionReturnType = ValueType | "VOID"

export type InferredType = LanguageType | "UNKNOWN"
