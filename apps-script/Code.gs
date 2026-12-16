/**
 * Recibe las encuestas y las agrega como una fila a la hoja "Respuestas".
 * Instrucciones en README.md.
 */
const SHEET_NAME = 'Respuestas'

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const data = JSON.parse(e.postData.contents)

    // Token opcional: se define en Propiedades del script como TOKEN.
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN')
    if (token && data.token !== token) return json({ ok: false, error: 'unauthorized' })

    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)

    // Encabezados: se crean en la primera fila y se agregan los que falten.
    let headers = sheet.getLastColumn()
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : []
    const missing = Object.keys(data.row).filter((k) => headers.indexOf(k) === -1)
    if (missing.length) {
      sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing])
      headers = headers.concat(missing)
      sheet.setFrozenRows(1)
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold')
    }

    const row = headers.map((h) => clean(data.row[h]))
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, headers.length).setValues([row])
    return json({ ok: true })
  } catch (err) {
    return json({ ok: false, error: String(err) })
  } finally {
    lock.releaseLock()
  }
}

// Evita que un texto como "=IMPORTXML(...)" se ejecute como fórmula en la hoja.
function clean(v) {
  if (v === undefined || v === null) return ''
  const s = String(v)
  return /^[=+\-@]/.test(s) ? "'" + s : s
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
