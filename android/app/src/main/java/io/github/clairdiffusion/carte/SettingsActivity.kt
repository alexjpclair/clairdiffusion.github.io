package io.github.clairdiffusion.carte

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast

/** Ecran de parametres : saisie de toutes les informations de la carte. */
class SettingsActivity : Activity() {

    private lateinit var fields: Map<String, EditText>

    /** Image modifiable : fichier, taille max, ligne d'interface, code de requete. */
    private data class ImageSlot(val file: String, val maxSize: Int, val label: String, val rowId: Int, val request: Int)

    private val slots = listOf(
        ImageSlot(CardStore.PHOTO, 512, "Photo", R.id.rowPhoto, 1),
        ImageSlot(CardStore.LOGO, 512, "Logo", R.id.rowLogo, 2),
        ImageSlot(CardStore.BACKGROUND, 1600, "Fond d'ecran", R.id.rowBackground, 3),
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)

        fields = mapOf(
            "fn" to findViewById(R.id.firstName), "ln" to findViewById(R.id.lastName),
            "t" to findViewById(R.id.title), "o" to findViewById(R.id.company),
            "p" to findViewById(R.id.phone), "e" to findViewById(R.id.email),
            "w" to findViewById(R.id.website), "li" to findViewById(R.id.linkedin),
            "url" to findViewById(R.id.pageUrl),
        )
        val c = CardStore.load(this)
        fields["fn"]!!.setText(c.firstName); fields["ln"]!!.setText(c.lastName)
        fields["t"]!!.setText(c.title); fields["o"]!!.setText(c.company)
        fields["p"]!!.setText(c.phone); fields["e"]!!.setText(c.email)
        fields["w"]!!.setText(c.website); fields["li"]!!.setText(c.linkedin)
        fields["url"]!!.setText(c.pageUrl)

        for (slot in slots) {
            val row = findViewById<View>(slot.rowId)
            row.findViewById<TextView>(R.id.label).text = slot.label
            row.findViewById<Button>(R.id.pick).setOnClickListener {
                val pick = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "image/*"
                }
                startActivityForResult(pick, slot.request)
            }
            row.findViewById<Button>(R.id.remove).setOnClickListener {
                CardStore.deleteImage(this, slot.file)
                refreshImage(slot)
            }
            refreshImage(slot)
        }

        findViewById<ImageButton>(R.id.back).setOnClickListener { finish() }
        findViewById<Button>(R.id.save).setOnClickListener {
            fun v(k: String) = fields[k]!!.text.toString().trim()
            CardStore.save(
                this,
                Card(v("fn"), v("ln"), v("t"), v("o"), v("p"), v("e"), v("w"), v("li"),
                    v("url").ifBlank { Card.DEFAULT_PAGE_URL }),
            )
            Toast.makeText(this, "Carte enregistree", Toast.LENGTH_SHORT).show()
            finish()
        }
    }

    @Deprecated("API Activity simple, sans dependance AndroidX")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        val slot = slots.firstOrNull { it.request == requestCode } ?: return
        val uri = data?.data
        if (resultCode != RESULT_OK || uri == null) return
        try {
            CardStore.importImage(this, uri, slot.file, slot.maxSize)
        } catch (e: Exception) {
            Toast.makeText(this, "Image illisible", Toast.LENGTH_SHORT).show()
        }
        refreshImage(slot)
    }

    private fun refreshImage(slot: ImageSlot) {
        val row = findViewById<View>(slot.rowId)
        val bmp = CardStore.loadImage(this, slot.file)
        row.findViewById<ImageView>(R.id.preview).setImageBitmap(bmp)
        row.findViewById<Button>(R.id.remove).visibility = if (bmp == null) View.GONE else View.VISIBLE
    }
}
