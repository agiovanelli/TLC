import { Toolbar } from "./Toolbar"
import { ActivityBar } from "./ActivityBar"
import { Sidebar } from "./Sidebar"
import { EditorArea } from "./EditorArea"
import { BottomPanel } from "./BottomPanel"
import { StatusBar } from "./StatusBar"

import {
    ResizablePanelGroup,
    ResizablePanel,
    ResizableHandle,
} from "@/components/ui/resizable"

import { useWorkspaceStore } from "@/stores/workspaceStore"

export function WorkspaceLayout() {

    const sidebarOpen = useWorkspaceStore(
        (state) => state.sidebarOpen
    )

    const bottomPanelOpen = useWorkspaceStore(
        (state) => state.bottomPanelOpen
    )

    return (
        <main
            className="flex h-full w-full flex-col
                       overflow-hidden bg-workspace text-foreground"
        >

            {/* Toolbar */}

            <Toolbar />

            {/* Main workspace */}

            <div className="flex min-h-0 flex-1 overflow-hidden">

                <ActivityBar />

                <div className="min-w-0 flex-1">

                    <ResizablePanelGroup orientation="horizontal">

                        {/* Sidebar */}

                        {sidebarOpen && (
                            <>
                                <ResizablePanel
                                    id="sidebar"
                                    defaultSize="260px"
                                    minSize="180px"
                                    maxSize="420px"
                                >

                                    <Sidebar />

                                </ResizablePanel>

                                <ResizableHandle
                                    className="transition-colors
                                               hover:bg-primary"
                                />
                            </>
                        )}

                        {/* Main content */}

                        <ResizablePanel
                            id="main-content"
                            minSize="30%"
                        >

                            <ResizablePanelGroup orientation="vertical">

                                {/* Editor */}

                                <ResizablePanel
                                    id="editor"
                                    defaultSize={
                                        bottomPanelOpen ? "70%" : "100%"
                                    }
                                    minSize="20%"
                                >

                                    <EditorArea />

                                </ResizablePanel>

                                {/* Analysis panel */}

                                {bottomPanelOpen && (
                                    <>
                                        <ResizableHandle
                                            className="transition-colors
                                                       hover:bg-primary"
                                        />

                                        <ResizablePanel
                                            id="bottom-panel"
                                            defaultSize="30%"
                                            minSize="15%"
                                            maxSize="80%"
                                        >

                                            <BottomPanel />

                                        </ResizablePanel>
                                    </>
                                )}

                            </ResizablePanelGroup>

                        </ResizablePanel>

                    </ResizablePanelGroup>

                </div>

            </div>

            {/* Status bar */}

            <StatusBar />

        </main>
    )
}