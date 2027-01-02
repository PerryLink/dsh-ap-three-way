# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Rein lokales Kreditoren-Drei-Wege-Abgleichs-Plugin (Rechnung / Bestellung / Wareneingang) für DeepSeek Harness mit Toleranzrichtlinie, Duplikatprüfung und Excel-Arbeitspapier-Export (`Matches` und `Exceptions`).**

![dsh-ap-three-way Ergebniskarte](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## Überblick

`dsh-ap-three-way` gleicht lokale Bestellungen (PO), Wareneingangsscheine (GRN) und Rechnungen (CSV oder XML) vollständig offline ab. Standardmäßig gilt eine 1%-Preistoleranz; Mengen über dem GRN landen in den Ausnahmen. Zudem stehen schreibgeschützte Basispunkt-(bps)-Toleranzsimulationen, Duplikatprüfungen und SHA-256-gesicherte `.xlsx`-Exporte bereit, ohne Quelldateien zu verändern.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Registrierung prüfen:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Mitgeliefertes Beispiel im Chat ausführen:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way Schnellstart-Ausgabe](docs/assets/quickstart.png)

Zum Entfernen: `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Kernfunktionen

- **CSV- & XML-Import**: liest lokale Rechnungs-, PO- und GRN-CSVs sowie XML-Rechnungen ein, während Quelldateien strikt schreibgeschützt bleiben.
- **Drei-Wege-Abgleich & Ausnahmetriage**: 1%-Preistoleranz als Standard; Mengen oberhalb des GRN werden als `Exceptions` markiert.
- **Schreibgeschützte bps-Simulation**: `ap_tolerance_match` prüft `price_bps`, `qty_bps`, `amount_bps` und `min_price_cents`, ohne den gespeicherten Zustand zu ändern.
- **Duplikatprüfung & Excel-Arbeitspapier**: `ap_duplicate_check` erkennt doppelte Rechnungen und `ap_export` erstellt `exports/ap-<timestamp>.xlsx` mit `Matches`, `Exceptions` und SHA-256.

## Funktionsweise

![dsh-ap-three-way Ablaufdiagramm](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` und `ap_import_invoice_xml` legen die Quelldaten in `$DSH_HOME/storages/dsh-ap-three-way` ab. `ap_match` prüft Stückpreis, Menge und Betrag gegen PO und GRN und trennt Treffer von Ausnahmen; `ap_tolerance_match` und `ap_duplicate_check` laufen rein lesend vor dem abschließenden `.xlsx`-Export über `ap_export`.

## Befehle, Werkzeuge & Oberfläche

| Werkzeug | Risiko | Zweck |
| --- | --- | --- |
| `ap_import` | R1 lokal schreibend | Importiert lokale Rechnungs-, PO- und GRN-CSVs |
| `ap_import_invoice_xml` | R1 lokal schreibend | Parst und importiert lokale XML-Rechnungen |
| `ap_match` | R1 lokal schreibend | Führt Drei-Wege-Abgleich aus (1% Preistoleranz, Menge > GRN = Ausnahme) |
| `ap_export` | R1 lokal schreibend | Exportiert `Matches`/`Exceptions`-Excel-Arbeitspapier mit SHA-256 |
| `ap_tolerance_match` | R0 nur lesen | Simuliert Abgleichsergebnisse mit benutzerdefinierten bps-Toleranzen |
| `ap_duplicate_check` | R0 nur lesen | Prüft auf doppelte oder verdächtig wiederholte Rechnungen |

## Konfiguration

Keine zusätzlichen Cordis-Konfigurationsschlüssel erforderlich. Details zu Parametern und Standardtoleranzen siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Lokale Offline-Ausführung**: keine Netzwerkanfragen, keine Modellaufrufe, keine Daten-Uploads.
- **Lese-/Schreibisolation**: Quell-CSV/XML-Dateien bleiben unverändert; Schreibvorgänge erfolgen ausschließlich in `$DSH_HOME/storages/dsh-ap-three-way`.
- **Einsatzbereich**: unterstützt die Vorbereitung von Kreditoren-Arbeitspapieren; bucht keine Belege und löst keine Zahlungen aus.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Laufzeitabhängigkeiten**: `fast-xml-parser`, `fflate`, `zod`

## Erweiterungen & fortgeschrittene Nutzung

Nutzen Sie `ap_tolerance_match`, um strengere oder lockerere Schwellenwerte (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) zu testen, bevor Sie das endgültige Arbeitspapier mit `ap_export` erzeugen.

## FAQ

- **Verändert `dsh-ap-three-way` meine originalen CSV- oder XML-Dateien?**
  Nein. Quelldateien werden nur gelesen; Zustand und `.xlsx`-Exporte landen in `$DSH_HOME/storages/dsh-ap-three-way`.
- **Was passiert, wenn die berechnete Menge den Wareneingang (GRN) übersteigt?**
  Standardmäßig wird die Position direkt in `Exceptions` zur manuellen Prüfung eingereiht.
- **Kann ich eine andere Preistoleranz testen, ohne den Zustand zu verändern?**
  Ja. Rufen Sie das schreibgeschützte `ap_tolerance_match` mit `price_bps` (Standard `100` = 1%), `qty_bps`, `amount_bps` und `min_price_cents` auf.

## Ökosystem & Interoperabilität

Teil der lokalen PerryLink-Finanzsuite neben `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` und `dsh-bankrec`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

- Lokale Prüfung: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- Lizenz: Apache-2.0 (siehe [LICENSE](LICENSE))
