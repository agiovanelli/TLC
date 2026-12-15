import { describe, expect, it } from "vitest"
import {
    createASTGraphModel,
    createVisibleASTGraph,
    expandASTAncestors,
    getASTDescendantCounts,
    getASTSearchExpandedIds,
} from "@/features/ast/utils/astUtils"
import type { ASTNode } from "@/types/ast"
function model() {
    const root: ASTNode = {
        id: "root",
        label: "Program",
        kind: "PROGRAM",
        children: [
            {
                id: "test",
                label: "Test",
                kind: "TEST",
                children: [{ id: "leaf", label: "Assertion", kind: "ASTRUE", children: [] }],
            },
            { id: "other", label: "Other", kind: "TEST", children: [] },
        ],
    }
    return createASTGraphModel(root)
}
describe("astUtils", () => {
    it("counts descendants and removes hidden nodes and edges when collapsed", () => {
        const ast = model()
        const counts = getASTDescendantCounts(ast)
        expect(counts.get("root")).toBe(3)
        expect(counts.get("test")).toBe(1)
        const visible = createVisibleASTGraph(ast, counts, new Set(["test"]), new Set())
        expect(visible.nodes.map((node) => node.id)).toEqual(["root", "test", "other"])
        expect(visible.edges.some((edge) => edge.target === "leaf")).toBe(false)
    })
    it("reveals search matches without mutating persistent collapse state", () => {
        const ast = model()
        const collapsed = new Set(["root", "test"])
        const expanded = getASTSearchExpandedIds(ast, new Set(["leaf"]))
        const visible = createVisibleASTGraph(ast, getASTDescendantCounts(ast), collapsed, expanded)
        expect(visible.nodes.map((node) => node.id)).toContain("leaf")
        expect(collapsed).toEqual(new Set(["root", "test"]))
        expect(expandASTAncestors(ast, collapsed, "leaf")).toEqual(new Set())
    })
})
