package io.github.clairdiffusion.carte

import android.content.Context
import android.net.Uri

/**
 * Coordonnees de la carte de visite, stockees localement sur le telephone
 * (SharedPreferences). Aucune donnee n'est envoyee a un serveur par l'application.
 */
data class Card(
    val firstName: String = "",
    val lastName: String = "",
    val title: String = "",
    val company: String = "",
    val phone: String = "",
    val email: String = "",
    val website: String = "",
    val linkedin: String = "",
    val pageUrl: String = DEFAULT_PAGE_URL,
) {
    val isEmpty: Boolean
        get() = listOf(firstName, lastName, phone, email, website).all { it.isBlank() }

    /**
     * Lien transmis par NFC et par QR code. Les coordonnees sont placees apres le
     * caractere '#' (fragment) : le navigateur ne les envoie jamais au serveur web,
     * la page les lit localement pour afficher la carte et generer le fichier .vcf.
     */
    fun shareUrl(): String {
        val params = linkedMapOf(
            "fn" to firstName, "ln" to lastName, "t" to title, "o" to company,
            "p" to phone, "e" to email, "w" to website, "li" to linkedin,
        ).filterValues { it.isNotBlank() }
        val fragment = params.entries.joinToString("&") { (k, v) -> "$k=${Uri.encode(v.trim())}" }
        val base = pageUrl.trim().ifBlank { DEFAULT_PAGE_URL }.substringBefore('#')
        return if (fragment.isEmpty()) base else "$base#$fragment"
    }

    companion object {
        /** A ajuster selon l'adresse reelle de publication du site. */
        const val DEFAULT_PAGE_URL = "https://alexjpclair.github.io/clairdiffusion.github.io/carte/"
    }
}

object CardStore {
    private const val PREFS = "card"

    fun load(context: Context): Card {
        val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        fun s(key: String, def: String = "") = p.getString(key, def) ?: def
        return Card(
            firstName = s("fn"), lastName = s("ln"), title = s("t"), company = s("o"),
            phone = s("p"), email = s("e"), website = s("w"), linkedin = s("li"),
            pageUrl = s("url", Card.DEFAULT_PAGE_URL),
        )
    }

    fun save(context: Context, card: Card) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("fn", card.firstName).putString("ln", card.lastName)
            .putString("t", card.title).putString("o", card.company)
            .putString("p", card.phone).putString("e", card.email)
            .putString("w", card.website).putString("li", card.linkedin)
            .putString("url", card.pageUrl)
            .apply()
    }
}
