package org.testlang.api.library;

import org.testlang.api.dto.response.LibraryDiscoveryResponse.FunctionDescriptor;
import org.testlang.api.dto.response.LibraryDiscoveryResponse.FunctionParameter;

import java.lang.invoke.MethodType;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

// Trasforma le firme Java in descrittori indipendenti dal class loader.
public final class FunctionDescriptorFactory {
    private static final Pattern IDENTIFIER = Pattern.compile("[A-Za-z_][A-Za-z_0-9]*");

    // TODO: condividere le regole lessicali con compiler-core quando il parser sarà integrato.
    private static final Set<String> RESERVED = Set.of(
            "TEST", "END", "INPUT", "IN", "SET", "CALL", "AS", "ASTRUE", "ASFALSE",
            "ASNULL", "IF", "THEN", "ELSE", "FOR", "TO", "AND", "OR", "NOT",
            "TRUE", "FALSE", "NULL");

    public Optional<FunctionDescriptor> describe(String libraryId, Method method) {
        int modifiers = method.getModifiers();
        if (!Modifier.isPublic(modifiers) || !Modifier.isStatic(modifiers)
                || method.isSynthetic() || method.isBridge() || method.isVarArgs()
                || !isCallableName(method.getName()) || !isPublicClass(method.getDeclaringClass())
                || !method.canAccess(null)) {
            return Optional.empty();
        }

        Class<?> javaReturnType = method.getReturnType();
        var returnType = JavaTypeMapper.returnType(javaReturnType);
        if (returnType.isEmpty()) return Optional.empty();

        List<FunctionParameter> parameters = new ArrayList<>();
        for (var parameter : method.getParameters()) {
            Class<?> type = parameter.getType();
            var valueType = JavaTypeMapper.valueType(type);
            if (valueType.isEmpty()) return Optional.empty();

            // Reflection restituisce arg0, arg1, ... se il JAR non contiene i nomi originali.
            parameters.add(new FunctionParameter(parameter.getName(), type.getTypeName(),
                    valueType.orElseThrow(), JavaTypeMapper.nullable(type)));
        }

        return Optional.of(new FunctionDescriptor(
                functionId(libraryId, method), libraryId, method.getDeclaringClass().getName(),
                method.getName(), List.copyOf(parameters), returnType.orElseThrow(),
                javaReturnType.getTypeName(), JavaTypeMapper.nullable(javaReturnType)));
    }

    private boolean isCallableName(String name) {
        return IDENTIFIER.matcher(name).matches() && !RESERVED.contains(name);
    }

    private boolean isPublicClass(Class<?> type) {
        for (Class<?> current = type; current != null; current = current.getEnclosingClass()) {
            if (!Modifier.isPublic(current.getModifiers())) return false;
        }
        return true;
    }

    private String functionId(String libraryId, Method method) {
        // La firma JVM distingue anche overload che hanno lo stesso tipo TLC.
        String descriptor = MethodType.methodType(method.getReturnType(), method.getParameterTypes())
                .toMethodDescriptorString();
        String key = libraryId.length() + ":" + libraryId
                + method.getDeclaringClass().getName() + "#" + method.getName() + descriptor;
        return UUID.nameUUIDFromBytes(key.getBytes(StandardCharsets.UTF_8)).toString();
    }
}
