import { Code2, Package, Braces, CircleX, TriangleAlert, PanelBottom } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"

import { useWorkspaceStore } from "@/stores/workspaceStore"
import { useDocumentStore } from "@/stores/documentStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { CompilerOperationStatus } from "@/features/compiler/components/CompilerOperationStatus"

import { getDiagnosticCounts } from "@/features/diagnostics/utils/diagnosticUtils"

import { cn } from "@/lib/utils"

export function StatusBar() {
    const { activeDocument, currentReport, hasCurrentReport } = useDocumentAnalysis("diagnostics")

    const toggleBottomPanel = useWorkspaceStore((state) => state.toggleBottomPanel)

    const bottomPanelOpen = useWorkspaceStore((state) => state.bottomPanelOpen)

    const openAnalysisTab = useWorkspaceStore((state) => state.openAnalysisTab)

    const functionCount = useFunctionStore((state) => state.functions.length)

    const libraryCount = useLibraryStore((state) => state.libraries.length)

    const cursorPosition = useDocumentStore((state) => state.cursorPosition)

    const counts = getDiagnosticCounts(currentReport?.diagnostics ?? [])

    return (
        <footer className="flex h-(--status-bar-height) min-w-0 shrink-0 items-center justify-between gap-3 border-t bg-status-bar px-3 text-[11px] text-muted-foreground">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                <CompilerOperationStatus />

                <div className="mx-1 h-3 w-px shrink-0 bg-border" />

                <div
                    className="flex shrink-0 items-center gap-1.5"
                    title={`${libraryCount} imported libraries`}
                >
                    <Package className="size-3" />

                    <span>
                        {libraryCount} {libraryCount === 1 ? "library" : "libraries"}
                    </span>
                </div>

                <div className="mx-1 h-3 w-px shrink-0 bg-border" />

                <div
                    className="flex shrink-0 items-center gap-1.5"
                    title={`${functionCount} available functions`}
                >
                    <Braces className="size-3" />

                    <span>
                        {functionCount} {functionCount === 1 ? "function" : "functions"}
                    </span>
                </div>

                <div className="mx-1 h-3 w-px shrink-0 bg-border" />

                <button
                    type="button"
                    aria-label="Open diagnostics"
                    onClick={() => openAnalysisTab("diagnostics")}
                    title={hasCurrentReport ? "View diagnostics" : "No current analysis"}
                    className="flex h-full shrink-0 items-center gap-3 rounded-sm px-1 hover:bg-muted"
                >
                    <div className="flex items-center gap-1">
                        <CircleX className={cn("size-3.5", counts.error > 0 && "text-error")} />

                        <span className="tabular-nums">
                            {hasCurrentReport ? counts.error : "—"}
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <TriangleAlert
                            className={cn("size-3.5", counts.warning > 0 && "text-warning")}
                        />

                        <span className="tabular-nums">
                            {hasCurrentReport ? counts.warning : "—"}
                        </span>
                    </div>
                </button>
            </div>

            <div className="flex h-full shrink-0 items-center gap-4">
                {activeDocument && (
                    <>
                        <span className="whitespace-nowrap tabular-nums">
                            Ln {cursorPosition.line}, Col {cursorPosition.column}
                        </span>

                        <span className="hidden whitespace-nowrap md:inline">Spaces: 4</span>

                        <span className="hidden sm:inline">UTF-8</span>

                        <div className="hidden items-center gap-1.5 lg:flex">
                            <Code2 className="size-3" />

                            <span className="whitespace-nowrap">Test Language</span>
                        </div>
                    </>
                )}

                <IconButton
                    icon={PanelBottom}
                    label="Toggle bottom panel"
                    aria-pressed={bottomPanelOpen}
                    onClick={toggleBottomPanel}
                    className="size-5"
                    iconClassName="size-3.5"
                />
            </div>
        </footer>
    )
}
