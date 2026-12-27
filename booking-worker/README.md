# Buchungen ohne Datenbank – kostenlose erste Ausbaustufe

Diese Ergänzung lässt die bestehende GitHub-Pages-Website und deren unverbindliches Anfrageformular unverändert. Eine zusätzliche Cloudflare-Workers-Seite enthält einen passwortgeschützten Angebotseditor und die persönliche Buchungsseite. Resend versendet eine Bestätigung an den Kunden mit BCC an info@fotoboxverleih-rosskopf.de. Es gibt keine D1-, KV-, Durable-Objects- oder sonstige Datenbankbindung.

## Status

Der Admin-Zugang zum bereitgestellten Worker wurde vom Nutzer erfolgreich getestet; die drei Secrets sind nach Nutzerangabe hinterlegt. Die bestehenden AGB sind noch nicht rechtlich geprüft. Deshalb bleibt `BOOKING_ENABLED=false`, während `TEST_MODE=true` ausschließlich unverbindliche Tests an `OWNER_EMAIL` erlaubt. Noch kein echter E-Mail-Versand vom Nutzer bestätigt.

## Aktueller Testbetrieb

- Unter `/admin` nur Beispieldaten verwenden; die E-Mail-Adresse ist auf `info@fotoboxverleih-rosskopf.de` festgelegt und serverseitig auf `OWNER_EMAIL` beschränkt.
- Testlink erstellen und selbst öffnen. Die Seite zeigt „TESTMODUS – KEINE BUCHUNG“ und den Button „Unverbindlichen Test senden“.
- Der Versand geht nur an das eigene Postfach, ohne Kundenempfänger oder BCC-Duplikat. Betreff und Inhalt kennzeichnen den Test, ein Vertragsanhang wird nicht versandt.
- Testlinks können nicht im Live-Modus angenommen werden; ebenso sind Live-Links im Testmodus gesperrt.
- Späterer Live-Betrieb benötigt ausdrücklich `TEST_MODE=false` und `BOOKING_ENABLED=true` sowie die unten beschriebene Prüfung und Vervollständigung der Vertragsunterlagen.

Für Cloudflare Workers Builds: Production branch `booking/cloudflare-resend-ohne-datenbank`, Root directory `booking-worker`, Build command leer, Deploy command `npx wrangler@4 deploy`. Änderungen auf diesem Branch lösen nach korrekt gespeicherter Git-Verknüpfung einen neuen Build aus.

## Kostenrahmen

- Cloudflare **Workers Free** nutzen, keinen Workers-Paid-Tarif buchen. Kostenloser workers.dev-Hostname genügt; weder Domainumzug noch neue Domain erforderlich.
- Resend **Free** nutzen, keine kostenpflichtigen Extras, kein Upgrade und keine automatischen Mehrverbrauchskosten aktivieren.
- Kostenlose Nutzung gilt innerhalb der jeweils aktuellen Freigrenzen. Bei ausgeschöpften Grenzen kann die Funktion ausfallen. Sie soll dann nicht automatisch kostenpflichtig weiterlaufen.
- Bestehende Domain- und Postfachkosten bleiben bestehen. Die Anwendung benötigt keinen zusätzlichen kostenpflichtigen Dienst.
- Offizielle Angaben: https://developers.cloudflare.com/workers/platform/pricing/ und https://resend.com/pricing

## Einrichtung in Reihenfolge

