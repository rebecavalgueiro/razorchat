/**
 * Returns the real phone number for display, or null if the stored phone
 * is actually an unresolved WhatsApp LID number (not the real contact phone).
 *
 * When a LID contact can't be resolved, we store the LID numeric part as
 * the phone temporarily. We detect this by comparing phone with the LID
 * number extracted from the jid field.
 */
export function displayPhone(lead) {
  if (!lead?.phone) return null
  if (lead.jid?.endsWith('@lid')) {
    const lidNum = lead.jid.replace('@lid', '')
    if (lead.phone === lidNum) return null
  }
  return lead.phone
}
