package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record CFGReport(String documentId, String sourceContent,
        List<ControlFlowGraph> graphs) implements SourceReport {
    public enum CFGNodeKind { ENTRY, EXIT, BASIC_BLOCK, CONDITION, LOOP_HEADER }
    public enum CFGEdgeKind { NORMAL, TRUE, FALSE, BACK }
    public record CFGInstruction(String id, String text, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record CFGNode(String id, CFGNodeKind kind, String label,
            List<CFGInstruction> instructions, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
    public record CFGEdge(String id, String source, String target, CFGEdgeKind kind,
            @JsonInclude(JsonInclude.Include.NON_NULL) String label) {}
    public record ControlFlowGraph(String testId, String testName, String entryNodeId,
            String exitNodeId, List<CFGNode> nodes, List<CFGEdge> edges) {}
}
