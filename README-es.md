# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de cotejo a tres bandas de cuentas por pagar (Factura / Pedido / Albarán) para DeepSeek Harness, con política de tolerancia, control de facturas duplicadas y exportación a Excel (`Matches` y `Exceptions`).**

![Tarjeta de resultado dsh-ap-three-way](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## Descripción general

`dsh-ap-three-way` concilia localmente órdenes de compra (PO), notas de recepción (GRN) y facturas (CSV o XML) sin conexión. Aplica una tolerancia de precio predeterminada del 1%, envía a excepciones cualquier cantidad superior al GRN, ofrece simulación de tolerancia en puntos básicos (bps) en solo lectura y detección de duplicados, y exporta papeles de trabajo `.xlsx` verificados con SHA-256 sin modificar archivos fuente.

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Verifica el registro:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Ejecuta la muestra incluida en el chat:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![Salida de inicio rápido dsh-ap-three-way](docs/assets/quickstart.png)

Para desinstalar, ejecuta `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Capacidades principales

- **Importación CSV y XML**: ingesta CSV locales de facturas, PO y GRN así como facturas XML manteniendo los archivos originales intactos.
- **Cotejo a tres bandas y excepciones**: tolerancia predeterminada del 1% en precio unitario; las cantidades sobre el GRN pasan a `Exceptions`.
- **Simulación bps en solo lectura**: `ap_tolerance_match` prueba `price_bps`, `qty_bps`, `amount_bps` y `min_price_cents` sin alterar el estado guardado.
- **Duplicados y papel de trabajo Excel**: `ap_duplicate_check` detecta facturas repetidas y `ap_export` genera `exports/ap-<timestamp>.xlsx` con `Matches`, `Exceptions` y SHA-256.

## Cómo funciona

![Diagrama de flujo dsh-ap-three-way](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` y `ap_import_invoice_xml` guardan los registros en `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` contrasta precio, cantidad e importe frente a PO y GRN separando conformes y excepciones; `ap_tolerance_match` y `ap_duplicate_check` actúan en solo lectura antes de exportar el `.xlsx` con `ap_export`.

## Comandos, herramientas e interfaz

| Herramienta | Riesgo | Propósito |
| --- | --- | --- |
| `ap_import` | R1 escritura local | Importa archivos CSV locales de factura, PO y GRN |
| `ap_import_invoice_xml` | R1 escritura local | Analiza e importa facturas XML locales |
| `ap_match` | R1 escritura local | Ejecuta cotejo a tres bandas (1% tolerancia precio, qty > GRN = excepción) |
| `ap_export` | R1 escritura local | Exporta libro Excel `Matches` / `Exceptions` con SHA-256 |
| `ap_tolerance_match` | R0 solo lectura | Recalcula resultados con tolerancias personalizadas en bps |
| `ap_duplicate_check` | R0 solo lectura | Verifica facturas duplicadas o sospechosamente repetidas |

## Configuración

No requiere claves de configuración Cordis. Consulta [docs/configuration.md](docs/configuration.md) para parámetros y valores predeterminados.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Ejecución local sin conexión**: cero solicitudes de red, cero llamadas a modelos y cero cargas de datos.
- **Aislamiento de lectura/escritura**: los archivos CSV/XML fuente son de solo lectura; las escrituras se limitan a `$DSH_HOME/storages/dsh-ap-three-way`.
- **Alcance**: apoya la preparación de papeles de trabajo de cuentas por pagar; no contabiliza asientos ni ejecuta pagos.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Dependencias en tiempo de ejecución**: `fast-xml-parser`, `fflate`, `zod`

## Extensiones y uso avanzado

Usa `ap_tolerance_match` para modelar políticas más estrictas o flexibles (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) antes de generar el archivo final con `ap_export`.

## FAQ

- **¿`dsh-ap-three-way` modifica mis archivos CSV o XML originales?**
  No. Los archivos de entrada son de solo lectura; el estado y las exportaciones `.xlsx` se escriben en `$DSH_HOME/storages/dsh-ap-three-way`.
- **¿Qué ocurre si la cantidad facturada supera el albarán (GRN)?**
  Por defecto se dirige directamente a `Exceptions` para revisión manual.
- **¿Puedo probar otra tolerancia de precio sin alterar los datos guardados?**
  Sí. Ejecuta `ap_tolerance_match` en solo lectura con `price_bps` (predeterminado `100` = 1%), `qty_bps`, `amount_bps` y `min_price_cents`.

## Ecosistema e interoperabilidad

Parte de la suite financiera local PerryLink junto a `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` y `dsh-bankrec`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

- Verificación local: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- Licencia: Apache-2.0 (ver [LICENSE](LICENSE))
