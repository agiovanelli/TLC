# Specifica semantica

La semantica del linguaggio definisce le condizioni di validità dei programmi e il comportamento delle istruzioni durante l’esecuzione. Il sistema integra l’analisi statica della qualità dei test, la generazione automatica di input mirati e la raccolta dei risultati. Le regole sono indipendenti dalle tecnologie utilizzate per l’implementazione e dal sistema software sottoposto a test.

## 1. Analisi semantica di base

L'analizzatore visita l'AST, costruisce la symbol table e verifica tipi, identificatori, inizializzazione e chiamate. 
Gli errori semantici impediscono il passaggio all’esecuzione; i warning segnalano criticità senza bloccare il processo.

### 1.1 Variabili e scope

- Ogni `TEST` ha uno scope indipendente e un nome univoco. Nessuna variabile è condivisa tra test.
- `SET` crea una variabile al primo assegnamento e ne aggiorna il valore successivamente. Il tipo è inferito staticamente; non è richiesta una dichiarazione esplicita.
- Una variabile conserva il tipo inferito, con promozione da INTEGER a DECIMAL in assegnamento a una variabile DECIMAL. Non sono ammesse conversioni implicite tra numeri, stringhe e booleani.
- `NULL` è un valore speciale. Un primo assegnamento a NULL permette di inferire il tipo dal successivo assegnamento non nullo; un valore potenzialmente nullo non può essere usato in operazioni che richiedono un valore non nullo senza un controllo appropriato. Le variabili ordinarie possono essere nullable; l'analizzatore conserva separatamente tipo e possibile nullità.
- `IF` e `ELSE` non introducono scope separati. Una variabile è utilizzabile dopo il blocco solo se inizializzata su tutti i percorsi raggiungibili. I tipi ai punti di confluenza devono essere compatibili; INTEGER e DECIMAL possono confluire in DECIMAL, NULL con T in T nullable.
- La variabile indice di `FOR` è locale al ciclo, di tipo INTEGER e non modificabile mediante SET. Non può avere lo stesso nome di una variabile già visibile. Le altre assegnazioni nel ciclo appartengono allo scope del test; l'analisi considera anche la possibilità di zero iterazioni.
- Gli `INPUT` sono variabili INTEGER non modificabili, inizializzate dal generatore prima di ogni esecuzione.

```text
TEST "Invalid variable"
    AS x, 10
END
```

Errore: x non inizializzata.

### 1.2 Operatori e tipi

| Operatore | Operandi ammessi | Risultato |
|---|---|---|
| `+`, `-`, `*` | Numerici | INTEGER se entrambi interi, DECIMAL altrimenti |
| `/` | Numerici | DECIMAL |
| `%` | INTEGER | INTEGER |
| `+` | Due STRING | STRING |
| `-` unario | Numerico | Tipo dell'operando |
| `<`, `>`, `<=`, `>=` | Numerici | BOOLEAN |
| `==`, `!=` | Stesso tipo, numerici misti, oppure confronto con NULL | BOOLEAN |
| `AND`, `OR`, `NOT` | BOOLEAN | BOOLEAN |

