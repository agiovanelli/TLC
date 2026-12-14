import { Circle, Code2, PanelBottom, Package, Braces, CircleX, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

import { useWorkspaceStore } from "@/stores/workspaceStore"
import { useDocumentStore } from "@/stores/documentStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import {
    EMPTY_DIAGNOSTICS,
    getDiagnosticCounts,
} from "@/features/diagnostics/utils/diagnosticUtils"

export function StatusBar() {
    const toggleBottomPanel = useWorkspaceStore((state) => state.toggleBottomPanel)

    const { currentReport, hasCurrentReport } = useDocumentAnalysis("diagnostics")

    const diagnostics = currentReport?.diagnostics ?? EMPTY_DIAGNOSTICS

    const counts = getDiagnosticCounts(diagnostics)

    const functionCount = useFunctionStore((state) => state.functions.length)

    const libraryCount = useLibraryStore((state) => state.libraries.length)

    const activeDocumentId = useDocumentStore((state) => state.activeDocumentId)

    const cursorPosition = useDocumentStore((state) => state.cursorPosition)

    function openDiagnostics() {
        const workspace = useWorkspaceStore.getState()

        workspace.setActiveAnalysisTab("diagnostics")

        if (!workspace.bottomPanelOpen) {
            workspace.toggleBottomPanel()
        }
    }

    return (
        <footer className="flex h-(--status-bar-height) shrink-0 items-center justify-between border-t bg-status-bar px-3 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
                <Circle className="size-2 fill-current" />

                <span>Ready</span>

                <div className="mx-1 h-3 w-px bg-border" />

                <div className="flex items-center gap-1.5">
                    <Package className="size-3" />

                    <span>
                        {libraryCount} {libraryCount === 1 ? "library" : "libraries"}
                    </span>
                </div>

                <div className="mx-1 h-3 w-px bg-border" />

                <div className="flex items-center gap-1.5">
                    <Braces className="size-3" />

                    <span>
                        {functionCount} {functionCount === 1 ? "function" : "functions"}
                    </span>
                </div>

                <div className="mx-1 h-3 w-px bg-border" />

                <button
                    type="button"
                    aria-label="Open diagnostics"
                    onClick={openDiagnostics}
                    className="flex h-full items-center gap-3 px-1 hover:bg-muted"
                    title={hasCurrentReport ? "View diagnostics" : "No current analysis"}
                >
                    <div className="flex items-center gap-1">
                        <CircleX
                            className={counts.error > 0 ? "size-3.5 text-error" : "size-3.5"}
                        />

                        <span className="tabular-nums">
                            {hasCurrentReport ? counts.error : "—"}
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <TriangleAlert
                            className={counts.warning > 0 ? "size-3.5 text-warning" : "size-3.5"}
                        />

                        <span className="tabular-nums">
                            {hasCurrentReport ? counts.warning : "—"}
                        </span>
                    </div>
                </button>
            </div>

            <div className="flex h-full items-center gap-4">
                {activeDocumentId && (
                    <>
                        <span className="tabular-nums">
                            Ln {cursorPosition.line}, Col {cursorPosition.column}
                        </span>

                        <span>Spaces: 4</span>

                        <span>UTF-8</span>

                        <div className="flex items-center gap-1.5">
                            <Code2 className="size-3" />

                            <span>Test Language</span>
                        </div>
                    </>
                )}

                <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Toggle bottom panel"
                    onClick={toggleBottomPanel}
                    className="size-5"
                >
                    <PanelBottom className="size-3.5" />
                </Button>
            </div>
        </footer>
    )
}
