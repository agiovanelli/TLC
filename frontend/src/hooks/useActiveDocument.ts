import { useDocumentStore } from "@/stores/documentStore"
import { findActiveDocument } from "@/lib/documentUtils"

export function useActiveDocument() {
    return useDocumentStore((state) => findActiveDocument(state.documents, state.activeDocumentId))
}
