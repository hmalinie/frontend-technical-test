// Need this middleware to catch some requests
// and return both conversations where userId is sender or recipient
module.exports = (req, res, next) => {
  const db = req.app.db

  if (/conversations/.test(req.url) && req.method === 'GET') {
    const userId = req.query?.senderId
    const result = db
      .get('conversations')
      .filter((conv) => conv.senderId == userId || conv.recipientId == userId)
      .value()

    res.status(200).json(result)
    return
  }

  if (req.method === 'POST' && req.path === '/conversations') {
    const findUser = (id) =>
      db
        .get('users')
        .find((user) => user.id == id)
        .value()
    const sender = findUser(req.query?.senderId)
    const recipient = findUser(req.body?.recipientId)

    if (!sender || !recipient) {
      res.status(400).json({ error: 'Unknown sender or recipient' })
      return
    }

    req.body = {
      recipientId: recipient.id,
      recipientNickname: recipient.nickname,
      senderId: sender.id,
      senderNickname: sender.nickname,
      lastMessageTimestamp: Math.floor(Date.now() / 1000),
    }
  }

  const id = req.query?.id
  if (req.method === 'DELETE' && id) {
    req.url = `${req.path}/${id}`
  }

  next()
}
