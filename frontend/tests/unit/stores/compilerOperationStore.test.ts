import { beforeEach, describe, expect, it } from "vitest"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"
const state = useCompilerOperationStore.getState
function start() {
    return state().startOperation("document-1", "analyze")!
}
describe("compilerOperationStore", () => {
    beforeEach(() =>
        useCompilerOperationStore.setState(useCompilerOperationStore.getInitialState(), true),
    )
    it("allows only one running operation and cannot clear it", () => {
        const operation = start()
        expect(state().startOperation("other", "run")).toBe(null)
        state().clearOperation()
        expect(state().operation).toBe(operation)
        expect(state().isOperationRunning(operation.operationId)).toBe(true)
    })
    it("records successful completion and ignores later updates", () => {
        const operation = start()
        expect(state().updateOperationMessage(operation.operationId, "Working")).toBe(true)
        expect(state().succeedOperation(operation.operationId, "Done")).toBe(true)
        expect(state().operation).toMatchObject({ status: "success", message: "Done" })
        expect(state().updateOperationMessage(operation.operationId, "Late")).toBe(false)
        expect(state().cancelOperation(operation.operationId)).toBe(false)
    })
    it("retains compiler errors and allows a new operation after failure", () => {
        const operation = start()
        const error = { kind: "INVALID_RESPONSE" as const, message: "Invalid response" }
        expect(state().failOperation(operation.operationId, error)).toBe(true)
        expect(state().operation).toMatchObject({ status: "error", error })
        const next = start()
        expect(next.operationId).not.toBe(operation.operationId)
        expect(state().succeedOperation(operation.operationId)).toBe(false)
        expect(state().operation).toBe(next)
    })
    it("distinguishes cancellation from discarded results", () => {
        const first = start()
        expect(state().cancelOperation(first.operationId)).toBe(true)
        expect(state().operation?.status).toBe("cancelled")
        const second = start()
        expect(state().discardOperation(second.operationId)).toBe(true)
        expect(state().operation?.status).toBe("discarded")
        state().clearOperation()
        expect(state().operation).toBe(null)
    })
})
