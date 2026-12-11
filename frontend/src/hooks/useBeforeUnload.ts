import { useEffect } from "react"

import { useDocumentStore } from "@/stores/documentStore"

export function useBeforeUnload() {

    const hasUnsavedDocuments = useDocumentStore(
        (state) =>
            state.documents.some(
                (document) =>
                    document.content !== document.savedContent
            )
    )

    useEffect(() => {

        if (!hasUnsavedDocuments) {
            return
        }

        function handleBeforeUnload(
            event: BeforeUnloadEvent
        ) {

            event.preventDefault()

            event.returnValue = true
        }

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        )

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            )
        }

    }, [hasUnsavedDocuments])
}