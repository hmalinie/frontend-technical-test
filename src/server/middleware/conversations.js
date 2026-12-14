const path = require('path')
const db = require(`${path.dirname(__filename)}/../db.json`)

// Need this middleware to catch some requests
// and return both conversations where userId is sender or recipient
module.exports = (req, res, next) => {
  if (/conversations/.test(req.url) && req.method === 'GET') {
    const userId = req.query?.senderId
    const result = db?.conversations?.filter(
      (conv) => conv.senderId == userId || conv.recipientId == userId,
    )

    res.status(200).json(result)
    return
  }

  const id = req.query?.id
  if (req.method === 'DELETE' && id) {
    if (req.path === '/conversations') {
      db.conversations = db.conversations.filter((conv) => conv.id != id)
    }
    req.url = `${req.path}/${id}`
  }

  next()
}
