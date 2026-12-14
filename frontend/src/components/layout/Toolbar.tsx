import {
    SquareTerminal,
    FilePlus,
    FolderOpen,
    Save,
    ScanSearch,
    ListChecks,
    Play,
    PanelLeft,
    PanelBottom,
} from "lucide-react"

import { useDocumentStore } from "@/stores/documentStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import { openSourceFiles, saveActiveDocument } from "@/services/fileService"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/ui/theme-toggle"

import { IconButton } from "@/components/common/IconButton"

export function Toolbar() {
    const sidebarOpen = useWorkspaceStore((state) => state.sidebarOpen)

    const bottomPanelOpen = useWorkspaceStore((state) => state.bottomPanelOpen)

    const createDocument = useDocumentStore((state) => state.createDocument)

    const activeDocumentId = useDocumentStore((state) => state.activeDocumentId)

    const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar)

    const toggleBottomPanel = useWorkspaceStore((state) => state.toggleBottomPanel)

    return (
        <header className="flex h-(--toolbar-height) min-w-0 shrink-0 items-center gap-3 border-b bg-toolbar px-3">
            <div className="flex h-full min-w-0 flex-1 items-center gap-3 overflow-x-auto overflow-y-hidden scrollbar-none">
                <div className="flex shrink-0 items-center gap-2">
                    <SquareTerminal className="size-5 text-primary" />

                    <span className="whitespace-nowrap text-sm font-semibold">Workspace</span>
                </div>

                <Separator orientation="vertical" className="h-6 shrink-0" />

                <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                        icon={FilePlus}
                        label="New file"
                        size="icon"
                        iconClassName="size-4"
                        tooltipSide="bottom"
                        onClick={createDocument}
                    />

                    <IconButton
                        icon={FolderOpen}
                        label="Open file"
                        size="icon"
                        iconClassName="size-4"
                        tooltipSide="bottom"
                        onClick={openSourceFiles}
                    />

                    <IconButton
                        icon={Save}
                        label="Save file"
                        tooltip="Save file (Ctrl + S)"
                        size="icon"
                        iconClassName="size-4"
                        tooltipSide="bottom"
                        disabled={!activeDocumentId}
                        onClick={saveActiveDocument}
                    />
                </div>

                <Separator orientation="vertical" className="h-6 shrink-0" />

                <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="sm" disabled>
                        <ScanSearch className="size-4" />
                        Analyze
                    </Button>

                    <Button variant="ghost" size="sm" disabled>
                        <ListChecks className="size-4" />
                        Generate
                    </Button>

                    <Button size="sm" disabled>
                        <Play className="size-4" />
                        Run
                    </Button>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <IconButton
                    icon={PanelLeft}
                    label="Toggle sidebar"
                    size="icon"
                    iconClassName="size-4"
                    tooltipSide="bottom"
                    aria-pressed={sidebarOpen}
                    onClick={toggleSidebar}
                    className={sidebarOpen ? "text-primary" : ""}
                />

                <IconButton
                    icon={PanelBottom}
                    label="Toggle bottom panel"
                    size="icon"
                    iconClassName="size-4"
                    tooltipSide="bottom"
                    aria-pressed={bottomPanelOpen}
                    onClick={toggleBottomPanel}
                    className={bottomPanelOpen ? "text-primary" : ""}
                />
            </div>

            <Separator orientation="vertical" className="h-6 shrink-0" />

            <ThemeToggle />
        </header>
    )
}
