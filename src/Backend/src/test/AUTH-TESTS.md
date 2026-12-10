# Authentifizierung: Tests fuer Fachaustausch Sprint 5

Testbasis: `TaskHive_Fachaustausch_Test_Sprint_5.md` (vom Nutzer bereitgestellt).
Nur Tests und Testkonfiguration wurden ergaenzt. Keine produktiven Klassen,
keine API-Vertraege, keine Migrationen und keine Maven/npm-Abhaengigkeiten geaendert.

## Testumfang und Ergebnisse (09.12.2026)

| Ebene                               | Datei                           | Ausgefuehrt | Erfolgreich | Fehlgeschlagen |
|-------------------------------------|---------------------------------|------------:|------------:|---------------:|
| Backend Unit                        | `auth/AuthServiceTest.java`     |           8 |           8 |              0 |
| Backend HTTP/PostgreSQL Integration | `auth/AuthIntegrationTest.java` |          21 |          20 |              1 |
| Bestehender Context-Smoke-Test      | `BackendApplicationTests.java`  |           1 |           1 |              0 |

Kein Test wurde deaktiviert oder als erwarteter Fehler umdefiniert. Maven endet
wegen der fuenf bestaetigten Abweichungen mit BUILD FAILURE. Das sind keine
fehlgeschlagenen Test-Setups: Errors=0 und Skipped=0.

Ausfuehrungsumgebung: JDK 21 und PostgreSQL 18. Fuer den Nachweis wurde
ein separater temporaerer PostgreSQL-Cluster auf Port 55439 mit der Datenbank
`taskhive_test` verwendet. Die Arbeitsdatenbank `taskhive` wurde nicht verwendet.

## Zuordnung zum Dokument

| Pruefbereich           | Nachweise                                                                                                                                                                          |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| A: Registrierung/Login | Registrierung ueber echtes HTTP, neuer Repository-Abruf nach Commit, anschliessender Login; 409 bei gleicher E-Mail; 401 bei falschem Passwort/unbekannter E-Mail                  |
| A: Eingabevalidierung  | Fehlende Pflichtfelder, ungueltige E-Mail, zu kurze Namen, zu lange Texte, Passwortgrenzen 7/8 und 72/73; keine Speicherung nach 400                                               |
| B: Zugriffsschutz      | Echter anonymer HTTP-Aufruf von GET /person; muss 401/403 liefern, liefert derzeit 200 (Befund)                                                                                    |
| C: Speicherung         | BCrypt.matches gegen neu aus der Datenbank geladenen Hash, kein Klartext, keine Passwortfelder im Register-/Login-JSON, keine Aenderung des Kontos nach abgelehntem Login/Duplikat |
| C: E-Mail-Konsistenz   | Normalisierung im Unit-Test, Registrierung mit Grossschreibung und Login mit Kleinschreibung, Duplikat mit anderer Grossschreibung                                                 |

Der Backend-Integrationstest verwendet echte Produktionsklassen und PostgreSQL.
Frontend- und Browser-E2E-Tests sind nicht Bestandteil dieser Test-Branch.

## Bestaetigte Befunde

### AUTH-EMAIL: Behoben und nachgetestet

- Ursprünglicher Fehler: Bei der Registrierung wurde die ursprüngliche
  statt der normalisierten E-Mail-Adresse gespeichert.
- Folgen: Login mit anderer Groß-/Kleinschreibung schlug fehl;
  dieselbe E-Mail konnte in unterschiedlichen Schreibweisen registriert werden.
- Korrektur: `person.setEmail(email)` speichert die normalisierte Adresse.
- Nachweis: Die Unit-Tests zur Normalisierung sowie die Integrationstests
  für Login und Duplikaterkennung sind erfolgreich.
- Status: Behoben. Die Tests bleiben als Regressionstests bestehen.

### AUTH-ACCESS: Weiterhin offen

- Der Test `anonymousRequestMustNotExposePersonData` ruft
  `GET /person` ohne Anmeldung auf.
- Erwartet: HTTP 401 oder 403.
- Tatsächlich: HTTP 200.
- Ursache: Die Zugangsdaten werden beim Login geprüft,
  die Person-Endpunkte sind jedoch noch nicht serverseitig geschützt.
- Status: Offener Befund. Zugriffsschutz muss ergänzt werden.

## Backend starten: nur Unit-Tests

Voraussetzung: JDK 21 aktiv (`JAVA_HOME`). Aus `src/Backend`:

