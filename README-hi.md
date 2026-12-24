# dsh-ap-three-way

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md) | हिन्दी

**DeepSeek Harness के लिए पूरी तरह ऑफ़लाइन देय खाते त्रि-पक्षीय मिलान (Invoice / PO / GRN) प्लगइन — टॉलरेंस नीति, डुप्लिकेट चालान जांच और Excel वर्कपेपर निर्यात (`Matches` और `Exceptions` शीट) के साथ।**

![dsh-ap-three-way tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,767** (2026-10-31 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ap-three-way); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-ap-three-way` स्थानीय परचेज़ ऑर्डर (PO), गुड्स रिसीप्ट नोट (GRN) और चालान (CSV या XML) का पूरी तरह ऑफ़लाइन मिलान करता है। यह डिफ़ॉल्ट 1% मूल्य टॉलरेंस लागू करता है, GRN से अधिक मात्रा को अपवाद के रूप में चिह्नित करता है, रीड-ओनली बेसिस-पॉइंट (bps) टॉलरेंस पुनर्गणना और डुप्लिकेट जांच का समर्थन करता है, और स्रोत फ़ाइलों को बदले बिना SHA-256 सत्यापित `.xlsx` वर्कपेपर निर्यात करता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. पंजीकरण सत्यापित करें:

```sh
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
```

3. चैट में बंडल किया गया नमूना चलाएँ:

```text
Run an AP three-way match on the bundled sample invoices, POs, and GRNs, and list both matched items and exceptions.
```

![dsh-ap-three-way quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए `dsh plugin --profile <profile> remove dsh-ap-three-way` चलाएँ।

## मुख्य क्षमताएँ

- **CSV और XML इनजेशन**: स्थानीय चालान, PO और GRN CSV फ़ाइलों के साथ-साथ XML चालान आयात करता है और स्रोत फ़ाइलों को रीड-ओनली रखता है।
- **त्रि-पक्षीय मिलान और अपवाद छंटनी**: डिफ़ॉल्ट 1% मूल्य टॉलरेंस लागू करता है और GRN से अधिक किसी भी मात्रा को अपवाद के रूप में चिह्नित करता है।
- **रीड-ओनली bps टॉलरेंस पुनर्गणना**: `ap_tolerance_match` संग्रहीत स्थिति को बदले बिना कस्टम `price_bps`, `qty_bps`, `amount_bps` और `min_price_cents` सीमाओं का परीक्षण करता है।
- **डुप्लिकेट जांच और Excel वर्कपेपर**: `ap_duplicate_check` डुप्लिकेट चालान का पता लगाता है और `ap_export` `Matches` तथा `Exceptions` शीट और SHA-256 चेकसम के साथ `exports/ap-<timestamp>.xlsx` बनाता है।

## यह कैसे काम करता है

![dsh-ap-three-way workflow diagram](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` और `ap_import_invoice_xml` स्रोत रिकॉर्ड को `$DSH_HOME/storages/dsh-ap-three-way` में इनजेस्ट करते हैं। `ap_match` PO और GRN के विरुद्ध इकाई मूल्य, मात्रा और कुल राशि का मिलान कर साफ मिलान और अपवादों को अलग करता है। `ap_export` द्वारा अंतिम `.xlsx` वर्कपेपर लिखने से पहले `ap_tolerance_match` और `ap_duplicate_check` रीड-ओनली जांच करते हैं।

## कमांड, टूल और UI

| टूल | जोखिम | उद्देश्य |
|---|---|---|
| `ap_import` | R1 स्थानीय लेखन | स्थानीय चालान, PO और GRN CSV फ़ाइलें आयात करता है |
| `ap_import_invoice_xml` | R1 स्थानीय लेखन | स्थानीय चालान XML फ़ाइलों को पार्स और आयात करता है |
| `ap_match` | R1 स्थानीय लेखन | त्रि-पक्षीय मिलान चलाता है (डिफ़ॉल्ट 1% मूल्य टॉलरेंस, GRN से अधिक मात्रा = अपवाद) |
| `ap_export` | R1 स्थानीय लेखन | SHA-256 के साथ `Matches` / `Exceptions` Excel वर्कपेपर निर्यात करता है |
| `ap_tolerance_match` | R0 केवल-पठन | कस्टम bps टॉलरेंस का उपयोग करके मिलान परिणाम पुनर्गणना करता है |
| `ap_duplicate_check` | R0 केवल-पठन | डुप्लिकेट या संदिग्ध रूप से दोहराए गए चालान की जांच करता है |

## कॉन्फ़िगरेशन

किसी Cordis कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है। सभी टूल पैरामीटर और डिफ़ॉल्ट टॉलरेंस के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन स्थानीय निष्पादन**: शून्य नेटवर्क अनुरोध, शून्य मॉडल कॉल और शून्य डेटा अपलोड।
- **पठन/लेखन पृथक्करण**: स्रोत CSV/XML फ़ाइलें कभी नहीं बदली जातीं; लेखन केवल `$DSH_HOME/storages/dsh-ap-three-way` तक सीमित रहता है।
- **दायरा**: AP मिलान वर्कपेपर में सहायता करता है; खाता प्रविष्टियाँ पोस्ट नहीं करता, भुगतान शुरू नहीं करता और पेशेवर ऑडिट निर्णय का स्थान नहीं लेता।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **रनटाइम निर्भरताएँ**: `fast-xml-parser`, `fflate`, `zod`

## विस्तार और उन्नत उपयोग

`ap_export` से अंतिम समीक्षा वर्कपेपर निर्यात करने से पहले सख्त या लचीली टॉलरेंस नीतियों (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) का मॉडल बनाने के लिए `ap_tolerance_match` का उपयोग करें।

## सामान्य प्रश्न

- **क्या `dsh-ap-three-way` मेरी स्रोत CSV या XML फ़ाइलों को बदलता है?**
  नहीं। स्रोत फ़ाइलें केवल-पठन रहती हैं; सभी स्थिति और `.xlsx` निर्यात `$DSH_HOME/storages/dsh-ap-three-way` के अंतर्गत लिखे जाते हैं।
- **यदि चालान मात्रा GRN मात्रा से अधिक हो तो क्या होता है?**
  डिफ़ॉल्ट रूप से, GRN से अधिक कोई भी मात्रा मैन्युअल समीक्षा के लिए `Exceptions` में भेजी जाती है।
- **क्या मैं सहेजी गई स्थिति को बदले बिना अलग मूल्य टॉलरेंस का परीक्षण कर सकता हूँ?**
  हाँ। कस्टम `price_bps` (डिफ़ॉल्ट `100` = 1%), `qty_bps`, `amount_bps` और `min_price_cents` के साथ रीड-ओनली `ap_tolerance_match` टूल चलाएँ।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

यह `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` और `dsh-bankrec` के साथ PerryLink स्थानीय वित्त सूट का हिस्सा है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

- स्थानीय सत्यापन: `pnpm run check` (`lint`, `typecheck`, `test` और `gate:sku05` चलाता है)
- लाइसेंस: Apache-2.0 ([LICENSE](LICENSE) देखें)

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ap-three-way)
<!-- /automd:footer -->
