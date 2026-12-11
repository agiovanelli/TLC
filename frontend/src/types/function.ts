export type LanguageType =
    | "INTEGER"
    | "DECIMAL"
    | "BOOLEAN"
    | "STRING"
    | "VOID"

export interface FunctionParameter {

    name: string

    javaType: string

    languageType: Exclude<LanguageType, "VOID">

    nullable: boolean
}

export interface FunctionDescriptor {

    id: string

    libraryId: string

    className: string

    name: string

    parameters: FunctionParameter[]

    returnType: LanguageType

    javaReturnType: string

    returnNullable: boolean
}

export interface FunctionClassGroup {

    className: string

    functions: FunctionDescriptor[]
}

export interface FunctionLibraryGroup {

    libraryId: string

    libraryName: string

    classes: FunctionClassGroup[]
}