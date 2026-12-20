# Architettura del sistema

Il sistema è progettato per analizzare programmi di test, verificarne la validità, individuare debolezze, generare input mirati ed eseguire verifiche su software esterno. L'architettura separa il motore di elaborazione, i servizi applicativi e l'interfaccia utente. Le specifiche sintattica e semantica costituiscono il riferimento per il comportamento del sistema. Il presente documento descrive le scelte progettuali previste.

## 1. Stack tecnologico

| Componente | Tecnologia |
|---|---|
| Linguaggio di implementazione | Java 21 LTS |
| Generatore del Lexer e del Parser | ANTLR 3.4 |
| Progettazione e verifica della grammatica | ANTLRWorks 1.5.2 |
| Build system | Maven |
| Ambiente di sviluppo Java | IntelliJ IDEA |
| Software sottoposto a test | Librerie JAR esterne |
| Caricamento e invocazione | Java Class Loader e Reflection API |
| Servizi applicativi | Spring Boot |
| Comunicazione | Servizi applicativi |
| Versionamento | Git |

Le grammatiche lessicale e sintattica sono mantenute in file separati in formato `.g`. ANTLRWorks è utilizzato come strumento di progettazione separato dalle dipendenze del motore. I sorgenti del Lexer e del Parser sono generati con ANTLR 3.4, mantenendo allineate la versione del generatore e quella del runtime. La compatibilità della configurazione completa con il JDK adottato deve essere verificata durante l'integrazione.

## 2. Organizzazione del progetto

Il progetto prevede una separazione tra il motore di elaborazione, i servizi applicativi e l'interfaccia grafica. Il motore è indipendente dal frontend e da Spring Boot e deve poter essere utilizzato e verificato autonomamente.

<!-- TODO: Definire la struttura definitiva dei moduli, dei package e delle directory. -->

## 3. Pipeline di elaborazione

```text
Codice sorgente                        Librerie JAR
      |                                      |
Lexer e Parser                     Class Loader e Reflection
      |                                      |
     AST                             Function Registry
      |                                      |
      +-------- Analisi semantica <-----------+
                       |
             CFG e Data-Flow Analysis
                       |
              Diagnostica dei test
                       |
             Generazione degli input
                       |
              Interpretazione AST
                       |
                     Report
```

L'analisi può essere richiesta indipendentemente dall'esecuzione. Gli errori lessicali, sintattici e semantici bloccano le operazioni che richiedono un programma valido; i warning non impediscono la generazione e l'esecuzione dei casi. Il software esterno non viene invocato durante l'analisi statica.

## 4. Analisi lessicale e sintattica

Le regole lessicali e le produzioni sintattiche sono definite in due grammatiche ANTLR separate. Il Lexer riconosce i token a partire dal sorgente; il Parser utilizza il vocabolario dei token generato dal Lexer per verificare la struttura del programma e costruire l'albero sintattico. Le precedenze degli operatori vengono espresse mediante produzioni distinte, evitando la ricorsione sinistra.

Whitespace e commenti sono riconosciuti dal Lexer e conservati nel canale nascosto (HIDDEN), che li esclude dal flusso sintattico. Il simbolo `-` è riconosciuto da un unico token e interpretato come operatore unario o binario in base alla produzione sintattica.

Il Lexer rileva e raccoglie gli errori lessicali, mentre il Parser rileva le violazioni delle produzioni sintattiche. Una sequenza di token lessicalmente valida non implica la validità sintattica del programma. La presenza di errori lessicali o sintattici impedisce la prosecuzione delle fasi che richiedono un programma valido, anche quando il riconoscimento recupera dopo un errore.

Le segnalazioni raccolte dal Lexer e dal Parser confluiranno nella diagnostica strutturata del motore, con codice, fase, severità, posizione nel sorgente e messaggio. Le posizioni dei token e degli errori dovranno essere uniformate alle convenzioni adottate dai servizi applicativi e dall'interfaccia, tenendo conto della numerazione delle colonne utilizzata da ANTLR. I token saranno descritti almeno da tipo, lessema, riga e colonna, senza dipendere dalla stabilità degli identificativi numerici generati.

