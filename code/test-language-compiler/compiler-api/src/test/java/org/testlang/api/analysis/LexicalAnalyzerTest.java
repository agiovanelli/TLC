package org.testlang.api.analysis;

import org.antlr.runtime.Token;
import org.junit.jupiter.api.Test;
import org.testlang.api.dto.common.CompilerSource;
import org.testlang.api.dto.common.SourcePosition;
import org.testlang.api.dto.common.SourceRange;
import org.testlang.api.dto.report.TokenReport.LexerToken;
import org.testlang.api.dto.report.DiagnosticReport.DiagnosticPhase;
import org.testlang.api.dto.report.DiagnosticReport.DiagnosticSeverity;
import org.testlang.parser.TestLanguageLexer;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class LexicalAnalyzerTest {
    private final LexicalAnalyzer analyzer = new LexicalAnalyzer();

    private LexicalAnalysisResult analyze(String source) {
        return analyzer.analyze(new CompilerSource("doc", "test.tlc", source));
    }

    @Test
    void reportsRealLexerTokenTypesAndRetainsSourceContext() {
        String source = "TEST \"demo\" SET x = -10 END";
        var result = analyze(source);
        assertFalse(result.hasErrors());
        assertEquals("doc", result.tokenReport().documentId());
        assertEquals(source, result.tokenReport().sourceContent());

        var visible = result.tokenReport().tokens().stream()
                .filter(token -> token.channel() == Token.DEFAULT_CHANNEL).toList();
        assertEquals(List.of("TEST", "STRING", "SET", "ID", "ASSIGN", "MINUS", "INTEGER", "END"),
                visible.stream().map(LexerToken::typeName).toList());
        assertEquals(TestLanguageLexer.TEST, visible.getFirst().typeId());
        assertEquals("TEST", visible.getFirst().lexeme());
        assertTrue(result.tokenReport().tokens().stream().noneMatch(token -> token.typeId() == Token.EOF));
    }

    @Test
    void hiddenTokensAndContinuousIndicesArePreserved() {
        var tokens = analyze("SET x = 1 ??comment\nEND").tokenReport().tokens();
        assertTrue(tokens.stream().anyMatch(t -> t.typeName().equals("WS") && t.channel() == Token.HIDDEN_CHANNEL));
        assertTrue(tokens.stream().anyMatch(t -> t.typeName().equals("LINE_COMMENT")
                && t.channel() == Token.HIDDEN_CHANNEL && t.lexeme().equals("??comment")));
        for (int i = 0; i < tokens.size(); i++) assertEquals(i, tokens.get(i).index());
    }

    @Test
    void coordinatesMatchEditorForAllLineEndings() {
        var tokens = analyze("TEST\r\nSET\rEND\nINPUT").tokenReport().tokens().stream()
                .filter(t -> t.channel() == Token.DEFAULT_CHANNEL).toList();
        assertEquals(new SourceRange(new SourcePosition(1, 1), new SourcePosition(1, 5)), tokens.get(0).range());
        assertEquals(new SourceRange(new SourcePosition(2, 1), new SourcePosition(2, 4)), tokens.get(1).range());
        assertEquals(new SourceRange(new SourcePosition(3, 1), new SourcePosition(3, 4)), tokens.get(2).range());
        assertEquals(new SourceRange(new SourcePosition(4, 1), new SourcePosition(4, 6)), tokens.get(3).range());
    }

    @Test
    void hiddenWhitespaceRangeMaySpanMultipleLines() {
        var tokens = analyze("TEST\r\n  END").tokenReport().tokens();
        assertEquals(new SourceRange(new SourcePosition(1, 5), new SourcePosition(2, 3)),
                tokens.get(1).range());
    }

    @Test
    void coordinatesUseUtf16Columns() {
        var tokens = analyze("\"😀\" END").tokenReport().tokens();
        assertEquals(new SourceRange(new SourcePosition(1, 1), new SourcePosition(1, 5)),
                tokens.getFirst().range());
        assertEquals(new SourcePosition(1, 6), tokens.getLast().range().start());
    }

    @Test
    void lexicalErrorContainsStructuredRangeAndRemainingTokens() {
        var result = analyze("TEST\r\n@ END");
        assertTrue(result.hasErrors());
        var error = result.diagnostics().getFirst();
        assertEquals("LEXICAL_ERROR", error.code());
        assertEquals(DiagnosticPhase.LEXICAL, error.phase());
        assertEquals(DiagnosticSeverity.ERROR, error.severity());
        assertEquals(new SourceRange(new SourcePosition(2, 1), new SourcePosition(2, 2)), error.range());
        assertFalse(error.message().isBlank());
        assertTrue(result.tokenReport().tokens().stream().anyMatch(t -> "END".equals(t.typeName())));
    }

    @Test
    void unterminatedStringHasValidEofPosition() {
        var result = analyze("\"abc");
        assertTrue(result.hasErrors());
        var error = result.diagnostics().getFirst();
        var end = new SourcePosition(1, 5);
        assertEquals(new SourceRange(end, end), error.range());
    }

    @Test
    void emptySourceHasNoLexicalErrorsOrTokens() {
        var result = analyze("");
        assertFalse(result.hasErrors());
        assertTrue(result.tokenReport().tokens().isEmpty());
    }

    @Test
    void lexicalErrorsDoNotLeakBetweenRequests() {
        assertTrue(analyze("@").hasErrors());
        assertFalse(analyze("END").hasErrors());
    }
}
