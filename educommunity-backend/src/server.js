require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// نوصل بقاعدة البيانات MongoDB
connectDB();

const app = express();

// إعدادات أساسية
app.use(cors());                  // نسمح للفرونت (على بورت تاني) يكلّم الباك
app.use(express.json());          // نقدر نقرأ JSON من جسم الطلب
app.use(morgan('dev'));           // نطبع كل طلب في الكونسول (مفيد للمتابعة)

// الملفات المرفوعة تكون متاحة على /uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ===== مسارات الفيز الأولى والتانية =====
app.use('/api/auth', require('./routes/auth'));          // تسجيل / دخول
app.use('/api/subjects', require('./routes/subjects'));  // المواد الدراسية
app.use('/api/materials', require('./routes/materials')); // المواد التعليمية

// ملاحظة: الفيز التالتة والرابعة (الشات/الدروس/السوفت سكيلز/المكافآت)
// هيبنيها التيم طبقاً لخطة العمل.

// ===== مسارات موجودة من قبل =====
app.use('/api/posts', require('./routes/post.routes'));
app.use('/api/challenges', require('./routes/challenge.routes'));
app.use('/api/leaderboard', require('./routes/leaderboard.routes'));
app.use('/api/teachers', require('./routes/teacher.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// صفحة بسيطة نتأكد بيها إن السيرفر شغّال
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// لو حد طلب مسار مش موجود
app.use((req, res) => res.status(404).json({ error: 'المسار غير موجود' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 السيرفر شغّال على http://localhost:${PORT}`));
