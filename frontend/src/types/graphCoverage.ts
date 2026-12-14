export type GraphCoverageStatus = "covered" | "uncovered"

export interface GraphCoverageOverlay {
    edges: ReadonlyMap<string, GraphCoverageStatus>
}