Strumenti di avvio e unit test del Lexer e del Parser consentono di verificare separatamente il flusso dei token e la struttura riconosciuta. I test lessicali verificano parole chiave, identificatori, letterali, operatori, commenti, spaziatura ed errori; i test sintattici verificano le produzioni, le precedenze e il rifiuto delle sequenze di token non conformi.

## 5. Abstract Syntax Tree

L'AST rappresenta la struttura logica del programma attraverso nodi relativi a test, input, assegnazioni, chiamate, asserzioni, condizioni, cicli ed espressioni. La costruzione utilizza i meccanismi di ANTLR 3 e, ove necessario, una conversione in strutture Java dedicate.

Ogni nodo conserva un riferimento alla posizione nel sorgente. La rappresentazione è indipendente dai componenti grafici e costituisce la base per l'analisi semantica, la costruzione del CFG e l'esecuzione. Le informazioni semantiche associate ai nodi includono tipi inferiti e descrittori delle chiamate risolte.

## 6. Analisi semantica e Symbol Table

L'analisi semantica opera sull'AST dopo la verifica sintattica. La Symbol Table mantiene le informazioni relative agli identificatori, ai tipi, agli scope, alla modificabilità e alla possibile nullità delle variabili. Le informazioni dipendenti dal percorso di controllo sono mantenute nelle strutture di analisi del flusso, senza ridurle a un unico valore globale per identificatore.

La risoluzione delle chiamate utilizza il Function Registry. Le verifiche di inizializzazione e nullabilità che dipendono dai percorsi di controllo sono effettuate con il supporto del CFG e della Data-Flow Analysis. Le fasi semantiche e di costruzione del grafo possono quindi cooperare prima della validazione definitiva del programma.

## 7. Gestione delle librerie esterne

### 7.1 Caricamento

Il software sottoposto a test viene fornito mediante una o più librerie JAR compatibili con la JVM utilizzata. Le librerie sono caricate dinamicamente mediante Class Loader dedicati. Le eventuali dipendenze necessarie devono essere rese disponibili insieme alle librerie.

Il sistema identifica le classi e ne esamina le firme mediante Reflection, senza inizializzare intenzionalmente le classi durante la scoperta. Errori di caricamento e dipendenze mancanti vengono riportati nella diagnostica delle librerie.

### 7.2 Identificazione dei metodi

Sono registrati automaticamente i metodi `public static` accessibili, con parametri e tipo restituito compatibili con il sistema di tipi supportato. Non è richiesta la modifica del software esterno. I metodi non compatibili sono esclusi dal registro delle funzioni invocabili.

### 7.3 Function Registry

Il registro è indipendente dalla Symbol Table e conserva descrittori delle funzioni, anziché riferimenti permanenti a oggetti `Method` associati a uno specifico Class Loader.

| Informazione | Scopo |
|---|---|
| Nome del metodo | Identificazione mediante `CALL` |
| Classe dichiarante e libreria | Identificazione dell'origine |
| Firma Java originale | Risoluzione del metodo durante l'esecuzione |
| Tipi dei parametri | Validazione degli argomenti e delle conversioni |
| Tipo restituito | Inferenza e controllo dei tipi |
| Nullabilità | Validazione degli utilizzi del risultato e degli argomenti |
| Effetti collaterali, se noti | Supporto all'analisi statica |

Il registro può essere rappresentato da una mappa che associa ogni nome a una lista di descrittori. L'analizzatore seleziona il descrittore compatibile con la chiamata; il runtime risolve nuovamente il metodo nella classe caricata per il caso corrente. In assenza di informazioni affidabili, gli effetti delle chiamate sono considerati ignoti.

### 7.4 Overloading e ambiguità

La risoluzione avviene considerando nome, numero e tipi degli argomenti. La corrispondenza esatta dei tipi del linguaggio ha priorità rispetto alle promozioni numeriche ammesse. Se nessun candidato è compatibile o più candidati risultano ugualmente validi, viene segnalato un errore semantico.

