package io.github.clairdiffusion.carte

import android.nfc.NdefMessage
import android.nfc.NdefRecord

/**
 * Emulation d'un tag NFC Forum Type 4 (version 2.0) en lecture seule.
 *
 * Analogie : le telephone se comporte comme une carte sans contact passive.
 * Le telephone de l'ami "lit la carte" comme il lirait un autocollant NFC,
 * puis ouvre le lien qu'elle contient.
 *
 * Sequence lue par le lecteur :
 *  1. SELECT de l'application NDEF (AID D2760000850101)
 *  2. SELECT du fichier Capability Container (E103) puis READ BINARY
 *  3. SELECT du fichier NDEF (E104) puis READ BINARY (longueur puis contenu)
 */
class Type4Tag(private val ndefProvider: () -> ByteArray) {

    private enum class Selected { NONE, APP, CC, NDEF }

    private var selected = Selected.NONE
    private var ndefFile: ByteArray = ByteArray(0)

    fun reset() {
        selected = Selected.NONE
    }

    fun process(apdu: ByteArray): ByteArray {
        if (apdu.size < 4) return SW_WRONG_LENGTH
        val ins = apdu[1].toInt() and 0xFF
        val p1 = apdu[2].toInt() and 0xFF
        val p2 = apdu[3].toInt() and 0xFF

        return when (ins) {
            0xA4 -> select(apdu, p1, p2)
            0xB0 -> readBinary(apdu, p1, p2)
            0xD6 -> SW_SECURITY_NOT_SATISFIED // ecriture refusee
            else -> SW_INS_NOT_SUPPORTED
        }
    }

    private fun select(apdu: ByteArray, p1: Int, p2: Int): ByteArray {
        if (apdu.size < 5) return SW_WRONG_LENGTH
        val lc = apdu[4].toInt() and 0xFF
        if (apdu.size < 5 + lc) return SW_WRONG_LENGTH
        val data = apdu.copyOfRange(5, 5 + lc)

        if (p1 == 0x04) { // selection par nom (AID)
            return if (data.contentEquals(NDEF_AID)) {
                selected = Selected.APP
                SW_OK
            } else {
                selected = Selected.NONE
                SW_FILE_NOT_FOUND
            }
        }
        if (p1 == 0x00 && selected != Selected.NONE && lc == 2) { // selection par identifiant de fichier
            return when {
                data.contentEquals(CC_FILE_ID) -> { selected = Selected.CC; SW_OK }
                data.contentEquals(NDEF_FILE_ID) -> {
                    ndefFile = buildNdefFile()
                    selected = Selected.NDEF
                    SW_OK
                }
                else -> SW_FILE_NOT_FOUND
            }
        }
        return SW_FILE_NOT_FOUND
    }

    private fun readBinary(apdu: ByteArray, p1: Int, p2: Int): ByteArray {
        val file = when (selected) {
            Selected.CC -> CC_FILE
            Selected.NDEF -> ndefFile
            else -> return SW_COMMAND_NOT_ALLOWED
        }
        val offset = (p1 shl 8) or p2
        val le = if (apdu.size >= 5) (apdu[4].toInt() and 0xFF).let { if (it == 0) 256 else it } else 256
        if (offset > file.size) return SW_WRONG_P1P2
        val end = minOf(file.size, offset + minOf(le, MAX_LE))
        return file.copyOfRange(offset, end) + SW_OK
    }

    private fun buildNdefFile(): ByteArray {
        val ndef = ndefProvider()
        val len = ndef.size
        return byteArrayOf((len shr 8).toByte(), len.toByte()) + ndef
    }

    companion object {
        const val MAX_NDEF_SIZE = 0x0800 // 2048 octets, largement suffisant pour un lien
        private const val MAX_LE = 0xF0

        val NDEF_AID = hex("D2760000850101")
        val CC_FILE_ID = hex("E103")
        val NDEF_FILE_ID = hex("E104")

        val CC_FILE = byteArrayOf(
            0x00, 0x0F,                         // longueur du CC
            0x20,                               // version de mapping 2.0
            0x00, MAX_LE.toByte(),              // MLe : taille max lue par commande
            0x00, 0xFF.toByte(),                // MLc : taille max ecrite par commande
            0x04, 0x06,                         // TLV : NDEF File Control
            0xE1.toByte(), 0x04,                // identifiant du fichier NDEF
            (MAX_NDEF_SIZE shr 8).toByte(), MAX_NDEF_SIZE.toByte(),
            0x00,                               // lecture libre
            0xFF.toByte(),                      // ecriture interdite
        )

        val SW_OK = hex("9000")
        val SW_WRONG_LENGTH = hex("6700")
        val SW_SECURITY_NOT_SATISFIED = hex("6982")
        val SW_COMMAND_NOT_ALLOWED = hex("6986")
        val SW_FILE_NOT_FOUND = hex("6A82")
        val SW_WRONG_P1P2 = hex("6B00")
        val SW_INS_NOT_SUPPORTED = hex("6D00")

        fun urlMessage(url: String): ByteArray =
            NdefMessage(NdefRecord.createUri(url)).toByteArray()

        private fun hex(s: String): ByteArray =
            ByteArray(s.length / 2) { s.substring(it * 2, it * 2 + 2).toInt(16).toByte() }
    }
}
