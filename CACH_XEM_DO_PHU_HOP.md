# 🎯 HƯỚNG DẪN XEM ĐỘ PHÙ HỢP

## ✅ Cách hoạt động MỚI:

### **TRƯỚC:**
- ❌ Tính độ phù hợp cho TẤT CẢ công việc ngay khi vào trang "Công việc gợi ý"
- ❌ Tốn nhiều thời gian và tài nguyên
- ❌ Overload Ollama

### **BÂY GIỜ:**
- ✅ Chỉ hiển thị DANH SÁCH công việc gợi ý
- ✅ AI sẽ phân tích KHI BẠN CLICK "Xem chi tiết"
- ✅ Tiết kiệm tài nguyên, nhanh hơn

---

## 🚀 CÁCH SỬ DỤNG:

### **Bước 1: Upload CV (Một lần duy nhất)**
```
1. Đăng nhập → Vào "Quản lý CV"
2. Upload file PDF
3. ⭐ Tick "Đặt làm CV mặc định"
```

### **Bước 2: Xem danh sách công việc gợi ý**
```
1. Vào menu → "Công việc gợi ý"
2. Bạn sẽ thấy danh sách công việc
3. Mỗi công việc có thông tin:
   - Tên công việc
   - Địa điểm, Loại hình, Mức lương
   - Mô tả ngắn
   - Badge: "🤖 AI sẽ phân tích độ phù hợp khi bạn xem chi tiết công việc"
```

### **Bước 3: Click "Xem chi tiết" → AI phân tích**
```
1. Click nút "Xem chi tiết →" ở công việc bạn quan tâm
2. Cuộn xuống phần "🤖 Phân Tích Độ Phù Hợp Với AI"
3. AI sẽ phân tích (10-30 giây):
   - 📍 Địa điểm (0-20 điểm)
   - 💼 Kinh nghiệm (0-30 điểm)
   - 🎯 Kỹ năng (0-30 điểm)
   - 🎓 Học vấn (0-20 điểm)
4. Xem kết quả:
   - Điểm tổng: X/100
   - Chi tiết từng tiêu chí
   - Điểm mạnh
   - Điểm cần cải thiện
```

---

## 📊 VÍ DỤ THỰC TẾ:

### **Trang "Công việc gợi ý":**
```
┌─────────────────────────────────────────────┐
│ Lập trình viên Frontend React               │
│ 📍 Hà Nội | 💼 Full-time | 💰 18-25 triệu  │
│                                             │
│ Mô tả: Chúng tôi đang tìm kiếm...          │
│                                             │
│ 🤖 AI sẽ phân tích độ phù hợp khi bạn      │
│    xem chi tiết công việc                  │
│                                             │
│                    [Xem chi tiết →]        │
└─────────────────────────────────────────────┘
```

### **Trang "Chi tiết công việc" (sau khi click):**
```
┌─────────────────────────────────────────────┐
│ 🤖 Phân Tích Độ Phù Hợp Với AI             │
│ AI phân tích CV của bạn với công việc này  │
├─────────────────────────────────────────────┤
│                                             │
│ Đang phân tích CV của bạn...               │
│ [Loading spinner]                          │
│ Có thể mất 10-30 giây                      │
│                                             │
└─────────────────────────────────────────────┘

↓ SAU 10-30 GIÂY ↓

┌─────────────────────────────────────────────┐
│ 🤖 Phân Tích Độ Phù Hợp Với AI             │
├─────────────────────────────────────────────┤
│                                             │
│ Độ phù hợp: ████████░░ 85/100 😊           │
│ Phù hợp cao                                │
│                                             │
│ ┌─────────────────────────────────────┐   │
│ │ 📍 Địa điểm      20/20 [Perfect]    │   │
│ │ 💼 Kinh nghiệm   25/30 [Close]      │   │
│ │ 🎯 Kỹ năng       25/30              │   │
│ │ 🎓 Học vấn       15/20              │   │
│ │ ⭐ Tổng điểm     85/100             │   │
│ └─────────────────────────────────────┘   │
│                                             │
│ ✅ Điểm mạnh:                              │
│ • Địa điểm hoàn toàn phù hợp              │
│ • Kinh nghiệm gần đạt yêu cầu             │
│ • Có 4/6 kỹ năng chính                    │
│                                             │
│ ⚠️ Điểm cần cải thiện:                     │
│ • Thiếu kỹ năng Redux                     │
└─────────────────────────────────────────────┘
```

---

## ⚡ LỢI ÍCH:

✅ **Nhanh hơn:** Không phải đợi phân tích tất cả jobs  
✅ **Tiết kiệm:** Chỉ phân tích job bạn quan tâm  
✅ **Chính xác:** Mỗi lần phân tích mới, không cache cũ  
✅ **Linh hoạt:** Có thể xem nhiều lần, so sánh các jobs  

---

## 🔧 KHỞI ĐỘNG HỆ THỐNG:

```powershell
# Terminal 1 - Ollama
$env:OLLAMA_HOST="0.0.0.0:8081"
ollama serve

# Terminal 2 - Server
cd server
npm start

# Terminal 3 - Client
cd client
npm start
```

Truy cập: **http://localhost:3000**

---

## 🎯 CHECKLIST:

- [ ] Ollama đang chạy port 8081
- [ ] Server đang chạy port 8080
- [ ] Client đang chạy port 3000
- [ ] Đã đăng nhập với tài khoản Candidate
- [ ] Đã upload CV và set làm Default
- [ ] Vào "Công việc gợi ý"
- [ ] Click "Xem chi tiết" bất kỳ công việc nào
- [ ] Cuộn xuống phần "🤖 Phân Tích Độ Phù Hợp Với AI"
- [ ] Đợi 10-30 giây
- [ ] Xem kết quả phân tích!

✨ **Hoàn tất!**
