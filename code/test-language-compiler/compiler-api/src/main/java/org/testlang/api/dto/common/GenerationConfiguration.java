package org.testlang.api.dto.common;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record GenerationConfiguration(@NotNull Strategy strategy,
                                      @NotNull @Positive Integer maxCasesPerTest) {
    public enum Strategy { BOUNDARY, BRANCH, DEF_USE, COMBINED }
}
