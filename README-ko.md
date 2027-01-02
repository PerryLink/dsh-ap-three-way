# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 순수 로컬 매입채무 3자 대사(송장 / 발주서 / 입고증) 플러그인: 허용 오차 정책, 중복 송장 검사, `Matches`/`Exceptions` 시트 포함 Excel 조서 내보내기를 지원합니다.**

![dsh-ap-three-way 도구 결과 카드](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## 개요

`dsh-ap-three-way`는 로컬 발주서(PO), 입고증(GRN), 송장(CSV 또는 XML)을 완전 오프라인으로 3자 대사합니다. 기본 1% 단가 허용 오차를 적용하며 입고 수량 초과 항목은 예외로 분류하고, 읽기 전용 bps 허용 오차 시뮬레이션과 중복 송장 검사 후 SHA-256 검증이 포함된 `.xlsx` 조서를 내보냅니다.

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. 등록 확인:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. 대화에서 샘플 프롬프트 실행:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way 퀵스타트 출력](docs/assets/quickstart.png)

제거하려면 `dsh plugin --profile <profile> remove dsh-ap-three-way`를 실행하세요.

## 핵심 기능

- **CSV 및 XML 이중 가져오기**: 원본 파일을 변경하지 않고 로컬 송장/PO/GRN CSV와 송장 XML을 가져옵니다.
- **3자 대사 및 예외 분류**: 기본 1% 단가 허용 오차를 적용하고 GRN 초과 수량은 자동으로 `Exceptions`로 분류합니다.
- **읽기 전용 bps 허용 오차 시뮬레이션**: `ap_tolerance_match`로 저장 상태를 바꾸지 않고 `price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`를 시험할 수 있습니다.
- **중복 송장 검사 및 Excel 조서**: `ap_duplicate_check`로 중복 위험을 탐지하고 `ap_export`로 `Matches`/`Exceptions` 시트와 SHA-256이 포함된 `.xlsx`를 생성합니다.

## 동작 원리

![dsh-ap-three-way 워크플로 다이어그램](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` 또는 `ap_import_invoice_xml`이 원본 레코드를 `$DSH_HOME/storages/dsh-ap-three-way`에 저장하면 `ap_match`가 PO 및 GRN 기준으로 단가·수량·금액을 대조하여 통과와 예외를 구분합니다. `ap_tolerance_match`와 `ap_duplicate_check`는 읽기 전용 검증을 수행하고 `ap_export`가 `exports/ap-<timestamp>.xlsx`를 생성합니다.

## 명령, 도구 및 UI

| 도구명 | 위험 등급 | 용도 |
| --- | --- | --- |
| `ap_import` | R1 로컬 쓰기 | 로컬 송장, 발주서(PO), 입고증(GRN) CSV 가져오기 |
| `ap_import_invoice_xml` | R1 로컬 쓰기 | 로컬 송장 XML 파싱 및 가져오기 |
| `ap_match` | R1 로컬 쓰기 | 3자 대사 실행(기본 1% 단가 오차, GRN 초과 수량은 예외) |
| `ap_export` | R1 로컬 쓰기 | `Matches` / `Exceptions` 시트와 SHA-256 포함 Excel 조서 내보내기 |
| `ap_tolerance_match` | R0 읽기 전용 | 사용자 정의 bps 허용 오차로 대사 결과 시뮬레이션 |
| `ap_duplicate_check` | R0 읽기 전용 | 중복 또는 중복 의심 송장 검사 |

## 설정

추가 Cordis Config 키가 필요하지 않습니다. 전체 파라미터와 기본 허용 오차는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## 보안 경계, 권한 및 알려진 제한

- **완전 로컬 오프라인**: 네트워크 요청, 모델 호출, 데이터 업로드가 전혀 없습니다.
- **읽기/쓰기 격리**: 원본 CSV/XML은 읽기 전용이며 모든 상태와 출력은 `$DSH_HOME/storages/dsh-ap-three-way`에만 기록됩니다.
- **사용 범위**: 매입채무 대사 조서 작성 보조용이며 자동 전기, 지급 실행 또는 감사 판단을 대체하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **런타임 의존성**: `fast-xml-parser`, `fflate`, `zod`

## 확장 및 고급 사용

`ap_export`로 최종 조서를 내보내기 전에 `ap_tolerance_match`로 다양한 `price_bps`(예: `50`, `200`) 및 `min_price_cents` 임계값을 시뮬레이션해 예외 범위를 확인할 수 있습니다.

## FAQ

- **원본 송장이나 발주서 파일이 수정되나요?**
  아니요. 모든 입력 파일은 읽기 전용이며 상태와 `.xlsx` 출력은 `$DSH_HOME/storages/dsh-ap-three-way`에 저장됩니다.
- **송장 수량이 입고증(GRN) 수량보다 크면 어떻게 되나요?**
  기본 규칙에 따라 즉시 `Exceptions` 목록으로 분류됩니다.
- **저장된 결과를 바꾸지 않고 가격 허용 오차를 테스트할 수 있나요?**
  네. 읽기 전용 `ap_tolerance_match`에 `price_bps`(기본 `100` = 1%), `qty_bps`, `amount_bps`, `min_price_cents`를 전달하면 됩니다.

## 생태계 및 상호운용성

PerryLink 로컬 재무 대사 제품군에 속하며 `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger`, `dsh-bankrec`와 함께 동작합니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

- 로컬 검증: `pnpm run check`(`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- 라이선스: Apache-2.0([LICENSE](LICENSE))
