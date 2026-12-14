import { SquareTerminal, FilePlus, FolderOpen, Save, PanelLeft, PanelBottom } from "lucide-react"

import { useDocumentStore } from "@/stores/documentStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import { openSourceFiles, saveActiveDocument } from "@/services/fileService"

import { IconButton } from "@/components/common/IconButton"

import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/ui/theme-toggle"

import { CompilerActions } from "@/features/compiler/components/CompilerActions"

export function Toolbar() {
    const sidebarOpen = useWorkspaceStore((state) => state.sidebarOpen)

    const bottomPanelOpen = useWorkspaceStore((state) => state.bottomPanelOpen)

    const createDocument = useDocumentStore((state) => state.createDocument)

    const activeDocumentId = useDocumentStore((state) => state.activeDocumentId)

    const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar)

    const toggleBottomPanel = useWorkspaceStore((state) => state.toggleBottomPanel)

    return (
        <header className="flex h-(--toolbar-height) min-w-0 shrink-0 items-center gap-3 border-b bg-toolbar px-3">
            <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-3 overflow-x-auto">
                <div className="flex shrink-0 items-center gap-2">
                    <SquareTerminal className="size-5 text-primary" />

                    <span className="text-sm font-semibold">Workspace</span>
                </div>

                <Separator orientation="vertical" className="h-6 shrink-0" />

                <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                        icon={FilePlus}
                        label="New file"
                        size="icon"
                        onClick={createDocument}
                        iconClassName="size-4"
                    />

                    <IconButton
                        icon={FolderOpen}
                        label="Open file"
                        size="icon"
                        onClick={openSourceFiles}
                        iconClassName="size-4"
                    />

                    <IconButton
                        icon={Save}
                        label="Save file"
                        tooltip="Save file (Ctrl + S)"
                        size="icon"
                        disabled={!activeDocumentId}
                        onClick={saveActiveDocument}
                        iconClassName="size-4"
                    />
                </div>

                <Separator orientation="vertical" className="h-6 shrink-0" />

                <CompilerActions />
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <IconButton
                    icon={PanelLeft}
                    label="Toggle sidebar"
                    size="icon"
                    aria-pressed={sidebarOpen}
                    onClick={toggleSidebar}
                    iconClassName="size-4"
                    className={sidebarOpen ? "text-primary" : ""}
                />

                <IconButton
                    icon={PanelBottom}
                    label="Toggle bottom panel"
                    size="icon"
                    aria-pressed={bottomPanelOpen}
                    onClick={toggleBottomPanel}
                    iconClassName="size-4"
                    className={bottomPanelOpen ? "text-primary" : ""}
                />

                <Separator orientation="vertical" className="mx-2 h-6" />

                <ThemeToggle />
            </div>
        </header>
    )
}
