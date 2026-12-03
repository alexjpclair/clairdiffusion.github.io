package io.github.clairdiffusion.carte

import android.nfc.cardemulation.HostApduService
import android.os.Bundle

/**
 * Service appele par le systeme Android lorsqu'un lecteur NFC (le telephone de l'ami)
 * est approche. Il repond comme un tag NFC contenant le lien de la carte de visite.
 * Le service fonctionne meme si l'application n'est pas ouverte, a condition que
 * l'ecran soit allume et le NFC active.
 */
class CardHceService : HostApduService() {

    private val tag = Type4Tag {
        val card = CardStore.load(this)
        Type4Tag.urlMessage(card.shareUrl())
    }

    override fun processCommandApdu(commandApdu: ByteArray, extras: Bundle?): ByteArray =
        tag.process(commandApdu)

    override fun onDeactivated(reason: Int) {
        tag.reset()
    }
}
