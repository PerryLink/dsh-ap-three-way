# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए स्थानीय-मात्र देय खाते तीन-तरफ़ा मिलान (इनवॉइस / PO / GRN) प्लगइन: टॉलरेंस नीति, डुप्लिकेट इनवॉइस जांच और `Matches`/`Exceptions` शीट सहित Excel वर्कपेपर निर्यात के साथ।**

![dsh-ap-three-way टूल परिणाम कार्ड](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## परिचय

`dsh-ap-three-way` स्थानीय क्रय आदेश (PO), माल प्राप्ति नोट (GRN) और इनवॉइस (CSV या XML) का पूरी तरह ऑफ़लाइन तीन-तरफ़ा मिलान करता है। यह डिफ़ॉल्ट 1% मूल्य टॉलरेंस लागू करता है, GRN से अधिक मात्रा को अपवाद मानता है, केवल-पठन बेसिस-पॉइंट (bps) टॉलरेंस गणना और डुप्लिकेट जांच प्रदान करता है, तथा SHA-256 सत्यापित `.xlsx` वर्कपेपर निर्यात करता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. पंजीकरण सत्यापित करें:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. चैट में अंतर्निहित नमूना चलाएं:

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![dsh-ap-three-way क्विकस्टार्ट आउटपुट](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए `dsh plugin --profile <profile> remove dsh-ap-three-way` चलाएं।

## मुख्य क्षमताएं

- **CSV और XML आयात**: मूल फ़ाइलों को बदले बिना स्थानीय इनवॉइस/PO/GRN CSV तथा XML इनवॉइस आयात करता है।
- **तीन-तरफ़ा मिलान और अपवाद छंटाई**: डिफ़ॉल्ट 1% मूल्य टॉलरेंस लागू करता है और GRN से अधिक मात्रा को `Exceptions` में भेजता है।
- **केवल-पठन bps टॉलरेंस गणना**: `ap_tolerance_match` सहेजी गई स्थिति बदले बिना `price_bps`, `qty_bps`, `amount_bps` और `min_price_cents` का परीक्षण करता है।
- **डुप्लिकेट जांच और Excel वर्कपेपर**: `ap_duplicate_check` डुप्लिकेट इनवॉइस पहचानता है और `ap_export` SHA-256 के साथ `Matches`/`Exceptions` `.xlsx` बनाता है।

## कार्यप्रणाली

![dsh-ap-three-way कार्यप्रवाह आरेख](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` और `ap_import_invoice_xml` रिकॉर्ड को `$DSH_HOME/storages/dsh-ap-three-way` में सहेजते हैं। `ap_match` इकाई मूल्य, मात्रा और कुल राशि का PO व GRN से मिलान कर पास और अपवाद अलग करता है; `ap_tolerance_match` व `ap_duplicate_check` केवल-पठन जांच करते हैं और `ap_export` अंतिम `.xlsx` वर्कपेपर लिखता है।

## कमांड, टूल और UI

| टूल | जोखिम | उद्देश्य |
| --- | --- | --- |
| `ap_import` | R1 स्थानीय लेखन | स्थानीय इनवॉइस, PO और GRN CSV फ़ाइलें आयात करता है |
| `ap_import_invoice_xml` | R1 स्थानीय लेखन | स्थानीय इनवॉइस XML को पार्स व आयात करता है |
| `ap_match` | R1 स्थानीय लेखन | तीन-तरफ़ा मिलान चलाता है (डिफ़ॉल्ट 1% मूल्य टॉलरेंस, मात्रा > GRN = अपवाद) |
| `ap_export` | R1 स्थानीय लेखन | `Matches` / `Exceptions` और SHA-256 सहित Excel वर्कपेपर निर्यात करता है |
| `ap_tolerance_match` | R0 केवल-पठन | कस्टम bps टॉलरेंस के साथ मिलान परिणामों की पुनः गणना करता है |
| `ap_duplicate_check` | R0 केवल-पठन | डुप्लिकेट या संदिग्ध दोहराए गए इनवॉइस की जांच करता है |

## कॉन्फ़िगरेशन

किसी अतिरिक्त Cordis कॉन्फ़िग कुंजी की आवश्यकता नहीं है। पूर्ण पैरामीटर और डिफ़ॉल्ट टॉलरेंस के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **पूरी तरह ऑफ़लाइन**: शून्य नेटवर्क अनुरोध, शून्य मॉडल कॉल और शून्य डेटा अपलोड।
- **पठन/लेखन अलगाव**: स्रोत CSV/XML फ़ाइलें अपरिवर्तित रहती हैं; सभी लेखन `$DSH_HOME/storages/dsh-ap-three-way` तक सीमित हैं।
- **कार्यक्षेत्र**: AP मिलान वर्कपेपर की तैयारी में सहायता करता है; स्वचालित पोस्टिंग, भुगतान या ऑडिट निर्णय का विकल्प नहीं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **रनटाइम निर्भरताएं**: `fast-xml-parser`, `fflate`, `zod`

## विस्तार और उन्नत उपयोग

`ap_export` से अंतिम वर्कपेपर निर्यात करने से पहले विभिन्न टॉलरेंस नीतियों (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) का परीक्षण करने के लिए `ap_tolerance_match` का उपयोग करें।

## FAQ

- **क्या `dsh-ap-three-way` मेरी मूल CSV या XML फ़ाइलों को बदलता है?**
  नहीं। स्रोत फ़ाइलें केवल-पठन हैं; सभी स्थिति और `.xlsx` निर्यात `$DSH_HOME/storages/dsh-ap-three-way` में लिखे जाते हैं।
- **यदि इनवॉइस मात्रा GRN मात्रा से अधिक हो तो क्या होगा?**
  डिफ़ॉल्ट रूप से ऐसी मात्रा को मैनुअल समीक्षा के लिए `Exceptions` में भेजा जाता है।
- **क्या मैं सहेजी गई स्थिति बदले बिना अलग मूल्य टॉलरेंस आज़मा सकता हूं?**
  हां। कस्टम `price_bps` (डिफ़ॉल्ट `100` = 1%), `qty_bps`, `amount_bps` और `min_price_cents` के साथ केवल-पठन `ap_tolerance_match` चलाएं।

## इकोसिस्टम और अंतर-संचालनीयता

PerryLink स्थानीय वित्त सुइट का हिस्सा, `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` और `dsh-bankrec` के साथ संगत। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

- स्थानीय सत्यापन: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE))
