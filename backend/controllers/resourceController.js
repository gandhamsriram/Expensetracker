export function createResourceControllers(Model, label) {
  return {
    list: async (req, res) => {
      try {
        const items = await Model.find({ userId: req.userId }).sort({ createdAt: -1 })
        return res.json(items)
      } catch (err) {
        console.error(`GET ${label} error:`, err)
        return res.status(500).json({ message: `Failed to fetch ${label}` })
      }
    },

    getById: async (req, res) => {
      try {
        const item = await Model.findOne({ _id: req.params.id, userId: req.userId })
        if (!item) return res.status(404).json({ message: 'Record not found' })
        return res.json(item)
      } catch {
        return res.status(400).json({ message: 'Invalid ID' })
      }
    },

    create: async (req, res) => {
      try {
        const payload = { ...req.body, userId: req.userId }
        delete payload.id
        delete payload._id
        const created = await Model.create(payload)
        return res.status(201).json(created)
      } catch (err) {
        console.error(`POST ${label} error:`, err)
        return res.status(400).json({ message: err.message || 'Invalid data' })
      }
    },

    update: async (req, res) => {
      try {
        const updates = { ...req.body, userId: req.userId }
        delete updates.id
        delete updates._id
        const updated = await Model.findOneAndUpdate(
          { _id: req.params.id, userId: req.userId },
          updates,
          { new: true, runValidators: true },
        )
        if (!updated) return res.status(404).json({ message: 'Record not found' })
        return res.json(updated)
      } catch (err) {
        console.error(`UPDATE ${label} error:`, err)
        return res.status(400).json({ message: err.message || 'Update failed' })
      }
    },

    remove: async (req, res) => {
      try {
        const deleted = await Model.findOneAndDelete({ _id: req.params.id, userId: req.userId })
        if (!deleted) return res.status(404).json({ message: 'Record not found' })
        return res.json({ deletedId: req.params.id })
      } catch {
        return res.status(400).json({ message: 'Delete failed' })
      }
    },
  }
}
