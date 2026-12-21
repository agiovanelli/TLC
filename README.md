# SheRLOCk - Sistema di analisi, Ricerca delle Lacune e Ottimizzazione dei Casi di test

## Panoramica

Il progetto nasce con l'obiettivo di sviluppare un linguaggio di dominio specifico (Domain-Specific Language, DSL) dedicato al testing software, supportato da un compilatore in grado di analizzare, valutare ed eseguire programmi di test.

A differenza dei tradizionali framework di testing, il sistema non si limita a verificare la correttezza dei risultati prodotti dal software, ma analizza anche la qualità dei test scritti dall'utente, individuando possibili debolezze e generando automaticamente nuovi casi di test mirati.

L'obiettivo è quindi verificare non soltanto il comportamento del software sottoposto a test, ma anche l'efficacia delle verifiche utilizzate per valutarlo.

## Funzionalità principali

### 1. Analisi statica e qualità dei test

Il compilatore analizza il programma prima della sua esecuzione, verificandone la correttezza lessicale, sintattica e semantica.

Attraverso tecniche di Control Flow Analysis e Data-Flow Analysis, il sistema mira inoltre a individuare:

- Variabili e assegnazioni inutilizzate.
- Asserzioni dimostrabilmente vere o false.
- Asserzioni ridondanti o incompatibili.
- Codice e asserzioni irraggiungibili.
- Percorsi di esecuzione privi di asserzioni.
- Risultati di funzioni esterne non verificati dalle asserzioni.
- Potenziali errori di esecuzione.

Un test che restituisce un esito positivo non è necessariamente un test efficace. L'analisi statica permette di evidenziare questa distinzione.

### 2. Generazione automatica dei casi di test

Il linguaggio permette di definire domini di input dai quali il compilatore genera automaticamente combinazioni di valori significative.

La generazione utilizza le informazioni ottenute dall'analisi statica per individuare:

- Valori estremi dei domini.
- Valori interni.
- Valori di confine e valori adiacenti.
- Combinazioni mirate a esercitare differenti percorsi di controllo.
- Input orientati alla copertura dei rami e delle relazioni tra definizioni e utilizzi.

L'obiettivo non è generare indiscriminatamente un elevato numero di casi, ma selezionare input significativi per migliorare l'efficacia del processo di testing.

### 3. Esecuzione e valutazione dei risultati

Il linguaggio consente di testare software esterno distribuito attraverso librerie Java JAR, senza richiedere modifiche al codice sottoposto a test.

Il sistema interpreta i programmi, esegue le funzioni esterne, valuta le asserzioni e produce report contenenti:

- Input utilizzati.
- Risultati attesi ed effettivi.
- Asserzioni superate e fallite.
- Eventuali errori di esecuzione.
- Informazioni sulla copertura del programma di test.

La copertura effettiva viene misurata durante l'esecuzione e non viene presunta sulla base dei soli obiettivi di generazione.

## Esempio del linguaggio

```text
TEST "Addition validation"
    INPUT x IN 0 TO 100

    SET result = CALL add(x, 5)

    IF x == 50 THEN
        AS result, 55
    ELSE
        AS result, x + 5
    END

    ASTRUE x >= 0
END
```

A partire da questo programma, il sistema può:

1. Verificare la correttezza sintattica e semantica.
2. Individuare che l'ultima asserzione è sempre vera, considerando il dominio di `x`.
3. Generare valori significativi, come `0`, `49`, `50`, `51` e `100`.
4. Eseguire i casi generati invocando la funzione esterna `add`.
5. Verificare gli esiti delle asserzioni e misurare la copertura dei rami.

## Architettura del compilatore

Il processo di elaborazione è organizzato nelle seguenti fasi:

```text
Source Code
    |
Lexical Analysis
    |
Syntax Analysis
    |
Abstract Syntax Tree
    |
Semantic Analysis
    |
Control Flow Graph & Data-Flow Analysis
    |
Test Quality Analysis
    |
Automatic Test Case Generation
    |
Test Execution
    |
Results & Coverage
```

Il motore di elaborazione è indipendente dall'interfaccia grafica e utilizza le informazioni ottenute durante la compilazione per supportare l'analisi della qualità e la generazione dei casi.

## Interfaccia grafica

Il progetto prevede un ambiente di sviluppo integrato che permette di scrivere programmi di test e osservare le diverse fasi di elaborazione del compilatore.

L'interfaccia comprende:

- Editor con syntax highlighting dedicato.
- Gestione delle librerie JAR e delle funzioni disponibili.
- Diagnostica lessicale, sintattica, semantica e qualitativa.
- Visualizzazione dei token e della Symbol Table.
- Abstract Syntax Tree interattivo.
- Control Flow Graph.
- Data-Flow Analysis e Def-Use Chains.
- Configurazione e selezione dei casi generati.
- Report di esecuzione.
- Visualizzazione della copertura.

## Stack tecnologico

| Componente | Tecnologia |
|---|---|
| Compiler Core | Java 21 |
| Lexer & Parser | ANTLR 3.4 |
| Grammar Design | ANTLRWorks |
| Build System | Maven |
| External Function Integration | Java Reflection API |
| Backend | Spring Boot |
| Frontend | React, TypeScript |
| Editor | Monaco Editor |
| Graph Visualization | React Flow, ELK.js |
| State Management | Zustand |
| Styling | Tailwind CSS, shadcn/ui |

## Documentazione

Il progetto è accompagnato da quattro documenti di specifica:

- **Sintassi:** definizione dei costrutti e delle regole sintattiche del linguaggio.
- **Semantica:** regole di validità, comportamento delle istruzioni, analisi della qualità e generazione dei casi.
- **Architettura:** organizzazione del compilatore e delle sue fasi di elaborazione.
- **Interfaccia:** struttura e funzionalità dell'ambiente grafico.
