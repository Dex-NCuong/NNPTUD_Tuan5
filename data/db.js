/**
 * db.js - Local in-memory "database" (thay thế MongoDB)
 * Dữ liệu sẽ mất khi restart server.
 */

const { v4: uuidv4 } = require('uuid');

// ─── Helper: tạo timestamp hiện tại ───────────────────────────────────────────
function now() {
  return new Date().toISOString();
}

// ─── ROLES ────────────────────────────────────────────────────────────────────
let roles = [
  {
    _id: 'role-admin-001',
    name: 'admin',
    description: 'Quản trị viên hệ thống',
    isDeleted: false,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: 'role-user-002',
    name: 'user',
    description: 'Người dùng thông thường',
    isDeleted: false,
    createdAt: now(),
    updatedAt: now(),
  },
];

// ─── USERS ────────────────────────────────────────────────────────────────────
let users = [
  {
    _id: 'user-001',
    username: 'admin',
    password: '123456',
    email: 'admin@example.com',
    fullName: 'Administrator',
    avatarUrl: 'https://i.sstatic.net/l60Hf.png',
    status: true,
    role: 'role-admin-001',   // ObjectID ref → Role._id
    loginCount: 5,
    isDeleted: false,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: 'user-002',
    username: 'johndoe',
    password: 'pass@123',
    email: 'john@example.com',
    fullName: 'John Doe',
    avatarUrl: 'https://i.sstatic.net/l60Hf.png',
    status: false,
    role: 'role-user-002',
    loginCount: 0,
    isDeleted: false,
    createdAt: now(),
    updatedAt: now(),
  },
];

// ─── Helper: sinh ID mới ───────────────────────────────────────────────────────
function generateId() {
  return uuidv4();
}

module.exports = { roles, users, generateId, now };