La stessa regola si applica ai metodi di classi differenti e alle firme Java che corrispondono agli stessi tipi del linguaggio. Non vengono selezionati metodi arbitrariamente in base all'ordine di caricamento.

## 8. Sistema di tipi e conversioni

| Tipo del linguaggio | Tipi Java supportati |
|---|---|
| INTEGER | `int`, `Integer` |
| DECIMAL | `double`, `Double` |
| STRING | `String` |
| BOOLEAN | `boolean`, `Boolean` |
| VOID | `void` (assenza di risultato) |

La rappresentazione numerica prevista utilizza interi a 32 bit e numeri in virgola mobile a doppia precisione. È ammessa la promozione da INTEGER a DECIMAL nei contesti previsti dalla semantica; non è ammessa la conversione implicita inversa. La divisione produce un risultato DECIMAL anche con due operandi interi. Il runtime verifica esplicitamente le operazioni per le quali la semantica prevede un errore, inclusa la divisione per zero.

L'analisi della nullabilità è conservativa: i tipi primitivi non possono rappresentare NULL, mentre i risultati di tipo riferimento sono considerati potenzialmente nulli. Il controllo del flusso permette di restringere la nullabilità quando una condizione lo dimostra. Il passaggio di un valore potenzialmente nullo a un parametro primitivo è un errore semantico. L'uguaglianza e ASNULL seguono le regole della specifica semantica e possono verificare valori nulli senza dereferenziarli.

Le politiche di overflow, rappresentazione dei valori DECIMAL non finiti e precisione dei confronti numerici saranno esplicitate prima della validazione del runtime; devono essere coerenti tra analisi statica ed esecuzione.

## 9. Analisi statica avanzata

### 9.1 Control Flow Graph

Per ogni test viene costruito un CFG composto da basic block e archi di controllo, con nodi di ingresso e uscita. Il grafo rappresenta le condizioni, i cicli e le valutazioni short-circuit. Nodi e archi sono identificabili univocamente e collegati alle istruzioni del sorgente.

### 9.2 Data-Flow Analysis

Le informazioni vengono propagate lungo il CFG mediante iterazioni fino a stabilizzazione. I punti di confluenza combinano le informazioni dei percorsi entranti secondo le regole della specifica semantica.

| Analisi | Risultato |
|---|---|
| Definite Assignment | Variabili sicuramente inizializzate |
| Reaching Definitions | Definizioni che possono raggiungere un utilizzo |
| Live Variable Analysis | Valori ancora necessari |
| Constant Propagation e Folding | Informazioni determinabili staticamente |
| Use-Def Chains | Collegamenti tra definizioni e utilizzi |
| Analisi delle dipendenze | Risultati delle chiamate che raggiungono le asserzioni |
| Analisi dei domini e della nullabilità | Informazioni conservative sui valori possibili |

### 9.3 Diagnostica della qualità

I risultati delle analisi alimentano la diagnostica prevista in `Semantica.md`, inclusi assegnazioni inutilizzate, asserzioni costanti, codice irraggiungibile, percorsi privi di asserzioni, risultati esterni non verificati, potenziali divisioni per zero e asserzioni ridondanti o incompatibili.

Ogni segnalazione contiene codice, severità, posizione e spiegazione. Le conclusioni certe sono emesse soltanto quando supportate dalle informazioni disponibili. Le analisi non assumono di conoscere il comportamento interno delle funzioni esterne.

## 10. Generazione automatica dei casi

Il generatore utilizza i domini interi definiti con INPUT, le condizioni del programma e le informazioni ottenute dall'analisi statica. Seleziona estremi, valori interni e valori adiacenti ai confini analizzabili. Per confronti tra input può costruire combinazioni mirate, ad esempio valori uguali e immediatamente precedenti o successivi, nel rispetto dei domini.

