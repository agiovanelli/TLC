import { describe, expect, it } from "vitest"

import { getCurrentReport } from "@/lib/analysisUtils"
import { createDocumentFixture } from "../../fixtures/documentFixture"

describe("getCurrentReport", () => {
    it("returns the report for the current source", () => {
        const document = createDocumentFixture()
        const report = { documentId: document.id, sourceContent: document.content }

        expect(getCurrentReport(report, document)).toBe(report)
    })

    it("rejects a report for an outdated source", () => {
        const document = createDocumentFixture()
        const report = { documentId: document.id, sourceContent: "previous source" }

        expect(getCurrentReport(report, document)).toBeUndefined()
    })
})
