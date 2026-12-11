import { useEffect } from "react"

import { useDocumentStore } from "@/stores/documentStore"
import { isDocumentDirty } from "@/lib/documentUtils"

export function useBeforeUnload() {
    const hasUnsavedDocuments = useDocumentStore((state) => state.documents.some(isDocumentDirty))

    useEffect(() => {
        if (!hasUnsavedDocuments) {
            return
        }

        function handleBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault()
            event.returnValue = true
        }

        window.addEventListener("beforeunload", handleBeforeUnload)

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload)
        }
    }, [hasUnsavedDocuments])
}
