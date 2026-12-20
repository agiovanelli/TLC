package org.testlang.api.dto.response;

import org.testlang.api.dto.report.GenerationReport;

public record GenerateResponse(String requestId, GenerationReport report) {}