Gli operatori rispettano la precedenza definita nella sintassi. AND e OR utilizzano short-circuit (valutazione da sinistra a destra in cui il secondo operando viene valutato solo se il primo non è sufficiente a determinare il risultato dell'espressione). La divisione e il modulo per zero producono un errore di esecuzione se valutati. Il confronto con NULL è ammesso anche per valori non nullable (in tal caso è determinabile staticamente). Nessuna concatenazione automatica tra numeri e stringhe.

### 1.3 Chiamate esterne

`CALL` invoca una funzione registrata nel runtime. Il registro contiene nome, tipi e numero dei parametri, tipo restituito, nullabilità e, se noti, effetti collaterali. Una funzione senza risultato è utilizzabile solo come istruzione autonoma; il risultato di una funzione può essere ignorato, ma questo può generare un warning.

Esempio illustrativo di registro delle funzioni esterne:

| Funzione | Parametri | Risultato |
|---|---|---|
| add | INTEGER, INTEGER | INTEGER |
| multiply | INTEGER, INTEGER | INTEGER |
| withdraw | INTEGER, INTEGER | INTEGER nullable |
| findUser | INTEGER | STRING nullable (rappresentazione dimostrativa) |
| resetCalculator | nessuno | VOID |

Le funzioni sconosciute e gli argomenti incompatibili sono errori semantici. In assenza di informazioni sugli effetti collaterali, una chiamata è considerata opaca e potenzialmente dotata di effetti collaterali. Il compilatore non presume di conoscere il risultato di una chiamata.

### 1.4 Istruzioni e comportamento

| Istruzione | Validità e comportamento |
|---|---|
| TEST | Definisce un test indipendente, eseguito per ciascun caso generato |
| SET | Valuta l'espressione e aggiorna la variabile |
| INPUT | Riceve un valore generato appartenente al dominio dichiarato |
| CALL | Valuta gli argomenti da sinistra a destra e invoca l'adapter |
| AS | Valuta e confronta actual ed expected secondo le regole di uguaglianza |
| ASTRUE / ASFALSE | Richiedono BOOLEAN e verificano il valore |
| ASNULL | Verifica che il valore sia NULL; non richiede necessariamente un tipo nullable |
| IF | Richiede una condizione BOOLEAN ed esegue un solo ramo |
| FOR | Valuta gli estremi interi una volta, procede di uno e include entrambi gli estremi; se invertiti, zero iterazioni |

Un'asserzione falsa registra FAIL e non interrompe le istruzioni successive. Un errore di esecuzione interrompe il caso corrente. Le asserzioni non modificano le variabili, salvo eventuali effetti delle CALL contenute nelle espressioni.

## 2. Analisi statica avanzata

### 2.1 Control Flow Graph (CFG)

Il compilatore rappresenta le istruzioni mediante basic block e archi di controllo. IF introduce due percorsi; FOR introduce un arco di ritorno e un arco di uscita. Anche lo short-circuit deve essere rappresentato, perché può evitare l'esecuzione di una CALL. Il CFG permette di verificare raggiungibilità, inizializzazione e presenza di asserzioni lungo i percorsi.

### 2.2 Data-Flow Analysis

Le informazioni vengono propagate lungo il CFG fino a stabilizzazione, tenendo conto dei punti di confluenza e dei cicli.

| Tecnica | Risultato |
|---|---|
| Definite Assignment | Variabili sicuramente inizializzate |
| Reaching Definitions | Assegnazioni che possono raggiungere un utilizzo |
| Live Variable Analysis | Valori ancora necessari |
| Constant Propagation / Folding | Valori ed espressioni determinabili staticamente |
| Use-Def Chains | Collegamento tra uso e assegnazione |
| Dipendenza dai risultati CALL | Individuazione di risultati esterni che raggiungono un'asserzione |

### 2.3 Diagnostica della qualità dei test

| Codice | Controllo | Livello |
|---|---|---|
| E001 | Variabile non sicuramente inizializzata | ERROR |
| E002 | Tipo incompatibile | ERROR |
| E003 | Funzione o argomenti non validi | ERROR |
| W001 | Variabile o valore inutilizzato | WARNING |
| W002 | Asserzione dimostrabilmente vera | WARNING |
| W003 | Asserzione dimostrabilmente falsa | WARNING |
| W004 | Codice o asserzione irraggiungibile | WARNING |
| W005 | Percorso raggiungibile senza asserzioni | WARNING |
| W006 | Risultato CALL senza dipendenza rilevata verso asserzioni | WARNING |
| W007 | Potenziale divisione o modulo per zero | WARNING |
| W008 | Asserzioni ridondanti o incompatibili su stato invariato | WARNING |

```text
TEST "Weak test"
    SET x = 10
    SET x = 20
    SET result = CALL add(x, 5)
    SET result = 25
    AS result, 25
END
```

Il compilatore segnala le assegnazioni sovrascritte, il risultato della CALL non verificato e l'asserzione sempre vera. Non dichiara che la funzione sia necessariamente priva di verifiche indirette: gli effetti esterni potrebbero essere osservati altrove. Non rimuove chiamate con effetti ignoti.

Una proprietà è dichiarata certa solo se dimostrabile dalle informazioni disponibili; altrimenti la diagnostica è potenziale. Ogni messaggio include codice, riga, colonna e spiegazione. I warning non costituiscono prova di assenza o presenza di bug nel software esterno.

## 3. Generazione automatica dei casi di test

La generazione automatica permette di riutilizzare una stessa definizione di test con input differenti, selezionati in base ai domini dichiarati e alle condizioni presenti nel programma. L’obiettivo è esercitare i rami di controllo e verificare il comportamento in corrispondenza dei valori di confine.

### 3.1 Dominio degli input

`INPUT x IN min TO max` definisce una variabile intera con dominio inclusivo. Gli input devono precedere le istruzioni eseguibili, avere nomi distinti e rispettare la condizione min <= max. Un dominio invertito costituisce un errore semantico. Un test privo di INPUT viene eseguito una sola volta.

### 3.2 Analisi delle condizioni e dei valori di confine

La generazione si basa sui domini degli input e sulle informazioni ricavate dall’analisi statica del programma. Per le condizioni analizzabili vengono individuati valori candidati che consentono di esercitare esiti differenti del confronto.

| Criterio | Obiettivo |
|---|---|
| Estremi del dominio | Verificare i valori minimo e massimo ammessi |
| Valori interni | Verificare situazioni ordinarie all’interno del dominio |
| Boundary Value Analysis | Selezionare valori sul confine di una condizione e immediatamente adiacenti, quando ammessi |
| Copertura dei rami | Selezionare input che favoriscano l’esecuzione dei diversi rami delle condizioni |

```text
TEST "Boundary validation"
    INPUT x IN 0 TO 100
    IF x > 50 THEN
        ASTRUE x > 40
    ELSE
        ASTRUE x < 60
    END
END
```

| Input candidato | Obiettivo |
|---:|---|
| 0 | Estremo inferiore |
| 49 | Valore precedente al confine |
| 50 | Valore di confine, ramo falso |
| 51 | Valore successivo al confine, ramo vero |
| 100 | Estremo superiore |

L’esempio illustra la selezione degli input, indipendentemente dalla qualità delle asserzioni presenti nel test. In presenza di più input, i valori candidati vengono combinati nel rispetto dei rispettivi domini.

### 3.3 Selezione e verifica dei casi

Il processo di generazione comprende l’individuazione dei valori candidati, la costruzione delle combinazioni di input, l’eliminazione dei duplicati e la registrazione dell’obiettivo associato a ciascun caso. Il numero di casi può essere limitato per contenere il costo di esecuzione.

Le condizioni non determinabili staticamente, ad esempio quelle dipendenti dai risultati di funzioni esterne, possono essere esercitate mediante valori selezionati dai domini disponibili. La copertura effettiva viene verificata durante l’esecuzione e non è garantita dalla sola generazione degli input.

La copertura riguarda i rami di controllo del programma di test. I rami non osservati sono riportati separatamente; la loro mancata copertura non dimostra che siano irraggiungibili. La generazione non garantisce l’esaustività dei casi né la correttezza dei risultati attesi definiti dall’utente.

## 4. Esecuzione dei test

Il processo di elaborazione comprende analisi lessicale, analisi sintattica, costruzione dell’AST, analisi semantica, analisi del flusso di controllo e dei dati, diagnostica, generazione degli input, esecuzione e produzione del report.

L’ambiente di esecuzione valuta le espressioni, gestisce le variabili e il flusso di controllo, invoca le funzioni esterne e registra gli esiti delle asserzioni, nel rispetto delle regole semantiche del linguaggio.

Ogni caso viene eseguito con uno stato locale indipendente e con i valori degli input selezionati. L’isolamento o il ripristino dello stato del software esterno dipende dai meccanismi messi a disposizione dall’ambiente di esecuzione.

Le asserzioni vengono registrate anche quando il loro esito è determinabile staticamente. L’esecuzione preserva l’ordine delle operazioni, gli effetti delle chiamate e la gestione degli errori. La modalità tecnica di esecuzione non modifica il comportamento definito dalla presente specifica.

## 5. Esiti e report

| Esito | Significato |
|---|---|
| Syntax error | Sorgente non conforme alla grammatica |
| Semantic error | Programma non valido secondo le regole statiche |
| Warning | Debolezza certa o potenziale; esecuzione consentita |
| PASS | Almeno una asserzione eseguita, tutte vere, nessun errore runtime |
| FAIL | Almeno una asserzione falsa, nessun errore runtime |
| ERROR | Errore durante l'esecuzione (prioritario rispetto a FAIL) |
| NO_ASSERTIONS | Caso terminato senza asserzioni né errori |
| NOT_EXECUTED | Caso pianificato ma non eseguito a causa di un limite o di un blocco |

Il report conserva input, asserzioni, valori attesi e ottenuti, diagnostica e rami osservati. Un test con più casi è superato solo se almeno un caso è stato eseguito, tutti i casi eseguiti sono PASS e nessun caso pianificato risulta non eseguito; la copertura incompleta è riportata separatamente e non implica automaticamente un FAIL.

## 6. Validazione del sistema

La validazione verifica la conformità dei programmi alle specifiche sintattiche e semantiche, la correttezza delle analisi statiche e la corrispondenza tra comportamento definito ed esecuzione osservata.

I criteri di valutazione comprendono la correttezza dei controlli, la precisione della diagnostica su casi noti, la pertinenza degli input generati, la copertura dei rami osservati e la riproducibilità dei risultati in condizioni di isolamento equivalenti.

La rappresentazione numerica, le regole lessicali di dettaglio, le interfacce delle funzioni esterne e i limiti operativi della generazione saranno precisati nella progettazione implementativa.
