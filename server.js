const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// إنشاء مجلد لحفظ الصور والمرفقات
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// إعداد تخزين الصور بأسماء مميزة حسب الوقت
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// استقبال البيانات من التطبيق
app.post('/api/submit', upload.array('images', 10), (req, res) => {
    const data = req.body;
    const files = req.files ? req.files.map(f => f.filename) : [];
    
    const record = {
        timestamp: new Date().toLocaleString('ar-EG'),
        employeeName: data.employeeName,
        department: data.department,
        details: JSON.parse(data.details),
        images: files
    };

    // حفظ السجل في ملف نصي/JSON على الكمبيوتر
    const logFile = path.join(__dirname, 'factory_records.json');
    let records = [];
    if (fs.existsSync(logFile)) {
        records = JSON.parse(fs.readFileSync(logFile, 'utf8'));
    }
    records.push(record);
    fs.writeFileSync(logFile, JSON.stringify(records, null, 2), 'utf8');

    console.log('✅ تم استلام بيانات جديدة من:', record.employeeName, '| القسم:', record.department);
    res.json({ success: true, message: 'تم الإرسال بنجاح للخادم الرئيسي' });
});

// تشغيل السيرفر على المنفذ 3000
app.listen(3000, '0.0.0.0', () => {
    console.log('🚀 الخادم المحلي يعمل الآن على المنفذ 3000...');
});
