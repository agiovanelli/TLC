package org.testlang.api.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.testlang.api.dto.common.*;

public record GenerateRequest(
        @NotBlank String requestId,
        @NotNull @Valid CompilerContext context,
        @NotNull @Valid GenerationConfiguration configuration) {}
