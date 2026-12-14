import type { GraphNodeDescriptor } from "./graph"

export type GraphPropertyValue = string | number | boolean | null

export interface GraphNodeProperty {
    label: string
    value: GraphPropertyValue
}

export interface GraphPropertySection {
    id: string
    title: string
    properties: GraphNodeProperty[]
}

export interface GraphRelatedNode {
    id: string
    label: string
    description?: string
}

export interface GraphRelationSection {
    id: string
    title: string
    nodes: GraphRelatedNode[]
}

export interface GraphNodeDetailsDescriptor {
    node: GraphNodeDescriptor

    propertySections: GraphPropertySection[]

    relationSections?: GraphRelationSection[]
}
