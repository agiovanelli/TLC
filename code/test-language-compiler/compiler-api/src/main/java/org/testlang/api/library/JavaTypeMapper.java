package org.testlang.api.library;

import org.testlang.api.dto.common.LanguageTypes.FunctionReturnType;
import org.testlang.api.dto.common.LanguageTypes.ValueType;

import java.util.Optional;

// Rappresenta la corrispondenza tra i tipi Java e i tipi ammessi dal linguaggio.
public final class JavaTypeMapper {
    private JavaTypeMapper() {}

    public static Optional<ValueType> valueType(Class<?> type) {
        if (type == int.class || type == Integer.class) return Optional.of(ValueType.INTEGER);
        if (type == double.class || type == Double.class) return Optional.of(ValueType.DECIMAL);
        if (type == boolean.class || type == Boolean.class) return Optional.of(ValueType.BOOLEAN);
        if (type == String.class) return Optional.of(ValueType.STRING);
        return Optional.empty();
    }

    public static Optional<FunctionReturnType> returnType(Class<?> type) {
        if (type == void.class) return Optional.of(FunctionReturnType.VOID);
        return valueType(type).map(value -> FunctionReturnType.valueOf(value.name()));
    }

    // In assenza di informazioni ulteriori i tipi riferimento sono potenzialmente nulli.
    public static boolean nullable(Class<?> type) {
        return !type.isPrimitive();
    }
}