```powershell
.\mvnw.cmd '-Dtest=AuthServiceTest' test
```

Keine Datenbank erforderlich. Mockito verwendet den testlokalen Subclass-MockMaker,
damit fuer das Mocken des Repository-Interfaces kein dynamisches Agent-Attachment noetig ist.

## Backend starten: Integration oder gesamter Testsatz

1. In pgAdmin eine **eigene leere Datenbank `taskhive_test`** anlegen.
2. PostgreSQL starten. Nicht die Arbeitsdatenbank konfigurieren.
3. In derselben PowerShell aus `src/Backend`:

```powershell
$env:TASKHIVE_TEST_JDBC_URL='jdbc:postgresql://localhost:5432/taskhive_test'
$env:TASKHIVE_TEST_DB_USER='postgres'
$env:TASKHIVE_TEST_DB_PASSWORD='DEIN_LOKALES_PASSWORT'
.\mvnw.cmd test
```

Nur Integration:

```powershell
.\mvnw.cmd '-Dtest=AuthIntegrationTest' test
```

Der testlokale Profilname lautet `auth-test`. Hibernate verwendet ausschliesslich
in diesem Profil `create-drop`; alle Tabellen der **Testdatenbank** duerfen daher
verworfen werden. Ein Initializer verweigert den Start, wenn der Datenbankname
nicht exakt `taskhive_test` lautet. Der bisherige contextLoads-Test benutzt nun
ebenfalls dieses isolierte Profil und greift nicht mehr auf `taskhive` zu.

Liquibase ist nur fuer diese Tests deaktiviert: Es wird das Auth-Verhalten gegen
das JPA-Schema geprueft, nicht die bereits separat problematische Migrationshistorie.
Liquibase-/Upgrade-Tests sind damit ausdruecklich NICHT nachgewiesen.

Keine Testtransaktion um die HTTP-Tests: Der Request muss wirklich committen,
bevor ein weiterer HTTP-Request oder Repository-Aufruf das Konto liest.
Vor jedem Test werden nur die Testkonten geloescht. Nicht parallel gegen dieselbe
Testdatenbank ausfuehren. Ein laufender Backend-Server ist nicht erforderlich:
Spring startet einen eigenen Server auf einem freien Port.

Surefire-Berichte: `src/Backend/target/surefire-reports/`.

## Nicht automatisch nachgewiesen

- WG-Grenzen und Rollen: Es gibt noch keine entsprechende serverseitige
  Identitaets-/Berechtigungsinfrastruktur. Keine erfundenen Testrollen oder WG-Endpunkte.
- Serverseitiger Logout, Sitzungsablauf und Wiederverwendung einer Session:
  Es gibt aktuell keine solche Backend-Session und keinen Logout-Endpunkt.
  Auch der lokale Frontend-Logout ist nicht Teil dieses Backend-Testumfangs.
- Brute Force, Last, Race Conditions und Penetrationstests bleiben zurueckgestellt.
- Neustart eines echten Datenbankservers wird nicht simuliert; der Persistenznachweis
  besteht aus Commit und erneutem Datenbankabruf sowie einem unabhaengigen HTTP-Login.
- Frontend-Validierung, Fehlerdarstellung, DOM/Rendering und Dashboard-Navigation
  werden durch diesen Backend-Testsatz nicht geprueft.

## Kurzer manueller Fullstack-Nachweis fuer die Praesentation

1. Lokale App mit echter API starten, ausloggen, Network-Tab oeffnen.
2. Neue Registrierung: POST /auth/register = 201, Dashboard erscheint ohne zweiten Login.
3. Abmelden: Formular erscheint. Erneut anmelden: POST /auth/login = 200.
4. Falsches Passwort: 401 und sichtbare Fehlermeldung, kein Dashboard.
5. Duplikat: 409 und sichtbare Fehlermeldung. Backend stoppen: Netzwerkfehler statt Erfolg.
6. Diese Browser-Schritte wurden im Rahmen dieser Aenderung **nicht ausgefuehrt**.

Fuer den Fachaustausch eignet sich AUTH-EMAIL: Risiko -> Normalisierungsfaelle ->
roter Unit-/Integrationstest -> erklaerter Befund. Ein Fix ist bewusst nicht Teil
dieser Test-Branch. Danach dieselben Tests erneut ausfuehren, nicht die Erwartungen aendern.
