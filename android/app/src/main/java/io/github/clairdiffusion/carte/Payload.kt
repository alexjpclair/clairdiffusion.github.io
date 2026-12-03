package io.github.clairdiffusion.carte

import android.content.Context
import android.nfc.NdefMessage
import android.nfc.NdefRecord

/** Construit ce qui est transmis selon le mode choisi sur l'accueil. */
object Payload {

    /** Message NDEF lu par le telephone de la personne au contact NFC. */
    fun ndef(context: Context): ByteArray {
        val card = CardStore.load(context)
        val record = when (CardStore.mode(context)) {
            SendMode.CONTACT -> NdefRecord.createMime(
                "text/vcard", card.toVCard(CardStore.contactPhoto(context)).toByteArray(Charsets.UTF_8),
            )
            SendMode.WEBSITE -> NdefRecord.createUri(card.websiteUrl.ifBlank { card.cardPageUrl() })
            SendMode.CARD_PAGE -> NdefRecord.createUri(card.cardPageUrl())
        }
        return NdefMessage(record).toByteArray()
    }

    /** Texte du QR code et du partage (sans photo, pour rester lisible). */
    fun text(context: Context): String {
        val card = CardStore.load(context)
        return when (CardStore.mode(context)) {
            SendMode.CONTACT -> card.toVCard(null)
            SendMode.WEBSITE -> card.websiteUrl.ifBlank { card.cardPageUrl() }
            SendMode.CARD_PAGE -> card.cardPageUrl()
        }
    }
}
