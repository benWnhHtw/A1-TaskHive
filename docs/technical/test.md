# Fachaustausch Test – Sprint 5

**Projekt:** TaskHive  
**Sprint:** 5  
**Thema:** Anmelde- und Registrierungsformular (Frontend ↔ Backend-Anbindung & Speicherung)

---

## 1. Testbasis & Ausgangslage

In Sprint 5 liegt unser Schwerpunkt auf der Verknüpfung des Anmelde- und Registrierungsformulars im Frontend mit dem Backend und der Datenspeicherung.

- **Testbasis:** Bestehender Code aus Sprint 1–4, Sprint-5-Ziele, Testkonzept-Entwurf

- **Wieso?** Dieser Aspekt von sicherer Anmeldung und Registrierung ist besonders notwenig, da wir mit den sensiblen Daten unserer Nutzer umgehen müssen. 

- **Qualitätsziel:** Benutzer müssen sich zuverlässig über das Formular registrieren und anmelden können. Gültige Daten sollen korrekt und sicher im Backend gespeichert werden. Ungültige Eingaben müssen abgewiesen werden, damit unberechtigte keinen Zugriff auf fremde daten haben können.

### Zentrale Qualitätmerkmale

- **Authentifizierung:** Das System muss überprüfen, ob die eingegebenen Zugangsdaten korrekt sind.
- **Autorisierung:** Benutzer dürfen nur auf Bereiche und Daten zugreifen, für die sie berechtigt sind.
- **Datensicherheit:** Passwörter dürfen nicht im Klartext gespeichert werden.
- **Datenintegrität:** Benutzerkonten müssen eindeutig und konsistent gespeichert werden.
- **Eingabevalidierung:** Ungültige oder unvollständige Eingaben müssen zuverlässig erkannt und abgelehnt werden.

---

## 3. Identifizierte Produktrisiken und Testprioritäten

### Risiko 1: Fehlerhafte Registrierung und Anmeldung

| Eintritt | Auswirkung | Priorität | Schwerpunkt |
|---|---|---|---|
| Mittel | Hoch | Hoch | Funktionalität und Frontend-Backend-Integration |

**Beschreibung des Risikos**

Wenn die Registrierung oder Anmeldung nicht korrekt funktioniert, können Benutzer möglicherweise keine Konten erstellen oder sich trotz korrekter Zugangsdaten nicht mehr anmelden. Außerdem könnten ungültige Zugangsdaten oder Registrierungsdaten fälschlicherweise akzeptiert werden. Dadurch wäre TaskHive eingeschränkt oder nicht zuverlässig nutzbar.

**Mögliche Fehlerszenarien**

- Eine bereits verwendete E-Mail-Adresse wird erneut für eine Registrierung akzeptiert.
- Ungültige oder unvollständige Registrierungsdaten werden angenommen.
- Ein Login mit falschem Passwort wird nicht zuverlässig abgelehnt.

**Abgeleitete Testbedingungen**

1. Eine Registrierung mit gültigen Daten durchführen und prüfen, ob das Benutzerkonto im Backend gespeichert wird.
2. Eine bereits verwendete E-Mail-Adresse erneut registrieren und prüfen, ob die Registrierung abgelehnt wird.
3. Ungültige Eingaben testen, beispielsweise eine ungültige E-Mail-Adresse oder ein zu kurzes Passwort.
4. Eine Anmeldung mit gültigen Zugangsdaten durchführen.
5. Eine Anmeldung mit falschem Passwort oder unbekannter E-Mail-Adresse durchführen und prüfen, ob sie abgelehnt wird.

**Geeignetes Testniveau**

Integrationstests für die Kommunikation zwischen Frontend, API, Authentifizierungslogik und Datenbank. 

**Bisherige Erkenntnisse / Nachweise**