Le combinazioni duplicate vengono eliminate. Ogni caso conserva gli input e il criterio di generazione. Limiti configurabili contengono il numero di combinazioni; le condizioni non determinabili staticamente sono trattate mediante candidati derivati dai domini disponibili. La copertura viene misurata durante l'esecuzione e non è garantita dalla generazione.

## 11. Runtime ed esecuzione

Il runtime interpreta direttamente l'AST, utilizzando un ambiente locale per ciascun caso. Valuta le espressioni, gestisce il flusso di controllo, invoca i metodi esterni e registra le asserzioni e i rami attraversati. Gli argomenti delle chiamate sono valutati nell'ordine previsto dalla semantica e convertiti secondo la firma risolta.

Ogni caso mantiene separati i propri valori locali. Le chiamate sono eseguite tramite `Method.invoke` sui metodi risolti nel contesto del Class Loader corrente. Le asserzioni fallite vengono registrate e non interrompono le istruzioni successive. Gli errori di esecuzione interrompono il caso corrente, consentendo la prosecuzione dei successivi quando il runtime rimane operativo.

### 11.1 Isolamento

Ogni caso utilizza un Class Loader indipendente per le librerie esterne. Le classi da isolare non devono essere risolte da un caricatore padre condiviso. Le risorse del caricatore vengono rilasciate al termine del caso, quando possibile.

Questo meccanismo separa lo stato statico delle classi effettivamente caricate in modo indipendente. Non costituisce una sandbox e non garantisce il ripristino di file, database, rete, thread o altre risorse condivise. Il sistema è destinato all'esecuzione locale di librerie affidabili.

### 11.2 Gestione delle eccezioni

Le eccezioni dei metodi esterni vengono intercettate a livello di caso. Quando Reflection produce una `InvocationTargetException`, viene recuperata la causa originale per la diagnostica. Il caso è classificato ERROR, con indicazione della chiamata interessata e dell'errore. Condizioni fatali della JVM o metodi che non terminano richiedono misure operative ulteriori e non sono risolti dal solo Class Loader.

## 12. Reporting

Il report aggrega diagnostica, casi generati, input, asserzioni eseguite, risultati attesi ed effettivi, eccezioni e rami osservati. Gli esiti PASS, FAIL, ERROR, NO_ASSERTIONS e NOT_EXECUTED rispettano le definizioni della specifica semantica.

La copertura rappresenta i rami del programma di test, non quelli del codice Java esterno. Il report è prodotto in una struttura dati indipendente dall'interfaccia, utilizzabile sia da terminale sia dai servizi applicativi. Una traccia di esecuzione associata ai nodi dell'AST e agli archi del CFG può supportare visualizzazioni avanzate.

## 13. Servizi applicativi e distribuzione

Spring Boot costituisce il livello di integrazione tra il motore di elaborazione e l'interfaccia grafica, rendendo disponibili le operazioni di analisi, generazione dei casi ed esecuzione dei test.

L'applicazione è prevista per uso locale, senza database o autenticazione. 

<!-- TODO: Completare la definizione dei servizi, delle modalità di comunicazione e della configurazione di distribuzione. -->

## 14. Roadmap implementativa e validazione

1. Consolidamento delle specifiche e della grammatica formale.
2. Generazione e validazione del Lexer e del Parser.
3. Costruzione dell'AST.
4. Symbol Table, analisi semantica e Function Registry.
5. CFG, Data-Flow Analysis e diagnostica della qualità.
6. Generazione automatica dei casi di test.
7. Runtime, invocazione dei metodi e isolamento.
8. Reporting e servizi applicativi.
9. Interfaccia grafica.
10. Validazione integrata del sistema.

La validazione comprende programmi validi e non validi, test delle precedenze, risoluzione delle firme, nullabilità, diagnostica su casi noti, generazione dei confini, esiti delle asserzioni e isolamento dello stato statico. I componenti principali devono essere verificabili indipendentemente dall'interfaccia grafica.

L'interpretazione diretta dell'AST costituisce la modalità di esecuzione prevista; la sua conformità agli eventuali requisiti accademici sulla produzione di codice target deve essere confermata prima della consegna definitiva.
