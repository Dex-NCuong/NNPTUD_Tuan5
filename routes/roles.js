var express = require('express');
var router = express.Router();
const db = require('../data/db');

// ─── GET /api/v1/roles ─ Lấy tất cả role (chưa bị xoá mềm) ──────────────────
router.get('/', function (req, res) {
  const result = db.roles.filter(r => !r.isDeleted);
  res.status(200).json(result);
});

// ─── GET /api/v1/roles/:id ─ Lấy role theo ID ────────────────────────────────
router.get('/:id', function (req, res) {
  const role = db.roles.find(r => r._id === req.params.id && !r.isDeleted);
  if (!role) {
    return res.status(404).json({ message: 'Role không tồn tại.' });
  }
  res.status(200).json(role);
});

// ─── POST /api/v1/roles ─ Tạo role mới ───────────────────────────────────────
router.post('/', function (req, res) {
  const { name, description } = req.body;

  // Validate required
  if (!name) {
    return res.status(400).json({ message: 'Trường name là bắt buộc.' });
  }

  // Kiểm tra unique name
  const exists = db.roles.find(r => r.name === name && !r.isDeleted);
  if (exists) {
    return res.status(400).json({ message: `Role "${name}" đã tồn tại.` });
  }

  const newRole = {
    _id: db.generateId(),
    name,
    description: description || '',
    isDeleted: false,
    createdAt: db.now(),
    updatedAt: db.now(),
  };

  db.roles.push(newRole);
  res.status(201).json(newRole);
});

// ─── PUT /api/v1/roles/:id ─ Cập nhật role ───────────────────────────────────
router.put('/:id', function (req, res) {
  const role = db.roles.find(r => r._id === req.params.id && !r.isDeleted);
  if (!role) {
    return res.status(404).json({ message: 'Role không tồn tại.' });
  }

  const { name, description } = req.body;

  // Kiểm tra unique name (bỏ qua bản ghi hiện tại)
  if (name && name !== role.name) {
    const duplicate = db.roles.find(r => r.name === name && r._id !== role._id && !r.isDeleted);
    if (duplicate) {
      return res.status(400).json({ message: `Role "${name}" đã tồn tại.` });
    }
    role.name = name;
  }

  if (description !== undefined) role.description = description;
  role.updatedAt = db.now();

  res.status(200).json(role);
});

// ─── DELETE /api/v1/roles/:id ─ Xoá mềm role ────────────────────────────────
router.delete('/:id', function (req, res) {
  const role = db.roles.find(r => r._id === req.params.id && !r.isDeleted);
  if (!role) {
    return res.status(404).json({ message: 'Role không tồn tại.' });
  }

  role.isDeleted = true;
  role.updatedAt = db.now();

  res.status(200).json({ message: `Role "${role.name}" đã được xoá mềm.`, role });
});

module.exports = router;
