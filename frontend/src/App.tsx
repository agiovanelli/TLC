import { WorkspaceLayout } from "@/components/layout/WorkspaceLayout"

import { NotificationProvider } from "@/components/common/NotificationProvider"

import { UnsavedChangesDialog } from "@/features/editor/components/UnsavedChangesDialog"
import { RemoveLibraryDialog } from "@/features/libraries/components/RemoveLibraryDialog"

import { useBeforeUnload } from "@/hooks/useBeforeUnload"
import { useDiagnosticMarkers } from "@/hooks/useDiagnosticMarkers"

export default function App() {
    useBeforeUnload()
    useDiagnosticMarkers()

    return (
        <>
            <WorkspaceLayout />

            <UnsavedChangesDialog />

            <RemoveLibraryDialog />

            <NotificationProvider />
        </>
    )
}
