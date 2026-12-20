package org.testlang.api.dto.common;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CompilerContext(
        @NotNull @Valid CompilerSource source,
        @NotNull List<@NotNull @Valid LibraryReference> libraries,
        @NotNull @PositiveOrZero @Max(9007199254740991L) Long libraryRevision) {}
