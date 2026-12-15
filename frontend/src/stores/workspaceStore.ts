import { create } from "zustand"

import type { SidebarSection, AnalysisTab } from "@/types/workspace"

// Gestisce la disposizione e la navigazione dei pannelli del workspace.
interface WorkspaceState {
    sidebarOpen: boolean
    bottomPanelOpen: boolean

    activeSidebar: SidebarSection
    activeAnalysisTab: AnalysisTab

    toggleSidebar: () => void

    toggleBottomPanel: () => void

    setActiveSidebar: (section: SidebarSection) => void

    openSidebar: (section: SidebarSection) => void

    setActiveAnalysisTab: (tab: AnalysisTab) => void

    openAnalysisTab: (tab: AnalysisTab) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
    sidebarOpen: true,
    bottomPanelOpen: true,

    activeSidebar: "explorer",
    activeAnalysisTab: "diagnostics",

    toggleSidebar: () =>
        set((state) => ({
            sidebarOpen: !state.sidebarOpen,
        })),

    toggleBottomPanel: () =>
        set((state) => ({
            bottomPanelOpen: !state.bottomPanelOpen,
        })),

    // Un secondo clic sulla sezione attiva chiude il pannello.
    setActiveSidebar: (section) =>
        set((state) => ({
            activeSidebar: section,

            sidebarOpen: state.activeSidebar === section ? !state.sidebarOpen : true,
        })),

    // La navigazione programmatica apre il pannello senza alternarne la visibilità.
    openSidebar: (section) =>
        set({
            activeSidebar: section,
            sidebarOpen: true,
        }),

    setActiveAnalysisTab: (tab) =>
        set({
            activeAnalysisTab: tab,
        }),

    openAnalysisTab: (tab) =>
        set({
            activeAnalysisTab: tab,
            bottomPanelOpen: true,
        }),
}))
