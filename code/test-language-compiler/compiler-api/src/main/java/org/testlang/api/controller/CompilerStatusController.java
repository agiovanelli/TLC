package org.testlang.api.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.testlang.api.dto.response.CompilerStatusResponse;
import org.testlang.api.service.CompilerStatusService;

// Espone lo stato corrente del backend.
@RestController
@RequestMapping("/api/compiler")
public class CompilerStatusController {

    private final CompilerStatusService statusService;

    public CompilerStatusController(CompilerStatusService statusService) {
        this.statusService = statusService;
    }

    @GetMapping("/status")
    public ResponseEntity<CompilerStatusResponse> getStatus() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(statusService.getStatus());
    }
}
