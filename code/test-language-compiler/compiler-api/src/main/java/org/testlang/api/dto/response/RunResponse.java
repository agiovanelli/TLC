package org.testlang.api.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.testlang.api.dto.report.ExecutionReportData;
import org.testlang.api.dto.report.CoverageReport;

public record RunResponse(String requestId, ExecutionReportData execution,
        @JsonInclude(JsonInclude.Include.NON_NULL) CoverageReport coverage) {}