1. Eigenes Konto auf https://dash.cloudflare.com/sign-up erstellen und E-Mail bestätigen. Workers Free verwenden. Die Domain muss dafür nicht zu Cloudflare umziehen.
2. Eigenes Konto auf https://resend.com/signup erstellen und Free verwenden.
3. In Resend die eigene Domain `fotoboxverleih-rosskopf.de` hinzufügen und die dort angezeigten DNS-Einträge beim bisherigen Domainanbieter eintragen. SPF/DKIM nach Resends Vorgaben setzen, keine zweite SPF-Regel für denselben Namen anlegen. Bestehende MX-Einträge für den normalen Posteingang nicht ersetzen. Resend muss zum Versenden eingerichtet werden, nicht als Ersatz für das bestehende Postfach. Wenn für bestehende DNS-Einträge ein Konflikt angezeigt wird, vor Änderung prüfen. Offizielle Anleitung: https://resend.com/docs/dashboard/domains/introduction
4. Nach erfolgreicher Verifizierung in Resend einen API-Schlüssel mit minimal benötigten Senderechten für diese Domain erstellen. Schlüssel ausschließlich als Cloudflare-Secret hinterlegen, niemals in Chat, GitHub-Dateien oder Browser-JavaScript.
5. In diesem Verzeichnis über das lokale Terminal mit Wrangler anmelden: `npx wrangler@4 login`.
6. Zwei getrennte zufällige Werte mit jeweils 32 Zufallsbytes erstellen, z. B. lokal mit `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Einen als `OFFER_KEY`, einen anderen als `ADMIN_PASSWORD` im Passwortmanager sichern.
7. Mit `npx wrangler@4 secret put OFFER_KEY`, `npx wrangler@4 secret put ADMIN_PASSWORD` und `npx wrangler@4 secret put RESEND_API_KEY` die Werte einzeln eingeben. Falls Wrangler beim ersten Einrichten nach einem neuen Worker fragt, zuerst mit Schritt 8 den deaktivierten Worker anlegen und anschließend die Secrets setzen.
8. Mit `npx wrangler@4 deploy` bereitstellen. `BOOKING_ENABLED` bleibt zunächst `false`; Angebote und Buchungen sind gesperrt.
9. Rechtliche und betriebliche Freigabepunkte unten abarbeiten; dann `BOOKING_ENABLED` in wrangler.jsonc auf `true` setzen und erneut bereitstellen.
10. `/admin` unter dem ausgegebenen workers.dev-Host öffnen. Benutzername: `admin`; Passwort: der selbst erzeugte Wert. Einen Test mit eigener Kundenadresse durchführen. Bestätigung einschließlich BCC und Anhang, Spamordner, Inhalt und Preis prüfen. Anschließend erst echte Angebote erstellen.

Eine spätere Subdomain wie `buchung.fotoboxverleih-rosskopf.de` ist optional und für diese erste Version nicht notwendig. Keine DNS-Umstellung der bestehenden Website ist Bestandteil dieser Änderung.

## Nutzung

1. Anfrage wie bisher erhalten und Termin, Geräte und Zubehör selbst prüfen.
2. Bestand für die Angebotsfrist manuell vormerken. Ein Angebot ist verbindlich und 24 Stunden gültig; deshalb kein anderes Angebot für dieselben verfügbaren Geräte im selben Zeitraum ausgeben.
3. Unter `/admin` vollständige Kundendaten, Paket, sämtliche Extras, Druckumfang, eventuelle Mehrverbrauchspreise, Gesamtpreis einschließlich Fahrtkosten, Mietzeit, Lieferung/Abholung, Zahlungsweise und Fälligkeit eintragen.
4. Link kopieren und per WhatsApp oder E-Mail an genau diesen Kunden senden. Er ist ein vertraulicher Zugang und soll nicht weitergegeben werden. Die Anwendung versendet das Angebot nicht selbst.
5. Kunde liest Angebot und eingeblendete Vertragsbedingungen, stimmt zu und klickt auf „Zahlungspflichtig bestellen“. Nach der beschriebenen Vertragslogik nimmt er damit das verbindliche Angebot an; die E-Mail dokumentiert den Vertrag, sie ist keine zusätzliche Annahme durch den Vermieter.
6. Bestätigung mit Vertragsinhalt und unveränderlichem AGB-Textanhang im eigenen Postfach archivieren und Termin manuell fest buchen. Resend ist ein Versanddienst und kein dauerhaftes Vertragsarchiv.

## Rechtliche und datenschutzbezogene Freigabepunkte

- `terms.mjs` enthält ausschließlich einen Textauszug der bestehenden AGB aus `rechtliches.html`, abgerufen am 27.12.2026. Dieser Auszug ist kein neu geprüfter Vertrag und keine vollständige Widerrufsbelehrung.
- Bestehende AGB, Vertragsschluss durch Annahme eines verbindlichen Angebots, Zahlungsregeln, Stornoregeln und die konkrete Einordnung des Widerrufsrechts prüfen und erforderliche Verbraucherinformationen ergänzen. Die bestehende allgemeine Beschreibung des Widerrufsrechts allein genügt nicht zwingend für jeden konkreten Vertrag.
- In `terms.mjs` müssen vor Freischaltung die tatsächlich geltenden, vollständigen Verbraucherinformationen stehen: je nach Ergebnis insbesondere zutreffende Information über das Nichtbestehen des Widerrufsrechts oder vollständige Widerrufsbelehrung mit Musterformular. Keine pauschale Verzichtscheckbox verwenden.
- Anbieteranschrift, Telefonnummer und Kleinunternehmerstatus im Template anhand der tatsächlichen aktuellen Angaben bestätigen.
- Auftragsverarbeitung, Unterauftragnehmer und gegebenenfalls Drittlandtransfers mit Cloudflare und Resend prüfen und erforderliche Vereinbarungen abschließen. Datenschutzhinweise auf der bestehenden Website für die Buchungsabwicklung ergänzen: Anbieter, Datenkategorien, Vertragszweck, Rechtsgrundlage, Empfänger, Speicher- bzw. Löschfristen und Übermittlungen zutreffend nennen. Keine pauschale Einwilligung in die erforderliche Vertragsabwicklung verlangen.
- Der verschlüsselte Link enthält personenbezogene Angebotsdaten. Cloudflare verarbeitet bei der Abwicklung die entschlüsselten Daten; Resend und beide E-Mail-Postfächer verarbeiten die Bestätigung. „Ohne Datenbank“ bedeutet deshalb nicht „ohne Speicherung personenbezogener Daten“.
- Änderungen an TERMS oder TERMS_VERSION machen bisherige Links ungültig. Rechtsversionen nicht während offener Angebote wechseln; alternativ neue Angebote ausstellen.

## Technische Grenzen dieser bewusst zustandslosen Version

- Keine automatische Prüfung oder Sperre verfügbarer Geräte, kein Kundenkonto, kein Buchungskalender, keine Rechnung und keine Onlinezahlung.
- Kein einzelnes serverseitiges Widerrufen eines Links. Bereits versandte Angebote bleiben innerhalb ihrer Gültigkeit annehmbar. Ein Wechsel des OFFER_KEY macht sämtliche offenen Links ungültig und ersetzt keine rechtliche Rücknahme bereits zugegangener Angebote.
- Verschlüsselte, authentisierte Angebote mit Web Crypto AES-GCM; API-Schlüssel und Preise kommen niemals aus einem ungesicherten öffentlichen Formular. Preise werden im Adminbereich eingegeben und anschließend gegen Veränderung geschützt.
- Links bleiben höchstens 24 Stunden gültig. Resend-Idempotenzschlüssel und identische Nachrichten unterdrücken erneuten Versand bei wiederholter Annahme innerhalb von 24 Stunden. Keine dauerhafte serverseitige Statusanzeige „bereits gebucht“; eine spätere Erweiterung der Angebotsfrist über 24 Stunden benötigt einen gespeicherten Annahmestatus.
- Keine dauerhafte Annahmeprotokollierung außerhalb der E-Mails und Versanddienstinformationen. BCC-E-Mails mit Originalkopfzeilen archivieren. Bei höheren Nachweisanforderungen ist gespeicherte Protokollierung erforderlich.
- Ein erfolgreicher API-Aufruf bestätigt die Annahme durch den Versanddienst, nicht die tatsächliche Zustellung. Bounces im Resend-Dashboard kontrollieren. Bei Zeitüberschreitung kann der Versand bereits erfolgt sein; daher anhand derselben Angebotsnummer prüfen, kein neues Angebot als unbedachten Ersatz erzeugen.
- Keine Wiederholungswarteschlange bei Ausfall. Die UI verspricht bei Versandfehlern keine erfolgreiche Bestätigung. Die Frage des bereits erklärten Vertragsschlusses hängt nicht allein vom E-Mail-Erfolg ab.
- Passwortschutz über HTTPS/HTTP Basic. Starke zufällige Passwörter nutzen. Nach der Nutzung Browser schließen bzw. privates Fenster verwenden; kein eigener Logout-Mechanismus. Bei Bedarf zusätzlichen Cloudflare-Zugriffsschutz und Rate Limiting im eigenen Konto konfigurieren, ohne kostenpflichtige Optionen zu aktivieren.
- Keine eigenen Request-/PII-Logs; Infrastruktur kann dennoch technische Verbindungsdaten verarbeiten.

## Prüfung

`node --test worker.test.mjs` prüft verschlüsselte Angebote, Manipulation/Frist, Admin-Authentisierung, Origin-Schutz, Eingabeprüfung, standardmäßige Sperre, Zustimmung, Empfänger, deterministischen Versand und Versandfehler. Keine echten E-Mails werden dabei verschickt.

Die echten Free-Tarif-Laufzeitgrenzen, den Domainversand und die mobile Darstellung nach Deployment zusätzlich mit eigenen Daten prüfen. Lokale Tests ersetzen diesen noch ausstehenden Ende-zu-Ende-Test nicht.
