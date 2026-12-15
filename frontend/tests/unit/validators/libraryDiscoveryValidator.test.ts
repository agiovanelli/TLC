import { describe, expect, it } from "vitest"
import { validateLibraryDiscoveryResponse } from "@/services/compiler/libraryDiscoveryValidator"
import {
    createDiscoveryFixture,
    createLibraryFixture,
    createFunctionFixture,
} from "../../fixtures/compilerFixture"
import type { LibraryDiscoveryRequest } from "@/types/compiler"
function scenario() {
    const request: LibraryDiscoveryRequest = {
        requestId: "discovery",
        libraryRevision: 2,
        libraries: ["library-1", "library-2"].map((id) => {
            const library = createLibraryFixture(id)
            return { libraryId: id, libraryName: library.name, file: library.file }
        }),
    }
    const response = createDiscoveryFixture(request)
    response.functions = [createFunctionFixture()]
    return { request, response }
}
describe("validateLibraryDiscoveryResponse", () => {
    it("accepts ready libraries and valid functions", () => {
        const { request, response } = scenario()
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(true)
    })
    it("rejects mismatched request or revision", () => {
        const { request, response } = scenario()
        expect(validateLibraryDiscoveryResponse(request, { ...response, requestId: "other" })).toBe(
            false,
        )
        expect(validateLibraryDiscoveryResponse(request, { ...response, libraryRevision: 1 })).toBe(
            false,
        )
    })
    it("rejects missing, duplicate or unknown library results", () => {
        const { request, response } = scenario()
        expect(
            validateLibraryDiscoveryResponse(request, {
                ...response,
                libraries: response.libraries.slice(0, 1),
            }),
        ).toBe(false)
        expect(
            validateLibraryDiscoveryResponse(request, {
                ...response,
                libraries: [response.libraries[0], response.libraries[0]],
            }),
        ).toBe(false)
        response.libraries[1].libraryId = "unknown"
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
    })
    it("rejects duplicate library requests", () => {
        const { request, response } = scenario()
        expect(
            validateLibraryDiscoveryResponse(
                { ...request, libraries: [request.libraries[0], request.libraries[0]] },
                response,
            ),
        ).toBe(false)
    })
    it("requires error diagnostics only for failed libraries", () => {
        const { request, response } = scenario()
        response.libraries[1].status = "ERROR"
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
        response.libraries[1].diagnostics = [
            { code: "JAR", severity: "error", message: "Invalid archive" },
        ]
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(true)
        response.libraries[1].status = "READY"
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
    })
    it("rejects functions from failed or unknown libraries", () => {
        const { request, response } = scenario()
        response.libraries[0].status = "ERROR"
        response.libraries[0].diagnostics = [
            { code: "JAR", severity: "error", message: "Invalid archive" },
        ]
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
        response.functions[0].libraryId = "unknown"
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
    })
    it("rejects duplicate function identifiers", () => {
        const { request, response } = scenario()
        response.functions.push(createFunctionFixture("library-2"))
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
    })
    it("rejects blank function metadata and parameter types", () => {
        const { request, response } = scenario()
        for (const key of ["id", "name", "className", "javaReturnType"] as const) {
            response.functions = [{ ...createFunctionFixture(), [key]: " " }]
            expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
        }
        response.functions = [createFunctionFixture()]
        response.functions[0].parameters[0].javaType = " "
        expect(validateLibraryDiscoveryResponse(request, response)).toBe(false)
    })
})
