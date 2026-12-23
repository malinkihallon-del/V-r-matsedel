/* Receptmellanhand för Vår matsedel (Google Apps Script).
   Receptsidor tillåter inte att appen hämtar dem direkt, så appen frågar det här skriptet,
   som hämtar sidan och skickar tillbaka bara receptdelen (ld+json) och sidans rubrik.
   Hela sidan skickas aldrig vidare, så skriptet duger inte som allmän mellanhand åt andra.

   Så här sätts det upp (en gång):
   1. Gå till script.google.com och välj Nytt projekt.
   2. Ta bort det som står där och klistra in hela den här filen. Spara.
   3. Distribuera → Ny distribution → kugghjulet → Webbapp.
      Kör som: Jag. Vem har åtkomst: Alla. Tryck på Distribuera och godkänn behörigheterna.
   4. Kopiera webbappens adress (slutar på /exec) och lägg in den i RF_HAMTARE i js/kokbok/receptimport.js. */

function doGet(e) {
  var url = String((e && e.parameter && e.parameter.url) || '');
  var out = { ok: false, ld: [], title: '' };
  if (/^https?:\/\/[^\s]+$/i.test(url) && url.length < 2000) {
    try {
      var r = UrlFetchApp.fetch(url, {
        muteHttpExceptions: true,
        followRedirects: true,
        headers: { 'Accept-Language': 'sv-SE,sv;q=0.9,en;q=0.8', 'Accept': 'text/html,application/xhtml+xml' }
      });
      out.code = r.getResponseCode();
      var html = r.getContentText();
      var re = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, m;
      while ((m = re.exec(html)) && out.ld.length < 10) out.ld.push(m[1].trim().slice(0, 300000));
      var t = html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']*)/i) || html.match(/<title[^>]*>([^<]*)/i);
      out.title = t ? t[1].trim().slice(0, 200) : '';
      out.ok = out.code < 400;
    } catch (err) {
      out.err = String(err).slice(0, 200);
    }
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
