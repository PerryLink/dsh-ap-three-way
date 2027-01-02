# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Локальный плагин трёхсторонней сверки кредиторской задолженности (Счёт / Заказ / Приёмка) для DeepSeek Harness с политикой допусков, проверкой дубликатов счетов и экспортом Excel (`Matches` и `Exceptions`).**

![Карточка результата dsh-ap-three-way](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## Обзор

`dsh-ap-three-way` выполняет трёхстороннюю сверку локальных заказов на закупку (PO), накладных приёмки (GRN) и счетов (CSV или XML) полностью офлайн. По умолчанию применяется допуск по цене 1%, превышение количества над GRN направляется в исключения, доступны моделирование допусков в базисных пунктах (bps) в режиме только чтения, проверка дубликатов и экспорт `.xlsx` с SHA-256 без изменения исходных файлов.

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Проверьте регистрацию:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Запустите встроенный пример в чате:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![Вывод быстрого старта dsh-ap-three-way](docs/assets/quickstart.png)

Для удаления выполните `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Основные возможности

- **Импорт CSV и XML**: загружает локальные CSV счетов, PO и GRN, а также XML-счета, сохраняя исходные файлы строго только для чтения.
- **Трёхсторонняя сверка и исключения**: допуск 1% по цене по умолчанию; количество выше GRN автоматически попадает в `Exceptions`.
- **Моделирование bps без записи**: `ap_tolerance_match` проверяет `price_bps`, `qty_bps`, `amount_bps` и `min_price_cents` без изменения сохранённого состояния.
- **Проверка дубликатов и Excel-отчёт**: `ap_duplicate_check` выявляет повторные счета, а `ap_export` формирует `exports/ap-<timestamp>.xlsx` с листами `Matches`, `Exceptions` и SHA-256.

## Как это работает

![Схема работы dsh-ap-three-way](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` и `ap_import_invoice_xml` сохраняют записи в `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` сверяет цену, количество и суммы с PO и GRN, разделяя совпадения и исключения; `ap_tolerance_match` и `ap_duplicate_check` работают в режиме только чтения до выгрузки `.xlsx` через `ap_export`.

## Команды, инструменты и интерфейс

| Инструмент | Риск | Назначение |
| --- | --- | --- |
| `ap_import` | R1 локальная запись | Импорт локальных CSV счетов, заказов (PO) и приёмки (GRN) |
| `ap_import_invoice_xml` | R1 локальная запись | Разбор и импорт локальных XML-счетов |
| `ap_match` | R1 локальная запись | Трёхсторонняя сверка (допуск 1% по цене, qty > GRN = исключение) |
| `ap_export` | R1 локальная запись | Экспорт Excel `Matches` / `Exceptions` с контрольной суммой SHA-256 |
| `ap_tolerance_match` | R0 только чтение | Пересчёт результатов с пользовательскими допусками в bps |
| `ap_duplicate_check` | R0 только чтение | Проверка на дублирующиеся или подозрительно повторяющиеся счета |

## Конфигурация

Дополнительные ключи Cordis не требуются. Подробные параметры и допуски по умолчанию см. в [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Границы безопасности, права и известные ограничения

- **Полностью офлайн**: нулевые сетевые запросы, вызовы моделей и загрузки данных.
- **Изоляция чтения/записи**: исходные CSV/XML не изменяются; запись ограничена `$DSH_HOME/storages/dsh-ap-three-way`.
- **Область применения**: подготовка рабочих документов по сверке AP; не создаёт проводки и не инициирует платежи.

## Совместимость

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (совместимо с режимом PTC по умолчанию `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Зависимости времени выполнения**: `fast-xml-parser`, `fflate`, `zod`

## Расширение и продвинутое использование

Используйте `ap_tolerance_match` для проверки более строгих или мягких порогов (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) перед формированием итогового файла через `ap_export`.

## FAQ

- **Изменяет ли `dsh-ap-three-way` мои исходные CSV или XML файлы?**
  Нет. Исходные файлы открываются только для чтения; состояние и `.xlsx` сохраняются в `$DSH_HOME/storages/dsh-ap-three-way`.
- **Что произойдёт, если количество в счёте превышает GRN?**
  По умолчанию такая строка направляется в `Exceptions` для ручной проверки.
- **Можно ли проверить другой ценовой допуск без изменения сохранённого состояния?**
  Да. Вызовите `ap_tolerance_match` (только чтение) с параметрами `price_bps` (по умолчанию `100` = 1%), `qty_bps`, `amount_bps` и `min_price_cents`.

## Экосистема и совместимость

Входит в локальную финансовую линейку PerryLink вместе с `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` и `dsh-bankrec`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

- Локальная проверка: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- Лицензия: Apache-2.0 (см. [LICENSE](LICENSE))
