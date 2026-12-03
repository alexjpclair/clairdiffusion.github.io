# Carte NFC

Application Android de carte de visite. Le telephone emule un tag NFC (Host Card Emulation) : le telephone de la personne le lit comme un autocollant NFC et ouvre ce qu'il contient.

## Utilisation

1. Rouage en haut a droite : saisir nom, fonction, entreprise, telephone, e-mail, site, LinkedIn, choisir la couleur de la carte (code hexadecimal) et la photo, le logo et le fond d'ecran depuis la galerie.
2. Accueil : la carte s'affiche. Choisir ce qui sera envoye :
   - Mon contact : fiche contact (vCard, photo reduite comprise), proposee a l'enregistrement. Android uniquement.
   - Mon site : ouvre le site web renseigne.
   - Carte en ligne : ouvre la page `carte/` du site (coordonnees, « Ajouter aux contacts », « Visiter le site »). Android et iPhone.
3. Ecran allume, poser le dos du telephone contre celui de la personne.

Solution de repli sans NFC : le QR code affiche sur l'accueil, ou le bouton « Partager ».

## Confidentialite

Les coordonnees sont stockees uniquement sur le telephone. Dans le lien, elles sont placees apres le caractere `#` : cette partie n'est jamais transmise au serveur web, la page la lit localement.

## Prerequis et limites

- Telephone emetteur : Android 7 ou plus, avec NFC et prise en charge HCE.
- Telephone recepteur : NFC active et ecran deverrouille. Android lit le lien nativement. Sur iPhone, la lecture en arriere-plan des tags NFC existe depuis l'iPhone XS ; la lecture d'un telephone Android en emulation est a valider par un test reel.
- Entre deux telephones, il faut parfois decaler legerement les appareils ou recommencer, car chacun alterne entre mode lecteur et mode carte.
- Mode « Mon contact » : l'ouverture de la fiche depend de l'application Contacts installee chez la personne ; a valider par un test reel. Les iPhone n'ouvrent pas ce format en lecture NFC sans application.
- Mode « Carte en ligne » : la page `public/carte/index.html` doit etre publiee (workflow `.github/workflows/pages.yml`) et son adresse renseignee dans Parametres > Avance.

## Structure

| Fichier | Role |
| --- | --- |
| `app/src/main/java/.../Type4Tag.kt` | Emulation d'un tag NFC Forum Type 4 en lecture seule |
| `app/src/main/java/.../CardHceService.kt` | Service HCE appele par Android au contact d'un lecteur |
| `app/src/main/java/.../CardStore.kt` | Stockage local, images, vCard et lien de la carte en ligne |
| `app/src/main/java/.../Payload.kt` | Contenu envoye selon le mode choisi |
| `app/src/main/java/.../MainActivity.kt` | Accueil : apercu de la carte, choix de l'envoi, QR code |
| `app/src/main/java/.../SettingsActivity.kt` | Parametres : saisie des informations et des images |
| `../public/carte/index.html` | Page de reception (carte, export vCard) |

## Compilation

```
cd android
./gradlew testDebugUnitTest assembleDebug
```

L'APK est produit dans `app/build/outputs/apk/debug/app-debug.apk`. Il necessite le SDK Android (plateforme 35) et JDK 17 ou plus.

## Signature et APK automatique

L'APK de version (release) est signe avec une cle qui n'est jamais dans le depot. A chaque modification de `android/` sur `main`, le workflow `.github/workflows/android.yml` compile, teste et publie l'APK signe dans l'onglet Actions (artefact `CarteNFC-apk`).

Secrets a declarer dans Settings > Secrets and variables > Actions : `CARTE_KEYSTORE_BASE64`, `CARTE_KEYSTORE_PASSWORD`, `CARTE_KEY_ALIAS`, `CARTE_KEY_PASSWORD`.

Conserver une copie de la cle hors de GitHub : sans elle, une mise a jour impose de desinstaller l'application.

Compilation locale signee :

```
export CARTE_KEYSTORE_FILE=/chemin/carte-nfc.jks CARTE_KEYSTORE_PASSWORD=... CARTE_KEY_ALIAS=carte CARTE_KEY_PASSWORD=...
./gradlew assembleRelease
```

## References

- Host-based card emulation : https://developer.android.com/develop/connectivity/nfc/hce
- Android Beam (partage NFC entre telephones) est obsolete depuis Android 10 : https://developer.android.com/reference/android/nfc/NfcAdapter#setNdefPushMessage(android.nfc.NdefMessage,%20android.app.Activity,%20android.app.Activity...)
- Lecture des tags NFC en arriere-plan sur iPhone : https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading
