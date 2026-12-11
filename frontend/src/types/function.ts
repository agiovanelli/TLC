import type { FunctionReturnType, ValueType } from "./language"

export interface FunctionParameter {
    name: string
    javaType: string
    languageType: ValueType
    nullable: boolean
}

export interface FunctionDescriptor {
    id: string
    libraryId: string
    className: string
    name: string
    parameters: FunctionParameter[]
    returnType: FunctionReturnType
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
