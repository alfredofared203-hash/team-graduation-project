const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

// دالة صغيرة تعمل توكن (بطاقة دخول) للمستخدم صالحة 7 أيام
function makeToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// ===== تسجيل حساب جديد =====
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, grade, schoolCode, nationalId } = req.body;

    // تحقّق بسيط إن البيانات المهمة موجودة
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'الاسم والبريد وكلمة المرور مطلوبين' });
    }

    // نتأكد إن البريد مش مستخدم قبل كده
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: 'البريد مسجّل من قبل' });

    // نشفّر كلمة المرور قبل ما نحفظها (مهم للأمان)
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'student',
      grade,
      schoolCode,
      nationalId,
    });

    // نرجّع بيانات المستخدم + التوكن
    res.status(201).json({ user, token: makeToken(user) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'حصل خطأ في السيرفر' });
  }
});

// ===== تسجيل الدخول =====
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });

    // نقارن كلمة المرور المكتوبة بالمشفّرة المحفوظة
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });

    res.json({ user, token: makeToken(user) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'حصل خطأ في السيرفر' });
  }
});

// ===== بيانات المستخدم الحالي (لازم يكون مسجّل دخول) =====
router.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
  res.json({ user });
});

module.exports = router;
