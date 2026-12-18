/* Inställningar för hela sidan. Ändra här, pusha, så gäller det både webbsidan och API:et efter nästa deploy.
 *
 * LEKTIONER_PA: false döljer allt som säljer privatlektioner (Priser, Boka, Gratis introlektion, Vanliga frågor,
 * lektionsköp med Stripe, lektionsrutorna i Plugga och på Mitt konto) och stänger /api/create-lesson-checkout.
 * Pluggverktyget, nivåtestet och studiepasset påverkas inte. Sätt true för att slå på lektionerna igen. */
'use strict';
module.exports = {
  LEKTIONER_PA: false
};
