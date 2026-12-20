package org.testlang.api.analysis;

import org.antlr.runtime.ANTLRStringStream;
import org.antlr.runtime.CommonToken;
import org.antlr.runtime.CommonTokenStream;
import org.antlr.runtime.RecognitionException;
import org.antlr.runtime.Token;
import org.springframework.stereotype.Component;
import org.testlang.api.dto.common.CompilerSource;
import org.testlang.api.dto.common.SourceRange;
import org.testlang.api.dto.report.DiagnosticReport.Diagnostic;
import org.testlang.api.dto.report.DiagnosticReport.DiagnosticPhase;
import org.testlang.api.dto.report.DiagnosticReport.DiagnosticSeverity;
import org.testlang.api.dto.report.TokenReport;
import org.testlang.parser.TestLanguageLexer;

import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Adatta il lexer generato dal compiler-core ai contratti del backend.
@Component
public class LexicalAnalyzer {
    private static final Map<Integer, String> TOKEN_NAMES = tokenNames();

    public LexicalAnalysisResult analyze(CompilerSource source) {
        SourceCoordinates coordinates = new SourceCoordinates(source.sourceContent());
        DiagnosticLexer lexer = new DiagnosticLexer(source.sourceContent(), coordinates);
        CommonTokenStream stream = new CommonTokenStream(lexer);
        stream.fill();

        List<TokenReport.LexerToken> tokens = new ArrayList<>();
        for (Object element : stream.getTokens()) {
            Token token = (Token) element;
            if (token.getType() == Token.EOF) continue;

            SourceRange range = null;
            if (token instanceof CommonToken common) {
                range = coordinates.range(common.getStartIndex(), common.getStopIndex() + 1);
            }

            // Mantiene anche commenti e spaziatura, perché il filtro è gestito dal frontend.
            tokens.add(new TokenReport.LexerToken(token.getTokenIndex(), token.getType(),
                    TOKEN_NAMES.getOrDefault(token.getType(), "UNKNOWN"), token.getText(),
                    token.getChannel(), range));
        }

        TokenReport report = new TokenReport(source.documentId(), source.sourceContent(), List.copyOf(tokens));
        return new LexicalAnalysisResult(report, lexer.diagnostics);
    }

    private static Map<Integer, String> tokenNames() {
        Map<Integer, String> names = new HashMap<>();
        for (var field : TestLanguageLexer.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (field.getType() != int.class || !Modifier.isPublic(modifiers)
                    || !Modifier.isStatic(modifiers) || !Modifier.isFinal(modifiers)) continue;
            try {
                int id = field.getInt(null);
                if (id >= Token.MIN_TOKEN_TYPE) names.put(id, field.getName());
            } catch (IllegalAccessException exception) {
                throw new IllegalStateException("Cannot read lexer token names", exception);
            }
        }
        return Map.copyOf(names);
    }

    // Usa il punto di estensione ANTLR senza modificare la grammatica del collega.
    private static final class DiagnosticLexer extends TestLanguageLexer {
        private final SourceCoordinates coordinates;
        private final List<Diagnostic> diagnostics = new ArrayList<>();

        DiagnosticLexer(String source, SourceCoordinates coordinates) {
            super(new ANTLRStringStream(source));
            this.coordinates = coordinates;
        }

        @Override
        public void displayRecognitionError(String[] tokenNames, RecognitionException exception) {
            diagnostics.add(new Diagnostic("lexical-" + diagnostics.size(), "LEXICAL_ERROR",
                    DiagnosticSeverity.ERROR, DiagnosticPhase.LEXICAL,
                    getErrorMessage(exception, tokenNames), coordinates.errorRange(exception.index)));
        }
    }
}
