package io.github.clairdiffusion.carte

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CardTest {

    @Test
    fun vcardEscapesAndNormalizes() {
        val card = Card(
            firstName = "Jean", lastName = "Dupont", title = "Conseil; IT", company = "Exemple, SAS",
            phone = "+33 6 00 00 00 00", email = "jean@exemple.fr", website = "exemple.fr",
        )
        val v = card.toVCard(null)
        assertTrue(v.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n"))
        assertTrue(v.contains("N:Dupont;Jean;;;\r\n"))
        assertTrue(v.contains("TITLE:Conseil\\; IT\r\n"))
        assertTrue(v.contains("ORG:Exemple\\, SAS\r\n"))
        assertTrue(v.contains("URL:https://exemple.fr\r\n"))
        assertTrue(v.endsWith("END:VCARD\r\n"))
    }

    @Test
    fun normalizeUrl() {
        assertEquals("", Card.normalizeUrl("  "))
        assertEquals("https://a.fr", Card.normalizeUrl("a.fr"))
        assertEquals("http://a.fr", Card.normalizeUrl("http://a.fr"))
    }
}
