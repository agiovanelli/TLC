package org.testlang.api.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.testlang.api.dto.common.*;
import java.util.List;

public record RunRequest(
        @NotBlank String requestId,
        @NotNull @Valid CompilerContext context,
        @NotBlank String generationId,
        @NotEmpty List<@NotNull @Valid ExecutionCaseReference> cases) {}
