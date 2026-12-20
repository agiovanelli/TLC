package org.testlang.api.dto.report;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.common.*;
import java.util.List;

public record TokenReport(String documentId, String sourceContent,
        List<LexerToken> tokens) implements SourceReport {
    public record LexerToken(int index, int typeId, String typeName, String lexeme,
            int channel, @JsonInclude(JsonInclude.Include.NON_NULL) SourceRange range) {}
}
