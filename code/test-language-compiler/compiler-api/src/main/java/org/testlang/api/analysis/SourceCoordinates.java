package org.testlang.api.analysis;

import org.testlang.api.dto.common.SourcePosition;
import org.testlang.api.dto.common.SourceRange;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

// Converte gli offset UTF-16 di ANTLR nelle coordinate a base 1 dell'editor.
final class SourceCoordinates {
    private final String source;
    private final int[] lineStarts;

    SourceCoordinates(String source) {
        this.source = source;
        List<Integer> starts = new ArrayList<>();
        starts.add(0);

        for (int i = 0; i < source.length(); i++) {
            char current = source.charAt(i);
            if (current == '\r') {
                if (i + 1 < source.length() && source.charAt(i + 1) == '\n') i++;
                starts.add(i + 1);
            } else if (current == '\n') {
                starts.add(i + 1);
            }
        }
        lineStarts = starts.stream().mapToInt(Integer::intValue).toArray();
    }

    SourcePosition position(int offset) {
        if (offset < 0 || offset > source.length()) {
            throw new IllegalArgumentException("Invalid source offset");
        }

        // Il punto fra CR e LF corrisponde alla fine della stessa riga.
        if (offset > 0 && offset < source.length()
                && source.charAt(offset - 1) == '\r' && source.charAt(offset) == '\n') {
            offset--;
        }

        int line = Arrays.binarySearch(lineStarts, offset);
        if (line < 0) line = -line - 2;
        return new SourcePosition(line + 1, offset - lineStarts[line] + 1);
    }

    SourceRange range(int start, int endExclusive) {
        if (start < 0 || endExclusive < start || endExclusive > source.length()) return null;
        return new SourceRange(position(start), position(endExclusive));
    }

    SourceRange errorRange(int offset) {
        // Un errore a fine sorgente mantiene una posizione valida, anche senza caratteri rimanenti.
        if (offset < 0 || offset > source.length()) return null;
        int end = offset == source.length() ? offset : offset + 1;
        if (offset < source.length() && source.charAt(offset) == '\r'
                && end < source.length() && source.charAt(end) == '\n') end++;
        return range(offset, end);
    }
}
