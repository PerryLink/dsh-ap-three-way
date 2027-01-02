# dsh-ap-three-way

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de rapprochement tripartite fournisseurs (Facture / Bon de commande / Bon de réception) pour DeepSeek Harness, avec politique de tolérance, contrôle des doublons et export Excel (`Matches` et `Exceptions`).**

![Carte résultat dsh-ap-three-way](docs/assets/dsh-ap-three-way-tool-card-2026-12-13.png)

## Présentation

`dsh-ap-three-way` rapproche localement bons de commande (PO), bons de réception (GRN) et factures (CSV ou XML) entièrement hors ligne. Il applique par défaut une tolérance de prix de 1 %, classe en exception toute quantité dépassant le GRN, propose une simulation en points de base (bps) en lecture seule et un contrôle des doublons, puis exporte un classeur `.xlsx` vérifié par SHA-256 sans modifier les fichiers sources.

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <profile> add dsh-ap-three-way
```

2. Vérifiez l'enregistrement :

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ap-three-way
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ap-three-way
```

3. Lancez l'exemple intégré dans le chat :

```text
帮我用自带样例做一次发票、采购单、收货单三单匹配，把能过的和例外分别列出来。
```

![Sortie démarrage rapide dsh-ap-three-way](docs/assets/quickstart.png)

Pour désinstaller : `dsh plugin --profile <profile> remove dsh-ap-three-way`.

## Fonctionnalités clés

- **Importation CSV et XML** : importe les CSV locaux de factures, PO et GRN ainsi que les factures XML en lecture seule sur les sources.
- **Rapprochement tripartite et exceptions** : tolérance de 1 % par défaut sur le prix unitaire et mise en `Exceptions` de tout dépassement de quantité GRN.
- **Simulation bps en lecture seule** : `ap_tolerance_match` teste `price_bps`, `qty_bps`, `amount_bps` et `min_price_cents` sans modifier l'état enregistré.
- **Contrôle des doublons et export Excel** : `ap_duplicate_check` repère les factures en double et `ap_export` produit `exports/ap-<timestamp>.xlsx` avec `Matches`, `Exceptions` et SHA-256.

## Fonctionnement

![Schéma de flux dsh-ap-three-way](docs/assets/dsh-ap-three-way-flow-light.svg)

`ap_import` et `ap_import_invoice_xml` stockent les données dans `$DSH_HOME/storages/dsh-ap-three-way`. `ap_match` compare prix, quantités et montants aux PO/GRN pour séparer conformes et exceptions ; `ap_tolerance_match` et `ap_duplicate_check` s'exécutent en lecture seule avant l'export `.xlsx` par `ap_export`.

## Commandes, outils et interface

| Outil | Risque | Rôle |
| --- | --- | --- |
| `ap_import` | R1 écriture locale | Importe les CSV locaux de factures, PO et GRN |
| `ap_import_invoice_xml` | R1 écriture locale | Analyse et importe les factures XML locales |
| `ap_match` | R1 écriture locale | Lance le rapprochement tripartite (tolérance prix 1 %, qté > GRN = exception) |
| `ap_export` | R1 écriture locale | Exporte le classeur Excel `Matches` / `Exceptions` avec SHA-256 |
| `ap_tolerance_match` | R0 lecture seule | Recalcule les résultats avec des tolérances bps personnalisées |
| `ap_duplicate_check` | R0 lecture seule | Contrôle les factures en double ou suspectes |

## Configuration

Aucune clé Cordis supplémentaire n'est requise. Voir [docs/configuration.md](docs/configuration.md) pour les paramètres détaillés et tolérances par défaut.

```yaml
- insert:
    - id: dsh-ap-three-way
      name: dsh-ap-three-way
```

## Limites de sécurité, permissions et restrictions connues

- **Exécution locale hors ligne** : zéro requête réseau, zéro appel modèle et zéro envoi de données.
- **Isolation lecture/écriture** : les fichiers CSV/XML sources restent intacts ; les écritures se limitent à `$DSH_HOME/storages/dsh-ap-three-way`.
- **Portée** : aide à la préparation des feuilles de travail fournisseurs ; ne passe pas d'écritures et ne déclenche aucun paiement.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Dépendances d'exécution** : `fast-xml-parser`, `fflate`, `zod`

## Extensions et usage avancé

Utilisez `ap_tolerance_match` pour simuler différents seuils (`price_bps`, `qty_bps`, `amount_bps`, `min_price_cents`) avant d'exporter le classeur final avec `ap_export`.

## FAQ

- **`dsh-ap-three-way` modifie-t-il mes fichiers CSV ou XML d'origine ?**
  Non. Les fichiers sources sont en lecture seule ; l'état et les exports `.xlsx` sont écrits dans `$DSH_HOME/storages/dsh-ap-three-way`.
- **Que se passe-t-il si la quantité facturée dépasse celle du GRN ?**
  Par défaut, elle est placée dans `Exceptions` pour revue manuelle.
- **Puis-je tester une autre tolérance de prix sans modifier l'état enregistré ?**
  Oui. Appelez `ap_tolerance_match` en lecture seule avec `price_bps` (par défaut `100` = 1 %), `qty_bps`, `amount_bps` et `min_price_cents`.

## Écosystème et interopérabilité

Fait partie de la gamme finance locale PerryLink avec `dsh-ar-aging`, `dsh-ar-collection`, `dsh-invoice-ledger` et `dsh-bankrec`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

- Vérification locale : `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate:sku05`)
- Licence : Apache-2.0 (voir [LICENSE](LICENSE))
