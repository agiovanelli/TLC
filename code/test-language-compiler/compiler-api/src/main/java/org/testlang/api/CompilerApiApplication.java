package org.testlang.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Punto di ingresso dell'applicazione backend.
@SpringBootApplication
public class CompilerApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(CompilerApiApplication.class, args);
    }
}
