package io.github.clairdiffusion.carte

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.File

/** Ce que recoit le telephone de la personne au contact NFC. */
enum class SendMode { CONTACT, WEBSITE, CARD_PAGE }

/**
 * Coordonnees de la carte de visite, saisies dans les parametres et stockees
 * uniquement sur le telephone (SharedPreferences et fichiers internes).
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
    val color: String = DEFAULT_COLOR,
) {
    /** Couleur de la carte en entier ARGB (couleur par defaut si le code est invalide). */
    val colorInt: Int get() = parseColor(color) ?: parseColor(DEFAULT_COLOR)!!

    val fullName: String get() = "$firstName $lastName".trim()

    val isEmpty: Boolean
        get() = listOf(firstName, lastName, phone, email, website).all { it.isBlank() }

    val websiteUrl: String get() = normalizeUrl(website)
    val linkedinUrl: String get() = normalizeUrl(linkedin)

    /**
     * Lien vers la page carte. Les coordonnees sont placees apres le caractere '#'
     * (fragment) : le navigateur ne les envoie jamais au serveur web.
     */
    fun cardPageUrl(): String {
        val params = linkedMapOf(
            "fn" to firstName, "ln" to lastName, "t" to title, "o" to company,
            "p" to phone, "e" to email, "w" to website, "li" to linkedin,
            "c" to (normalizeColor(color)?.removePrefix("#")?.takeIf { it != DEFAULT_COLOR.removePrefix("#") } ?: ""),
        ).filterValues { it.isNotBlank() }
        val fragment = params.entries.joinToString("&") { (k, v) -> "$k=${Uri.encode(v.trim())}" }
        val base = pageUrl.trim().ifBlank { DEFAULT_PAGE_URL }.substringBefore('#')
        return if (fragment.isEmpty()) base else "$base#$fragment"
    }

    /** Fiche contact au format vCard 3.0, avec photo optionnelle (JPEG). */
    fun toVCard(photoJpeg: ByteArray? = null): String {
        val lines = mutableListOf(
            "BEGIN:VCARD", "VERSION:3.0",
            "N:${esc(lastName)};${esc(firstName)};;;",
            "FN:${esc(fullName.ifBlank { company })}",
        )
        if (company.isNotBlank()) lines += "ORG:${esc(company)}"
        if (title.isNotBlank()) lines += "TITLE:${esc(title)}"
        if (phone.isNotBlank()) lines += "TEL;TYPE=CELL:${phone.trim()}"
        if (email.isNotBlank()) lines += "EMAIL;TYPE=INTERNET:${email.trim()}"
        if (websiteUrl.isNotBlank()) lines += "URL:$websiteUrl"
        if (linkedinUrl.isNotBlank()) lines += "URL;TYPE=LinkedIn:$linkedinUrl"
        if (photoJpeg != null) {
            lines += fold("PHOTO;ENCODING=b;TYPE=JPEG:" + Base64.encodeToString(photoJpeg, Base64.NO_WRAP))
        }
        lines += "END:VCARD"
        return lines.joinToString("\r\n") + "\r\n"
    }

    companion object {
        /** Adresse GitHub Pages du site ; modifiable dans les parametres. */
        const val DEFAULT_PAGE_URL = "https://alexjpclair.github.io/clairdiffusion.github.io/carte/"
        const val DEFAULT_COLOR = "#2B3467"

        private val HEX = Regex("^#?[0-9A-Fa-f]{6}$")

        /** Renvoie le code au format #RRGGBB en majuscules, ou null s'il est invalide. */
        fun normalizeColor(c: String): String? {
            val t = c.trim()
            return if (HEX.matches(t)) "#" + t.removePrefix("#").uppercase() else null
        }

        fun parseColor(c: String): Int? =
            normalizeColor(c)?.let { (0xFF000000 or it.substring(1).toLong(16)).toInt() }

        fun normalizeUrl(u: String): String {
            val t = u.trim()
            if (t.isEmpty()) return ""
            return if (t.startsWith("http://", true) || t.startsWith("https://", true)) t else "https://$t"
        }

        private fun esc(v: String) = v.trim()
            .replace("\\", "\\\\").replace("\n", "\\n").replace(",", "\\,").replace(";", "\\;")

        /** Repli des lignes longues a 75 caracteres (RFC 2425). */
        private fun fold(line: String): String =
            line.chunked(74).joinToString("\r\n ")
    }
}

object CardStore {
    private const val PREFS = "card"

    const val PHOTO = "photo.jpg"
    const val LOGO = "logo.png"
    const val BACKGROUND = "background.jpg"

    fun load(context: Context): Card {
        val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        fun s(key: String, def: String = "") = p.getString(key, def) ?: def
        return Card(
            firstName = s("fn"), lastName = s("ln"), title = s("t"), company = s("o"),
            phone = s("p"), email = s("e"), website = s("w"), linkedin = s("li"),
            pageUrl = s("url", Card.DEFAULT_PAGE_URL),
            color = s("color", Card.DEFAULT_COLOR),
        )
    }

    fun save(context: Context, card: Card) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("fn", card.firstName).putString("ln", card.lastName)
            .putString("t", card.title).putString("o", card.company)
            .putString("p", card.phone).putString("e", card.email)
            .putString("w", card.website).putString("li", card.linkedin)
            .putString("url", card.pageUrl)
            .putString("color", card.color)
            .apply()
    }

    fun mode(context: Context): SendMode {
        val v = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("mode", null)
        return SendMode.values().firstOrNull { it.name == v } ?: SendMode.CONTACT
    }

    fun setMode(context: Context, mode: SendMode) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("mode", mode.name).apply()
    }

    // --- Images (photo, logo, fond d'ecran) ---

    fun imageFile(context: Context, name: String) = File(context.filesDir, name)

    fun loadImage(context: Context, name: String): Bitmap? {
        val f = imageFile(context, name)
        return if (f.exists()) BitmapFactory.decodeFile(f.absolutePath) else null
    }

    fun deleteImage(context: Context, name: String) {
        imageFile(context, name).delete()
    }

    /** Copie une image choisie dans la galerie, reduite a maxSize pixels de cote. */
    fun importImage(context: Context, uri: Uri, name: String, maxSize: Int) {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= maxSize && bounds.outHeight / (sample * 2) >= maxSize) sample *= 2
        val decoded = context.contentResolver.openInputStream(uri)?.use {
            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample })
        } ?: return
        val scale = minOf(1f, maxSize.toFloat() / maxOf(decoded.width, decoded.height))
        val bmp = if (scale < 1f) {
            Bitmap.createScaledBitmap(decoded, (decoded.width * scale).toInt(), (decoded.height * scale).toInt(), true)
        } else decoded
        val png = name.endsWith(".png")
        imageFile(context, name).outputStream().use {
            bmp.compress(if (png) Bitmap.CompressFormat.PNG else Bitmap.CompressFormat.JPEG, 85, it)
        }
    }

    /** Photo reduite pour la vCard envoyee par NFC (quelques Ko). */
    fun contactPhoto(context: Context): ByteArray? {
        val src = loadImage(context, PHOTO) ?: return null
        val side = minOf(src.width, src.height)
        val square = Bitmap.createBitmap(src, (src.width - side) / 2, (src.height - side) / 2, side, side)
        val small = Bitmap.createScaledBitmap(square, 96, 96, true)
        return ByteArrayOutputStream().use { small.compress(Bitmap.CompressFormat.JPEG, 70, it); it.toByteArray() }
    }
}
