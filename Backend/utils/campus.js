const DEFAULT_DOMAINS = ['college.edu', 'university.ac.in', 'srmist.edu.in', 'vit.ac.in', 'iitm.ac.in']

function getAllowedDomains() {
  const raw = process.env.CAMPUS_ALLOWED_DOMAINS
  if (!raw) {
    return DEFAULT_DOMAINS
  }

  return raw
    .split(',')
    .map(domain => domain.trim().toLowerCase())
    .filter(Boolean)
}

function getEmailDomain(email) {
  const parts = String(email || '').toLowerCase().split('@')
  return parts[1] || ''
}

function isValidCampusEmail(email) {
  const domain = getEmailDomain(email)
  return getAllowedDomains().includes(domain)
}

module.exports = {
  getAllowedDomains,
  getEmailDomain,
  isValidCampusEmail,
}
