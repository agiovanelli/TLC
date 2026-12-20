package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;
import java.util.Map;
import tools.jackson.databind.JsonNode;

public record ASTReport(String documentId, String sourceContent,
        @JsonInclude(JsonInclude.Include.ALWAYS) ASTNode root) implements SourceReport {
    public record ASTNode(String id, String kind, String label,
            @JsonInclude(JsonInclude.Include.NON_NULL) JsonNode value, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range,
            @JsonInclude(JsonInclude.Include.NON_NULL) Map<String, JsonNode> attributes, List<ASTNode> children) {
        public ASTNode {
            JsonScalar.validate(value);
            if (attributes != null) attributes.values().forEach(JsonScalar::validate);
        }
    }
}
