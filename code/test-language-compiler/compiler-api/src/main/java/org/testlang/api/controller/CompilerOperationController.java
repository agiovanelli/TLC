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

import java.io.IOException;

// Predispone gli endpoint senza dichiarare disponibili operazioni non implementate.
@RestController
@RequestMapping("/api/compiler")
public class CompilerOperationController {

    private final CompilerMultipartReader multipartReader;

    public CompilerOperationController(CompilerMultipartReader multipartReader) {
        this.multipartReader = multipartReader;
    }

    @PostMapping(path = "/discover-libraries", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void discoverLibraries(HttpServletRequest request) throws IOException, ServletException {
        multipartReader.readDiscovery(request.getParts());
        throw notImplemented();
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
