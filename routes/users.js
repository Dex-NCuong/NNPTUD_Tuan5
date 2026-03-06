var express = require('express');
var router = express.Router();
const db = require('../data/db');

// ─── Helper: populate role vào user ──────────────────────────────────────────
function populateRole(user) {
  const userObj = { ...user };
  const role = db.roles.find(r => r._id === user.role);
  userObj.role = role || user.role;
  return userObj;
}

// ─── GET /api/v1/users ─ Lấy tất cả user (chưa bị xoá mềm) ──────────────────
router.get('/', function (req, res) {
  const result = db.users
    .filter(u => !u.isDeleted)
    .map(populateRole);
  res.status(200).json(result);
});

// ─── GET /api/v1/users/:id ─ Lấy user theo ID ────────────────────────────────
router.get('/:id', function (req, res) {
  const user = db.users.find(u => u._id === req.params.id && !u.isDeleted);
  if (!user) {
    return res.status(404).json({ message: 'User không tồn tại.' });
  }
  res.status(200).json(populateRole(user));
});

// ─── POST /api/v1/users ─ Tạo user mới ───────────────────────────────────────
router.post('/', function (req, res) {
  const { username, password, email, fullName, avatarUrl, role, loginCount } = req.body;

  // Validate required
  if (!username || !password || !email) {
    return res.status(400).json({ message: 'username, password và email là bắt buộc.' });
  }

  // Kiểm tra unique username
  if (db.users.find(u => u.username === username && !u.isDeleted)) {
    return res.status(400).json({ message: `Username "${username}" đã tồn tại.` });
  }

  // Kiểm tra unique email
  if (db.users.find(u => u.email === email && !u.isDeleted)) {
    return res.status(400).json({ message: `Email "${email}" đã tồn tại.` });
  }

  // Validate loginCount
  const count = loginCount !== undefined ? parseInt(loginCount) : 0;
  if (count < 0) {
    return res.status(400).json({ message: 'loginCount phải >= 0.' });
  }

  // Kiểm tra role tham chiếu hợp lệ (nếu có)
  if (role && !db.roles.find(r => r._id === role && !r.isDeleted)) {
    return res.status(400).json({ message: `Role ID "${role}" không tồn tại.` });
  }

  const newUser = {
    _id: db.generateId(),
    username,
    password,
    email,
    fullName: fullName || '',
    avatarUrl: avatarUrl || 'https://i.sstatic.net/l60Hf.png',
    status: false,
    role: role || null,
    loginCount: count,
    isDeleted: false,
    createdAt: db.now(),
    updatedAt: db.now(),
  };

  db.users.push(newUser);
  res.status(201).json(populateRole(newUser));
});

// ─── PUT /api/v1/users/:id ─ Cập nhật user ───────────────────────────────────
router.put('/:id', function (req, res) {
  const user = db.users.find(u => u._id === req.params.id && !u.isDeleted);
  if (!user) {
    return res.status(404).json({ message: 'User không tồn tại.' });
  }

  const { username, password, email, fullName, avatarUrl, role, loginCount } = req.body;

  // Kiểm tra unique username
  if (username && username !== user.username) {
    if (db.users.find(u => u.username === username && u._id !== user._id && !u.isDeleted)) {
      return res.status(400).json({ message: `Username "${username}" đã tồn tại.` });
    }
    user.username = username;
  }

  // Kiểm tra unique email
  if (email && email !== user.email) {
    if (db.users.find(u => u.email === email && u._id !== user._id && !u.isDeleted)) {
      return res.status(400).json({ message: `Email "${email}" đã tồn tại.` });
    }
    user.email = email;
  }

  if (password !== undefined) user.password = password;
  if (fullName !== undefined) user.fullName = fullName;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

  // Kiểm tra role hợp lệ
  if (role !== undefined) {
    if (role && !db.roles.find(r => r._id === role && !r.isDeleted)) {
      return res.status(400).json({ message: `Role ID "${role}" không tồn tại.` });
    }
    user.role = role;
  }

  if (loginCount !== undefined) {
    const count = parseInt(loginCount);
    if (count < 0) {
      return res.status(400).json({ message: 'loginCount phải >= 0.' });
    }
    user.loginCount = count;
  }

  user.updatedAt = db.now();
  res.status(200).json(populateRole(user));
});

// ─── DELETE /api/v1/users/:id ─ Xoá mềm user ────────────────────────────────
router.delete('/:id', function (req, res) {
  const user = db.users.find(u => u._id === req.params.id && !u.isDeleted);
  if (!user) {
    return res.status(404).json({ message: 'User không tồn tại.' });
  }

  user.isDeleted = true;
  user.updatedAt = db.now();

  res.status(200).json({ message: `User "${user.username}" đã được xoá mềm.`, user });
});

// ─── POST /api/v1/users/enable ─ Bật status → true ───────────────────────────
// Body: { email, username }
router.post('/enable', function (req, res) {
  const { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).json({ message: 'email và username là bắt buộc.' });
  }

  const user = db.users.find(
    u => u.email === email && u.username === username && !u.isDeleted
  );

  if (!user) {
    return res.status(404).json({ message: 'Thông tin email hoặc username không đúng.' });
  }

  user.status = true;
  user.updatedAt = db.now();

  res.status(200).json({ message: `User "${user.username}" đã được kích hoạt.`, user: populateRole(user) });
});

// ─── POST /api/v1/users/disable ─ Tắt status → false ────────────────────────
// Body: { email, username }
router.post('/disable', function (req, res) {
  const { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).json({ message: 'email và username là bắt buộc.' });
  }

  const user = db.users.find(
    u => u.email === email && u.username === username && !u.isDeleted
  );

  if (!user) {
    return res.status(404).json({ message: 'Thông tin email hoặc username không đúng.' });
  }

  user.status = false;
  user.updatedAt = db.now();

  res.status(200).json({ message: `User "${user.username}" đã bị vô hiệu hoá.`, user: populateRole(user) });
});

module.exports = router;
