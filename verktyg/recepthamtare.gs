/* Receptmellanhand för Vår matsedel (Google Apps Script).
   Receptsidor tillåter inte att appen hämtar dem direkt, så appen frågar det här skriptet,
   som hämtar sidan och skickar tillbaka receptdelen (ld+json), sidans rubrik och sidans text
   (utan kod och bilder, högst 40 000 tecken) för sidor som inte märker upp sina recept.

   Så här sätts det upp (en gång):
   1. Gå till script.google.com och välj Nytt projekt.
   2. Ta bort det som står där och klistra in hela den här filen. Spara.
   3. Implementera → Ny implementering → kugghjulet → Webbapp.
      Kör som: Jag. Vem har åtkomst: Alla. Tryck på Implementera och godkänn behörigheterna.
   4. Kopiera webbappens adress (slutar på /exec) och lägg in den i RF_HAMTARE i js/kokbok/receptimport.js.

   Ändras filen: klistra in den på nytt, spara, och välj Implementera → Hantera implementeringar →
   pennan → Version: Ny version → Implementera. Adressen är densamma. */

function doGet(e) {
  var url = String((e && e.parameter && e.parameter.url) || '');
  var out = { ok: false, ld: [], title: '', text: '', v: 2 };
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
      out.title = t ? decodeEnt(t[1]).trim().slice(0, 200) : '';
      out.text = pageText(html);
      out.ok = out.code < 400;
    } catch (err) {
      out.err = String(err).slice(0, 200);
    }
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// sidans läsbara text: artikeln (eller hela sidan) utan kod, menyer och bilder, en rad per stycke eller punkt
function pageText(html) {
  var h = String(html);
  // den längsta artikeln (en sida kan ha flera, t.ex. små tips bredvid receptet), annars main, annars hela sidan
  var arts = h.match(/<article[\s\S]*?<\/article>/gi) || [], a = '';
  for (var i = 0; i < arts.length; i++) if (arts[i].length > a.length) a = arts[i];
  if (a.length < 3000) { var mn = h.match(/<main[\s\S]*?<\/main>/i); if (mn && mn[0].length > a.length) a = mn[0]; }
  if (a.length < 3000) { var b = h.match(/<body[\s\S]*<\/body>/i); if (b) a = b[0]; }
  if (a) h = a;
  h = h.replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|button|iframe)[\s\S]*?<\/\1>/gi, ' ');
  h = h.replace(/<!--[\s\S]*?-->/g, ' ');
  // tabellrader blir en rad; står mängden sist ("Blandfärs | 500 g") flyttas den först
  h = h.replace(/<tr[\s\S]*?<\/tr>/gi, function (row) {
    var cells = (row.match(/<t[hd][\s\S]*?<\/t[hd]>/gi) || []).map(function (c) { return decodeEnt(c.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); }).filter(String);
    if (cells.length === 2 && /^[\d½¼¾⅓⅔⅛]/.test(cells[1]) && cells[1].length <= 20 && !/^[\d½¼¾⅓⅔⅛]/.test(cells[0])) cells.reverse();
    return '\n' + cells.join(' ') + '\n';
  });
  h = h.replace(/<(br|\/p|\/li|\/h[1-6]|\/div|\/ul|\/ol|\/section|\/table)[^>]*>/gi, '\n').replace(/<li[^>]*>/gi, '\n');
  h = h.replace(/<[^>]+>/g, ' ');
  h = decodeEnt(h).replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return h.slice(0, 40000);
}

function decodeEnt(s) {
  var n = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aring: 'å', auml: 'ä', ouml: 'ö', Aring: 'Å', Auml: 'Ä', Ouml: 'Ö', eacute: 'é', ndash: '–', mdash: '—', hellip: '…', frac12: '½', frac14: '¼', frac34: '¾', deg: '°', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”' };
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, function (m, c) {
    if (c[0] === '#') { var cp = c[1].toLowerCase() === 'x' ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10); return cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : m; }
    return n[c] != null ? n[c] : m;
  });
}
