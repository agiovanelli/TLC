import type { FunctionDescriptor, FunctionLibraryGroup } from "@/types/function"

import type { JarLibrary } from "@/types/library"

// --------------------------------------------
// Function signature
// --------------------------------------------

export function formatFunctionSignature(fn: FunctionDescriptor): string {
    const parameters = fn.parameters.map((parameter) => parameter.languageType).join(", ")

    return `${fn.name}(${parameters})`
}

// --------------------------------------------
// CALL template
// --------------------------------------------

export function createCallTemplate(fn: FunctionDescriptor): string {
    const parameters = fn.parameters.map((_, index) => `arg${index + 1}`).join(", ")

    return `CALL ${fn.name}(${parameters})`
}

// --------------------------------------------
// Tree node identifiers
// --------------------------------------------

export function getLibraryNodeId(libraryId: string): string {
    return `library:${libraryId}`
}

export function getClassNodeId(libraryId: string, className: string): string {
    return `class:${JSON.stringify([libraryId, className])}`
}

// --------------------------------------------
// Function search
// --------------------------------------------

export function filterFunctions(
    functions: FunctionDescriptor[],
    query: string,
    libraries: JarLibrary[],
): FunctionDescriptor[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
        return functions
    }

    return functions.filter((fn) => {
        const library = libraries.find((library) => library.id === fn.libraryId)

        const searchableText = [
            library?.name ?? "",

            fn.name,

            fn.className,

            fn.returnType,

            fn.javaReturnType,

            formatFunctionSignature(fn),

            ...fn.parameters.flatMap((parameter) => [
                parameter.name,
                parameter.javaType,
                parameter.languageType,
            ]),
        ]
            .join(" ")
            .toLowerCase()

        return searchableText.includes(normalizedQuery)
    })
}

// --------------------------------------------
// Group functions by library and class
// --------------------------------------------

export function groupFunctions(
    functions: FunctionDescriptor[],
    libraries: JarLibrary[],
): FunctionLibraryGroup[] {
    return libraries.map((library) => {
        const libraryFunctions = functions.filter((fn) => fn.libraryId === library.id)

        const classes = new Map<string, FunctionDescriptor[]>()

        for (const fn of libraryFunctions) {
            const classFunctions = classes.get(fn.className) ?? []

            classFunctions.push(fn)

            classes.set(fn.className, classFunctions)
        }

        return {
            libraryId: library.id,

            libraryName: library.name,

            classes: Array.from(classes.entries())

                .map(([className, functions]) => ({
                    className,

                    functions: functions.sort((a, b) =>
                        formatFunctionSignature(a).localeCompare(formatFunctionSignature(b)),
                    ),
                }))

                .sort((a, b) => a.className.localeCompare(b.className)),
        }
    })
}

export function getValidFunctionNodeIds(
    functions: FunctionDescriptor[],
    libraries: JarLibrary[],
): Set<string> {
    const libraryIds = new Set(libraries.map((library) => library.id))

    const nodeIds = new Set(libraries.map((library) => getLibraryNodeId(library.id)))

    for (const fn of functions) {
        if (libraryIds.has(fn.libraryId)) {
            nodeIds.add(getClassNodeId(fn.libraryId, fn.className))
        }
    }

    return nodeIds
}
