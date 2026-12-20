package org.testlang.api.dto.common;

// L'estremo finale non appartiene all'intervallo.
public record SourceRange(SourcePosition start, SourcePosition end) {}
