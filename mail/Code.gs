// Google Apps Script for the contact form on https://alimul-avro.github.io/
// It emails each message to me. It can only send mail; it cannot read my inbox.
const TO = PropertiesService.getScriptProperties().getProperty('TO'); // set in Project Settings, so my address is not public
const PER_HOUR = 20; // protects the daily Gmail limit from spam

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.trap) return reply(true); // a robot filled in the hidden box
    const clean = (v, n) => String(v || '').trim().slice(0, n);
    const line = (v, n) => clean(v, n).replace(/[\r\n]+/g, ' ');
    const name = line(d.name, 80), email = line(d.email, 120), topic = line(d.topic, 40), message = clean(d.message, 1500);
    if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return reply(false);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    const cache = CacheService.getScriptCache(), hour = 'h' + Math.floor(Date.now() / 3600000), sent = Number(cache.get(hour) || 0);
    if (sent >= PER_HOUR) return reply(false);
    MailApp.sendEmail({ to: TO, replyTo: email, name: 'Portfolio website', subject: (topic || 'Portfolio message') + ' from ' + name,
      body: message + '\n\nName: ' + name + '\nEmail: ' + email + '\nTopic: ' + (topic || 'Not chosen') + '\n\nPress Reply to answer ' + name + '.' });
    cache.put(hour, String(sent + 1), 3700);
    return reply(true);
  } catch (error) {
    console.error(error);
    return reply(false);
  }
}

function reply(success) {
  return ContentService.createTextOutput(JSON.stringify({ success })).setMimeType(ContentService.MimeType.JSON);
}
