package org.testlang.api.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.testlang.api.multipart.CompilerMultipartReader;
import org.testlang.api.dto.response.LibraryDiscoveryResponse;
import org.testlang.api.dto.response.AnalyzeResponse;
import org.testlang.api.service.AnalyzeService;
import org.testlang.api.service.LibraryDiscoveryService;

import java.io.IOException;

// Espone le operazioni del compilatore; le operazioni ancora assenti restituiscono 501.
@RestController
@RequestMapping("/api/compiler")
public class CompilerOperationController {

    private final CompilerMultipartReader multipartReader;

    private final LibraryDiscoveryService libraryDiscoveryService;
    private final AnalyzeService analyzeService;

    public CompilerOperationController(CompilerMultipartReader multipartReader,
            LibraryDiscoveryService libraryDiscoveryService, AnalyzeService analyzeService) {
        this.multipartReader = multipartReader;
        this.libraryDiscoveryService = libraryDiscoveryService;
        this.analyzeService = analyzeService;
    }

    @PostMapping(path = "/discover-libraries", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public LibraryDiscoveryResponse discoverLibraries(HttpServletRequest request)
            throws IOException, ServletException {
        return libraryDiscoveryService.discover(multipartReader.readDiscovery(request.getParts()));
    }

    // Endpoint temporaneo di sviluppo: non modifica il contratto dell'analisi completa.
    @PostMapping(path = "/analyze/lexical", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AnalyzeResponse previewLexical(HttpServletRequest request)
            throws IOException, ServletException {
        return analyzeService.previewLexical(multipartReader.readAnalyze(request.getParts()));
    }

    @PostMapping(path = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void analyze(HttpServletRequest request) throws IOException, ServletException {
        multipartReader.readAnalyze(request.getParts());
        throw notImplemented();
    }

    @PostMapping(path = "/generate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void generate(HttpServletRequest request) throws IOException, ServletException {
        multipartReader.readGenerate(request.getParts());
        throw notImplemented();
    }

    @PostMapping(path = "/run", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void run(HttpServletRequest request) throws IOException, ServletException {
        multipartReader.readRun(request.getParts());
        throw notImplemented();
    }

    private ResponseStatusException notImplemented() {
        return new ResponseStatusException(HttpStatus.NOT_IMPLEMENTED);
    }
}
