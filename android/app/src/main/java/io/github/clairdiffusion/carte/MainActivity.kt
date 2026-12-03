package io.github.clairdiffusion.carte

import android.app.Activity
import android.content.ComponentName
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.nfc.NfcAdapter
import android.nfc.cardemulation.CardEmulation
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter

class MainActivity : Activity() {

    private lateinit var fields: Map<String, EditText>
    private var nfcAdapter: NfcAdapter? = null
    private val service by lazy { ComponentName(this, CardHceService::class.java) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        nfcAdapter = NfcAdapter.getDefaultAdapter(this)

        fields = mapOf(
            "fn" to findViewById(R.id.firstName), "ln" to findViewById(R.id.lastName),
            "t" to findViewById(R.id.title), "o" to findViewById(R.id.company),
            "p" to findViewById(R.id.phone), "e" to findViewById(R.id.email),
            "w" to findViewById(R.id.website), "li" to findViewById(R.id.linkedin),
            "url" to findViewById(R.id.pageUrl),
        )
        fill(CardStore.load(this))

        findViewById<Button>(R.id.save).setOnClickListener {
            CardStore.save(this, readForm())
            Toast.makeText(this, "Carte enregistree", Toast.LENGTH_SHORT).show()
            refresh()
        }
        findViewById<Button>(R.id.share).setOnClickListener {
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, CardStore.load(this@MainActivity).shareUrl())
            }
            startActivity(Intent.createChooser(send, "Partager ma carte"))
        }
        findViewById<Button>(R.id.nfcSettings).setOnClickListener {
            startActivity(Intent(Settings.ACTION_NFC_SETTINGS))
        }
    }

    override fun onResume() {
        super.onResume()
        // Quand l'application est au premier plan, notre service est prioritaire
        // sur les autres services HCE eventuels (paiement exclu).
        nfcAdapter?.let { CardEmulation.getInstance(it).setPreferredService(this, service) }
        refresh()
    }

    override fun onPause() {
        super.onPause()
        nfcAdapter?.let { CardEmulation.getInstance(it).unsetPreferredService(this) }
    }

    private fun refresh() {
        val card = CardStore.load(this)
        val url = card.shareUrl()
        findViewById<TextView>(R.id.link).text = url
        findViewById<ImageView>(R.id.qr).setImageBitmap(qrCode(url, 600))

        val status = findViewById<TextView>(R.id.status)
        val settingsBtn = findViewById<Button>(R.id.nfcSettings)
        val adapter = nfcAdapter
        val hce = packageManager.hasSystemFeature("android.hardware.nfc.hce")
        settingsBtn.visibility = View.GONE
        status.text = when {
            adapter == null || !hce -> "Ce telephone ne permet pas l'emulation NFC. Utilisez le QR code."
            !adapter.isEnabled -> {
                settingsBtn.visibility = View.VISIBLE
                "Le NFC est desactive. Activez-le pour partager votre carte."
            }
            card.isEmpty -> "Renseignez vos informations puis enregistrez."
            else -> "Pret. Ecran allume, placez le dos de votre telephone contre celui de votre contact " +
                "(NFC active et ecran deverrouille de son cote). Il recevra un lien vers votre carte."
        }
    }

    private fun fill(card: Card) {
        fields["fn"]!!.setText(card.firstName); fields["ln"]!!.setText(card.lastName)
        fields["t"]!!.setText(card.title); fields["o"]!!.setText(card.company)
        fields["p"]!!.setText(card.phone); fields["e"]!!.setText(card.email)
        fields["w"]!!.setText(card.website); fields["li"]!!.setText(card.linkedin)
        fields["url"]!!.setText(card.pageUrl)
    }

    private fun readForm(): Card {
        fun v(k: String) = fields[k]!!.text.toString().trim()
        return Card(v("fn"), v("ln"), v("t"), v("o"), v("p"), v("e"), v("w"), v("li"),
            v("url").ifBlank { Card.DEFAULT_PAGE_URL })
    }

    private fun qrCode(text: String, size: Int): Bitmap {
        val matrix = QRCodeWriter().encode(
            text, BarcodeFormat.QR_CODE, size, size, mapOf(EncodeHintType.MARGIN to 1),
        )
        val pixels = IntArray(size * size) { i ->
            if (matrix[i % size, i / size]) Color.BLACK else Color.WHITE
        }
        return Bitmap.createBitmap(pixels, size, size, Bitmap.Config.RGB_565)
    }
}
