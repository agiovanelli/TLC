import { describe, expect, it } from "vitest"
import { createDataFlowModel, filterDataFlowChains } from "@/features/data-flow/utils/dataFlowUtils"
import type { TestDataFlow } from "@/types/dataFlow"
function fixture(): TestDataFlow {
    return {
        testId: "test",
        testName: "Example",
        variables: [
            { symbolId: "x", name: "x", scopeName: "Test" },
            { symbolId: "y", name: "y", scopeName: "Test" },
        ],
        occurrences: [
            { id: "def", symbolId: "x", kind: "DEFINITION", blockId: "b", text: "SET x = 1" },
            { id: "use", symbolId: "x", kind: "USE", blockId: "b", text: "AS x, 1" },
            { id: "other", symbolId: "y", kind: "USE", blockId: "b", text: "AS y, 1" },
        ],
        chains: [
            { id: "valid", symbolId: "x", definitionId: "def", useId: "use" },
            { id: "missing", symbolId: "x", definitionId: "def", useId: "missing" },
            { id: "cross", symbolId: "x", definitionId: "def", useId: "other" },
            { id: "reversed", symbolId: "x", definitionId: "use", useId: "def" },
        ],
        blocks: [],
    }
}
describe("dataFlowUtils", () => {
    it("omits invalid chains instead of rendering inconsistent edges", () => {
        const model = createDataFlowModel(fixture(), null)
        expect(model.graph.edges.map((edge) => edge.id)).toEqual(["valid"])
        expect(model.chainRows).toHaveLength(1)
    })
    it("filters by symbol while preserving the complete occurrence index", () => {
        const model = createDataFlowModel(fixture(), "x")
        expect(model.graph.nodes.map((node) => node.id)).toEqual(["def", "use"])
        expect(model.occurrencesById.has("other")).toBe(true)
        expect(filterDataFlowChains(model.chainRows, "SET X")).toHaveLength(1)
        expect(filterDataFlowChains(model.chainRows, "unmatched")).toEqual([])
    })
})
