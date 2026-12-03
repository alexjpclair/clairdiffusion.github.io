# Carte NFC

Application Android de carte de visite. Le telephone emule un tag NFC (Host Card Emulation) qui contient un lien vers la page `carte/` du site. Le telephone qui le lit ouvre la page, qui affiche la carte et propose « Ajouter aux contacts » (fichier .vcf) et « Visiter le site ».

## Fonctionnement

1. Saisir ses informations dans l'application, puis Enregistrer.
2. Ecran allume, placer le dos du telephone contre celui du contact.
3. Le contact touche la notification ou la page qui s'ouvre, puis « Ajouter aux contacts ».

Solution de repli sans NFC : le QR code affiche dans l'application, ou le bouton « Partager le lien ».

## Confidentialite

Les coordonnees sont stockees uniquement sur le telephone. Dans le lien, elles sont placees apres le caractere `#` : cette partie n'est jamais transmise au serveur web, la page la lit localement.

## Prerequis et limites

- Telephone emetteur : Android 7 ou plus, avec NFC et prise en charge HCE.
- Telephone recepteur : NFC active et ecran deverrouille. Android lit le lien nativement. Sur iPhone, la lecture en arriere-plan des tags NFC existe depuis l'iPhone XS ; la lecture d'un telephone Android en emulation est a valider par un test reel.
- Entre deux telephones, il faut parfois decaler legerement les appareils ou recommencer, car chacun alterne entre mode lecteur et mode carte.
- La page `public/carte/index.html` doit etre publiee en ligne et l'adresse saisie dans le champ « Adresse de la page carte » de l'application.

## Structure

| Fichier | Role |
| --- | --- |
| `app/src/main/java/.../Type4Tag.kt` | Emulation d'un tag NFC Forum Type 4 en lecture seule |
| `app/src/main/java/.../CardHceService.kt` | Service HCE appele par Android au contact d'un lecteur |
| `app/src/main/java/.../CardStore.kt` | Stockage local et construction du lien |
| `app/src/main/java/.../MainActivity.kt` | Formulaire, QR code, etat du NFC |
| `../public/carte/index.html` | Page de reception (carte, export vCard) |

## Compilation

```
cd android
./gradlew testDebugUnitTest assembleDebug
```

L'APK est produit dans `app/build/outputs/apk/debug/app-debug.apk`. Il necessite le SDK Android (plateforme 35) et JDK 17 ou plus.

## References

- Host-based card emulation : https://developer.android.com/develop/connectivity/nfc/hce
- Android Beam (partage NFC entre telephones) est obsolete depuis Android 10 : https://developer.android.com/reference/android/nfc/NfcAdapter#setNdefPushMessage(android.nfc.NdefMessage,%20android.app.Activity,%20android.app.Activity...)
- Lecture des tags NFC en arriere-plan sur iPhone : https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading
