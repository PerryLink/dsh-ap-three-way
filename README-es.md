# dsh-ap-three-way

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) | [English](README-en.md) | Español | [Português](README-pt.md) | [हिन्दी](README-hi.md)

**Conciliación tripartita local de cuentas por pagar (Factura / OC / Entrada de mercancías) para DeepSeek Harness con política de tolerancia, detección de facturas duplicadas y exportación de papeles de trabajo en Excel (hojas `Matches` y `Exceptions`).**

![dsh-ap-three-way tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,767** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ap-three-way); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-ap-three-way` concilia órdenes de compra (PO), notas de recepción de mercancías (GRN) y facturas locales (CSV o XML) completamente sin conexión. Aplica una tolerancia de precio predeterminada del 1%, marca como excepciones las cantidades que superan la GRN, admite recálculos de solo lectura con tolerancias en puntos básicos (bps) y comprobaciones de duplicados, y exporta papeles de trabajo `.xlsx` verificados con SHA-256 sin modificar los archivos de origen.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Verifica el registro:

```sh
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
```

3. Ejecuta el ejemplo incluido en el chat:

```text
Run an AP three-way match on the bundled sample invoices, POs, and GRNs, and list both matched items and exceptions.
```

![dsh-ap-three-way quickstart output](docs/assets/quickstart.png)

Para desinstalarlo, ejecuta `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Capacidades principales

- **Ingesta de CSV y XML**: Importa archivos CSV locales de facturas, PO y GRN, así como facturas XML, manteniendo los archivos de origen en modo de solo lectura.
- **Conciliación tripartita y clasificación de excepciones**: Aplica una tolerancia de precio predeterminada del 1% y marca cualquier cantidad superior a la GRN como excepción.
- **Recálculo de tolerancias en bps (solo lectura)**: `ap_tolerance_match` prueba umbrales personalizados de `price_bps`, `qty_bps`, `amount_bps` y `min_price_cents` sin modificar el estado almacenado.
- **Comprobación de duplicados y papeles de trabajo en Excel**: `ap_duplicate_check` detecta facturas duplicadas y `ap_export` genera `exports/ap-<timestamp>.xlsx` con hojas `Matches` y `Exceptions` más sumas de verificación SHA-256.

## Cómo funciona

![dsh-ap-three-way workflow diagram](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` y `ap_import_invoice_xml` ingieren los registros de origen en `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` concilia precio unitario, cantidad y totales frente a PO y GRN, separando las coincidencias limpias de las excepciones. `ap_tolerance_match` y `ap_duplicate_check` ejecutan comprobaciones de solo lectura antes de que `ap_export` genere el archivo `.xlsx` final.

## Comandos, herramientas e interfaz

| Herramienta | Riesgo | Propósito |
|---|---|---|
| `ap_import` | R1 escritura local | Importa archivos CSV locales de facturas, PO y GRN |
| `ap_import_invoice_xml` | R1 escritura local | Analiza e importa archivos XML locales de facturas |
| `ap_match` | R1 escritura local | Ejecuta la conciliación tripartita (tolerancia de precio 1% por defecto; cantidad > GRN = excepción) |
| `ap_export` | R1 escritura local | Exporta el libro Excel `Matches` / `Exceptions` con SHA-256 |
| `ap_tolerance_match` | R0 solo lectura | Recalcula resultados de conciliación con tolerancias personalizadas en bps |
| `ap_duplicate_check` | R0 solo lectura | Detecta facturas duplicadas o sospechosamente repetidas |

## Configuración

No se requieren claves de configuración de Cordis. Consulta [docs/configuration.md](docs/configuration.md) para ver todos los parámetros de herramientas y valores predeterminados de tolerancia.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Ejecución local sin conexión**: Cero solicitudes de red, cero llamadas a modelos y cero cargas de datos.
- **Aislamiento de lectura/escritura**: Los archivos CSV/XML de origen nunca se modifican; las escrituras se limitan estrictamente a `$DSH_HOME/storages/dsh-ap-three-way`.
- **Alcance**: Asiste en la elaboración de papeles de trabajo de conciliación de cuentas por pagar; no contabiliza asientos, no inicia pagos ni sustituye el criterio de auditoría profesional.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Dependencias de ejecución**: `fast-xml-parser`, `fflate`, `zod`

## Extensiones y uso avanzado

Usa `ap_tolerance_match` para modelar políticas de tolerancia más estrictas o flexibles (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) antes de exportar los papeles de trabajo finales con `ap_export`.

## Preguntas frecuentes

- **¿`dsh-ap-three-way` modifica mis archivos CSV o XML de origen?**
  No. Los archivos de origen son de solo lectura; todo el estado y las exportaciones `.xlsx` se escriben bajo `$DSH_HOME/storages/dsh-ap-three-way`.
- **¿Qué sucede si la cantidad facturada supera la cantidad de la GRN?**
  De forma predeterminada, cualquier cantidad por encima de la GRN se envía a `Exceptions` para revisión manual.
- **¿Puedo probar una tolerancia de precio diferente sin cambiar el estado guardado?**
  Sí. Ejecuta la herramienta de solo lectura `ap_tolerance_match` con valores personalizados de `price_bps` (predeterminado `100` = 1%), `qty_bps`, `amount_bps` y `min_price_cents`.

## Ecosistema e interoperabilidad

Forma parte del conjunto financiero local de PerryLink junto con `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` y `dsh-bankrec`. Consulta el catálogo completo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

- Verificación local: `pnpm run check` (ejecuta `lint`, `typecheck`, `test` y `gate:sku05`)
- Licencia: Apache-2.0 (consulta [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ap-three-way)
<!-- /automd:footer -->
