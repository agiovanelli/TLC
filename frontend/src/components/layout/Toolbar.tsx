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

import {
    openSourceFiles,
    saveActiveDocument,
} from "@/services/fileService"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/ui/theme-toggle"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { useWorkspaceStore } from "@/stores/workspaceStore"

export function Toolbar() {

    const sidebarOpen = useWorkspaceStore(
        (state) => state.sidebarOpen
    )

    const bottomPanelOpen = useWorkspaceStore(
        (state) => state.bottomPanelOpen
    )

    const createDocument = useDocumentStore(
        (state) => state.createDocument
    )

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const toggleSidebar = useWorkspaceStore(
        (state) => state.toggleSidebar
    )

    const toggleBottomPanel = useWorkspaceStore(
        (state) => state.toggleBottomPanel
    )

    return (
        <header
            className="flex h-(--toolbar-height) shrink-0
                       items-center gap-3 border-b bg-toolbar px-3"
        >

            {/* Application */}

            <div className="flex items-center gap-2">

                <SquareTerminal className="size-5 text-primary" />

                <span className="text-sm font-semibold">
                    Workspace
                </span>

            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* File operations */}

            <div className="flex items-center gap-1">

                <Tooltip>

                    <TooltipTrigger asChild>

                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="New file"
                            onClick={createDocument}
                        >
                            <FilePlus className="size-4" />
                        </Button>

                    </TooltipTrigger>

                    <TooltipContent>
                        New file
                    </TooltipContent>

                </Tooltip>

                <Tooltip>

                    <TooltipTrigger asChild>

                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Open file"
                            onClick={openSourceFiles}
                        >
                            <FolderOpen className="size-4" />
                        </Button>

                    </TooltipTrigger>

                    <TooltipContent>
                        Open file
                    </TooltipContent>

                </Tooltip>

                <Tooltip>

                    <TooltipTrigger asChild>

                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Save file"
                            onClick={saveActiveDocument}
                            disabled={!activeDocumentId}
                        >
                            <Save className="size-4" />
                        </Button>

                    </TooltipTrigger>

                    <TooltipContent>
                        Save file (Ctrl + S)
                    </TooltipContent>

                </Tooltip>

            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* Compiler operations */}

            <div className="flex items-center gap-1">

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

            <div className="flex-1" />

            {/* Layout controls */}

            <div className="flex items-center gap-1">

                <Tooltip>
                    <TooltipTrigger asChild>

                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Toggle sidebar"
                            aria-pressed={sidebarOpen}
                            onClick={toggleSidebar}
                            className={
                                sidebarOpen ? "text-primary" : ""
                            }
                        >
                            <PanelLeft className="size-4" />
                        </Button>

                    </TooltipTrigger>

                    <TooltipContent>
                        Toggle sidebar
                    </TooltipContent>
                </Tooltip>

                <Tooltip>
                    <TooltipTrigger asChild>

                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Toggle bottom panel"
                            aria-pressed={bottomPanelOpen}
                            onClick={toggleBottomPanel}
                            className={
                                bottomPanelOpen ? "text-primary" : ""
                            }
                        >
                            <PanelBottom className="size-4" />
                        </Button>

                    </TooltipTrigger>

                    <TooltipContent>
                        Toggle bottom panel
                    </TooltipContent>
                </Tooltip>

            </div>

            <Separator orientation="vertical" className="h-6" />

            <ThemeToggle />

        </header>
    )
}