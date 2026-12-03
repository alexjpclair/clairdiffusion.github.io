package io.github.clairdiffusion.carte

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Test

/** Rejoue la sequence de lecture d'un lecteur NFC Forum Type 4. */
class Type4TagTest {

    private fun hex(s: String) = ByteArray(s.length / 2) { s.substring(it * 2, it * 2 + 2).toInt(16).toByte() }
    private fun sw(r: ByteArray) = r.takeLast(2).joinToString("") { "%02X".format(it) }

    private val ndef = ByteArray(300) { it.toByte() }
    private val tag = Type4Tag { ndef }

    @Test
    fun fullReadSequence() {
        assertEquals("9000", sw(tag.process(hex("00A4040007D276000085010100"))))
        assertEquals("9000", sw(tag.process(hex("00A4000C02E103"))))
        val cc = tag.process(hex("00B000000F"))
        assertEquals("9000", sw(cc))
        assertArrayEquals(Type4Tag.CC_FILE, cc.copyOfRange(0, 15))

        assertEquals("9000", sw(tag.process(hex("00A4000C02E104"))))
        val nlen = tag.process(hex("00B0000002"))
        assertEquals(300, ((nlen[0].toInt() and 0xFF) shl 8) or (nlen[1].toInt() and 0xFF))

        // Lecture par blocs, comme le fait un lecteur reel.
        val out = mutableListOf<Byte>()
        var offset = 2
        while (offset < 302) {
            val le = minOf(0xF0, 302 - offset)
            val r = tag.process(byteArrayOf(0x00, 0xB0.toByte(), (offset shr 8).toByte(), offset.toByte(), le.toByte()))
            assertEquals("9000", sw(r))
            out += r.copyOfRange(0, r.size - 2).toList()
            offset += r.size - 2
        }
        assertArrayEquals(ndef, out.toByteArray())
    }

    @Test
    fun rejectsUnknownAidAndWrites() {
        assertEquals("6A82", sw(tag.process(hex("00A4040007A000000003101000"))))
        assertEquals("6A82", sw(tag.process(hex("00A4000C02E104")))) // pas d'application selectionnee
        assertEquals("6982", sw(tag.process(hex("00D6000001FF"))))
    }
}
