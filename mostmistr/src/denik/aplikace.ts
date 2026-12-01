// Běží hra ve vestavěném prohlížeči jiné aplikace (odkaz otevřený ze sociální sítě nebo chatu)?
// Takové okno bývá menší, nemá adresní řádek a gesta v něm patří napůl aplikaci; souhrn deníku
// podle toho pozná, kolik hráčů takhle přišlo. Čistá funkce nad řetězcem prohlížeče: nic dalšího
// se z něj nečte a do deníku jde jen ano, nebo ne.

/** Značky aplikací, které odkazy otevírají ve vlastním okně, a značka WebView na Androidu. */
const ZNACKY_APLIKACI: readonly RegExp[] = [
  /\bFBAN\b|\bFBAV\b|\bFB_IAB\b|\bFBIOS\b/,
  /\bInstagram\b/,
  /\bMessenger\b/,
  /\bLine\//,
  /\bMicroMessenger\b/,
  /\bTikTok\b|\bmusical_ly\b|\bBytedance/i,
  /\bTwitter\b/,
  /\bLinkedInApp\b/,
  /\bSnapchat\b/,
  /\bPinterest\b/,
  /\bGSA\//,
  /; wv\)/,
];

/**
 * Pozná okno cizí aplikace z řetězce prohlížeče. Hru přidanou na plochu iOS (stejný řetězec bez
 * značky Safari) odliší volající podle toho, že běží ve vlastním okně (`prohlizec.ts`).
 */
export function jeVestavenyProhlizec(prohlizec: string): boolean {
  if (ZNACKY_APLIKACI.some((vzor) => vzor.test(prohlizec))) return true;
  // WebView na iOS: zařízení Apple s jádrem WebKit, ale bez značky Safari (tu má jen Safari
  // a prohlížeče, které se za něj vydávají: Chrome „CriOS“, Firefox „FxiOS“, Edge „EdgiOS“).
  const ios = /\b(iPhone|iPad|iPod)\b/.test(prohlizec) && /AppleWebKit/.test(prohlizec);
  return ios && !/\bSafari\//.test(prohlizec);
}
