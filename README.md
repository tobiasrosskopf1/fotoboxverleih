# Fotoboxverleih Roßkopf

Die Seiteninhalte liegen in `_src/*.html`. Navigation, Fußzeile, Kontaktdaten, Metadaten und strukturierte Angebote stehen in `_src/build.py`. Bei Preisänderungen auch die Angebote dort prüfen. Gemeinsame Gestaltung und Verhalten liegen in `site.css` und `site.js`.

Nach Änderungen im Projektverzeichnis `python3 _src/build.py` ausführen und die erzeugten HTML-Dateien und sitemap.xml mit einchecken. Python benötigt keine Zusatzpakete. Die Weiterleitung eventmodule-mieten.html bleibt separat. Das alte ZIP im Repository ist kein aktueller Stand.

Mit `python3 -m http.server 3000 --bind 127.0.0.1` lokal prüfen. Das Kontaktformular sendet auch lokal an Formspree. GitHub Pages veröffentlicht beim Push auf angebot-aktualisierung-dez-2026 (Stand Dezember 2026).
