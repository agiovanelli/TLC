import {
    Circle,
    Code2,
    PanelBottom,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { useWorkspaceStore } from "@/stores/workspaceStore"
import { useDocumentStore } from "@/stores/documentStore"

export function StatusBar() {

    const toggleBottomPanel = useWorkspaceStore(
        (state) => state.toggleBottomPanel
    )

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const cursorPosition = useDocumentStore(
        (state) => state.cursorPosition
    )

    return (
        <footer
            className="flex h-(--status-bar-height) shrink-0
                       items-center justify-between border-t
                       bg-status-bar px-3 text-[11px]
                       text-muted-foreground"
        >

            <div className="flex items-center gap-2">

                <Circle className="size-2 fill-current" />

                <span>Ready</span>

            </div>

            <div className="flex h-full items-center gap-4">

                {activeDocumentId && (

                    <>

                        <span className="tabular-nums">
                            Ln {cursorPosition.line},
                            Col {cursorPosition.column}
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