package org.testlang.api.dto.common;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record ExecutionCaseReference(@NotBlank String testId, @NotBlank String caseId) {}