- In `AuthController.java` sind die Endpunkte `POST /auth/register` und `POST /auth/login` vorhanden.
- In `AuthService.java` wird bei der Registrierung geprüft, ob die E-Mail-Adresse bereits existiert. Bei einem Duplikat wird HTTP 409 zurückgegeben.
- Bei einer ungültigen Anmeldung wird HTTP 401 zurückgegeben.
- In `authValidation.js` existieren frontendseitige Validierungsregeln, unter anderem für E-Mail-Adressen und Passwortlängen.
- PR [#90](https://github.com/benWnhHtw/A1-TaskHive/pull/90) enthält die vorbereitete Authentifizierungsoberfläche und Gateway-Struktur.
- PR [#92](https://github.com/benWnhHtw/A1-TaskHive/pull/92) ergänzt die Backend-Authentifizierung.
- PR [#94](https://github.com/benWnhHtw/A1-TaskHive/pull/94) verbindet das Frontend mit den Backend-Endpunkten.

**Offene Frage:** Bestätigungsmail? Mit token?

---

### Risiko 2: Unberechtigter Zugriff auf Benutzer- und WG-Daten

| Eintritt | Auswirkung | Priorität | Schwerpunkt |
|---|---|---|---|
| Mittel | Hoch | Hoch | Autorisierung und Datenschutz |

**Beschreibung des Risikos**

Wenn die Zugriffskontrolle in TaskHive nicht korrekt umgesetzt ist, könnten nicht angemeldete Benutzer oder Benutzer ohne entsprechende Berechtigung auf geschützte Funktionen und fremde Benutzer- oder WG-Daten zugreifen. Dadurch könnten vertrauliche Informationen eingesehen oder unberechtigte Aktionen ausgeführt werden.

**Mögliche Fehlerszenarien**

- Ein nicht angemeldeter Benutzer kann geschützte Daten abrufen.
- Ein Benutzer kann auf Daten einer anderen WG zugreifen.
- Rollen- oder Berechtigungsprüfungen fehlen oder funktionieren nicht korrekt.
- Passwörter sind unsicher vom System gespeichert oder weitergeleitet worden

**Abgeleitete Testbedingungen**

1. Versuchen, geschützte Backend-Ressourcen ohne Anmeldung aufzurufen.
2. Prüfen, ob ein Benutzer ausschließlich auf die Daten seiner eigenen WG zugreifen kann.
3. Versuchen, über eine manipulierte Anfrage auf Daten eines anderen Benutzers zuzugreifen.
4. Prüfen, ob Backend-Endpunkte Berechtigungen unabhängig von der Frontend-Navigation kontrollieren.
5. Nach dem Logout erneut versuchen, auf geschützte Ressourcen zuzugreifen.

**Geeignetes Testniveau**

Integrationstests und manuelle Systemtests. Insbesondere müssen die Backend-Endpunkte und die tatsächlichen Zugriffsrechte geprüft werden.

**Bisherige Erkenntnisse / Nachweise**

- Die Login-Antwort enthält Profildaten wie Benutzer-ID, Name, E-Mail und Rolle.
- Im untersuchten `AuthController.java` ist kein eigener serverseitiger Logout-Endpunkt vorhanden.
- In `authGatewayClient.js` entfernt die Logout-Funktion das lokal gespeicherte Benutzerprofil.
- Das Entfernen des lokalen Profils beweist jedoch nicht, dass auch eine serverseitige Sitzungsbeendigung oder ein vollständiger Zugriffsschutz gewährleistet ist.
- Die Logout-Funktion wurde lokal im Frontend betrachtet. Eine vollständige Prüfung des serverseitigen Zugriffsverhaltens nach dem Logout ist daraus nicht ableitbar.

---

### Risiko 3: Unsichere Speicherung und fehlerhafte Verarbeitung von Benutzerdaten

| Eintritt | Auswirkung | Priorität | Schwerpunkt |
|---|---|---|---|
| Mittel | Hoch | Hoch | Datensicherheit und Datenintegrität |

**Beschreibung des Risikos**

Wenn Passwörter oder andere Benutzerdaten unsicher verarbeitet oder gespeichert werden, können sensible Informationen der Kunden gefährdet sein. Außerdem können Fehler bei der Verarbeitung von Registrierungsdaten dazu führen, dass Benutzerkonten inkonsistent oder fehlerhaft in der Datenbank gespeichert werden.

**Mögliche Fehlerszenarien**

- Passwörter werden im Klartext statt als Hash gespeichert.
- E-Mail-Adressen werden uneinheitlich verarbeitet.
- Fehler bei der Registrierung hinterlassen unvollständige oder inkonsistente Datensätze.
- Ungültige Eingaben werden nicht ausreichend geprüft.

**Abgeleitete Testbedingungen**

1. Prüfen, ob Passwörter in der Datenbank als BCrypt-Hash gespeichert werden.
2. Prüfen, ob Passwort oder Passwort-Hash in API-Antworten auftauchen.
3. Registrierungsdaten mit unterschiedlichen Schreibweisen derselben E-Mail-Adresse testen.
4. Prüfen, ob ungültige Eingaben abgelehnt werden und keine unerwünschten Datensätze entstehen.
5. Prüfen, ob die gespeicherten Benutzerdaten nach einer erfolgreichen Registrierung korrekt und vollständig sind.

**Geeignetes Testniveau**

Komponenten- und Integrationstests für Validierung, Authentifizierungsservice und Datenbankspeicherung. Ergänzend sind gezielte Sicherheitstests sinnvoll.

**Bisherige Erkenntnisse / Nachweise**

- In `AuthService.java` wird für die Passwortspeicherung ein Passwort-Encoder verwendet, der BCrypt einsetzt.
- Bei der Anmeldung wird das eingegebene Passwort mit dem gespeicherten Hash verglichen.
- Die E-Mail-Adresse wird für die Duplikatprüfung normalisiert, indem sie getrimmt und in Kleinbuchstaben umgewandelt wird.
- Bei der Speicherung wird aktuell jedoch die ursprüngliche E-Mail-Adresse aus dem Registrierungs-DTO verwendet. Deshalb sollte geprüft werden, ob unterschiedliche Schreibweisen derselben E-Mail-Adresse zu konsistenten Daten führen.
- Die API-Antwort der Login-Funktion enthält Profildaten, aber kein Passwortfeld.

**Offener Prüfpunkt:** Die tatsächlichen Datenbankeinträge und die Behandlung von E-Mail-Adressen mit unterschiedlichen Schreibweisen sollten durch gezielte Integrationstests überprüft werden.

---

## 4. Bewusst noch nicht systematisch geprüfte Bereiche

- **Brute-Force-Schutz:** Es wurde bisher nicht systematisch nachgewiesen, ob wiederholte fehlgeschlagene Login-Versuche begrenzt werden.
- **Umfassende Browser-E2E-Tests:** Eine vollständige automatisierte Ende-zu-Ende-Testsuite für die Authentifizierungsabläufe ist bisher nicht nachgewiesen.
- **Tiefgehende Sicherheitstests:** Systematische Prüfungen gegen verschiedene Angriffsmuster wurden noch nicht umfassend durchgeführt.

Diese Punkte stellen mögliche Ansatzpunkte für weitere Tests dar und sollten bei der Sprint-6-Planung berücksichtigt werden.

---

## 5. Testorganisation, Definition of Done & Umgang mit Befunden

### Testorganisation

- **Verantwortung:** Qualitätssicherung ist Aufgabe des gesamten Teams.
- **Testplanung:** Testfälle werden aus dem identifizierten Produktrisiko und den Qualitätsanforderungen abgeleitet.
- **Code-Review:** Produktcode und Testcode sollen vor dem Merge im Rahmen eines Pull Requests überprüft werden. Egal ob von Ki geschrieben worden oder nicht.
- **Testausführung:** Tests sollen lokal ausführbar sein und nachvollziehbare Ergebnisse liefern.
- **Dokumentation:** Testergebnisse und bekannte Einschränkungen werden nachvollziehbar festgehalten.

### Umgang mit Befunden

1. Eine Abweichung wird reproduziert und mit den Schritten, dem erwarteten Ergebnis und dem tatsächlichen Ergebnis dokumentiert.
2. Ein Defekt wird entweder behoben oder mit Begründung für einen späteren Sprint eingeplant.
3. Nach dem Überarbeiten wird der ursprüngliche Testfall erneut ausgeführt.
4. Zusätzlich werden relevante Regressionstests durchgeführt, um sicherzustellen, dass die Änderung keine bereits funktionierenden Abläufe beeinträchtigt.

---

## 7. Ausblick Sprint 6 & offene Diskussionsfragen

### Bestehende Risiken und Stabilisierung in Sprint 6

**Ziele für Sprint 6:**

- Automatisierte Integrationstests für Registrierung und Login ergänzen 
- Doppelte E-Mail-Adressen und unterschiedliche Schreibweisen gezielt testen.
- Die automatisierten Tests möglichst dauerhaft in die CI-Pipeline integrieren.
- Offene Befunde dokumentieren, priorisieren und nachtesten.

### Offene Fragen an die Runde

1. **Fehlermeldungen und Sicherheit:** Sollte bei der Registrierung ausdrücklich angezeigt werden, dass eine E-Mail-Adresse bereits existiert, oder ist eine allgemeinere Fehlermeldung sinnvoller, um Account Enumeration zu erschweren?

---

