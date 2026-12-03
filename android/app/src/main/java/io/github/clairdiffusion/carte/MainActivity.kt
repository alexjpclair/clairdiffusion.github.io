package io.github.clairdiffusion.carte

import android.app.Activity
import android.content.ComponentName
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.content.res.ColorStateList
import android.graphics.Outline
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.StateListDrawable
import android.nfc.NfcAdapter
import android.nfc.cardemulation.CardEmulation
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.view.ViewOutlineProvider
import android.widget.Button
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.RadioGroup
import android.widget.TextView
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel

/** Accueil : apercu de la carte, choix de ce qui est envoye, etat du NFC. */
class MainActivity : Activity() {

    private var nfcAdapter: NfcAdapter? = null
    private val service by lazy { ComponentName(this, CardHceService::class.java) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        nfcAdapter = NfcAdapter.getDefaultAdapter(this)

        val openSettings = View.OnClickListener { startActivity(Intent(this, SettingsActivity::class.java)) }
        findViewById<ImageButton>(R.id.settings).setOnClickListener(openSettings)
        findViewById<Button>(R.id.fill).setOnClickListener(openSettings)
        findViewById<Button>(R.id.nfcSettings).setOnClickListener {
            startActivity(Intent(Settings.ACTION_NFC_SETTINGS))
        }
        findViewById<Button>(R.id.share).setOnClickListener {
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, shareText())
            }
            startActivity(Intent.createChooser(send, "Partager ma carte"))
        }

        // Photo affichee en cercle.
        findViewById<ImageView>(R.id.photo).apply {
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) = outline.setOval(0, 0, view.width, view.height)
            }
            clipToOutline = true
        }

        findViewById<RadioGroup>(R.id.mode).setOnCheckedChangeListener { _, id ->
            val mode = when (id) {
                R.id.modeWebsite -> SendMode.WEBSITE
                R.id.modePage -> SendMode.CARD_PAGE
                else -> SendMode.CONTACT
            }
            CardStore.setMode(this, mode)
            refreshSending()
        }
    }

    override fun onResume() {
        super.onResume()
        // Au premier plan, notre service est prioritaire sur les autres services HCE.
        nfcAdapter?.let { CardEmulation.getInstance(it).setPreferredService(this, service) }
        refreshCard()
        findViewById<RadioGroup>(R.id.mode).check(
            when (CardStore.mode(this)) {
                SendMode.CONTACT -> R.id.modeContact
                SendMode.WEBSITE -> R.id.modeWebsite
                SendMode.CARD_PAGE -> R.id.modePage
            },
        )
        refreshSending()
    }

    override fun onPause() {
        super.onPause()
        nfcAdapter?.let { CardEmulation.getInstance(it).unsetPreferredService(this) }
    }

    private fun refreshCard() {
        val c = CardStore.load(this)
        val empty = c.isEmpty

        findViewById<TextView>(R.id.name).text = if (empty) "Votre nom" else c.fullName.ifBlank { c.company }
        findViewById<TextView>(R.id.role).text =
            if (empty) "Fonction - Entreprise" else listOf(c.title, c.company).filter { it.isNotBlank() }.joinToString(" - ")
        findViewById<TextView>(R.id.initials).text =
            (c.firstName.take(1) + c.lastName.take(1)).uppercase()

        fun line(id: Int, value: String) = findViewById<TextView>(id).apply {
            text = value
            visibility = if (value.isBlank()) View.GONE else View.VISIBLE
        }
        line(R.id.phone, c.phone)
        line(R.id.email, c.email)
        line(R.id.website, c.website.removePrefix("https://").removePrefix("http://").removeSuffix("/"))
        line(R.id.linkedin, if (c.linkedin.isBlank()) "" else "LinkedIn")

        setImage(R.id.photo, CardStore.loadImage(this, CardStore.PHOTO))
        setImage(R.id.logo, CardStore.loadImage(this, CardStore.LOGO))
        setImage(R.id.background, CardStore.loadImage(this, CardStore.BACKGROUND))

        findViewById<Button>(R.id.fill).visibility = if (empty) View.VISIBLE else View.GONE
        applyColor(c.colorInt)
    }

    /** Applique la couleur choisie dans les parametres a l'interface. */
    private fun applyColor(color: Int) {
        val density = resources.displayMetrics.density
        window.statusBarColor = color
        findViewById<View>(R.id.toolbar).setBackgroundColor(color)
        findViewById<View>(R.id.cardHead).background = GradientDrawable().apply {
            setColor(color)
            val r = 16 * density
            cornerRadii = floatArrayOf(r, r, r, r, 0f, 0f, 0f, 0f)
        }
        findViewById<Button>(R.id.fill).backgroundTintList = ColorStateList.valueOf(color)

        val checked = intArrayOf(android.R.attr.state_checked)
        val textColors = ColorStateList(arrayOf(checked, intArrayOf()), intArrayOf(Color.WHITE, color))
        for (id in listOf(R.id.modeContact, R.id.modeWebsite, R.id.modePage)) {
            findViewById<android.widget.RadioButton>(id).apply {
                background = StateListDrawable().apply {
                    addState(checked, GradientDrawable().apply { setColor(color); cornerRadius = 8 * density })
                    addState(intArrayOf(), GradientDrawable().apply {
                        setColor(Color.WHITE); cornerRadius = 8 * density; setStroke(density.toInt().coerceAtLeast(1), color)
                    })
                }
                setTextColor(textColors)
            }
        }
    }

    private fun setImage(id: Int, bmp: Bitmap?) {
        findViewById<ImageView>(id).apply {
            setImageBitmap(bmp)
            visibility = if (bmp == null) View.GONE else View.VISIBLE
        }
    }

    private fun refreshSending() {
        val card = CardStore.load(this)
        val mode = CardStore.mode(this)

        findViewById<TextView>(R.id.modeHint).text = when (mode) {
            SendMode.CONTACT -> "La personne recoit votre fiche contact (avec photo) et peut l'enregistrer. " +
                "Fonctionne sur Android ; sur iPhone, utilisez « Carte en ligne »."
            SendMode.WEBSITE -> if (card.website.isBlank()) "Aucun site renseigne : la carte en ligne sera envoyee."
                else "Le telephone de la personne ouvre votre site web."
            SendMode.CARD_PAGE -> "Le telephone de la personne ouvre une page avec votre carte et un bouton " +
                "« Ajouter aux contacts ». Compatible Android et iPhone."
        }

        val status = findViewById<TextView>(R.id.status)
        val settingsBtn = findViewById<Button>(R.id.nfcSettings)
        val adapter = nfcAdapter
        val hce = packageManager.hasSystemFeature("android.hardware.nfc.hce")
        settingsBtn.visibility = View.GONE
        status.text = when {
            adapter == null || !hce -> "Ce telephone ne permet pas l'envoi par NFC. Utilisez le QR code ci-dessous."
            !adapter.isEnabled -> {
                settingsBtn.visibility = View.VISIBLE
                "Le NFC est desactive."
            }
            card.isEmpty -> "Renseignez d'abord vos informations (rouage en haut a droite)."
            else -> "Pret. Ecran allume, posez le dos de votre telephone contre celui de la personne " +
                "(NFC active et ecran deverrouille de son cote)."
        }

        findViewById<ImageView>(R.id.qr).setImageBitmap(qrCode(Payload.text(this), 600))
    }

    private fun shareText(): String = when (CardStore.mode(this)) {
        // Un SMS ne transporte pas de fiche contact : on partage la carte en ligne.
        SendMode.CONTACT -> CardStore.load(this).cardPageUrl()
        else -> Payload.text(this)
    }

    private fun qrCode(text: String, size: Int): Bitmap {
        val matrix = QRCodeWriter().encode(
            text, BarcodeFormat.QR_CODE, size, size,
            mapOf(EncodeHintType.MARGIN to 1, EncodeHintType.CHARACTER_SET to "UTF-8",
                EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.L),
        )
        val pixels = IntArray(size * size) { i ->
            if (matrix[i % size, i / size]) Color.BLACK else Color.WHITE
        }
        return Bitmap.createBitmap(pixels, size, size, Bitmap.Config.RGB_565)
    }
}
